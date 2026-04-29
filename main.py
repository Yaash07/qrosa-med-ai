from experiments.train_model import train_model
from experiments.train_qrosa import run_qrosa
from experiments.train_pso import run_pso
from utils.plots import plot_convergence

# ✅ Train once
model, class_map = train_model()

# ❗ Pass model to both functions
q_hist = run_qrosa(model)
p_hist = run_pso(model)

plot_convergence(q_hist, p_hist)