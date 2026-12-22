"""
Step 1: Train CNN Feature Extractor
Trains the CNN model with auxiliary softmax classification on the MRI dataset.
Saves the trained weights and feature extractor submodel.
"""

import argparse
from pathlib import Path
from src.utils import set_seed, get_model_paths, save_json, DEFAULT_CLASSES
from src.preprocessing import get_data_generators, compute_class_weights
from src.cnn_model import build_lightweight_cnn, get_feature_extractor_submodel


def main():
    parser = argparse.ArgumentParser(description="Train CNN Feature Extractor on Alzheimer's MRI Dataset")
    parser.add_argument("--data_dir", type=str, default="data/mri_dataset", help="Path to MRI dataset root")
    parser.add_argument("--epochs", type=int, default=25, help="Number of training epochs")
    parser.add_argument("--batch_size", type=int, default=32, help="Batch size for training")
    parser.add_argument("--lr", type=float, default=0.001, help="Adam optimizer learning rate")
    parser.add_argument("--feature_dim", type=int, default=128, help="Dimension of extracted feature vector")
    args = parser.parse_args()

    set_seed(42)
    paths = get_model_paths()
    dataset_dir = Path(args.data_dir)

    train_dir = dataset_dir / "train"
    if not train_dir.exists():
        print(f"Error: Training directory not found at '{train_dir}'.")
        print("Please place your ADNI / Kaggle Alzheimer's MRI dataset inside 'data/mri_dataset/'.")
        return

    # Identify class subdirectories
    classes = [d.name for d in sorted(train_dir.iterdir()) if d.is_dir()]
    if not classes:
        classes = DEFAULT_CLASSES
    print(f"Discovered {len(classes)} classes: {classes}")
    save_json(classes, paths["classes"])

    # Prepare data generators
    print("Loading image generators with augmentation...")
    train_gen, val_gen, _ = get_data_generators(
        dataset_dir=dataset_dir,
        batch_size=args.batch_size,
        as_rgb=False
    )

    # Calculate class weights to handle imbalance
    labels = train_gen.classes
    class_weights = compute_class_weights(labels)
    print(f"Computed inverse class weights: {class_weights}")

    # Build CNN
    print(f"Building lightweight CNN (feature dimension: {args.feature_dim})...")
    import tensorflow as tf
    model = build_lightweight_cnn(
        input_shape=(176, 208, 1),
        num_classes=len(classes),
        feature_dim=args.feature_dim,
        dropout_rate=0.3
    )

    model.compile(
        optimizer=tf.keras.optimizers.Adam(learning_rate=args.lr),
        loss="categorical_crossentropy",
        metrics=["accuracy"]
    )
    model.summary()

    callbacks = [
        tf.keras.callbacks.EarlyStopping(monitor="val_loss", patience=6, restore_best_weights=True),
        tf.keras.callbacks.ReduceLROnPlateau(monitor="val_loss", factor=0.5, patience=3, min_lr=1e-6),
        tf.keras.callbacks.ModelCheckpoint(filepath=str(paths["cnn"]), monitor="val_loss", save_best_only=True)
    ]

    print(f"\nStarting CNN training for {args.epochs} epochs...")
    history = model.fit(
        train_gen,
        validation_data=val_gen,
        epochs=args.epochs,
        class_weight=class_weights,
        callbacks=callbacks,
        verbose=1
    )

    # Save training history metrics for evaluation plots
    reports_dir = Path("reports/evaluation_results")
    reports_dir.mkdir(parents=True, exist_ok=True)
    save_json({
        "loss": [float(x) for x in history.history["loss"]],
        "val_loss": [float(x) for x in history.history.get("val_loss", [])],
        "accuracy": [float(x) for x in history.history["accuracy"]],
        "val_accuracy": [float(x) for x in history.history.get("val_accuracy", [])],
    }, reports_dir / "cnn_training_history.json")

    print(f"\nSaved trained CNN model to {paths['cnn']}")


if __name__ == "__main__":
    main()
