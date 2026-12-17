from flask import Blueprint, request, jsonify
from flask_jwt_extended import jwt_required, get_jwt_identity
from app import db
from app.models.entities import Job, Candidate, MatchResult
from app.services.matcher import evaluate_candidate_for_job
from app.utils.helpers import log_activity

jobs_bp = Blueprint("jobs", __name__)


def _parse_skills(val):
    if isinstance(val, list):
        return [str(s).strip() for s in val if str(s).strip()]
    if isinstance(val, str):
        return [s.strip() for s in val.split(",") if s.strip()]
    return []


@jobs_bp.route("", methods=["POST"])
@jwt_required()
def create_job():
    user_id = int(get_jwt_identity())
    data = request.get_json() or {}
    title = (data.get("title") or "").strip()
    description = (data.get("description") or "").strip()
    if not title or not description:
        return jsonify({"error": "Job title and description are required."}), 400

    job = Job(
        user_id=user_id,
        title=title,
        department=(data.get("department") or "Engineering").strip(),
        description=description,
        required_skills=_parse_skills(data.get("required_skills")),
        preferred_skills=_parse_skills(data.get("preferred_skills")),
        min_experience=float(data.get("min_experience") or 2.0),
        education_req=(data.get("education_req") or "Bachelor's Degree").strip(),
        location=(data.get("location") or "Remote / Hybrid").strip(),
    )
    db.session.add(job)
    db.session.flush()

    # Evaluate existing candidates against newly created job
    for cand in Candidate.query.filter_by(user_id=user_id).all():
        res = evaluate_candidate_for_job(cand, job)
        db.session.add(MatchResult(user_id=user_id, candidate_id=cand.id, job_id=job.id, **res))
        if res["overall_score"] > (cand.top_match_score or 0):
            cand.top_match_score = res["overall_score"]

    db.session.commit()
    log_activity(user_id, "Job Published", f"Created role: {job.title}", "job")
    return jsonify({"job": job.to_dict()}), 201


@jobs_bp.route("", methods=["GET"])
@jwt_required()
def list_jobs():
    user_id = int(get_jwt_identity())
    jobs = Job.query.filter_by(user_id=user_id).order_by(Job.created_at.desc()).all()
    return jsonify({"jobs": [j.to_dict() for j in jobs]}), 200


@jobs_bp.route("/<int:job_id>", methods=["GET"])
@jwt_required()
def get_job(job_id):
    user_id = int(get_jwt_identity())
    job = Job.query.filter_by(id=job_id, user_id=user_id).first_or_404()
    return jsonify({"job": job.to_dict()}), 200


@jobs_bp.route("/<int:job_id>", methods=["PUT"])
@jwt_required()
def update_job(job_id):
    user_id = int(get_jwt_identity())
    job = Job.query.filter_by(id=job_id, user_id=user_id).first_or_404()
    data = request.get_json() or {}

    if "title" in data:
        job.title = data["title"].strip()
    if "department" in data:
        job.department = data["department"].strip()
    if "description" in data:
        job.description = data["description"].strip()
    if "required_skills" in data:
        job.required_skills = _parse_skills(data["required_skills"])
    if "preferred_skills" in data:
        job.preferred_skills = _parse_skills(data["preferred_skills"])
    if "min_experience" in data:
        job.min_experience = float(data["min_experience"])
    if "education_req" in data:
        job.education_req = data["education_req"].strip()
    if "location" in data:
        job.location = data["location"].strip()

    db.session.commit()
    log_activity(user_id, "Job Updated", f"Updated role: {job.title}", "job")
    return jsonify({"job": job.to_dict()}), 200


@jobs_bp.route("/<int:job_id>", methods=["DELETE"])
@jwt_required()
def delete_job(job_id):
    user_id = int(get_jwt_identity())
    job = Job.query.filter_by(id=job_id, user_id=user_id).first_or_404()
    title = job.title
    db.session.delete(job)
    db.session.commit()
    log_activity(user_id, "Job Removed", f"Deleted role: {title}", "job")
    return jsonify({"message": "Job deleted"}), 200
