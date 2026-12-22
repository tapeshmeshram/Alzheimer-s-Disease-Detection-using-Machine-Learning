"""
Model Evaluation and Metrics Visualization Module
Generates Confusion Matrix, Classification Report, ROC-AUC Curves,
and Comparative Performance Benchmarks (CNN Softmax vs. CNN+SVM).
"""

from pathlib import Path
from typing import Dict, Any, List, Optional
import numpy as np
import matplotlib
matplotlib.use("Agg")  # Non-interactive backend for headless execution and file exports
import matplotlib.pyplot as plt
import seaborn as sns
from sklearn.metrics import (
    accuracy_score,
    precision_score,
    recall_score,
    f1_score,
    confusion_matrix,
    classification_report,
    roc_auc_score,
    roc_curve,
    auc,
)


def compute_all_metrics(
    y_true: np.ndarray,
    y_pred: np.ndarray,
    y_prob: Optional[np.ndarray] = None,
    class_names: Optional[List[str]] = None
) -> Dict[str, Any]:
    """
    Computes rigorous classification metrics from test labels and predictions.
    """
    if class_names is None:
        class_names = ["Non_Demented", "Very_Mild_Demented", "Mild_Demented", "Moderate_Demented"]

    acc = float(accuracy_score(y_true, y_pred))
    prec_macro = float(precision_score(y_true, y_pred, average="macro", zero_division=0))
    rec_macro = float(recall_score(y_true, y_pred, average="macro", zero_division=0))
    f1_macro = float(f1_score(y_true, y_pred, average="macro", zero_division=0))

    cm = confusion_matrix(y_true, y_pred).tolist()
    report = classification_report(y_true, y_pred, target_names=class_names, output_dict=True, zero_division=0)

    results = {
        "accuracy": round(acc, 4),
        "precision_macro": round(prec_macro, 4),
        "recall_macro": round(rec_macro, 4),
        "f1_macro": round(f1_macro, 4),
        "confusion_matrix": cm,
        "classification_report": report,
        "class_names": class_names,
    }

    if y_prob is not None and len(np.unique(y_true)) > 1:
        try:
            auc_score = float(roc_auc_score(y_true, y_prob, multi_class="ovr", average="macro"))
            results["roc_auc_macro"] = round(auc_score, 4)
        except Exception:
            results["roc_auc_macro"] = None

    return results


def plot_confusion_matrix(
    cm: np.ndarray,
    class_names: List[str],
    save_path: Optional[Path] = None,
    title: str = "Confusion Matrix: CNN + SVM Classifier"
) -> plt.Figure:
    """Plots formatted heatmap confusion matrix with absolute counts and percentages."""
    fig, ax = plt.subplots(figsize=(7, 6))
    cm_norm = cm.astype("float") / (cm.sum(axis=1)[:, np.newaxis] + 1e-10)

    # Format annotations with both count and row-percentage
    annot = np.empty_like(cm).astype(str)
    nrows, ncols = cm.shape
    for i in range(nrows):
        for j in range(ncols):
            annot[i, j] = f"{cm[i, j]}\n({cm_norm[i, j]*100:.1f}%)"

    sns.heatmap(
        cm_norm,
        annot=annot,
        fmt="",
        cmap="Blues",
        xticklabels=[c.replace("_", " ") for c in class_names],
        yticklabels=[c.replace("_", " ") for c in class_names],
        cbar=True,
        ax=ax,
    )
    ax.set_title(title, fontsize=13, fontweight="bold", pad=12)
    ax.set_ylabel("True Dataset Class", fontsize=11, fontweight="semibold")
    ax.set_xlabel("Predicted Class (SVM)", fontsize=11, fontweight="semibold")
    plt.xticks(rotation=20, ha="right")
    plt.yticks(rotation=0)
    plt.tight_layout()

    if save_path:
        save_path.parent.mkdir(parents=True, exist_ok=True)
        fig.savefig(str(save_path), dpi=300, bbox_inches="tight")
    return fig


def plot_roc_curves(
    y_true_onehot: np.ndarray,
    y_prob: np.ndarray,
    class_names: List[str],
    save_path: Optional[Path] = None
) -> plt.Figure:
    """Plots One-vs-Rest (OvR) ROC curves for each Alzheimer's class."""
    fig, ax = plt.subplots(figsize=(8, 6))
    n_classes = len(class_names)
    colors = ["#2563eb", "#16a34a", "#d97706", "#dc2626"]

    for i in range(n_classes):
        fpr, tpr, _ = roc_curve(y_true_onehot[:, i], y_prob[:, i])
        roc_auc = auc(fpr, tpr)
        display_label = class_names[i].replace("_", " ")
        ax.plot(fpr, tpr, color=colors[i % len(colors)], lw=2, label=f"{display_label} (AUC = {roc_auc:.3f})")

    ax.plot([0, 1], [0, 1], "k--", lw=1.5, alpha=0.6, label="Chance Level (AUC = 0.500)")
    ax.set_xlim([0.0, 1.0])
    ax.set_ylim([0.0, 1.05])
    ax.set_xlabel("False Positive Rate (1 - Specificity)", fontsize=11)
    ax.set_ylabel("True Positive Rate (Sensitivity)", fontsize=11)
    ax.set_title("Multi-Class ROC Curves (OvR) — CNN + SVM Classifier", fontsize=13, fontweight="bold")
    ax.legend(loc="lower right", frameon=True, fontsize=10)
    ax.grid(True, linestyle=":", alpha=0.6)
    plt.tight_layout()

    if save_path:
        save_path.parent.mkdir(parents=True, exist_ok=True)
        fig.savefig(str(save_path), dpi=300, bbox_inches="tight")
    return fig


def plot_training_history(history: Dict[str, List[float]], save_path: Optional[Path] = None) -> plt.Figure:
    """Plots CNN training and validation accuracy and cross-entropy loss over epochs."""
    fig, (ax1, ax2) = plt.subplots(1, 2, figsize=(12, 4.5))

    epochs = range(1, len(history["loss"]) + 1)

    # Loss plot
    ax1.plot(epochs, history["loss"], "b-o", label="Training Loss", markersize=4)
    if "val_loss" in history:
        ax1.plot(epochs, history["val_loss"], "r--s", label="Validation Loss", markersize=4)
    ax1.set_title("CNN Cross-Entropy Loss Curve", fontsize=12, fontweight="bold")
    ax1.set_xlabel("Epoch", fontsize=10)
    ax1.set_ylabel("Loss", fontsize=10)
    ax1.legend(loc="upper right")
    ax1.grid(True, linestyle=":", alpha=0.5)

    # Accuracy plot
    ax2.plot(epochs, history["accuracy"], "b-o", label="Training Accuracy", markersize=4)
    if "val_accuracy" in history:
        ax2.plot(epochs, history["val_accuracy"], "r--s", label="Validation Accuracy", markersize=4)
    ax2.set_title("CNN Classification Accuracy Curve", fontsize=12, fontweight="bold")
    ax2.set_xlabel("Epoch", fontsize=10)
    ax2.set_ylabel("Accuracy", fontsize=10)
    ax2.legend(loc="lower right")
    ax2.grid(True, linestyle=":", alpha=0.5)

    plt.tight_layout()
    if save_path:
        save_path.parent.mkdir(parents=True, exist_ok=True)
        fig.savefig(str(save_path), dpi=300, bbox_inches="tight")
    return fig
