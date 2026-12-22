"""
CNN Feature Extraction Module
Extracts high-dimensional spatial representation vectors from preprocessed MRI scans
using the penultimate dense layer of the trained CNN.
"""

import numpy as np
from pathlib import Path
from typing import Tuple, List, Dict
import tensorflow as tf
from src.preprocessing import load_and_preprocess_image


def extract_features_from_images(
    feature_extractor_model: tf.keras.Model,
    image_paths: List[Path],
    batch_size: int = 32,
    verbose: bool = True
) -> np.ndarray:
    """
    Feeds a list of image file paths through the CNN feature extractor in batches.
    Returns:
        np.ndarray of shape (len(image_paths), feature_dim)
    """
    total_images = len(image_paths)
    all_features = []

    for i in range(0, total_images, batch_size):
        batch_paths = image_paths[i : i + batch_size]
        batch_images = [load_and_preprocess_image(p) for p in batch_paths]
        batch_tensor = np.array(batch_images, dtype=np.float32)

        features = feature_extractor_model.predict(batch_tensor, verbose=0)
        all_features.append(features)

        if verbose and (i // batch_size) % 5 == 0:
            print(f"  Processed {min(i + batch_size, total_images)}/{total_images} MRI scans...")

    if len(all_features) == 0:
        return np.empty((0, 128), dtype=np.float32)

    return np.vstack(all_features)


def extract_dataset_features(
    feature_extractor_model: tf.keras.Model,
    dataset_dir: Path,
    classes: List[str]
) -> Dict[str, Tuple[np.ndarray, np.ndarray]]:
    """
    Extracts numerical feature vectors and categorical integer labels
    across train, validation, and test splits.
    """
    extracted_splits = {}
    class_to_idx = {c: i for i, c in enumerate(classes)}

    for split in ["train", "validation", "test"]:
        split_dir = dataset_dir / split
        if not split_dir.exists():
            continue

        paths = []
        labels = []
        for cls_name in classes:
            cls_folder = split_dir / cls_name
            if cls_folder.exists():
                images = list(cls_folder.glob("*.jpg")) + list(cls_folder.glob("*.png")) + list(cls_folder.glob("*.jpeg"))
                paths.extend(images)
                labels.extend([class_to_idx[cls_name]] * len(images))

        if paths:
            print(f"Extracting features for split '{split}' ({len(paths)} images)...")
            features = extract_features_from_images(feature_extractor_model, paths)
            extracted_splits[split] = (features, np.array(labels, dtype=np.int32))
        else:
            extracted_splits[split] = (np.empty((0, 128)), np.empty((0,), dtype=np.int32))

    return extracted_splits
