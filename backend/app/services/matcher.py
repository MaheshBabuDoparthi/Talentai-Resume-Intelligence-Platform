import requests
from flask import current_app


def evaluate_candidate_for_job(candidate, job, weights=None) -> dict:
    """
    Explainable hybrid matching engine:
    - Computes deterministic weighted scores across Skills (55%), Experience (25%), Education (20%).
    - Optionally enriches the narrative summary via an external LLM if AI_API_KEY is configured.
    - Never makes autonomous hiring decisions; designed strictly for human-in-the-loop review.
    """
    weights = weights or {"skills": 0.55, "experience": 0.25, "education": 0.20}

    cand_skills_map = {s.lower(): s for s in (candidate.skills or [])}
    req_skills = job.required_skills or []
    pref_skills = job.preferred_skills or []

    matched_req = [s for s in req_skills if s.lower() in cand_skills_map]
    missing_req = [s for s in req_skills if s.lower() not in cand_skills_map]
    matched_pref = [s for s in pref_skills if s.lower() in cand_skills_map]

    if req_skills:
        req_ratio = len(matched_req) / len(req_skills)
    else:
        req_ratio = 0.85

    pref_bonus = (len(matched_pref) / len(pref_skills)) * 12.0 if pref_skills else 6.0
    skill_score = min(100.0, (req_ratio * 88.0) + pref_bonus)

    # Experience alignment
    min_exp = max(float(job.min_experience or 0), 0.5)
    cand_exp = float(candidate.years_of_experience or 0)
    if cand_exp >= min_exp:
        experience_score = min(100.0, 82.0 + min((cand_exp - min_exp) * 4.5, 18.0))
    else:
        experience_score = max(25.0, (cand_exp / min_exp) * 78.0)

    # Education alignment
    edu_text = " ".join(candidate.education or []).lower()
    req_edu = (job.education_req or "").lower()
    if "phd" in req_edu or "doctor" in req_edu:
        education_score = 100.0 if ("phd" in edu_text or "doctor" in edu_text) else 65.0
    elif "master" in req_edu:
        education_score = 100.0 if any(k in edu_text for k in ["master", "m.s", "msc", "mba", "phd"]) else 72.0
    else:
        education_score = 95.0 if any(k in edu_text for k in ["bachelor", "b.s", "bsc", "b.tech", "master", "phd"]) else 70.0

    overall_score = (
        skill_score * weights["skills"]
        + experience_score * weights["experience"]
        + education_score * weights["education"]
    )
    overall_score = round(min(100.0, max(0.0, overall_score)), 1)

    if overall_score >= 75.0:
        classification = "Strong Match"
    elif overall_score >= 50.0:
        classification = "Moderate Match"
    else:
        classification = "Low Match"

    matching_skills = list(dict.fromkeys(matched_req + matched_pref))
    engine_mode = "Deterministic NLP Engine"

    summary = (
        f"[Rule-Based Analysis] {candidate.full_name} achieved a {overall_score}% alignment score "
        f"({classification}) for {job.title}. Matched {len(matched_req)}/{len(req_skills)} required skills "
        f"with {cand_exp:.1f} yrs experience vs. {min_exp:.1f} yrs target. "
        f"{'Key gaps: ' + ', '.join(missing_req[:4]) + '.' if missing_req else 'All core skill requirements satisfied.'} "
        f"Advisory only — final hiring review remains with the recruiting team."
    )

    api_key = current_app.config.get("AI_API_KEY", "")
    if api_key:
        try:
            resp = requests.post(
                "https://api.openai.com/v1/chat/completions",
                headers={"Authorization": f"Bearer {api_key}", "Content-Type": "application/json"},
                json={
                    "model": current_app.config.get("AI_MODEL", "gpt-4o-mini"),
                    "messages": [
                        {
                            "role": "system",
                            "content": "You are an objective recruiting copilot. Write a concise 2-sentence candidate suitability summary. State clearly that final hiring decisions belong to humans."
                        },
                        {
                            "role": "user",
                            "content": f"Candidate: {candidate.full_name}, Exp: {cand_exp}y, Skills: {candidate.skills}. Role: {job.title}, Required: {req_skills}. Matched: {matching_skills}, Missing: {missing_req}, Score: {overall_score}%."
                        }
                    ],
                    "max_tokens": 140,
                },
                timeout=8,
            )
            if resp.status_code == 200:
                ai_text = resp.json()["choices"][0]["message"]["content"].strip()
                summary = f"[AI-Assisted Analysis] {ai_text}"
                engine_mode = "Hybrid LLM + NLP Engine"
        except Exception:
            pass

    return {
        "overall_score": overall_score,
        "skill_score": round(skill_score, 1),
        "experience_score": round(experience_score, 1),
        "education_score": round(education_score, 1),
        "classification": classification,
        "matching_skills": matching_skills,
        "missing_skills": missing_req,
        "summary": summary,
        "engine_mode": engine_mode,
    }
