import hashlib
from app import db
from app.models.entities import ActivityLog

def allowed_file(filename: str, allowed_extensions: set) -> bool:
    return "." in filename and filename.rsplit(".", 1)[1].lower() in allowed_extensions

def compute_file_hash(file_bytes: bytes) -> str:
    return hashlib.sha256(file_bytes).hexdigest()

def log_activity(user_id: int, action: str, detail: str, category: str = "system"):
    entry = ActivityLog(user_id=user_id, action=action, detail=detail, category=category)
    db.session.add(entry)
    db.session.commit()
