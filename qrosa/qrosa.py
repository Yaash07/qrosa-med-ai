import numpy as np

def softmax(x):
    e = np.exp(x - np.max(x, axis=1, keepdims=True))
    return e / np.sum(e, axis=1, keepdims=True)

class QROSA:
    def __init__(self, dim, n_classes, pop=30):
        self.dim = dim
        self.n_classes = n_classes
        self.pop = pop
        self.alpha = np.random.rand(pop, dim)
        self.beta = np.sqrt(1 - self.alpha**2)

    def fitness(self, preds, y):
        acc = np.mean(np.argmax(preds,1)==y)
        safety = 1 - np.mean(np.abs(preds - np.eye(self.n_classes)[y]))
        return 0.6*acc + 0.4*safety

    def update(self, theta=0.05):
        cos, sin = np.cos(theta), np.sin(theta)
        self.alpha, self.beta = (
            self.alpha*cos - self.beta*sin,
            self.alpha*sin + self.beta*cos
        )

    def optimize(self, X, y, iters=50):
        best_score, best_W = -1, None
        history = []

        for _ in range(iters):
            for _ in range(self.pop):
                W = np.random.randn(self.dim, self.n_classes)
                preds = softmax(X @ W)
                score = self.fitness(preds, y)

                if score > best_score:
                    best_score, best_W = score, W

            self.update()
            history.append(best_score)

        return best_W, history