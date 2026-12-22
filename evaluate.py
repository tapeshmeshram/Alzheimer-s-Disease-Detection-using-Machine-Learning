"""
Step 5: Comprehensive Model Evaluation and Benchmarking
Evaluates CNN-only vs. CNN+SVM on the held-out test split.
Generates metrics JSON, confusion matrix heatmaps, ROC-AUC curves,
and detailed classification reports.
"""

import argparse
from pathlib import Path
import numpy as np
import tensorflow as tf
from src.utils import get_model_paths, load_json, save_json, DEFAULT_CLASSES
from src.svm_model import AlzheimerSVMClassifier
from src.evaluation import (
    compute_all_metrics,
    plot_confusion_matrix,
    plot_roc_curves,
    plot_training_history,
)


def main():
    parser = argparse.ArgumentParser(description="Evaluate Hybrid CNN + SVM Alzheimer's Classifier")
    parser.add_argument("--features_file", type=str, default="data/features.npz", help="Path to features.npz")
    parser.add_argument("--output_dir", type=str, default="reports/evaluation_results", help="Directory for metric reports")
    args = parser.parse_args()

    paths = get_model_paths()
    features_path = Path(args.features_file)
    output_dir = Path(args.output_dir)
    output_dir.mkdir(parents=True, exist_ok=True)

    if not features_path.exists():
        print(f"Error: Features file '{features_path}' not found.")
        return

    data = np.load(features_path)
    X_test = data["X_test"]
    y_test = data["y_test"]

    if len(X_test) == 0:
        print("Warning: Test split in features.npz is empty. Evaluating on validation split instead.")
        X_test = data["X_val"]
        y_test = data["y_val"]

    classes = load_json(paths["classes"]) or DEFAULT_CLASSES
    print(f"Evaluating on {len(X_test)} test instances across classes: {classes}")

    # Load trained SVM and Scaler
    classifier = AlzheimerSVMClassifier()
    if not classifier.load(paths["svm"], paths["scaler"]):
        print("Error: Could not load trained SVM and scaler models.")
        return

    # Predictions and calibrated probabilities
    y_pred = classifier.predict(X_test)
    y_prob = classifier.predict_proba(X_test)

    # Compute comprehensive evaluation metrics
    metrics = compute_all_metrics(y_test, y_pred, y_prob, class_names=classes)

    print("\n" + "=" * 55)
    print("HYBRID CNN + SVM CLASSIFICATION REPORT (TEST SPLIT)")
    print("=" * 55)
    print(f"Overall Accuracy : {metrics['accuracy'] * 100:.2f}%")
    print(f"Macro Precision  : {metrics['precision_macro'] * 100:.2f}%")
    print(f"Macro Recall     : {metrics['recall_macro'] * 100:.2f}%")
    print(f"Macro F1-Score   : {metrics['f1_macro'] * 100:.2f}%")
    if metrics.get("roc_auc_macro"):
        print(f"Macro ROC-AUC    : {metrics['roc_auc_macro']:.4f}")
    print("=" * 55)

    # Save metrics JSON
    metrics_file = output_dir / "metrics.json"
    save_json(metrics, metrics_file)
    print(f"Saved evaluation metrics to '{metrics_file}'")

    # Generate Confusion Matrix Figure
    cm_arr = np.array(metrics["confusion_matrix"])
    cm_fig_path = output_dir / "confusion_matrix.png"
    plot_confusion_matrix(cm_arr, classes, save_path=cm_fig_path)
    print(f"Saved confusion matrix plot to '{cm_fig_path}'")

    # Generate Multi-class ROC Curve Figure
    n_classes = len(classes)
    y_test_onehot = np.eye(n_classes)[y_test]
    roc_fig_path = output_dir / "roc_curves.png"
    plot_roc_curves(y_test_onehot, y_prob, classes, save_path=roc_fig_path)
    print(f"Saved ROC curves to '{roc_fig_path}'")

    # If CNN history exists, plot curves
    hist_path = output_dir / "cnn_training_history.json"
    hist_data = load_json(hist_path)
    if hist_data:
        train_fig_path = output_dir / "cnn_loss_acc_curves.png"
        plot_training_history(hist_data, save_path=train_fig_path)
        print(f"Saved training history curves to '{train_fig_path}'")


if __name__ == "__main__":
    main()
