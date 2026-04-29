import numpy as np

description_map = {
    "Dyed Lifted Polyps": {
        "desc": "Polyps enhanced with dye for better visualization during endoscopy.",
        "action": "Assist surgeon in identifying and removing polyp tissue."
    },
    "Dyed Resection Margins": {
        "desc": "Post-resection area highlighted using dye to assess completeness.",
        "action": "Inspect margins and ensure complete removal."
    },
    "Esophagitis": {
        "desc": "Inflammation of the esophageal lining detected.",
        "action": "Assist in careful inspection and avoid aggressive manipulation."
    },
    "Normal Cecum": {
        "desc": "Healthy cecum region with no abnormalities.",
        "action": "Continue normal navigation."
    },
    "Normal Pylorus": {
        "desc": "Normal pylorus region with no abnormalities.",
        "action": "Proceed without intervention."
    },
    "Normal Z-line": {
        "desc": "Normal gastroesophageal junction (Z-line) detected with no visible abnormalities.",
        "action": "Continue routine navigation and monitoring."
    },
    "Polyps": {
        "desc": "Abnormal tissue growth detected, which may require removal.",
        "action": "Assist surgeon in polyp removal and mark region."
    },
    "Ulcerative Colitis": {
        "desc": "Inflammation and ulceration in colon lining detected.",
        "action": "Assist in inspection and avoid applying excessive force."
    }
}


def generate_explanation(preds, pred_class, class_map):
    label = class_map.get(pred_class, "Unknown")

    confidence = float(np.max(preds)) * 100

    info = description_map.get(label, {})
    desc = info.get("desc", "Description not available")
    action = info.get("action", "No robotic action defined")

    return label, confidence, desc, action