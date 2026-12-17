import os
import uuid
from flask import Blueprint, request, jsonify, current_app, send_from_directory
from flask_jwt_extended import jwt_required, get_jwt_identity
from werkzeug.utils import secure_filename
from app import db
from app.models.entities import Resume, Candidate, Job, MatchResult
from app.services.parser import extract_text_from_file, parse_resume_text
from app.services.matcher import evaluate_candidate_for_job
from app.utils.helpers import allowed_file, compute_file_hash, log_activity

resumes_bp = Blueprint("resumes", __name__)


def _process_single_file(file_storage, user_id: int):
    filename = secure_filename(file_storage.filename or "")
    if not filename or not allowed_file(filename, current_app.config["ALLOWED_EXTENSIONS"]):
        return None, f"Unsupported file format for '{file_storage.filename}'. Use PDF, DOCX, or TXT."

    file_bytes = file_storage.read()
    if not file_bytes:
        return None, f"File '{filename}' is empty."

    file_hash = compute_file_hash(file_bytes)
    duplicate = Resume.query.filter_by(user_id=user_id, file_hash=file_hash).first()
    if duplicate:
        return None, f"Duplicate resume detected: '{filename}' matches existing upload '{duplicate.original_filename}'."

    ext = os.path.splitext(filename)[1].lower()
    stored_name = f"{uuid.uuid4().hex}{ext}"
    save_path = os.path.join(current_app.config["UPLOAD_FOLDER"], stored_name)
    with open(save_path, "wb") as out:
        out.write(file_bytes)

    raw_text = extract_text_from_file(save_path)
    if not raw_text:
        raw_text = f"Parsed document {filename}"

    parsed = parse_resume_text(raw_text, fallback_filename=filename)

    resume = Resume(
        user_id=user_id,
        original_filename=filename,
        stored_filename=stored_name,
        file_hash=file_hash,
        file_type=ext.replace(".", "").upper(),
        file_size=len(file_bytes),
        raw_text=raw_text,
        status="Processed",
    )
    db.session.add(resume)
    db.session.flush()

    candidate = Candidate(
        user_id=user_id,
        resume_id=resume.id,
        full_name=parsed["full_name"],
        email=parsed["email"],
        phone=parsed["phone"],
        skills=parsed["skills"],
        education=parsed["education"],
        work_experience=parsed["work_experience"],
        years_of_experience=parsed["years_of_experience"],
        certifications=parsed["certifications"],
        previous_companies=parsed["previous_companies"],
        status="New",
    )
    db.session.add(candidate)
    db.session.flush()

    # Auto-score against active jobs so dashboard & ranking immediately reflect real metrics
    user_jobs = Job.query.filter_by(user_id=user_id).all()
    best_score = 0.0
    for job in user_jobs:
        eval_res = evaluate_candidate_for_job(candidate, job)
        match = MatchResult(
            user_id=user_id,
            candidate_id=candidate.id,
            job_id=job.id,
            **eval_res,
        )
        db.session.add(match)
        if eval_res["overall_score"] > best_score:
            best_score = eval_res["overall_score"]

    candidate.top_match_score = best_score
    db.session.commit()
    log_activity(user_id, "Resume Extracted", f"Parsed {candidate.full_name} ({filename})", "resume")

    return {"resume": resume.to_dict(), "candidate": candidate.to_dict()}, None


@resumes_bp.route("/upload", methods=["POST"])
@jwt_required()
def upload_resume():
    user_id = int(get_jwt_identity())
    if "file" not in request.files:
        return jsonify({"error": "No file provided in request."}), 400
    result, error = _process_single_file(request.files["file"], user_id)
    if error:
        return jsonify({"error": error}), 400
    return jsonify(result), 201


@resumes_bp.route("/bulk-upload", methods=["POST"])
@jwt_required()
def bulk_upload_resumes():
    user_id = int(get_jwt_identity())
    uploaded_files = request.files.getlist("files")
    if not uploaded_files:
        return jsonify({"error": "No files attached."}), 400

    processed = []
    errors = []
    for f in uploaded_files:
        res, err = _process_single_file(f, user_id)
        if res:
            processed.append(res)
        if err:
            errors.append(err)

    return jsonify({"processed": processed, "errors": errors}), 201 if processed else 400


@resumes_bp.route("", methods=["GET"])
@jwt_required()
def list_resumes():
    user_id = int(get_jwt_identity())
    resumes = Resume.query.filter_by(user_id=user_id).order_by(Resume.uploaded_at.desc()).all()
    return jsonify({"resumes": [r.to_dict() for r in resumes]}), 200


@resumes_bp.route("/<int:resume_id>", methods=["GET"])
@jwt_required()
def get_resume(resume_id):
    user_id = int(get_jwt_identity())
    resume = Resume.query.filter_by(id=resume_id, user_id=user_id).first_or_404()
    data = resume.to_dict()
    data["raw_text"] = resume.raw_text
    if resume.candidate:
        data["candidate"] = resume.candidate.to_dict()
    return jsonify(data), 200


@resumes_bp.route("/<int:resume_id>", methods=["DELETE"])
@jwt_required()
def delete_resume(resume_id):
    user_id = int(get_jwt_identity())
    resume = Resume.query.filter_by(id=resume_id, user_id=user_id).first_or_404()
    file_path = os.path.join(current_app.config["UPLOAD_FOLDER"], resume.stored_filename)
    if os.path.exists(file_path):
        os.remove(file_path)
    name = resume.original_filename
    db.session.delete(resume)
    db.session.commit()
    log_activity(user_id, "Resume Deleted", f"Removed {name}", "resume")
    return jsonify({"message": "Resume deleted"}), 200


@resumes_bp.route("/<int:resume_id>/download", methods=["GET"])
@jwt_required()
def download_resume(resume_id):
    user_id = int(get_jwt_identity())
    resume = Resume.query.filter_by(id=resume_id, user_id=user_id).first_or_404()
    return send_from_directory(
        current_app.config["UPLOAD_FOLDER"],
        resume.stored_filename,
        as_attachment=True,
        download_name=resume.original_filename,
    )
