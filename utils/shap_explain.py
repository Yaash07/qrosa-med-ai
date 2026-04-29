import shap

def shap_explain(model, X):
    explainer = shap.KernelExplainer(model.predict, X[:50])
    return explainer.shap_values(X[:10])