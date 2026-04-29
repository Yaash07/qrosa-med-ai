import matplotlib.pyplot as plt
import os

def ensure_dir():
    os.makedirs("results", exist_ok=True)

def plot_convergence(q_hist, p_hist):
    ensure_dir()
    plt.figure()
    plt.plot(q_hist, label="Q-ROSA")
    plt.plot(p_hist, label="PSO")
    plt.xlabel("Iterations")
    plt.ylabel("Fitness")
    plt.title("Optimization Convergence")
    plt.legend()
    plt.grid()
    plt.savefig("results/convergence.png", dpi=300)
    plt.show()