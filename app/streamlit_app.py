import sys
import os
sys.path.append(os.path.abspath(os.path.join(os.path.dirname(__file__), "..")))

import streamlit as st
import numpy as np
from PIL import Image
import tensorflow as tf

from utils.gradcam import grad_cam, overlay_heatmap
from utils.explanation import generate_explanation

st.title("Q-ROSA Explainable Surgical AI System")

# Load trained model
model = tf.keras.models.load_model("models/kvasir_model.h5")

# Class labels
class_map = {
    0: "Dyed Lifted Polyps",
    1: "Dyed Resection Margins",
    2: "Esophagitis",
    3: "Normal Cecum",
    4: "Normal Pylorus",
    5: "Normal Z-line",
    6: "Polyps",
    7: "Ulcerative Colitis"
}

uploaded = st.file_uploader("Upload Endoscopy Image", type=["png","jpg","jpeg"])

if uploaded:
    # Preprocess image
    img = Image.open(uploaded).resize((128,128))
    img_np = np.array(img)/255.0
    img_np = img_np.reshape(1,128,128,3)

    # Prediction
    preds = model.predict(img_np)
    pred_class = int(np.argmax(preds))

    # Generate explanation
    label, confidence, desc, action = generate_explanation(preds, pred_class, class_map)

    # Display image
    st.image(uploaded, caption="Input Image")

    # Output
    st.subheader("🔍 Prediction")
    st.write(f"**Condition:** {label}")
    st.write(f"**Confidence:** {confidence:.2f}%")

    # Explanation
    st.subheader("🧠 Explanation")
    st.write(desc)

    # Grad-CAM
    heatmap = grad_cam(model, img_np)
    overlay = overlay_heatmap(np.array(img), heatmap)

    st.subheader("🔥 Grad-CAM Visualization")
    st.image(overlay)

    # Robot action
    st.subheader("🤖 Recommended Robotic Assistance")
    st.write(action)