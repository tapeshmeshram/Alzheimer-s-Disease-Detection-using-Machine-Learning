"""
SVM Classifier Training & Inference Pipeline
Trains a Support Vector Classifier with RBF kernel and StandardScaler
on high-dimensional CNN feature vectors.
"""

from pathlib import Path
from typing import Dict, Any, Tuple, Optional, List
import numpy as np
import joblib
from sklearn.svm import SVC
from sklearn.preprocessing import StandardScaler
from sklearn.model_selection import GridSearchCV, StratifiedKFold


class AlzheimerSVMClassifier:
    """
    Hybrid classifier wrapper encapsulating:
    1. Feature standardization (StandardScaler: zero mean, unit variance)
    2. Support Vector Classification with Radial Basis Function (RBF) kernel
    3. Probability estimation using Platt scaling
    """

    def __init__(self, C: float = 10.0, gamma: str = "scale", class_weight: str = "balanced"):
        self.C = C
        self.gamma = gamma
        self.class_weight = class_weight
        self.scaler = StandardScaler()
        self.svm = SVC(
            C=self.C,
            kernel="rbf",
            gamma=self.gamma,
            class_weight=self.class_weight,
            probability=True,
            random_state=42,
        )
        self.is_trained = False

    def fit_with_tuning(
        self,
        X_train: np.ndarray,
        y_train: np.ndarray,
        cv_folds: int = 5,
        param_grid: Optional[Dict[str, List[Any]]] = None
    ) -> Dict[str, Any]:
        """
        Fits StandardScaler and tunes SVM hyperparameters (C and gamma)
        using stratified cross-validation.
        """
        # Step 1: Fit and transform training features
        X_scaled = self.scaler.fit_transform(X_train)

        if param_grid is None:
            param_grid = {
                "C": [0.1, 1.0, 10.0, 50.0],
                "gamma": ["scale", "auto", 0.01, 0.001],
            }

        cv = StratifiedKFold(n_splits=cv_folds, shuffle=True, random_state=42)
        grid_search = GridSearchCV(
            estimator=SVC(kernel="rbf", class_weight=self.class_weight, probability=True, random_state=42),
            param_grid=param_grid,
            cv=cv,
            scoring="f1_macro",
            n_jobs=-1,
            verbose=1,
        )

        print("Running SVM Hyperparameter Grid Search (C and gamma tuning)...")
        grid_search.fit(X_scaled, y_train)

        self.svm = grid_search.best_estimator_
        self.C = grid_search.best_params_["C"]
        self.gamma = grid_search.best_params_["gamma"]
        self.is_trained = True

        return {
            "best_params": grid_search.best_params_,
            "best_cv_score": float(grid_search.best_score_),
        }

    def fit(self, X_train: np.ndarray, y_train: np.ndarray) -> None:
        """Fits StandardScaler and standard SVC without hyperparameter grid search."""
        X_scaled = self.scaler.fit_transform(X_train)
        self.svm.fit(X_scaled, y_train)
        self.is_trained = True

    def predict(self, X: np.ndarray) -> np.ndarray:
        """Predicts class labels for raw CNN feature vector(s)."""
        if not self.is_trained:
            raise ValueError("SVM model has not been trained or loaded.")
        X_scaled = self.scaler.transform(X)
        return self.svm.predict(X_scaled)

    def predict_proba(self, X: np.ndarray) -> np.ndarray:
        """Calculates class calibrated probabilities using Platt scaling."""
        if not self.is_trained:
            raise ValueError("SVM model has not been trained or loaded.")
        X_scaled = self.scaler.transform(X)
        return self.svm.predict_proba(X_scaled)

    def save(self, svm_path: Path, scaler_path: Path) -> None:
        """Serializes trained SVM and scaler to disk."""
        svm_path.parent.mkdir(parents=True, exist_ok=True)
        scaler_path.parent.mkdir(parents=True, exist_ok=True)
        joblib.dump(self.svm, svm_path)
        joblib.dump(self.scaler, scaler_path)
        print(f"Saved SVM model to {svm_path} and Scaler to {scaler_path}")

    def load(self, svm_path: Path, scaler_path: Path) -> bool:
        """Loads serialized SVM and scaler from disk."""
        if not svm_path.exists() or not scaler_path.exists():
            return False
        self.svm = joblib.load(svm_path)
        self.scaler = joblib.load(scaler_path)
        self.is_trained = True
        return True
