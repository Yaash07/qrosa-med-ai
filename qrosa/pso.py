import numpy as np

def softmax(x):
    e = np.exp(x - np.max(x, axis=1, keepdims=True))
    return e / np.sum(e, axis=1, keepdims=True)

class PSO:
    def __init__(self, dim, n_classes, n_particles=20):
        self.dim = dim
        self.n_classes = n_classes
        self.n_particles = n_particles

    def optimize(self, X, y, iters=30):
        particles = np.random.randn(self.n_particles, self.dim, self.n_classes)
        history = []

        for _ in range(iters):
            scores = []
            for p in particles:
                preds = softmax(X @ p)
                acc = np.mean(np.argmax(preds,1)==y)
                scores.append(acc)

            history.append(max(scores))
            particles = particles  # simple PSO placeholder

        best = particles[np.argmax(scores)]
        return best, history