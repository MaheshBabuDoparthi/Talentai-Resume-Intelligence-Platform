from flask import Blueprint, request, jsonify
from flask_jwt_extended import jwt_required, get_jwt_identity
from app import db
from app.models.entities import Candidate, Job, MatchResult
from app.services.matcher import evaluate_candidate_for_job
from app.utils.helpers import log_activity

matching_bp = Blueprint("matching", __name__)


@matching_bp.route("/analyze/<int:resume_id>/<int:job_id>", methods=["POST"])
@jwt_required()
def analyze_pair(resume_id, job_id):
    user_id = int(get_jwt_identity())
    candidate = Candidate.query.filter_by(resume_id=resume_id, user_id=user_id).first_or_404()
    job = Job.query.filter_by(id=job_id, user_id=user_id).first_or_404()

    data = request.get_json(silent=True) or {}
    weights = data.get("weights")

    result_data = evaluate_candidate_for_job(candidate, job, weights=weights)
    existing = MatchResult.query.filter_by(user_id=user_id, candidate_id=candidate.id, job_id=job.id).first()
    if existing:
        for k, v in result_data.items():
            setattr(existing, k, v)
        match = existing
    else:
        match = MatchResult(user_id=user_id, candidate_id=candidate.id, job_id=job.id, **result_data)
        db.session.add(match)

    if result_data["overall_score"] > (candidate.top_match_score or 0):
        candidate.top_match_score = result_data["overall_score"]

    db.session.commit()
    log_activity(user_id, "AI Match Executed", f"{candidate.full_name} vs {job.title} ({result_data['overall_score']}%)", "matching")
    return jsonify({"match": match.to_dict()}), 200


@matching_bp.route("/results", methods=["GET"])
@jwt_required()
def list_results():
    user_id = int(get_jwt_identity())
    job_id = request.args.get("job_id", type=int)
    query = MatchResult.query.filter_by(user_id=user_id)
    if job_id:
        query = query.filter_by(job_id=job_id)
    results = query.order_by(MatchResult.overall_score.desc()).all()
    return jsonify({"results": [r.to_dict() for r in results]}), 200


@matching_bp.route("/results/<int:match_id>", methods=["GET"])
@jwt_required()
def get_result(match_id):
    user_id = int(get_jwt_identity())
    match = MatchResult.query.filter_by(id=match_id, user_id=user_id).first_or_404()
    return jsonify({"match": match.to_dict()}), 200
