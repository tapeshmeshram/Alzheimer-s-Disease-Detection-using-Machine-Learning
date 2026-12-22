"""
Step 3: Train Support Vector Machine (SVM) Classifier
Trains the RBF-kernel SVM on standardized CNN feature vectors.
Performs stratified cross-validation and hyperparameter tuning for C and gamma.
Saves the trained SVM and StandardScaler.
"""

import argparse
from pathlib import Path
import numpy as np
from src.utils import set_seed, get_model_paths
from src.svm_model import AlzheimerSVMClassifier


def main():
    parser = argparse.ArgumentParser(description="Train RBF-Kernel SVM on CNN Feature Vectors")
    parser.add_argument("--features_file", type=str, default="data/features.npz", help="Path to features.npz")
    parser.add_argument("--tune_hyperparams", action="store_true", default=True, help="Enable GridSearch CV tuning")
    args = parser.parse_args()

    set_seed(42)
    paths = get_model_paths()
    features_path = Path(args.features_file)

    if not features_path.exists():
        print(f"Error: Features file '{features_path}' not found. Please run 'extract_features.py' first.")
        return

    print(f"Loading extracted CNN feature matrices from '{features_path}'...")
    data = np.load(features_path)
    X_train = data["X_train"]
    y_train = data["y_train"]

    if len(X_train) == 0:
        print("Error: X_train is empty. Please verify your dataset directory and extraction step.")
        return

    print(f"Training instances: {X_train.shape[0]}, Feature dimensionality: {X_train.shape[1]}")

    classifier = AlzheimerSVMClassifier(class_weight="balanced")

    if args.tune_hyperparams:
        print("\nStarting Hyperparameter Tuning (C and gamma) with 5-Fold Stratified Cross-Validation...")
        tuning_results = classifier.fit_with_tuning(X_train, y_train, cv_folds=5)
        print(f"Optimal Parameters: {tuning_results['best_params']}")
        print(f"Best Macro-F1 CV Score: {tuning_results['best_cv_score']:.4f}")
    else:
        print("\nFitting SVM with standard baseline hyperparameters (C=10.0, gamma='scale')...")
        classifier.fit(X_train, y_train)

    # Save trained artifacts
    classifier.save(paths["svm"], paths["scaler"])
    print(f"\nSuccessfully saved trained SVM to '{paths['svm']}' and Scaler to '{paths['scaler']}'.")


if __name__ == "__main__":
    main()
