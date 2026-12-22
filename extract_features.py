"""
Step 2: Extract High-Dimensional CNN Feature Vectors
Uses the trained CNN penultimate layer to transform MRI images into compact
numerical feature vectors (e.g. 128-dimensional representations).
Saves feature arrays to disk for SVM training and evaluation.
"""

import argparse
from pathlib import Path
import numpy as np
import tensorflow as tf
from src.utils import set_seed, get_model_paths, load_json, DEFAULT_CLASSES
from src.cnn_model import get_feature_extractor_submodel
from src.feature_extraction import extract_dataset_features


def main():
    parser = argparse.ArgumentParser(description="Extract CNN Numerical Feature Vectors from MRI Scans")
    parser.add_argument("--data_dir", type=str, default="data/mri_dataset", help="Path to MRI dataset root")
    parser.add_argument("--output_file", type=str, default="data/features.npz", help="Output path for features.npz")
    args = parser.parse_args()

    set_seed(42)
    paths = get_model_paths()

    if not paths["cnn"].exists():
        print(f"Error: Trained CNN not found at '{paths['cnn']}'. Please run 'train_cnn.py' first.")
        return

    classes = load_json(paths["classes"]) or DEFAULT_CLASSES
    print(f"Loading trained CNN model from {paths['cnn']}...")
    full_model = tf.keras.models.load_model(str(paths["cnn"]))
    feature_extractor = get_feature_extractor_submodel(full_model)

    print("Extracting feature representations across splits...")
    dataset_dir = Path(args.data_dir)
    extracted = extract_dataset_features(feature_extractor, dataset_dir, classes)

    output_path = Path(args.output_file)
    output_path.parent.mkdir(parents=True, exist_ok=True)

    np.savez_compressed(
        output_path,
        X_train=extracted.get("train", (np.empty(0), np.empty(0)))[0],
        y_train=extracted.get("train", (np.empty(0), np.empty(0)))[1],
        X_val=extracted.get("validation", (np.empty(0), np.empty(0)))[0],
        y_val=extracted.get("validation", (np.empty(0), np.empty(0)))[1],
        X_test=extracted.get("test", (np.empty(0), np.empty(0)))[0],
        y_test=extracted.get("test", (np.empty(0), np.empty(0)))[1],
    )
    print(f"\nFeature extraction complete! Saved dataset feature matrices to '{output_path}'.")


if __name__ == "__main__":
    main()
