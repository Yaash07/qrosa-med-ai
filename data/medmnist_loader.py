import medmnist
from medmnist import INFO
import numpy as np

def load_medmnist(name="pathmnist", size=5000):
    info = INFO[name]
    DataClass = getattr(medmnist, info['python_class'])

    dataset = DataClass(split='train', download=True)

    X = dataset.imgs[:size] / 255.0
    y = dataset.labels[:size].squeeze()

    # Convert to 3-channel
    if X.ndim == 3:
        X = np.stack([X]*3, axis=-1)

    return X.astype("float32"), y.astype("int64"), info['n_classes']