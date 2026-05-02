import numpy as np


def cross_entropy_loss(Y_pred, Y_true):
    """Compute mean cross-entropy loss between predicted probabilities and one-hot labels.

    Args:
        Y_pred: (10, m) — softmax output probabilities per sample
        Y_true: (10, m) — one-hot encoded ground truth labels

    Returns:
        Scalar float loss value.
    """
    m = Y_true.shape[1]
    # Add 1e-8 to prevent log(0) which would produce -inf
    loss = -np.sum(Y_true * np.log(Y_pred + 1e-8)) / m
    return loss


def cross_entropy_derivative(Y_pred, Y_true):
    """Return gradient of cross-entropy loss with respect to the softmax input.

    When cross-entropy loss is used together with a softmax output layer,
    the combined gradient simplifies beautifully to just (Y_pred - Y_true).
    This is because the Jacobian of softmax cancels most terms in the chain rule,
    leaving only this clean expression — so we do NOT apply relu_derivative here.

    Args:
        Y_pred: (10, m) — softmax probabilities
        Y_true: (10, m) — one-hot encoded labels

    Returns:
        dZ: (10, m) — gradient to pass directly into the last layer's backward()
    """
    return Y_pred - Y_true
