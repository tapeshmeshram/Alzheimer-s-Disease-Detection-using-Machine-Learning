"""
Core utility functions, path management, and module cross-mapping.
"""

import os
import random
import numpy as np
import json
from pathlib import Path
from typing import Dict, List, Any

# Root directory of the project
PROJECT_ROOT = Path(__file__).resolve().parent.parent

# Default Alzheimer's MRI dataset categories
DEFAULT_CLASSES: List[str] = [
    "Non_Demented",
    "Very_Mild_Demented",
    "Mild_Demented",
    "Moderate_Demented",
]

# Human-readable labels for UI presentation
CLASS_DISPLAY_NAMES: Dict[str, str] = {
    "Non_Demented": "Non-Demented (Normal Control)",
    "Very_Mild_Demented": "Very Mild Cognitive Impairment",
    "Mild_Demented": "Mild Dementia",
    "Moderate_Demented": "Moderate Dementia",
}

# Cross-module integration mapping
# Maps detected MRI dataset stage to general care/specialty recommendation
CARE_REQUIREMENT_MAPPING: Dict[str, Dict[str, Any]] = {
    "Non_Demented": {
        "recommended_specialty": "Neurology",
        "care_level": "Preventive & Baseline Neuro-Cognitive Checkup",
        "description": "Routine annual cognitive baseline evaluation, healthy brain lifestyle guidance, and preventive risk factor management.",
        "urgency": "Routine / Annual",
        "default_budget": 25000,
    },
    "Very_Mild_Demented": {
        "recommended_specialty": "Memory clinic",
        "care_level": "Comprehensive Neuropsychological Battery & Early Intervention",
        "description": "Specialized memory clinic assessment, biomarker correlation, lifestyle and cognitive rehabilitation therapy.",
        "urgency": "Recommended within 3-4 weeks",
        "default_budget": 45000,
    },
    "Mild_Demented": {
        "recommended_specialty": "Neurology",
        "care_level": "Multidisciplinary Dementia Care & Pharmacotherapy Plan",
        "description": "Consultation with dementia specialist neurologist, cholinesterase inhibitor review, safety evaluation, and caregiver counseling.",
        "urgency": "Recommended within 1-2 weeks",
        "default_budget": 60000,
    },
    "Moderate_Demented": {
        "recommended_specialty": "Geriatric care",
        "care_level": "Advanced Geriatric & Neuropsychiatric Support",
        "description": "Specialized memory care team, behavior symptom management, daytime structured engagement, and respite support planning.",
        "urgency": "Prompt Medical Review Needed",
        "default_budget": 75000,
    },
}


def set_seed(seed: int = 42) -> None:
    """Sets deterministic seeds across Python, NumPy, and optional frameworks."""
    random.seed(seed)
    os.environ["PYTHONHASHSEED"] = str(seed)
    np.random.seed(seed)
    try:
        import tensorflow as tf
        tf.random.set_seed(seed)
    except ImportError:
        pass


def get_model_paths() -> Dict[str, Path]:
    """Returns standardized filesystem paths for trained artifacts."""
    models_dir = PROJECT_ROOT / "models"
    models_dir.mkdir(parents=True, exist_ok=True)
    return {
        "cnn": models_dir / "cnn_feature_extractor.keras",
        "svm": models_dir / "svm_model.pkl",
        "scaler": models_dir / "scaler.pkl",
        "treatment_model": models_dir / "treatment_recommender.pkl",
        "classes": models_dir / "class_names.json",
        "db": PROJECT_ROOT / "data" / "users.db",
        "facilities_csv": PROJECT_ROOT / "data" / "treatment_facilities.csv",
    }


def save_json(data: Any, filepath: Path) -> None:
    """Saves structured data into formatted JSON."""
    filepath.parent.mkdir(parents=True, exist_ok=True)
    with open(filepath, "w", encoding="utf-8") as f:
        json.dump(data, f, indent=2)


def load_json(filepath: Path) -> Any:
    """Loads structured JSON file if it exists."""
    if not filepath.exists():
        return None
    with open(filepath, "r", encoding="utf-8") as f:
        return json.load(f)
