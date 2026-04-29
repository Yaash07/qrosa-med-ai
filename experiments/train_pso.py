import tensorflow as tf
import numpy as np
from data.kvasir_loader import load_kvasir
from models.cnn import build_model
from qrosa.pso import PSO, softmax

def run_pso(model):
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

    pso = PSO(feats.shape[1], n_classes)
    W, hist = pso.optimize(feats, y)

    preds = softmax(feats @ W)
    acc = np.mean(np.argmax(preds,1)==y)

    print("PSO Accuracy:", acc)

    return hist