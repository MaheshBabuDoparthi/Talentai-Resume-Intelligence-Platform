from flask import Blueprint, request, jsonify
from flask_jwt_extended import create_access_token, jwt_required, get_jwt_identity
from app import db
from app.models.entities import User
from app.utils.helpers import log_activity

auth_bp = Blueprint("auth", __name__)


@auth_bp.route("/register", methods=["POST"])
def register():
    data = request.get_json() or {}
    full_name = (data.get("full_name") or "").strip()
    email = (data.get("email") or "").strip().lower()
    password = data.get("password") or ""
    company = (data.get("company") or "TalentOps Studio").strip()
    role = (data.get("role") or "Talent Acquisition Lead").strip()

    if not full_name or not email or len(password) < 6:
        return jsonify({"error": "Full name, valid email, and password (min 6 chars) are required."}), 400

    if User.query.filter_by(email=email).first():
        return jsonify({"error": "An account with this email already exists."}), 409

    user = User(full_name=full_name, email=email, company=company, role=role)
    user.set_password(password)
    db.session.add(user)
    db.session.commit()

    log_activity(user.id, "Account Created", f"{full_name} initialized workspace", "auth")
    token = create_access_token(identity=str(user.id))
    return jsonify({"token": token, "user": user.to_dict()}), 201


@auth_bp.route("/login", methods=["POST"])
def login():
    data = request.get_json() or {}
    email = (data.get("email") or "").strip().lower()
    password = data.get("password") or ""

    user = User.query.filter_by(email=email).first()
    if not user or not user.check_password(password):
        return jsonify({"error": "Invalid email or password."}), 401

    log_activity(user.id, "Session Authenticated", f"Signed in as {user.email}", "auth")
    token = create_access_token(identity=str(user.id))
    return jsonify({"token": token, "user": user.to_dict()}), 200


@auth_bp.route("/me", methods=["GET"])
@jwt_required()
def me():
    user_id = int(get_jwt_identity())
    user = User.query.get_or_404(user_id)
    return jsonify({"user": user.to_dict()}), 200


@auth_bp.route("/profile", methods=["PUT"])
@jwt_required()
def update_profile():
    user_id = int(get_jwt_identity())
    user = User.query.get_or_404(user_id)
    data = request.get_json() or {}
    if data.get("full_name"):
        user.full_name = data["full_name"].strip()
    if data.get("company"):
        user.company = data["company"].strip()
    if data.get("role"):
        user.role = data["role"].strip()
    db.session.commit()
    log_activity(user.id, "Profile Updated", "Updated workspace profile settings", "auth")
    return jsonify({"user": user.to_dict()}), 200


@auth_bp.route("/forgot-password", methods=["POST"])
def forgot_password():
    data = request.get_json() or {}
    email = (data.get("email") or "").strip().lower()
    new_password = data.get("new_password") or ""
    user = User.query.filter_by(email=email).first()
    if not user:
        return jsonify({"error": "No user registered with that email."}), 404
    if len(new_password) < 6:
        return jsonify({"error": "New password must be at least 6 characters."}), 400
    user.set_password(new_password)
    db.session.commit()
    return jsonify({"message": "Password reset successful. You can now sign in."}), 200
