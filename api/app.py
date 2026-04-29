from fastapi import FastAPI, File, UploadFile
import numpy as np
import tensorflow as tf
from PIL import Image
from utils.gradcam import grad_cam, overlay_heatmap
from utils.explanation import generate_explanation

app = FastAPI()
@app.get("/")
def home():
    return {"message": "Q-ROSA API is running"}
model = tf.keras.models.load_model("models/kvasir_model.h5")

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
    image = Image.open(file.file).resize((128,128))
    img_np = np.array(image)/255.0
    img_np = img_np.reshape(1,128,128,3)

    preds = model.predict(img_np)
    pred_class = int(np.argmax(preds))

    label, confidence, desc, action = generate_explanation(preds, pred_class, class_map)

    return {
        "label": label,
        "confidence": confidence,
        "description": desc,
        "action": action
    }