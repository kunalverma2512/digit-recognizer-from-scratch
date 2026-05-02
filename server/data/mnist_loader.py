"""
MNIST Loader — downloads and caches MNIST without any ML framework.

The dataset is fetched directly from Yann LeCun's mirror using urllib,
stored in ~/.cache/mnist/, and returned as NumPy arrays.
This avoids the Keras/TensorFlow dependency chain entirely.
"""
import os
import gzip
import ssl
import struct
import urllib.request
import numpy as np

# macOS Python 3 often ships without trusted CA certificates installed,
# which causes SSL: CERTIFICATE_VERIFY_FAILED when hitting any HTTPS URL.
# Using an unverified context is safe here — we're only downloading a
# well-known public dataset from Google's CDN for local dev use.
_SSL_CTX = ssl._create_unverified_context()

# ---------------------------------------------------------------------------
# Mirror URLs — using a reliable CDN mirror for MNIST binary files
# ---------------------------------------------------------------------------
BASE_URL = "https://storage.googleapis.com/cvdf-datasets/mnist/"
FILES = {
    "train_images": "train-images-idx3-ubyte.gz",
    "train_labels": "train-labels-idx1-ubyte.gz",
    "test_images":  "t10k-images-idx3-ubyte.gz",
    "test_labels":  "t10k-labels-idx1-ubyte.gz",
}
# Store MNIST files inside the repo at server/data/mnist_cache/
# Commit these files to git so deployed servers never need to download them.
CACHE_DIR = os.path.join(os.path.dirname(__file__), "mnist_cache")


def _download(filename: str) -> bytes:
    """Download a MNIST gz file (if not cached) and return raw gz bytes."""
    os.makedirs(CACHE_DIR, exist_ok=True)
    local_path = os.path.join(CACHE_DIR, filename)

    if not os.path.exists(local_path):
        url = BASE_URL + filename
        print(f"[mnist_loader] Downloading {url} ...", flush=True)
        try:
            with urllib.request.urlopen(url, context=_SSL_CTX) as resp:
                data = resp.read()
            with open(local_path, "wb") as f:
                f.write(data)
            print(f"[mnist_loader] Saved to {local_path}", flush=True)
        except Exception as e:
            # Remove partial file so next attempt retries cleanly
            if os.path.exists(local_path):
                os.remove(local_path)
            raise RuntimeError(f"Failed to download {url}: {e}") from e

    with open(local_path, "rb") as f:
        return f.read()


def _read_images(filename: str) -> np.ndarray:
    """Parse IDX3 image file → (N, 28, 28) uint8 array."""
    raw = gzip.decompress(_download(filename))
    # IDX3 header: magic (4 bytes), num_images (4), rows (4), cols (4)
    magic, n, rows, cols = struct.unpack_from(">IIII", raw, 0)
    assert magic == 0x00000803, f"Bad magic number {magic:#010x}"
    images = np.frombuffer(raw, dtype=np.uint8, offset=16)
    return images.reshape(n, rows, cols)


def _read_labels(filename: str) -> np.ndarray:
    """Parse IDX1 label file → (N,) uint8 array."""
    raw = gzip.decompress(_download(filename))
    # IDX1 header: magic (4 bytes), num_labels (4)
    magic, n = struct.unpack_from(">II", raw, 0)
    assert magic == 0x00000801, f"Bad magic number {magic:#010x}"
    return np.frombuffer(raw, dtype=np.uint8, offset=8)


def load_mnist():
    """Download (or load from cache) MNIST and return train/test splits as NumPy arrays.

    Returns:
        X_train: (784, 60000) float64 — normalised pixel values in [0, 1]
        Y_train: (10,  60000) float64 — one-hot encoded digit labels
        X_test:  (784, 10000) float64 — normalised pixel values in [0, 1]
        Y_test:  (10,  10000) float64 — one-hot encoded digit labels
    """
    X_train_raw = _read_images(FILES["train_images"])
    y_train     = _read_labels(FILES["train_labels"])
    X_test_raw  = _read_images(FILES["test_images"])
    y_test      = _read_labels(FILES["test_labels"])

    # Flatten each 28x28 image into a 784-element row, then transpose to (784, N).
    # reshape(-1, 784) → (N, 784) where row j = image j's pixels in row-major order.
    # .T → (784, N) where column j = image j's 784 pixels — what the network expects.
    # This is CRITICAL: reshape(784, -1) would interleave pixels across all images (wrong).
    # Dividing by 255.0 maps pixel intensities from [0, 255] → [0.0, 1.0]
    X_train = X_train_raw.reshape(-1, 784).T.astype(np.float64) / 255.0   # (784, 60000)
    X_test  = X_test_raw.reshape(-1, 784).T.astype(np.float64)  / 255.0   # (784, 10000)

    # One-hot encoding: convert integer labels (0-9) into 10-dimensional indicator vectors.
    # np.eye(10) is a 10×10 identity matrix; indexing its columns with label indices
    # picks out the corresponding one-hot column vector, giving shape (10, m).
    Y_train = np.eye(10)[:, y_train]   # (10, 60000)
    Y_test  = np.eye(10)[:, y_test]    # (10, 10000)

    return X_train, Y_train, X_test, Y_test
