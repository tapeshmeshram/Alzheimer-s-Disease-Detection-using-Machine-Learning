"""
Explainability Module: Gradient-Weighted Class Activation Mapping (Grad-CAM)
Generates coarse visual heatmaps highlighting discriminative spatial regions
in the brain MRI scan that activated the CNN convolutional filters.

Academic interpretability notice:
Grad-CAM provides computational gradient-weighted visualization of neural
filter activations; it does NOT constitute direct clinical proof of localized
pathophysiological brain atrophy or confirmed Alzheimer's diagnosis.
"""

from typing import Tuple, Optional
import numpy as np
import tensorflow as tf
from PIL import Image


def make_gradcam_heatmap(
    img_array: np.ndarray,
    model: tf.keras.Model,
    last_conv_layer_name: str = "conv_last",
    pred_index: Optional[int] = None
) -> np.ndarray:
    """
    Computes Grad-CAM heatmap for a given input MRI image and target class index.

    Mathematical formulation:
      α_k^c = (1 / Z) * Σ_i Σ_j (∂y^c / ∂A_ij^k)   [Channel Importance Weights]
      L_GradCAM^c = ReLU(Σ_k α_k^c * A^k)            [Weighted Activation Map]

    Args:
        img_array: Preprocessed image tensor with shape (1, H, W, C)
        model: Full Keras CNN model
        last_conv_layer_name: Target conv layer name
        pred_index: Class index (if None, uses top predicted class)

    Returns:
        2D numpy array (H, W) normalized to [0, 1]
    """
    # Create gradient model mapping inputs to last conv layer activations and predictions
    grad_model = tf.keras.models.Model(
        inputs=[model.inputs],
        outputs=[model.get_layer(last_conv_layer_name).output, model.output]
    )

    with tf.GradientTape() as tape:
        last_conv_layer_output, preds = grad_model(img_array)
        if pred_index is None:
            pred_index = tf.argmax(preds[0])
        class_channel = preds[:, pred_index]

    # Gradient of the output class score with respect to feature map activations
    grads = tape.gradient(class_channel, last_conv_layer_output)

    # Global Average Pooling of gradients gives importance weights α_k
    pooled_grads = tf.reduce_mean(grads, axis=(0, 1, 2))

    # Weight each feature map channel by its gradient importance
    last_conv_layer_output = last_conv_layer_output[0]
    heatmap = last_conv_layer_output @ pooled_grads[..., tf.newaxis]
    heatmap = tf.squeeze(heatmap)

    # Apply ReLU to focus strictly on features having a positive influence
    heatmap = tf.maximum(heatmap, 0.0) / (tf.math.reduce_max(heatmap) + 1e-10)
    return heatmap.numpy()


def overlay_gradcam(
    original_image_array: np.ndarray,
    heatmap: np.ndarray,
    alpha: float = 0.45,
    colormap_name: str = "jet"
) -> np.ndarray:
    """
    Overlays Grad-CAM heatmap onto grayscale MRI image using color mapping.

    Args:
        original_image_array: Grayscale image array (H, W) or (H, W, 1) in [0, 1]
        heatmap: 2D heatmap array normalized to [0, 1]
        alpha: Transparency blend weight (0.0 to 1.0)
        colormap_name: Matplotlib colormap (e.g. 'jet', 'viridis', 'hot')

    Returns:
        RGB uint8 numpy array (H, W, 3) suitable for display
    """
    import matplotlib.cm as cm

    # Ensure heatmap is resized to match original image dimensions
    if original_image_array.ndim == 3:
        h, w = original_image_array.shape[:2]
        base_gray = (original_image_array[:, :, 0] * 255).astype(np.uint8)
    else:
        h, w = original_image_array.shape
        base_gray = (original_image_array * 255).astype(np.uint8)

    # Resize heatmap with PIL
    heatmap_img = Image.fromarray(np.uint8(255 * heatmap))
    heatmap_resized = heatmap_img.resize((w, h), Image.Resampling.BILINEAR)
    heatmap_norm = np.array(heatmap_resized) / 255.0

    # Apply colormap
    color_map = cm.get_cmap(colormap_name)
    colored_heatmap = color_map(heatmap_norm)[:, :, :3]  # Strip alpha
    colored_heatmap = np.uint8(255 * colored_heatmap)

    # Convert base grayscale to RGB
    base_rgb = np.stack([base_gray, base_gray, base_gray], axis=-1)

    # Blend original MRI with colored heatmap
    superimposed = (alpha * colored_heatmap + (1.0 - alpha) * base_rgb).astype(np.uint8)
    return superimposed
