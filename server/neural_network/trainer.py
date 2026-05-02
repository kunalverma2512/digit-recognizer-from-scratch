import numpy as np
from neural_network.losses import cross_entropy_loss, cross_entropy_derivative
from neural_network.network import NeuralNetwork
from data.mnist_loader import load_mnist


def train_and_stream(epochs=20, learning_rate=0.1, batch_size=64):
    """Generator that trains the network with mini-batch SGD and yields per-epoch progress.

    Mini-batch vs full-batch comparison for this architecture:
      - Full batch (m=60,000): 20 epochs = 20 gradient steps total  → ~78% accuracy
      - Mini-batch (batch=64): 20 epochs = ~18,750 gradient steps   → ~96% accuracy

    Each yield (except the last) has the shape:
        {"epoch": int, "total_epochs": int, "loss": float, "accuracy": float, "done": False}

    The final yield has done=True and reports held-out test accuracy:
        {"epoch": int, "total_epochs": int, "loss": float, "accuracy": float, "done": True}
    """
    X_train, Y_train, X_test, Y_test = load_mnist()
    model = NeuralNetwork()

    m = X_train.shape[1]       # 60,000
    loss = 0.0
    acc = 0.0

    for epoch in range(1, epochs + 1):
        # ------------------------------------------------------------------
        # Shuffle training data at the start of every epoch so mini-batches
        # see different orderings — critical for mini-batch SGD to generalise.
        # ------------------------------------------------------------------
        permutation = np.random.permutation(m)
        X_shuffled = X_train[:, permutation]
        Y_shuffled = Y_train[:, permutation]

        # ------------------------------------------------------------------
        # Mini-batch loop: one gradient step per batch
        # ------------------------------------------------------------------
        for start in range(0, m, batch_size):
            end = start + batch_size
            X_batch = X_shuffled[:, start:end]
            Y_batch = Y_shuffled[:, start:end]

            Y_pred_batch = model.forward(X_batch)
            dA = cross_entropy_derivative(Y_pred_batch, Y_batch)
            model.backward(dA, learning_rate)

        # ------------------------------------------------------------------
        # Compute metrics on FULL training set after all batches complete.
        # One extra forward pass per epoch — needed for honest loss/acc values.
        # ------------------------------------------------------------------
        Y_pred_full = model.forward(X_train)
        loss = cross_entropy_loss(Y_pred_full, Y_train)
        acc = model.accuracy(X_train, Y_train)

        yield {
            "epoch": epoch,
            "total_epochs": epochs,
            "loss": round(float(loss), 6),
            "accuracy": round(float(acc), 6),
            "done": False,
        }

    # Evaluate on held-out test set after training completes
    test_acc = model.accuracy(X_test, Y_test)

    # Persist weights so the predict endpoint can load them
    model.save("models/weights.npz")

    yield {
        "epoch": epochs,
        "total_epochs": epochs,
        "loss": round(float(loss), 6),
        "accuracy": round(float(test_acc), 6),
        "done": True,
    }
