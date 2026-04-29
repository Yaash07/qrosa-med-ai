import numpy as np

def accuracy(preds, y):
    return np.mean(np.argmax(preds,1)==y)

def precision(preds, y):
    pred = np.argmax(preds,1)
    return np.sum(pred==y)/len(y)

def recall(preds, y):
    return precision(preds,y)

def f1(preds, y):
    p, r = precision(preds,y), recall(preds,y)
    return 2*p*r/(p+r+1e-8)