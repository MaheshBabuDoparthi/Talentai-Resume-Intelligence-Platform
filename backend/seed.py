import uuid
from app import create_app, db
from app.models.entities import User, Resume, Candidate, Job, MatchResult
from app.services.matcher import evaluate_candidate_for_job
from app.utils.helpers import compute_file_hash, log_activity

app = create_app()

SAMPLE_RESUMES = [
    {
        "filename": "Elena_Rostova_Senior_AI_Engineer.pdf",
        "name": "Elena Rostova",
        "email": "elena.rostova@neuralstack.io",
        "phone": "+1 (415) 890-4412",
        "skills": ["Python", "PyTorch", "LLM", "LangChain", "FastAPI", "Docker", "Kubernetes", "AWS", "PostgreSQL"],
        "education": ["M.S. in Computer Science — Stanford University"],
        "work_experience": [
            "Staff ML Engineer at Anthropic Labs (2022 - Present)",
            "Senior AI Systems Engineer at Cohere Systems (2019 - 2022)"
        ],
        "years": 6.5,
        "certifications": ["AWS Certified Machine Learning - Specialty"],
        "companies": ["Anthropic Labs", "Cohere Systems"],
        "status": "Shortlisted",
        "raw_text": "Elena Rostova\nelena.rostova@neuralstack.io | +1 (415) 890-4412\nStaff ML Engineer with 6.5 years building LLM inference pipelines, PyTorch training clusters, FastAPI microservices, and AWS Kubernetes deployments."
    },
    {
        "filename": "Marcus_Vance_FullStack_Architect.docx",
        "name": "Marcus Vance",
        "email": "marcus.vance@cloudforge.dev",
        "phone": "+1 (212) 643-9920",
        "skills": ["React", "TypeScript", "Node.js", "Python", "Flask", "PostgreSQL", "GraphQL", "Docker", "AWS", "Tailwind CSS"],
        "education": ["B.S. in Software Engineering — Georgia Tech"],
        "work_experience": [
            "Lead Full-Stack Engineer at Vercel Cloud (2021 - Present)",
            "Software Engineer at Stripe Inc (2018 - 2021)"
        ],
        "years": 7.0,
        "certifications": ["AWS Certified Solutions Architect"],
        "companies": ["Vercel Cloud", "Stripe Inc"],
        "status": "Interview Scheduled",
        "raw_text": "Marcus Vance\nmarcus.vance@cloudforge.dev | +1 (212) 643-9920\n7 years architecting React, TypeScript, Python Flask, and PostgreSQL web platforms."
    },
    {
        "filename": "Priya_Nair_Data_Scientist.pdf",
        "name": "Priya Nair",
        "email": "priya.nair@quantpulse.ai",
        "phone": "+91 98450 22190",
        "skills": ["Python", "SQL", "Pandas", "Scikit-learn", "TensorFlow", "NLP", "Spark", "AWS"],
        "education": ["M.Tech in Data Science — IIT Madras"],
        "work_experience": [
            "Senior Data Scientist at QuantPulse AI (2021 - Present)",
            "Data Analyst at Fractal Analytics (2019 - 2021)"
        ],
        "years": 5.0,
        "certifications": ["Google Cloud Certified Professional Data Engineer"],
        "companies": ["QuantPulse AI", "Fractal Analytics"],
        "status": "Under Review",
        "raw_text": "Priya Nair\npriya.nair@quantpulse.ai\n5 years in NLP, predictive modeling, Python, SQL, Spark, and TensorFlow."
    },
    {
        "filename": "Liam_OConnor_Frontend_Dev.pdf",
        "name": "Liam O'Connor",
        "email": "liam.oconnor@pixelcraft.co",
        "phone": "+1 (650) 310-7741",
        "skills": ["React", "JavaScript", "HTML", "CSS", "Tailwind CSS", "Figma", "UI/UX", "Git"],
        "education": ["B.A. in Interactive Design — Parsons"],
        "work_experience": [
            "Frontend Developer at PixelCraft Studio (2022 - Present)"
        ],
        "years": 2.5,
        "certifications": [],
        "companies": ["PixelCraft Studio"],
        "status": "New",
        "raw_text": "Liam O'Connor\nliam.oconnor@pixelcraft.co\n2.5 years crafting responsive React and Tailwind CSS interfaces."
    }
]

with app.app_context():
    db.create_all()
    user = User.query.filter_by(email="recruiter@resumextracters.ai").first()
    if not user:
        user = User(
            full_name="Alex Mercer",
            email="recruiter@resumextracters.ai",
            company="ResumeXtracters AI",
            role="VP of Talent Architecture",
        )
        user.set_password("DemoPass123!")
        db.session.add(user)
        db.session.flush()

        jobs = [
            Job(
                user_id=user.id,
                title="Principal AI & LLM Engineer",
                department="Artificial Intelligence",
                description="Architect production RAG systems, fine-tune foundation models, and scale Python inference APIs.",
                required_skills=["Python", "PyTorch", "LLM", "FastAPI", "AWS", "Docker"],
                preferred_skills=["LangChain", "Kubernetes", "PostgreSQL"],
                min_experience=5.0,
                education_req="Master's Degree",
                location="San Francisco / Remote",
            ),
            Job(
                user_id=user.id,
                title="Senior Full-Stack Product Engineer",
                department="Core Platform",
                description="Build high-craft React + Python SaaS experiences with real-time analytics and glassmorphic design systems.",
                required_skills=["React", "TypeScript", "Python", "PostgreSQL", "REST API"],
                preferred_skills=["Flask", "Tailwind CSS", "Docker", "AWS"],
                min_experience=4.0,
                education_req="Bachelor's Degree",
                location="New York / Remote",
            ),
        ]
        for j in jobs:
            db.session.add(j)
        db.session.flush()

        for item in SAMPLE_RESUMES:
            res = Resume(
                user_id=user.id,
                original_filename=item["filename"],
                stored_filename=f"{uuid.uuid4().hex}.pdf",
                file_hash=compute_file_hash(item["raw_text"].encode("utf-8")),
                file_type="PDF",
                file_size=48200,
                raw_text=item["raw_text"],
                status="Processed",
            )
            db.session.add(res)
            db.session.flush()

            cand = Candidate(
                user_id=user.id,
                resume_id=res.id,
                full_name=item["name"],
                email=item["email"],
                phone=item["phone"],
                skills=item["skills"],
                education=item["education"],
                work_experience=item["work_experience"],
                years_of_experience=item["years"],
                certifications=item["certifications"],
                previous_companies=item["companies"],
                status=item["status"],
            )
            db.session.add(cand)
            db.session.flush()

            best = 0.0
            for j in jobs:
                m_data = evaluate_candidate_for_job(cand, j)
                db.session.add(MatchResult(user_id=user.id, candidate_id=cand.id, job_id=j.id, **m_data))
                best = max(best, m_data["overall_score"])
            cand.top_match_score = best

        db.session.commit()
        log_activity(user.id, "Workspace Seeded", "Loaded 2 active jobs and 4 parsed candidates", "system")
        print("Seeded demo user recruiter@resumextracters.ai / DemoPass123!")
    else:
        print("Demo data already exists.")
