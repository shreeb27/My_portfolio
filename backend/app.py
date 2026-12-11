"""Flask API for the portfolio: contact form, editable site content and admin endpoints."""
import hmac
import json
import os
import re
import secrets
import smtplib
import threading
import time
import uuid
from datetime import datetime, timezone
from email.message import EmailMessage
from functools import wraps
from pathlib import Path

from dotenv import load_dotenv
from flask import Flask, jsonify, request, send_from_directory
from flask_cors import CORS
from flask_sqlalchemy import SQLAlchemy
from itsdangerous import BadSignature, SignatureExpired, URLSafeTimedSerializer
from werkzeug.utils import secure_filename

load_dotenv()

BASE_DIR = Path(__file__).resolve().parent
UPLOAD_DIR = Path(os.getenv("UPLOAD_DIR") or BASE_DIR / "uploads")
UPLOAD_DIR.mkdir(parents=True, exist_ok=True)
ALLOWED_UPLOADS = {"png", "jpg", "jpeg", "webp", "gif", "pdf"}

app = Flask(__name__)
app.config["SQLALCHEMY_DATABASE_URI"] = os.getenv("DATABASE_URL", "sqlite:///portfolio.db")  # sqlite = quick local fallback
app.config["SQLALCHEMY_ENGINE_OPTIONS"] = {"pool_pre_ping": True, "pool_recycle": 280}
app.config["MAX_CONTENT_LENGTH"] = 6 * 1024 * 1024  # uploads up to 6 MB

origins = [o.strip() for o in os.getenv("CORS_ORIGINS", "http://localhost:5173").split(",") if o.strip()]
CORS(app, resources={r"/api/*": {"origins": origins}, r"/uploads/*": {"origins": origins}})
db = SQLAlchemy(app)

# If SECRET_KEY is not set, admin sessions are invalidated whenever the server restarts.
serializer = URLSafeTimedSerializer(os.getenv("SECRET_KEY") or secrets.token_hex(32), salt="portfolio-admin")
TOKEN_MAX_AGE = 12 * 3600
FAILED_LOGINS = {}  # ip -> [timestamps]

EMAIL_RE = re.compile(r"^[^\s@]+@[^\s@]+\.[^\s@]{2,}$")
# Editable site sections and the JSON type each must have.
SECTIONS = {"profile": dict, "skills": list, "projects": list, "education": list, "certifications": list, "achievements": list}


# ----------------------------------------------------------------------------- models
class ContactMessage(db.Model):
    __tablename__ = "contact_messages"
    id = db.Column(db.Integer, primary_key=True)
    name = db.Column(db.String(100), nullable=False)
    email = db.Column(db.String(255), nullable=False)
    subject = db.Column(db.String(200), nullable=False)
    message = db.Column(db.Text, nullable=False)
    created_at = db.Column(db.DateTime, nullable=False, default=lambda: datetime.now(timezone.utc))

    def to_dict(self):
        return {
            "id": self.id, "name": self.name, "email": self.email, "subject": self.subject,
            "message": self.message, "created_at": self.created_at.isoformat(),
        }


class SiteContent(db.Model):
    """One row per editable section; `data` holds that section as JSON."""
    __tablename__ = "site_content"
    section = db.Column(db.String(50), primary_key=True)
    data = db.Column(db.Text(length=1_000_000), nullable=False)  # becomes MEDIUMTEXT on MySQL
    updated_at = db.Column(db.DateTime, nullable=False, default=lambda: datetime.now(timezone.utc))


# ----------------------------------------------------------------------------- helpers
def validate(data):
    errors = {}
    name = str(data.get("name", "")).strip()
    email = str(data.get("email", "")).strip()
    subject = str(data.get("subject", "")).strip()
    message = str(data.get("message", "")).strip()
    if not 2 <= len(name) <= 100:
        errors["name"] = "Please enter your name (2-100 characters)."
    if not EMAIL_RE.match(email) or len(email) > 255:
        errors["email"] = "Please enter a valid email address."
    if not 3 <= len(subject) <= 200:
        errors["subject"] = "Subject must be 3-200 characters."
    if not 10 <= len(message) <= 2000:
        errors["message"] = "Message must be 10-2000 characters."
    return errors, {"name": name, "email": email, "subject": subject, "message": message}


def notify_by_email(m):
    """Optional email notification; runs in a background thread and never breaks the request."""
    host, to = os.getenv("SMTP_HOST"), os.getenv("NOTIFY_TO")
    if not host or not to:
        return

    def send():
        try:
            msg = EmailMessage()
            msg["Subject"] = f"[Portfolio] {m['subject']}"
            msg["From"] = os.getenv("SMTP_USER", to)
            msg["To"] = to
            msg["Reply-To"] = m["email"]
            msg.set_content(f"From: {m['name']} <{m['email']}>\n\n{m['message']}")
            with smtplib.SMTP(host, int(os.getenv("SMTP_PORT", "587")), timeout=10) as s:
                s.starttls()
                s.login(os.getenv("SMTP_USER", ""), os.getenv("SMTP_PASSWORD", ""))
                s.send_message(msg)
        except Exception as exc:  # noqa: BLE001
            app.logger.warning("Email notification failed: %s", exc)

    threading.Thread(target=send, daemon=True).start()


def admin_required(fn):
    @wraps(fn)
    def wrapper(*args, **kwargs):
        header = request.headers.get("Authorization", "")
        token = header[7:] if header.startswith("Bearer ") else ""
        try:
            serializer.loads(token, max_age=TOKEN_MAX_AGE)
        except (BadSignature, SignatureExpired):
            return jsonify(message="Please log in again."), 401
        return fn(*args, **kwargs)

    return wrapper


def all_content():
    out = {}
    for row in SiteContent.query.all():
        try:
            out[row.section] = json.loads(row.data)
        except ValueError:
            continue
    return out


# ----------------------------------------------------------------------------- public routes
@app.get("/api/health")
def health():
    return jsonify(status="ok")


@app.get("/api/content")
def public_content():
    resp = jsonify(all_content())
    resp.headers["Cache-Control"] = "no-cache"
    return resp


@app.get("/uploads/<path:name>")
def uploaded_file(name):
    return send_from_directory(UPLOAD_DIR, name)


@app.post("/api/contact")
def contact():
    if request.content_length and request.content_length > 16 * 1024:
        return jsonify(message="Request too large."), 413
    data = request.get_json(silent=True) or {}
    if data.get("website"):  # honeypot filled in -> pretend success, store nothing
        return jsonify(message="Message sent."), 201
    errors, clean = validate(data)
    if errors:
        return jsonify(message="Please fix the highlighted fields.", errors=errors), 400
    try:
        db.session.add(ContactMessage(**clean))
        db.session.commit()
    except Exception:  # noqa: BLE001
        db.session.rollback()
        app.logger.exception("Could not save message")
        return jsonify(message="Server error while saving your message."), 500
    notify_by_email(clean)
    return jsonify(message="Message sent."), 201


# ----------------------------------------------------------------------------- admin routes
@app.post("/api/admin/login")
def admin_login():
    password = os.getenv("ADMIN_PASSWORD", "")
    if not password:
        return jsonify(message="Admin is disabled. Set ADMIN_PASSWORD in backend/.env and restart."), 503
    ip = request.remote_addr or "unknown"
    now = time.time()
    FAILED_LOGINS[ip] = [t for t in FAILED_LOGINS.get(ip, []) if now - t < 900]
    if len(FAILED_LOGINS[ip]) >= 5:
        return jsonify(message="Too many attempts. Try again in 15 minutes."), 429
    given = str((request.get_json(silent=True) or {}).get("password", ""))
    if not hmac.compare_digest(given.encode(), password.encode()):
        FAILED_LOGINS[ip].append(now)
        return jsonify(message="Incorrect password."), 401
    return jsonify(token=serializer.dumps({"admin": True}))


@app.get("/api/admin/content")
@admin_required
def admin_content():
    return jsonify(all_content())


@app.put("/api/admin/content/<section>")
@admin_required
def admin_save_content(section):
    expected = SECTIONS.get(section)
    if expected is None:
        return jsonify(message="Unknown section."), 404
    payload = request.get_json(silent=True)
    if not isinstance(payload, expected):
        return jsonify(message=f"Expected a JSON {expected.__name__}."), 400
    raw = json.dumps(payload, ensure_ascii=False)
    if len(raw) > 200_000:
        return jsonify(message="Content is too large."), 413
    row = db.session.get(SiteContent, section)
    if row:
        row.data, row.updated_at = raw, datetime.now(timezone.utc)
    else:
        db.session.add(SiteContent(section=section, data=raw))
    db.session.commit()
    return jsonify(message="Saved.")


@app.delete("/api/admin/content/<section>")
@admin_required
def admin_reset_content(section):
    """Delete the saved version so the site falls back to the defaults in frontend/src/data."""
    row = db.session.get(SiteContent, section)
    if row:
        db.session.delete(row)
        db.session.commit()
    return jsonify(message="Reset to defaults.")


@app.post("/api/admin/upload")
@admin_required
def admin_upload():
    f = request.files.get("file")
    if not f or not f.filename:
        return jsonify(message="No file received."), 400
    ext = f.filename.rsplit(".", 1)[-1].lower() if "." in f.filename else ""
    if ext not in ALLOWED_UPLOADS:
        return jsonify(message="Allowed types: " + ", ".join(sorted(ALLOWED_UPLOADS))), 400
    base = secure_filename(f.filename) or f"file.{ext}"
    name = f"{uuid.uuid4().hex[:10]}_{base}"
    f.save(UPLOAD_DIR / name)
    return jsonify(url=f"/uploads/{name}"), 201


@app.get("/api/admin/messages")
@admin_required
def admin_messages():
    rows = ContactMessage.query.order_by(ContactMessage.created_at.desc()).limit(300).all()
    return jsonify([r.to_dict() for r in rows])


@app.delete("/api/admin/messages/<int:message_id>")
@admin_required
def admin_delete_message(message_id):
    row = db.session.get(ContactMessage, message_id)
    if row:
        db.session.delete(row)
        db.session.commit()
    return jsonify(message="Deleted.")


@app.errorhandler(413)
def too_large(_):
    return jsonify(message="File is too large (max 6 MB)."), 413


with app.app_context():
    db.create_all()  # creates any missing tables, including site_content

if __name__ == "__main__":
    app.run(debug=True, port=5000)
