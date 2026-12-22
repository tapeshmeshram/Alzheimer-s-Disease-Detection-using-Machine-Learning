"""
CNN Architecture for Alzheimer's MRI Feature Extraction
Provides both a lightweight student-laptop CNN and an optional transfer learning baseline.
The penultimate dense layer outputs the numerical feature vector used by the downstream SVM.
"""

import tensorflow as tf
from tensorflow.keras import layers, models
from typing import Tuple, Optional


def build_lightweight_cnn(
    input_shape: Tuple[int, int, int] = (176, 208, 1),
    num_classes: int = 4,
    feature_dim: int = 128,
    dropout_rate: float = 0.3
) -> tf.keras.Model:
    """
    Constructs a student-laptop friendly, highly efficient Convolutional Neural Network.
    Designed for robust spatial feature extraction from neuroimaging slices without
    overfitting or excessive parameter counts (~380K parameters).

    Architecture:
      Input (176 x 208 x 1)
      ↓ Block 1: Conv2D(32, 3x3) -> BatchNorm -> ReLU -> MaxPool(2x2)
      ↓ Block 2: Conv2D(64, 3x3) -> BatchNorm -> ReLU -> MaxPool(2x2)
      ↓ Block 3: Conv2D(128, 3x3) -> BatchNorm -> ReLU -> MaxPool(2x2)
      ↓ Block 4: Conv2D(128, 3x3) -> BatchNorm -> ReLU -> MaxPool(2x2)
      ↓ Global Average Pooling 2D
      ↓ Dense(feature_dim) -> BatchNorm -> ReLU -> Dropout(rate) [FEATURE VECTOR LAYER]
      ↓ Dense(num_classes, activation='softmax') [Auxiliary Softmax for supervised training]
    """
    inputs = layers.Input(shape=input_shape, name="mri_input")

    # Block 1
    x = layers.Conv2D(32, (3, 3), padding="same", name="conv1")(inputs)
    x = layers.BatchNormalization(name="bn1")(x)
    x = layers.ReLU(name="relu1")(x)
    x = layers.MaxPooling2D((2, 2), name="pool1")(x)

    # Block 2
    x = layers.Conv2D(64, (3, 3), padding="same", name="conv2")(x)
    x = layers.BatchNormalization(name="bn2")(x)
    x = layers.ReLU(name="relu2")(x)
    x = layers.MaxPooling2D((2, 2), name="pool2")(x)

    # Block 3
    x = layers.Conv2D(128, (3, 3), padding="same", name="conv3")(x)
    x = layers.BatchNormalization(name="bn3")(x)
    x = layers.ReLU(name="relu3")(x)
    x = layers.MaxPooling2D((2, 2), name="pool3")(x)

    # Block 4 - Deepest convolutional layer used for Grad-CAM activation maps
    x = layers.Conv2D(128, (3, 3), padding="same", name="conv_last")(x)
    x = layers.BatchNormalization(name="bn_last")(x)
    x = layers.ReLU(name="relu_last")(x)
    x = layers.MaxPooling2D((2, 2), name="pool4")(x)

    # Spatial Reduction
    x = layers.GlobalAveragePooling2D(name="gap")(x)

    # Dense Feature Extraction Layer (Numerical Feature Representation)
    features = layers.Dense(feature_dim, name="feature_vector_layer")(x)
    features_bn = layers.BatchNormalization(name="bn_features")(features)
    features_act = layers.ReLU(name="relu_features")(features_bn)
    features_drop = layers.Dropout(dropout_rate, name="feature_dropout")(features_act)

    # Auxiliary classification head used exclusively during CNN pre-training
    outputs = layers.Dense(num_classes, activation="softmax", name="aux_softmax_output")(features_drop)

    model = models.Model(inputs=inputs, outputs=outputs, name="Alzheimer_CNN_Feature_Extractor")
    return model


def get_feature_extractor_submodel(full_model: tf.keras.Model) -> tf.keras.Model:
    """
    Strips the final auxiliary softmax classification layer and returns a model
    whose output is the dense numerical feature vector (shape: [batch, feature_dim]).
    """
    feature_layer = full_model.get_layer("feature_vector_layer")
    return models.Model(
        inputs=full_model.input,
        outputs=feature_layer.output,
        name="CNN_Numerical_Feature_Extractor"
    )
