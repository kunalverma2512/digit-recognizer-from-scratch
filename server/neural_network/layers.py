import numpy as np
from .activations import relu, relu_derivative, softmax


class DenseLayer:
    """A fully-connected (dense) layer with configurable activation."""

    def __init__(self, input_size, output_size, activation='relu'):
        # He initialization: scales weights by sqrt(2 / fan_in).
        # This prevents vanishing/exploding gradients specifically for ReLU networks
        # by keeping the variance of activations roughly constant across layers.
        self.W = np.random.randn(output_size, input_size) * np.sqrt(2.0 / input_size)
        self.b = np.zeros((output_size, 1))
        self.activation = activation

        # Caches populated during forward pass; used in backward pass
        self.W_cache = None
        self.b_cache = None
        self.Z_cache = None
        self.A_prev_cache = None

    def forward(self, A_prev):
        """Compute the linear transform and apply the activation function.

        Args:
            A_prev: (input_size, m) — activations from previous layer (or raw input X)

        Returns:
            A: (output_size, m) — post-activation output
        """
        # Cache input for use in backward pass
        self.A_prev_cache = A_prev

        # Linear combination: Z = W·A_prev + b
        self.Z_cache = np.dot(self.W, A_prev) + self.b

        if self.activation == 'relu':
            A = relu(self.Z_cache)
        elif self.activation == 'softmax':
            A = softmax(self.Z_cache)
        else:
            raise ValueError(f"Unsupported activation: {self.activation}")

        return A

    def backward(self, dA, learning_rate):
        """Backpropagate gradients and update this layer's weights in-place.

        Args:
            dA: gradient flowing into this layer from the layer above.
                For the softmax output layer this is already dZ = Y_pred - Y_true.
            learning_rate: step size for gradient descent

        Returns:
            dA_prev: gradient to pass to the previous layer
        """
        m = self.A_prev_cache.shape[1]

        if self.activation == 'relu':
            # Chain rule: dL/dZ = dL/dA * dA/dZ
            dZ = dA * relu_derivative(self.Z_cache)
        elif self.activation == 'softmax':
            # Combined cross-entropy + softmax gradient is simply Y_pred - Y_true
            # which is already pre-computed and passed in as dA
            dZ = dA
        else:
            raise ValueError(f"Unsupported activation: {self.activation}")

        # Gradients w.r.t. weights and biases (averaged over batch).
        # L2 regularisation term (lambda * W) is added to dW — this penalises
        # large weights and prevents the model from memorising training data,
        # improving generalisation to hand-drawn digits.
        lambda_reg = 0.0005
        dW = np.dot(dZ, self.A_prev_cache.T) / m + lambda_reg * self.W
        db = np.sum(dZ, axis=1, keepdims=True) / m

        # Gradient to propagate to the previous layer
        dA_prev = np.dot(self.W.T, dZ)

        # Gradient descent update
        self.W -= learning_rate * dW
        self.b -= learning_rate * db

        return dA_prev
