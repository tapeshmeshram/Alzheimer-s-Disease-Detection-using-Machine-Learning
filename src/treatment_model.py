"""
ML-Based Treatment Facility Recommendation & Ranking Model
Uses Random Forest Regressor / Classifier trained on multidimensional preference
features (distance penalty, specialty alignment, budget compatibility ratio,
accreditation rating, and availability immediacy) to predict a continuous
Suitability Score (0 - 100%) for candidate healthcare facilities.
"""

from pathlib import Path
from typing import List, Dict, Any, Optional
import numpy as np
import pandas as pd
import joblib
from sklearn.ensemble import RandomForestRegressor
from sklearn.preprocessing import StandardScaler
from src.location import haversine_distance, resolve_coordinates

# Feature names used for model training and inference
FEATURE_NAMES: List[str] = [
    "haversine_distance_km",
    "distance_decay_score",
    "treatment_match_score",
    "budget_compatibility_ratio",
    "facility_rating_norm",
    "availability_score",
    "facility_type_alignment",
]


class TreatmentRecommendationEngine:
    """
    Supervised Machine Learning recommendation engine for ranking
    neurological and memory care facilities.
    """

    def __init__(self):
        self.model = RandomForestRegressor(
            n_estimators=100,
            max_depth=6,
            random_state=42,
        )
        self.scaler = StandardScaler()
        self.is_trained = False

    @staticmethod
    def _compute_treatment_match(facility_specialties: str, requested_requirement: str) -> float:
        """Computes semantic/token overlap between requested treatment and facility offerings."""
        req_tokens = set(requested_requirement.lower().replace(";", " ").split())
        fac_tokens = set(facility_specialties.lower().replace(";", " ").split())
        if not req_tokens:
            return 0.5
        overlap = len(req_tokens.intersection(fac_tokens))
        return min(1.0, 0.4 + (0.6 * (overlap / max(1, len(req_tokens)))) if overlap > 0 else 0.2)

    @staticmethod
    def _compute_availability_score(availability_text: str) -> float:
        """Encodes textual appointment latency into an ordinal scale [0.0 - 1.0]."""
        text = str(availability_text).lower()
        if "immediate" in text:
            return 1.0
        elif "1 day" in text:
            return 0.9
        elif "2 day" in text:
            return 0.8
        elif "3 day" in text:
            return 0.7
        elif "4 day" in text:
            return 0.6
        elif "5 day" in text:
            return 0.5
        elif "7 day" in text:
            return 0.4
        return 0.3

    @staticmethod
    def _compute_facility_type_score(facility_type: str, preferred_type: Optional[str]) -> float:
        """Evaluates match with user preference for facility level."""
        if not preferred_type or preferred_type == "Any / No Preference":
            return 0.85
        return 1.0 if preferred_type.lower() in facility_type.lower() else 0.4

    def extract_features(
        self,
        facility_row: pd.Series,
        user_lat: float,
        user_lon: float,
        requested_treatment: str,
        user_budget: float,
        preferred_facility_type: Optional[str] = None
    ) -> np.ndarray:
        """
        Extracts the 7 mathematical features for a single facility candidate.
        """
        dist_km = haversine_distance(
            user_lat, user_lon,
            float(facility_row["latitude"]), float(facility_row["longitude"])
        )

        # Distance decay score using exponential decay (half-life ~ 120km)
        dist_decay = float(np.exp(-dist_km / 120.0))

        # Treatment match score
        treatment_match = self._compute_treatment_match(
            str(facility_row["specialties"]), requested_treatment
        )

        # Budget compatibility ratio
        cost = float(facility_row["estimated_cost"])
        if user_budget > 0:
            # If cost <= budget, score is 1.0; if cost > budget, gracefully penalize
            budget_ratio = min(1.0, user_budget / max(cost, 1.0))
        else:
            budget_ratio = 0.5

        # Facility rating normalized [0.0 - 1.0] from [3.0 - 5.0]
        rating = float(facility_row.get("rating", 4.0))
        rating_norm = max(0.0, min(1.0, (rating - 3.0) / 2.0))

        # Availability latency score
        avail_score = self._compute_availability_score(facility_row.get("availability", ""))

        # Facility type alignment
        type_score = self._compute_facility_type_score(
            str(facility_row.get("facility_type", "")), preferred_facility_type
        )

        return np.array([
            dist_km,
            dist_decay,
            treatment_match,
            budget_ratio,
            rating_norm,
            avail_score,
            type_score,
        ], dtype=np.float32)

    def train_synthetic_benchmark(self, facilities_df: pd.DataFrame, n_samples: int = 1500) -> None:
        """
        Generates grounded synthetic training instances simulating diverse patient constraints
        and trains the Random Forest recommendation model.
        """
        np.random.seed(42)
        X_list = []
        y_list = []

        specialties_list = [
            "Neurology", "Memory clinic", "Geriatric care",
            "Psychiatric care", "Diagnostic imaging", "General hospital"
        ]
        facility_types = ["Specialized Center", "Tertiary Care", "General Hospital", "Teaching Hospital"]

        for _ in range(n_samples):
            # Sample random facility
            fac = facilities_df.sample(n=1).iloc[0]

            # Simulate synthetic patient query
            # User coordinates in proximity (mean ~ 150km offset)
            user_lat = float(fac["latitude"]) + np.random.normal(0, 1.2)
            user_lon = float(fac["longitude"]) + np.random.normal(0, 1.2)
            req_treatment = np.random.choice(specialties_list)
            budget = np.random.uniform(20000, 100000)
            pref_type = np.random.choice(["Any / No Preference"] + facility_types)

            feat = self.extract_features(
                fac, user_lat, user_lon, req_treatment, budget, pref_type
            )

            # Ground-truth mathematical utility function with realistic trade-offs:
            # - High weight on treatment match (0.35)
            # - Distance proximity (0.25)
            # - Budget affordability (0.15)
            # - Clinical quality / rating (0.15)
            # - Availability & facility type (0.10)
            utility = (
                0.35 * feat[2] +          # treatment match
                0.25 * feat[1] +          # distance decay
                0.15 * feat[3] +          # budget ratio
                0.15 * feat[4] +          # rating
                0.05 * feat[5] +          # availability
                0.05 * feat[6]            # type alignment
            ) * 100.0

            # Add minor Gaussian observation noise
            noisy_utility = np.clip(utility + np.random.normal(0, 2.5), 10.0, 99.0)

            X_list.append(feat)
            y_list.append(noisy_utility)

        X = np.array(X_list)
        y = np.array(y_list)

        X_scaled = self.scaler.fit_transform(X)
        self.model.fit(X_scaled, y)
        self.is_trained = True
        print(f"Trained Random Forest Treatment Recommender on {n_samples} benchmark query interactions.")

    def recommend(
        self,
        facilities_df: pd.DataFrame,
        user_location: str,
        treatment_requirement: str,
        budget: float,
        max_distance_km: float = 250.0,
        preferred_facility_type: Optional[str] = None,
        min_rating: float = 0.0,
        require_immediate_availability: bool = False
    ) -> List[Dict[str, Any]]:
        """
        Ranks candidate facilities using the trained ML model.
        Returns sorted list of dictionaries with suitability score, distance, and metadata.
        """
        user_lat, user_lon, resolved_name = resolve_coordinates(user_location)

        candidates = []
        feature_matrix = []

        for idx, row in facilities_df.iterrows():
            dist = haversine_distance(user_lat, user_lon, float(row["latitude"]), float(row["longitude"]))

            # Hard filter: Maximum acceptable distance
            if dist > max_distance_km:
                continue

            # Hard filter: Minimum rating
            if float(row.get("rating", 4.0)) < min_rating:
                continue

            # Hard filter: Availability preference
            if require_immediate_availability and "immediate" not in str(row.get("availability", "")).lower():
                continue

            feat = self.extract_features(
                row, user_lat, user_lon, treatment_requirement, budget, preferred_facility_type
            )

            candidates.append({
                "facility_id": row["facility_id"],
                "facility_name": row["facility_name"],
                "city": row["city"],
                "latitude": float(row["latitude"]),
                "longitude": float(row["longitude"]),
                "specialties": row["specialties"],
                "facility_type": row["facility_type"],
                "estimated_cost": float(row["estimated_cost"]),
                "rating": float(row["rating"]),
                "availability": row["availability"],
                "contact": row["contact"],
                "address": row["address"],
                "distance_km": dist,
                "treatment_match_pct": round(feat[2] * 100, 1),
                "budget_ratio": round(feat[3], 2),
            })
            feature_matrix.append(feat)

        if not candidates:
            return []

        # Predict ML suitability scores
        X_cands = np.array(feature_matrix)
        if self.is_trained:
            X_scaled = self.scaler.transform(X_cands)
            predicted_scores = self.model.predict(X_scaled)
        else:
            # Fallback heuristic if model unpickled/untrained
            predicted_scores = [
                (0.35 * f[2] + 0.25 * f[1] + 0.15 * f[3] + 0.15 * f[4] + 0.10 * f[5]) * 100
                for f in feature_matrix
            ]

        for cand, score in zip(candidates, predicted_scores):
            cand["suitability_score"] = round(float(np.clip(score, 5.0, 99.5)), 1)

        # Sort descending by ML suitability score
        ranked = sorted(candidates, key=lambda x: x["suitability_score"], reverse=True)
        for rank_num, item in enumerate(ranked, start=1):
            item["rank"] = rank_num

        return ranked

    def save(self, model_path: Path) -> None:
        """Saves model and scaler bundle."""
        model_path.parent.mkdir(parents=True, exist_ok=True)
        joblib.dump({"model": self.model, "scaler": self.scaler, "is_trained": self.is_trained}, model_path)

    def load(self, model_path: Path) -> bool:
        """Loads serialized model bundle."""
        if not model_path.exists():
            return False
        data = joblib.load(model_path)
        self.model = data["model"]
        self.scaler = data["scaler"]
        self.is_trained = data.get("is_trained", True)
        return True
