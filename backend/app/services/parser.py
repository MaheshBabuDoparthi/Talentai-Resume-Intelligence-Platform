import os
import re
import fitz  # PyMuPDF
import docx

SKILL_TAXONOMY = [
    "Python", "JavaScript", "TypeScript", "React", "Next.js", "Vue", "Angular", "Node.js",
    "Flask", "Django", "FastAPI", "Java", "Spring Boot", "Go", "Rust", "C++", "C#", ".NET",
    "SQL", "PostgreSQL", "MySQL", "MongoDB", "Redis", "GraphQL", "REST API",
    "AWS", "GCP", "Azure", "Docker", "Kubernetes", "Terraform", "CI/CD", "Git", "Linux",
    "Machine Learning", "Deep Learning", "PyTorch", "TensorFlow", "Scikit-learn", "NLP",
    "LLM", "LangChain", "OpenAI", "Data Analysis", "Pandas", "NumPy", "Spark", "Kafka",
    "Tailwind CSS", "HTML", "CSS", "Figma", "UI/UX", "System Design", "Microservices",
    "Agile", "Scrum", "Product Management", "Tableau", "Power BI", "Cybersecurity"
]

DEGREE_KEYWORDS = [
    "Ph.D", "PhD", "Doctorate", "Master of Science", "M.S.", "MSc", "MBA", "Master's",
    "Bachelor of Science", "B.S.", "BSc", "Bachelor of Engineering", "B.E.", "B.Tech",
    "Bachelor's", "Associate Degree"
]

CERT_KEYWORDS = [
    "AWS Certified", "Solutions Architect", "CKA", "CKAD", "PMP", "CISSP",
    "Google Cloud Certified", "Azure Fundamentals", "Scrum Master", "CSM", "TensorFlow Developer"
]


def extract_text_from_file(filepath: str) -> str:
    ext = os.path.splitext(filepath)[1].lower()
    if ext == ".pdf":
        text_parts = []
        with fitz.open(filepath) as doc:
            for page in doc:
                text_parts.append(page.get_text("text"))
        return "\n".join(text_parts).strip()
    elif ext == ".docx":
        document = docx.Document(filepath)
        paragraphs = [p.text for p in document.paragraphs if p.text.strip()]
        for table in document.tables:
            for row in table.rows:
                row_text = " | ".join(cell.text.strip() for cell in row.cells if cell.text.strip())
                if row_text:
                    paragraphs.append(row_text)
        return "\n".join(paragraphs).strip()
    else:
        with open(filepath, "r", encoding="utf-8", errors="ignore") as f:
            return f.read().strip()


def parse_resume_text(raw_text: str, fallback_filename: str = "Candidate") -> dict:
    lines = [line.strip() for line in raw_text.splitlines() if line.strip()]

    # Candidate Name heuristic (first non-header line without digits/@)
    name = os.path.splitext(fallback_filename)[0].replace("_", " ").replace("-", " ").title()
    for line in lines[:5]:
        if len(line.split()) in (2, 3, 4) and "@" not in line and not re.search(r"\d", line):
            if line.lower() not in {"resume", "curriculum vitae", "cv", "profile"}:
                name = line.title()
                break

    # Email
    email_match = re.search(r"[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}", raw_text)
    email = email_match.group(0) if email_match else ""

    # Phone
    phone_match = re.search(r"(\+?\d{1,3}[\s.-]?)?(\(?\d{3}\)?[\s.-]?)\d{3}[\s.-]?\d{4}", raw_text)
    phone = phone_match.group(0).strip() if phone_match else ""

    # Skills
    lower_text = raw_text.lower()
    detected_skills = []
    for skill in SKILL_TAXONOMY:
        pattern = r"(?<![a-zA-Z0-9])" + re.escape(skill.lower()) + r"(?![a-zA-Z0-9])"
        if re.search(pattern, lower_text):
            detected_skills.append(skill)

    # Years of experience
    exp_matches = re.findall(r"(\d{1,2})\+?\s*(?:years|yrs)\s*(?:of)?\s*(?:experience|exp)?", lower_text)
    if exp_matches:
        years_exp = float(max(int(x) for x in exp_matches if int(x) < 45))
    else:
        year_tokens = [int(y) for y in re.findall(r"\b(20\d{2})\b", raw_text)]
        if len(year_tokens) >= 2:
            span = max(year_tokens) - min(year_tokens)
            years_exp = float(min(max(span, 1), 30))
        else:
            years_exp = 2.0

    # Education
    education = []
    for line in lines:
        if any(deg.lower() in line.lower() for deg in DEGREE_KEYWORDS):
            education.append(line[:140])
    education = list(dict.fromkeys(education))[:4]

    # Certifications
    certifications = []
    for line in lines:
        if any(cert.lower() in line.lower() for cert in CERT_KEYWORDS):
            certifications.append(line[:120])
    certifications = list(dict.fromkeys(certifications))[:4]

    # Previous Companies & Experience snippets
    companies = []
    work_experience = []
    company_patterns = re.findall(
        r"(?:at|@|\|)\s*([A-Z][A-Za-z0-9&., ]{2,35}(?:Inc|LLC|Corp|Technologies|Labs|Systems|AI|Studio|Group)?)",
        raw_text
    )
    for comp in company_patterns:
        cleaned = comp.strip(" .,|")
        if len(cleaned) > 2 and cleaned not in companies:
            companies.append(cleaned)

    for line in lines:
        if re.search(r"(Engineer|Developer|Architect|Manager|Analyst|Lead|Scientist|Designer)", line, re.I) and len(line) < 130:
            work_experience.append(line)

    return {
        "full_name": name,
        "email": email,
        "phone": phone,
        "skills": detected_skills if detected_skills else ["Communication", "Problem Solving"],
        "education": education if education else ["Degree details not explicitly formatted"],
        "work_experience": list(dict.fromkeys(work_experience))[:5],
        "years_of_experience": years_exp,
        "certifications": certifications,
        "previous_companies": companies[:5],
    }
