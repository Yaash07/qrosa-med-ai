import tensorflow as tf
from data.kvasir_loader import load_kvasir
from models.cnn import build_model
from qrosa.qrosa import QROSA, softmax
import numpy as np

def run_qrosa(model):
    X, y, class_map = load_kvasir("data/kvasir/")
    n_classes = len(class_map)

    

    # 🔥 FIX: build model
    model(tf.random.normal((1, 128, 128, 3)))

    # extract features
    feature_model = tf.keras.Model(
        inputs=model.inputs,
        outputs=model.layers[-2].output
    )

    feats = feature_model.predict(X)

    qrosa = QROSA(feats.shape[1], n_classes)
    W, hist = qrosa.optimize(feats, y)

    preds = softmax(feats @ W)
    acc = np.mean(np.argmax(preds,1)==y)

    print("Q-ROSA Accuracy:", acc)

    return hist