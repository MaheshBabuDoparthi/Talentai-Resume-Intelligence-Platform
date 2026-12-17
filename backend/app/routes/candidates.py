from flask import Blueprint, request, jsonify
from flask_jwt_extended import jwt_required, get_jwt_identity
from app import db
from app.models.entities import Candidate
from app.utils.helpers import log_activity

candidates_bp = Blueprint("candidates", __name__)

VALID_STATUSES = {"New", "Under Review", "Shortlisted", "Interview Scheduled", "Rejected", "Hired"}


@candidates_bp.route("", methods=["GET"])
@jwt_required()
def list_candidates():
    user_id = int(get_jwt_identity())
    search = (request.args.get("search") or "").strip().lower()
    skill = (request.args.get("skill") or "").strip().lower()
    status = (request.args.get("status") or "").strip()
    min_exp = request.args.get("min_exp", type=float)
    min_score = request.args.get("min_score", type=float)

    candidates = Candidate.query.filter_by(user_id=user_id).order_by(Candidate.created_at.desc()).all()
    filtered = []
    for c in candidates:
        if status and status != "All" and c.status != status:
            continue
        if min_exp is not None and (c.years_of_experience or 0) < min_exp:
            continue
        if min_score is not None and (c.top_match_score or 0) < min_score:
            continue
        if skill and not any(skill in s.lower() for s in (c.skills or [])):
            continue
        if search:
            haystack = f"{c.full_name} {c.email} {' '.join(c.skills or [])} {' '.join(c.previous_companies or [])}".lower()
            if search not in haystack:
                continue
        filtered.append(c.to_dict())

    return jsonify({"candidates": filtered}), 200


@candidates_bp.route("/<int:candidate_id>", methods=["GET"])
@jwt_required()
def get_candidate(candidate_id):
    user_id = int(get_jwt_identity())
    cand = Candidate.query.filter_by(id=candidate_id, user_id=user_id).first_or_404()
    data = cand.to_dict(include_raw=True)
    data["matches"] = [m.to_dict() for m in cand.matches]
    return jsonify({"candidate": data}), 200


@candidates_bp.route("/<int:candidate_id>/status", methods=["PUT"])
@jwt_required()
def update_status(candidate_id):
    user_id = int(get_jwt_identity())
    cand = Candidate.query.filter_by(id=candidate_id, user_id=user_id).first_or_404()
    data = request.get_json() or {}
    new_status = data.get("status")
    if new_status not in VALID_STATUSES:
        return jsonify({"error": f"Invalid status. Choose from {sorted(VALID_STATUSES)}"}), 400
    cand.status = new_status
    if "notes" in data:
        cand.notes = data["notes"]
    db.session.commit()
    log_activity(user_id, "Status Updated", f"{cand.full_name} moved to {new_status}", "candidate")
    return jsonify({"candidate": cand.to_dict()}), 200


@candidates_bp.route("/<int:candidate_id>", methods=["DELETE"])
@jwt_required()
def delete_candidate(candidate_id):
    user_id = int(get_jwt_identity())
    cand = Candidate.query.filter_by(id=candidate_id, user_id=user_id).first_or_404()
    name = cand.full_name
    if cand.resume:
        db.session.delete(cand.resume)
    else:
        db.session.delete(cand)
    db.session.commit()
    log_activity(user_id, "Candidate Removed", f"Deleted record for {name}", "candidate")
    return jsonify({"message": "Candidate deleted"}), 200
