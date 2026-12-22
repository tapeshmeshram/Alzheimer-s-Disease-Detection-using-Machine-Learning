"""
MRI Image Preprocessing Pipeline
Handles image ingestion, grayscale/RGB conversion, resizing, normalization,
noise reduction, dataset splitting, class weighting, and augmentation.
"""

import os
from pathlib import Path
from typing import Tuple, List, Dict, Optional, Union
import numpy as np
from PIL import Image, ImageFilter

TARGET_IMG_SIZE: Tuple[int, int] = (176, 208)  # Height, Width standard for ADNI / OASIS brain MRI
NUM_CHANNELS: int = 1  # MRI is intrinsically single-channel grayscale


def load_and_preprocess_image(
    image_input: Union[str, Path, bytes, Image.Image],
    target_size: Tuple[int, int] = TARGET_IMG_SIZE,
    apply_denoise: bool = True,
    as_rgb: bool = False
) -> np.ndarray:
    """
    Ingests an MRI image, converts to single-channel grayscale (or 3-channel RGB if requested),
    applies optional Gaussian noise reduction, resizes with bilinear interpolation,
    and normalizes pixel intensities into the interval [0.0, 1.0].

    Returns:
        np.ndarray with shape (height, width, channels) and dtype float32.
    """
    if isinstance(image_input, (str, Path)):
        img = Image.open(str(image_input))
    elif isinstance(image_input, bytes):
        import io
        img = Image.open(io.BytesIO(image_input))
    elif isinstance(image_input, Image.Image):
        img = image_input
    else:
        raise ValueError("Unsupported image input type.")

    # Convert to grayscale first
    img_gray = img.convert("L")

    # Optional mild noise filtering to suppress high-frequency acquisition noise
    if apply_denoise:
        img_gray = img_gray.filter(ImageFilter.GaussianBlur(radius=0.6))

    # Resize to standardized dimensions (width, height in PIL)
    img_resized = img_gray.resize((target_size[1], target_size[0]), Image.Resampling.BILINEAR)

    # Convert to numpy array and normalize to [0, 1]
    img_array = np.array(img_resized, dtype=np.float32) / 255.0

    if as_rgb:
        # Replicate grayscale to 3 channels for transfer learning models (e.g., ResNet/VGG)
        img_array = np.stack([img_array, img_array, img_array], axis=-1)
    else:
        img_array = np.expand_dims(img_array, axis=-1)

    return img_array


def compute_class_weights(labels: List[int]) -> Dict[int, float]:
    """
    Calculates balanced class weights using standard inverse frequency formula:
    n_samples / (n_classes * count(class_i))
    Prevents majority class bias in unbalanced clinical datasets.
    """
    from collections import Counter
    counts = Counter(labels)
    n_samples = len(labels)
    n_classes = len(counts)
    weights = {}
    for cls_idx, count in counts.items():
        weights[cls_idx] = float(n_samples / (n_classes * count))
    return weights


def analyze_class_distribution(dataset_dir: Path) -> Dict[str, Dict[str, int]]:
    """
    Scans dataset directory split (train, validation, test) and counts image files per class.
    """
    summary: Dict[str, Dict[str, int]] = {}
    splits = ["train", "validation", "test"]
    for split in splits:
        split_path = dataset_dir / split
        summary[split] = {}
        if split_path.exists():
            for class_folder in split_path.iterdir():
                if class_folder.is_dir():
                    images = list(class_folder.glob("*.jpg")) + list(class_folder.glob("*.png")) + list(class_folder.glob("*.jpeg"))
                    summary[split][class_folder.name] = len(images)
    return summary


def get_data_generators(
    dataset_dir: Path,
    target_size: Tuple[int, int] = TARGET_IMG_SIZE,
    batch_size: int = 32,
    as_rgb: bool = False
):
    """
    Constructs Keras ImageDataGenerators with augmentation for training and
    deterministic evaluation for validation/testing.
    """
    from tensorflow.keras.preprocessing.image import ImageDataGenerator

    color_mode = "rgb" if as_rgb else "grayscale"

    train_datagen = ImageDataGenerator(
        rescale=1.0 / 255.0,
        rotation_range=10,
        width_shift_range=0.05,
        height_shift_range=0.05,
        zoom_range=0.08,
        horizontal_flip=True,
        fill_mode="nearest",
    )

    val_test_datagen = ImageDataGenerator(rescale=1.0 / 255.0)

    train_gen = train_datagen.flow_from_directory(
        directory=str(dataset_dir / "train"),
        target_size=target_size,
        color_mode=color_mode,
        batch_size=batch_size,
        class_mode="categorical",
        shuffle=True,
    )

    val_gen = val_test_datagen.flow_from_directory(
        directory=str(dataset_dir / "validation"),
        target_size=target_size,
        color_mode=color_mode,
        batch_size=batch_size,
        class_mode="categorical",
        shuffle=False,
    )

    test_gen = val_test_datagen.flow_from_directory(
        directory=str(dataset_dir / "test"),
        target_size=target_size,
        color_mode=color_mode,
        batch_size=batch_size,
        class_mode="categorical",
        shuffle=False,
    )

    return train_gen, val_gen, test_gen
