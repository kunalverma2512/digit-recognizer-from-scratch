import numpy as np


def relu(Z):
    """Apply ReLU activation: clamps all negative values to zero."""
    return np.maximum(0, Z)


def relu_derivative(Z):
    """Return gradient of ReLU: 1 where Z > 0, else 0."""
    return (Z > 0).astype(float)


def softmax(Z):
    """Numerically stable Softmax: convert raw scores to a probability distribution."""
    # Subtract max per column to avoid overflow in exp (numerically stable trick)
    exp_Z = np.exp(Z - np.max(Z, axis=0, keepdims=True))
    return exp_Z / np.sum(exp_Z, axis=0, keepdims=True)


def sigmoid(Z):
    """Apply Sigmoid activation: squashes values to (0, 1)."""
    return 1 / (1 + np.exp(-Z))


def sigmoid_derivative(Z):
    """Return gradient of Sigmoid: sigmoid(Z) * (1 - sigmoid(Z))."""
    s = sigmoid(Z)
    return s * (1 - s)
