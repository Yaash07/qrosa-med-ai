from fastapi import FastAPI, UploadFile, File
import numpy as np
import tensorflow as tf
from PIL import Image
import io
import base64
import cv2

from utils.gradcam import grad_cam, overlay_heatmap
from utils.explanation import generate_explanation

app = FastAPI()

model = tf.keras.models.load_model("model/kvasir_model.h5")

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

@app.post("/predict/")
async def predict(file: UploadFile = File(...)):
    contents = await file.read()
    img = Image.open(io.BytesIO(contents)).resize((128,128))
    img_np = np.array(img)/255.0
    img_np = img_np.reshape(1,128,128,3)

    preds = model.predict(img_np)
    pred_class = int(np.argmax(preds))

    label, confidence, desc, action = generate_explanation(preds, pred_class, class_map)

    heatmap = grad_cam(model, img_np)
    overlay = overlay_heatmap(np.array(img), heatmap)

    _, buffer = cv2.imencode('.jpg', overlay)
    heatmap_base64 = base64.b64encode(buffer).decode("utf-8")

    return {
        "label": label,
        "confidence": confidence,
        "description": desc,
        "action": action,
        "heatmap": heatmap_base64
    }