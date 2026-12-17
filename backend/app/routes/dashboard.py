from flask import Blueprint, jsonify
from flask_jwt_extended import jwt_required, get_jwt_identity
from app.models.entities import Resume, Candidate, Job, MatchResult, ActivityLog

dashboard_bp = Blueprint("dashboard", __name__)


@dashboard_bp.route("/stats", methods=["GET"])
@jwt_required()
def get_stats():
    user_id = int(get_jwt_identity())
    resumes = Resume.query.filter_by(user_id=user_id).all()
    candidates = Candidate.query.filter_by(user_id=user_id).all()
    jobs = Job.query.filter_by(user_id=user_id).all()
    matches = MatchResult.query.filter_by(user_id=user_id).all()

    shortlisted = sum(1 for c in candidates if c.status in ("Shortlisted", "Interview Scheduled", "Hired"))
    rejected = sum(1 for c in candidates if c.status == "Rejected")
    pending = sum(1 for c in candidates if c.status in ("New", "Under Review"))

    avg_score = round(sum(m.overall_score for m in matches) / len(matches), 1) if matches else 0.0

    top_candidates = sorted(candidates, key=lambda c: c.top_match_score or 0, reverse=True)[:5]
    recent_resumes = sorted(resumes, key=lambda r: r.uploaded_at, reverse=True)[:5]

    return jsonify({
        "stats": {
            "total_resumes": len(resumes),
            "total_candidates": len(candidates),
            "shortlisted_candidates": shortlisted,
            "rejected_candidates": rejected,
            "pending_reviews": pending,
            "average_match_score": avg_score,
            "active_jobs": len(jobs),
        },
        "top_candidates": [c.to_dict() for c in top_candidates],
        "recent_resumes": [r.to_dict() for r in recent_resumes],
    }), 200


@dashboard_bp.route("/activity", methods=["GET"])
@jwt_required()
def get_activity():
    user_id = int(get_jwt_identity())
    logs = (
        ActivityLog.query.filter_by(user_id=user_id)
        .order_by(ActivityLog.created_at.desc())
        .limit(12)
        .all()
    )
    return jsonify({"activities": [l.to_dict() for l in logs]}), 200
