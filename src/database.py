"""
SQLite User Authentication & History Persistence Layer.
Implements password hashing (PBKDF2-HMAC-SHA256 with per-user salt),
session validation, and isolated user history tables.
"""

import sqlite3
import hashlib
import os
import secrets
from datetime import datetime
from pathlib import Path
from typing import Optional, Dict, Any, List

PROJECT_ROOT = Path(__file__).resolve().parent.parent
DB_PATH = PROJECT_ROOT / "data" / "users.db"


def get_db_connection() -> sqlite3.Connection:
    """Returns connection with row factory enabled."""
    DB_PATH.parent.mkdir(parents=True, exist_ok=True)
    conn = sqlite3.connect(str(DB_PATH))
    conn.row_factory = sqlite3.Row
    return conn


def init_db() -> None:
    """Initializes schema for users, prediction history, and search history."""
    conn = get_db_connection()
    cursor = conn.cursor()

    # Users table
    cursor.execute("""
    CREATE TABLE IF NOT EXISTS users (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        name TEXT NOT NULL,
        email TEXT UNIQUE NOT NULL,
        phone TEXT,
        salt TEXT NOT NULL,
        password_hash TEXT NOT NULL,
        created_at TEXT NOT NULL
    )
    """)

    # Prediction history table
    cursor.execute("""
    CREATE TABLE IF NOT EXISTS prediction_history (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        user_id INTEGER NOT NULL,
        prediction TEXT NOT NULL,
        confidence REAL,
        prediction_date TEXT NOT NULL,
        MRI_filename TEXT NOT NULL,
        model_version TEXT NOT NULL,
        FOREIGN KEY (user_id) REFERENCES users (id)
    )
    """)

    # Treatment search history table
    cursor.execute("""
    CREATE TABLE IF NOT EXISTS treatment_search_history (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        user_id INTEGER NOT NULL,
        treatment_requirement TEXT NOT NULL,
        budget REAL NOT NULL,
        location TEXT NOT NULL,
        top_facility TEXT,
        suitability_score REAL,
        search_date TEXT NOT NULL,
        FOREIGN KEY (user_id) REFERENCES users (id)
    )
    """)

    conn.commit()
    conn.close()


def hash_password(password: str, salt: Optional[str] = None) -> tuple[str, str]:
    """Generates cryptographic PBKDF2 hash using SHA-256 and 100,000 iterations."""
    if not salt:
        salt = secrets.token_hex(16)
    pwd_bytes = password.encode("utf-8")
    salt_bytes = salt.encode("utf-8")
    key = hashlib.pbkdf2_hmac("sha256", pwd_bytes, salt_bytes, 100000)
    return key.hex(), salt


def register_user(name: str, email: str, password: str, phone: str = "") -> Dict[str, Any]:
    """
    Registers a new user with email uniqueness check and password hashing.
    Returns dictionary with status and message.
    """
    email = email.strip().lower()
    name = name.strip()
    if not email or "@" not in email:
        return {"success": False, "error": "Invalid email address format."}
    if len(password) < 6:
        return {"success": False, "error": "Password must be at least 6 characters."}

    conn = get_db_connection()
    cursor = conn.cursor()

    cursor.execute("SELECT id FROM users WHERE email = ?", (email,))
    if cursor.fetchone():
        conn.close()
        return {"success": False, "error": "An account with this email already exists."}

    pwd_hash, salt = hash_password(password)
    created_at = datetime.utcnow().isoformat()

    cursor.execute(
        "INSERT INTO users (name, email, phone, salt, password_hash, created_at) VALUES (?, ?, ?, ?, ?, ?)",
        (name, email, phone.strip(), salt, pwd_hash, created_at)
    )
    conn.commit()
    user_id = cursor.lastrowid
    conn.close()

    return {
        "success": True,
        "user": {
            "id": user_id,
            "name": name,
            "email": email,
            "phone": phone,
            "created_at": created_at,
        }
    }


def authenticate_user(email: str, password: str) -> Optional[Dict[str, Any]]:
    """Authenticates credentials and returns user profile if valid."""
    email = email.strip().lower()
    conn = get_db_connection()
    cursor = conn.cursor()

    cursor.execute("SELECT * FROM users WHERE email = ?", (email,))
    row = cursor.fetchone()
    conn.close()

    if not row:
        return None

    expected_hash, _ = hash_password(password, row["salt"])
    if secrets.compare_digest(expected_hash, row["password_hash"]):
        return {
            "id": row["id"],
            "name": row["name"],
            "email": row["email"],
            "phone": row["phone"],
            "created_at": row["created_at"],
        }
    return None


def save_prediction(user_id: int, prediction: str, confidence: float, filename: str, model_version: str = "CNN-SVM-v1.0") -> int:
    """Saves MRI classification result for authenticated user."""
    conn = get_db_connection()
    cursor = conn.cursor()
    now = datetime.utcnow().strftime("%Y-%m-%d %H:%M:%S UTC")

    cursor.execute("""
    INSERT INTO prediction_history (user_id, prediction, confidence, prediction_date, MRI_filename, model_version)
    VALUES (?, ?, ?, ?, ?, ?)
    """, (user_id, prediction, round(confidence, 4), now, filename, model_version))

    conn.commit()
    pred_id = cursor.lastrowid
    conn.close()
    return pred_id


def get_user_predictions(user_id: int) -> List[Dict[str, Any]]:
    """Retrieves prediction history strictly filtered by user_id."""
    conn = get_db_connection()
    cursor = conn.cursor()
    cursor.execute("""
    SELECT id, prediction, confidence, prediction_date, MRI_filename, model_version
    FROM prediction_history
    WHERE user_id = ?
    ORDER BY id DESC
    """, (user_id,))
    rows = cursor.fetchall()
    conn.close()
    return [dict(r) for r in rows]


def save_treatment_search(user_id: int, requirement: str, budget: float, location: str, top_facility: str, score: float) -> int:
    """Saves treatment search history for authenticated user."""
    conn = get_db_connection()
    cursor = conn.cursor()
    now = datetime.utcnow().strftime("%Y-%m-%d %H:%M:%S UTC")

    cursor.execute("""
    INSERT INTO treatment_search_history (user_id, treatment_requirement, budget, location, top_facility, suitability_score, search_date)
    VALUES (?, ?, ?, ?, ?, ?, ?)
    """, (user_id, requirement, float(budget), location, top_facility, round(score, 4), now))

    conn.commit()
    search_id = cursor.lastrowid
    conn.close()
    return search_id


def get_user_treatment_searches(user_id: int) -> List[Dict[str, Any]]:
    """Retrieves treatment search history strictly filtered by user_id."""
    conn = get_db_connection()
    cursor = conn.cursor()
    cursor.execute("""
    SELECT id, treatment_requirement, budget, location, top_facility, suitability_score, search_date
    FROM treatment_search_history
    WHERE user_id = ?
    ORDER BY id DESC
    """, (user_id,))
    rows = cursor.fetchall()
    conn.close()
    return [dict(r) for r in rows]


# Initialize schema on module load
init_db()
