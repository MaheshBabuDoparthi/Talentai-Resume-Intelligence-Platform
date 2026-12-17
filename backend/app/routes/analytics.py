from collections import Counter, defaultdict
from flask import Blueprint, jsonify
from flask_jwt_extended import jwt_required, get_jwt_identity
from app.models.entities import Resume, Candidate, Job, MatchResult

analytics_bp = Blueprint("analytics", __name__)


@analytics_bp.route("/overview", methods=["GET"])
@jwt_required()
def overview():
    user_id = int(get_jwt_identity())
    resumes = Resume.query.filter_by(user_id=user_id).all()
    candidates = Candidate.query.filter_by(user_id=user_id).all()
    jobs = Job.query.filter_by(user_id=user_id).all()
    matches = MatchResult.query.filter_by(user_id=user_id).all()

    timeline_map = defaultdict(int)
    for r in resumes:
        day = r.uploaded_at.strftime("%b %d")
        timeline_map[day] += 1
    uploads_over_time = [{"date": k, "uploads": v} for k, v in timeline_map.items()]

    status_counts = Counter(c.status for c in candidates)
    status_distribution = [{"status": k, "count": v} for k, v in status_counts.items()]

    job_distribution = []
    for j in jobs:
        job_matches = [m for m in matches if m.job_id == j.id]
        avg_s = round(sum(m.overall_score for m in job_matches) / len(job_matches), 1) if job_matches else 0
        job_distribution.append({
            "job": j.title,
            "candidates": len(job_matches),
            "avg_score": avg_s,
        })

    return jsonify({
        "uploads_over_time": uploads_over_time,
        "status_distribution": status_distribution,
        "job_distribution": job_distribution,
        "total_processed": len(resumes),
        "avg_score": round(sum(m.overall_score for m in matches) / len(matches), 1) if matches else 0,
    }), 200


@analytics_bp.route("/skills", methods=["GET"])
@jwt_required()
def top_skills():
    user_id = int(get_jwt_identity())
    candidates = Candidate.query.filter_by(user_id=user_id).all()
    counter = Counter()
    for c in candidates:
        for s in (c.skills or []):
            counter[s] += 1
    top = [{"skill": skill, "count": count} for skill, count in counter.most_common(10)]
    return jsonify({"skills": top}), 200


@analytics_bp.route("/recruitment-funnel", methods=["GET"])
@jwt_required()
def recruitment_funnel():
    user_id = int(get_jwt_identity())
    candidates = Candidate.query.filter_by(user_id=user_id).all()
    total = len(candidates)
    reviewed = sum(1 for c in candidates if c.status != "New")
    shortlisted = sum(1 for c in candidates if c.status in ("Shortlisted", "Interview Scheduled", "Hired"))
    interviewed = sum(1 for c in candidates if c.status in ("Interview Scheduled", "Hired"))
    hired = sum(1 for c in candidates if c.status == "Hired")

    funnel = [
        {"stage": "Uploaded", "count": total},
        {"stage": "Screened", "count": reviewed},
        {"stage": "Shortlisted", "count": shortlisted},
        {"stage": "Interview", "count": interviewed},
        {"stage": "Hired", "count": hired},
    ]
    return jsonify({"funnel": funnel}), 200
