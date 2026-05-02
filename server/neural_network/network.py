import numpy as np
from .layers import DenseLayer


class NeuralNetwork:
    """3-layer neural network: 784 → 128 (ReLU) → 64 (ReLU) → 10 (Softmax)."""

    def __init__(self):
        self.layers = [
            DenseLayer(784, 128, activation='relu'),
            DenseLayer(128, 64,  activation='relu'),
            DenseLayer(64,  10,  activation='softmax'),
        ]

    def forward(self, X):
        """Run a full forward pass through all layers.

        Args:
            X: (784, m) — input pixel values

        Returns:
            A: (10, m) — probability distribution over digits 0–9
        """
        A = X
        for layer in self.layers:
            A = layer.forward(A)
        return A

    def backward(self, dA, learning_rate):
        """Backpropagate gradients through all layers in reverse order.

        Args:
            dA: (10, m) — initial gradient (Y_pred - Y_true from cross-entropy + softmax)
            learning_rate: step size for gradient descent
        """
        for layer in reversed(self.layers):
            dA = layer.backward(dA, learning_rate)

    def predict(self, X):
        """Return the predicted digit class for each sample.

        Args:
            X: (784, m)

        Returns:
            (m,) integer array — predicted digit index (0–9) per sample
        """
        probs = self.forward(X)
        return np.argmax(probs, axis=0)

    def accuracy(self, X, Y_true):
        """Compute classification accuracy.

        Args:
            X:      (784, m)
            Y_true: (10, m) one-hot encoded labels

        Returns:
            Float accuracy in [0, 1]  (e.g. 0.9732 = 97.32%)
        """
        predictions = self.predict(X)
        true_labels = np.argmax(Y_true, axis=0)
        return float(np.mean(predictions == true_labels))

    def save(self, path):
        """Persist all layer weights and biases to a .npz file.

        Args:
            path: file path (e.g. "models/weights.npz")
        """
        np.savez(
            path,
            W0=self.layers[0].W, b0=self.layers[0].b,
            W1=self.layers[1].W, b1=self.layers[1].b,
            W2=self.layers[2].W, b2=self.layers[2].b,
        )

    def load(self, path):
        """Load weights and biases from a .npz file into this network.

        Args:
            path: file path (e.g. "models/weights.npz")

        Raises:
            FileNotFoundError: if the model file doesn't exist yet
        """
        try:
            data = np.load(path)
        except FileNotFoundError:
            raise FileNotFoundError("Model not found. Train first.")

        for i, layer in enumerate(self.layers):
            layer.W = data[f'W{i}']
            layer.b = data[f'b{i}']
