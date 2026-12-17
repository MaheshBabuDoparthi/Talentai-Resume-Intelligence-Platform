import os
from flask import Flask, jsonify
from flask_sqlalchemy import SQLAlchemy
from flask_jwt_extended import JWTManager
from flask_cors import CORS
from config import Config

db = SQLAlchemy()
jwt = JWTManager()

def create_app(config_class=Config):
    app = Flask(__name__)
    app.config.from_object(config_class)

    os.makedirs(app.config["UPLOAD_FOLDER"], exist_ok=True)

    db.init_app(app)
    jwt.init_app(app)
    CORS(app, resources={r"/api/*": {"origins": "*"}})

    @jwt.unauthorized_loader
    def unauthorized_callback(reason):
        return jsonify({"error": "Missing or invalid authorization token", "details": reason}), 401

    @jwt.invalid_token_loader
    def invalid_token_callback(reason):
        return jsonify({"error": "Invalid token", "details": reason}), 422

    from app.routes.auth import auth_bp
    from app.routes.dashboard import dashboard_bp
    from app.routes.resumes import resumes_bp
    from app.routes.jobs import jobs_bp
    from app.routes.matching import matching_bp
    from app.routes.candidates import candidates_bp
    from app.routes.analytics import analytics_bp

    app.register_blueprint(auth_bp, url_prefix="/api/auth")
    app.register_blueprint(dashboard_bp, url_prefix="/api/dashboard")
    app.register_blueprint(resumes_bp, url_prefix="/api/resumes")
    app.register_blueprint(jobs_bp, url_prefix="/api/jobs")
    app.register_blueprint(matching_bp, url_prefix="/api/matching")
    app.register_blueprint(candidates_bp, url_prefix="/api/candidates")
    app.register_blueprint(analytics_bp, url_prefix="/api/analytics")

    @app.route("/api/health")
    def health():
        return jsonify({"status": "ok", "service": "ResumeXtracters API"})

    with app.app_context():
        from app.models import entities  # noqa: F401
        db.create_all()

    return app
