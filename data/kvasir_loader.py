import os
import cv2
import numpy as np

def load_kvasir(path, size=4000):
    images = []
    labels = []

    classes = sorted(os.listdir(path))
    class_map = {cls:i for i, cls in enumerate(classes)}

    for cls in classes:
        folder = os.path.join(path, cls)

        for file in os.listdir(folder):
            if len(images) >= size:
                break

            img_path = os.path.join(folder, file)
            img = cv2.imread(img_path)

            if img is None:
                continue

            img = cv2.resize(img, (128,128)) / 255.0

            images.append(img)
            labels.append(class_map[cls])

    return np.array(images), np.array(labels), class_map