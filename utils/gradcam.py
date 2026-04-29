import tensorflow as tf
import numpy as np
import cv2


def find_last_conv_layer(model):
    """
    Automatically find the last Conv2D layer
    """
    for layer in reversed(model.layers):
        if isinstance(layer, tf.keras.layers.Conv2D):
            return layer.name
    raise ValueError("No Conv2D layer found in model.")


import tensorflow as tf
import numpy as np


def grad_cam(model, img):
    """
    Robust Grad-CAM that NEVER returns None tensors
    """

    inputs = tf.convert_to_tensor(img)

    # 🔥 Ensure model runs on real input
    _ = model(inputs)

    # -------------------------------
    # Find last Conv layer SAFELY
    # -------------------------------
    last_conv_layer = "conv5_block3_out"
    for layer in reversed(model.layers):
        if isinstance(layer, tf.keras.layers.Conv2D):
            last_conv_layer = layer
            break

    if last_conv_layer is None:
        raise ValueError("❌ No Conv2D layer found in model")

    # -------------------------------
    # Build feature extractor
    # -------------------------------
    feature_model = tf.keras.Model(
        inputs=model.inputs,
        outputs=[last_conv_layer.output, model.outputs[0]]
    )

    # -------------------------------
    # Forward + Gradient
    # -------------------------------
    with tf.GradientTape() as tape:
        conv_outputs, predictions = feature_model(inputs)

        if predictions is None:
            raise ValueError("❌ Model output is None")

        class_idx = tf.argmax(predictions[0])
        loss = predictions[:, class_idx]

    grads = tape.gradient(loss, conv_outputs)

    if grads is None:
        raise ValueError("❌ Gradients are None (layer not connected)")

    # -------------------------------
    # Compute heatmap
    # -------------------------------
    pooled_grads = tf.reduce_mean(grads, axis=(0, 1, 2))

    conv_outputs = conv_outputs[0]

    heatmap = tf.reduce_sum(conv_outputs * pooled_grads, axis=-1)

    heatmap = tf.maximum(heatmap, 0)

    if tf.reduce_max(heatmap) == 0:
        return np.zeros((128, 128))  # fallback safe output

    heatmap /= tf.reduce_max(heatmap)

    return heatmap.numpy()

def overlay_heatmap(original_img, heatmap):
    """
    Improved Grad-CAM overlay (clean + publication quality)
    """

    # Resize heatmap to image size
    heatmap = cv2.resize(heatmap, (original_img.shape[1], original_img.shape[0]))

    # Normalize again for safety
    heatmap = np.maximum(heatmap, 0)
    heatmap = heatmap ** 2
    heatmap = heatmap / (heatmap.max() + 1e-8)
    heatmap[heatmap < 0.4] = 0

    # Convert to 0–255
    heatmap_uint8 = np.uint8(255 * heatmap)

    # Apply colormap
    heatmap_color = cv2.applyColorMap(heatmap_uint8, cv2.COLORMAP_JET)

    # Convert BGR → RGB (IMPORTANT for Streamlit)
    heatmap_color = cv2.cvtColor(heatmap_color, cv2.COLOR_BGR2RGB)

    # Smooth (🔥 removes noise)
    heatmap_color = cv2.GaussianBlur(heatmap_color, (15, 15), 0)

    # Overlay (tunable)
    overlay = cv2.addWeighted(original_img, 0.6, heatmap_color, 0.4, 0)
    heatmap = np.maximum(heatmap, 0)


    

    return overlay