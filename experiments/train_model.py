import sys
import os
os.environ['TF_CPP_MIN_LOG_LEVEL'] = '2'
import tensorflow as tf

sys.path.append(os.path.abspath(os.path.join(os.path.dirname(__file__), "..")))

from data.kvasir_loader import load_kvasir
from models.cnn import build_model

def train_model():
    X, y, class_map = load_kvasir("data/kvasir/")
    n_classes = len(class_map)

    model = build_model(n_classes)

    model.compile(
    optimizer=tf.keras.optimizers.Adam(learning_rate=1e-4),
    loss='sparse_categorical_crossentropy',
    metrics=['accuracy']
    )

    model.fit(X, y, epochs=100, batch_size=32)

    model.save("models/kvasir_model.h5")
    print("Model trained and saved!")

    return model, class_map