from datetime import datetime
from werkzeug.security import generate_password_hash, check_password_hash
from app import db

class User(db.Model):
    __tablename__ = "users"
    id = db.Column(db.Integer, primary_key=True)
    full_name = db.Column(db.String(120), nullable=False)
    email = db.Column(db.String(150), unique=True, nullable=False, index=True)
    company = db.Column(db.String(120), default="TalentOps Studio")
    role = db.Column(db.String(80), default="Senior Talent Architect")
    password_hash = db.Column(db.String(256), nullable=False)
    created_at = db.Column(db.DateTime, default=datetime.utcnow)

    resumes = db.relationship("Resume", backref="owner", lazy=True, cascade="all, delete-orphan")
    candidates = db.relationship("Candidate", backref="owner", lazy=True, cascade="all, delete-orphan")
    jobs = db.relationship("Job", backref="owner", lazy=True, cascade="all, delete-orphan")
    activities = db.relationship("ActivityLog", backref="owner", lazy=True, cascade="all, delete-orphan")

    def set_password(self, password: str):
        self.password_hash = generate_password_hash(password)

    def check_password(self, password: str) -> bool:
        return check_password_hash(self.password_hash, password)

    def to_dict(self):
        return {
            "id": self.id,
            "full_name": self.full_name,
            "email": self.email,
            "company": self.company,
            "role": self.role,
            "created_at": self.created_at.isoformat(),
        }


class Resume(db.Model):
    __tablename__ = "resumes"
    id = db.Column(db.Integer, primary_key=True)
    user_id = db.Column(db.Integer, db.ForeignKey("users.id"), nullable=False, index=True)
    original_filename = db.Column(db.String(255), nullable=False)
    stored_filename = db.Column(db.String(255), nullable=False)
    file_hash = db.Column(db.String(64), nullable=False, index=True)
    file_type = db.Column(db.String(20), nullable=False)
    file_size = db.Column(db.Integer, default=0)
    raw_text = db.Column(db.Text, nullable=False)
    status = db.Column(db.String(40), default="Processed")
    uploaded_at = db.Column(db.DateTime, default=datetime.utcnow)

    candidate = db.relationship("Candidate", backref="resume", uselist=False, cascade="all, delete-orphan")

    def to_dict(self):
        return {
            "id": self.id,
            "original_filename": self.original_filename,
            "file_type": self.file_type,
            "file_size": self.file_size,
            "status": self.status,
            "uploaded_at": self.uploaded_at.isoformat(),
            "candidate_id": self.candidate.id if self.candidate else None,
            "candidate_name": self.candidate.full_name if self.candidate else "Unknown",
        }


class Candidate(db.Model):
    __tablename__ = "candidates"
    id = db.Column(db.Integer, primary_key=True)
    user_id = db.Column(db.Integer, db.ForeignKey("users.id"), nullable=False, index=True)
    resume_id = db.Column(db.Integer, db.ForeignKey("resumes.id"), nullable=False, unique=True)
    full_name = db.Column(db.String(150), nullable=False)
    email = db.Column(db.String(150), default="")
    phone = db.Column(db.String(60), default="")
    skills = db.Column(db.JSON, default=list)
    education = db.Column(db.JSON, default=list)
    work_experience = db.Column(db.JSON, default=list)
    years_of_experience = db.Column(db.Float, default=0.0)
    certifications = db.Column(db.JSON, default=list)
    previous_companies = db.Column(db.JSON, default=list)
    status = db.Column(db.String(50), default="New")
    top_match_score = db.Column(db.Float, default=0.0)
    notes = db.Column(db.Text, default="")
    created_at = db.Column(db.DateTime, default=datetime.utcnow)

    matches = db.relationship("MatchResult", backref="candidate", lazy=True, cascade="all, delete-orphan")

    def to_dict(self, include_raw=False):
        data = {
            "id": self.id,
            "resume_id": self.resume_id,
            "full_name": self.full_name,
            "email": self.email,
            "phone": self.phone,
            "skills": self.skills or [],
            "education": self.education or [],
            "work_experience": self.work_experience or [],
            "years_of_experience": self.years_of_experience,
            "certifications": self.certifications or [],
            "previous_companies": self.previous_companies or [],
            "status": self.status,
            "top_match_score": round(self.top_match_score or 0.0, 1),
            "notes": self.notes,
            "original_filename": self.resume.original_filename if self.resume else "",
            "created_at": self.created_at.isoformat(),
        }
        if include_raw and self.resume:
            data["raw_text"] = self.resume.raw_text
        return data


class Job(db.Model):
    __tablename__ = "jobs"
    id = db.Column(db.Integer, primary_key=True)
    user_id = db.Column(db.Integer, db.ForeignKey("users.id"), nullable=False, index=True)
    title = db.Column(db.String(150), nullable=False)
    department = db.Column(db.String(100), default="Engineering")
    description = db.Column(db.Text, nullable=False)
    required_skills = db.Column(db.JSON, default=list)
    preferred_skills = db.Column(db.JSON, default=list)
    min_experience = db.Column(db.Float, default=2.0)
    education_req = db.Column(db.String(150), default="Bachelor's Degree")
    location = db.Column(db.String(120), default="Remote / Hybrid")
    created_at = db.Column(db.DateTime, default=datetime.utcnow)

    matches = db.relationship("MatchResult", backref="job", lazy=True, cascade="all, delete-orphan")

    def to_dict(self):
        return {
            "id": self.id,
            "title": self.title,
            "department": self.department,
            "description": self.description,
            "required_skills": self.required_skills or [],
            "preferred_skills": self.preferred_skills or [],
            "min_experience": self.min_experience,
            "education_req": self.education_req,
            "location": self.location,
            "candidate_count": len(self.matches),
            "created_at": self.created_at.isoformat(),
        }


class MatchResult(db.Model):
    __tablename__ = "match_results"
    id = db.Column(db.Integer, primary_key=True)
    user_id = db.Column(db.Integer, db.ForeignKey("users.id"), nullable=False, index=True)
    candidate_id = db.Column(db.Integer, db.ForeignKey("candidates.id"), nullable=False)
    job_id = db.Column(db.Integer, db.ForeignKey("jobs.id"), nullable=False)
    overall_score = db.Column(db.Float, nullable=False)
    skill_score = db.Column(db.Float, default=0.0)
    experience_score = db.Column(db.Float, default=0.0)
    education_score = db.Column(db.Float, default=0.0)
    classification = db.Column(db.String(40), nullable=False)
    matching_skills = db.Column(db.JSON, default=list)
    missing_skills = db.Column(db.JSON, default=list)
    summary = db.Column(db.Text, nullable=False)
    engine_mode = db.Column(db.String(40), default="Deterministic NLP Engine")
    created_at = db.Column(db.DateTime, default=datetime.utcnow)

    def to_dict(self):
        return {
            "id": self.id,
            "candidate_id": self.candidate_id,
            "candidate_name": self.candidate.full_name if self.candidate else "Unknown",
            "candidate_status": self.candidate.status if self.candidate else "New",
            "candidate_experience": self.candidate.years_of_experience if self.candidate else 0,
            "resume_id": self.candidate.resume_id if self.candidate else None,
            "job_id": self.job_id,
            "job_title": self.job.title if self.job else "Unknown Role",
            "overall_score": round(self.overall_score, 1),
            "skill_score": round(self.skill_score, 1),
            "experience_score": round(self.experience_score, 1),
            "education_score": round(self.education_score, 1),
            "classification": self.classification,
            "matching_skills": self.matching_skills or [],
            "missing_skills": self.missing_skills or [],
            "summary": self.summary,
            "engine_mode": self.engine_mode,
            "created_at": self.created_at.isoformat(),
        }


class ActivityLog(db.Model):
    __tablename__ = "activity_logs"
    id = db.Column(db.Integer, primary_key=True)
    user_id = db.Column(db.Integer, db.ForeignKey("users.id"), nullable=False, index=True)
    action = db.Column(db.String(100), nullable=False)
    detail = db.Column(db.String(255), nullable=False)
    category = db.Column(db.String(40), default="system")
    created_at = db.Column(db.DateTime, default=datetime.utcnow)

    def to_dict(self):
        return {
            "id": self.id,
            "action": self.action,
            "detail": self.detail,
            "category": self.category,
            "created_at": self.created_at.isoformat(),
        }
