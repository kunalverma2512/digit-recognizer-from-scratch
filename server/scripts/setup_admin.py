#!/usr/bin/env python3
"""
setup_admin.py — One-time setup script for the neural-net-scratch server.

Run this ONCE before deploying:
    cd server
    source .venv/bin/activate
    python scripts/setup_admin.py

What it does:
  1. Downloads MNIST dataset to server/data/mnist_cache/ (commit these files to git)
  2. Asks you to choose a 9-digit admin PIN
  3. Computes SHA-256 of the PIN
  4. Writes TRAIN_SECRET_HASH to server/.env

After running:
  - Commit server/data/mnist_cache/*.gz to git
  - NEVER commit server/.env (it's in .gitignore)
  - Set TRAIN_SECRET_HASH as an environment secret on your hosting platform
"""
import hashlib
import os
import sys

# Allow importing from parent directory
sys.path.insert(0, os.path.join(os.path.dirname(__file__), '..'))


def compute_sha256(text: str) -> str:
    return hashlib.sha256(text.encode('utf-8')).hexdigest()


def write_env(hash_value: str):
    env_path = os.path.join(os.path.dirname(__file__), '..', '.env')
    lines = []
    if os.path.exists(env_path):
        with open(env_path) as f:
            lines = [l for l in f.readlines() if not l.startswith('TRAIN_SECRET_HASH')]
    lines.append(f'TRAIN_SECRET_HASH={hash_value}\n')
    with open(env_path, 'w') as f:
        f.writelines(lines)
    print(f'\n✅  Written to {os.path.abspath(env_path)}')
    print(f'    TRAIN_SECRET_HASH={hash_value}')
    print('\n⚠️   Never commit .env to git!')
    print('    Add TRAIN_SECRET_HASH as a secret on your hosting platform.\n')


def download_mnist():
    print('\n── Step 1: Downloading MNIST ─────────────────────────────────────────')
    from data.mnist_loader import load_mnist
    X_train, Y_train, X_test, Y_test = load_mnist()
    print(f'   X_train: {X_train.shape}  Y_train: {Y_train.shape}')
    print(f'   X_test:  {X_test.shape}  Y_test:  {Y_test.shape}')
    print('   ✅  MNIST downloaded to server/data/mnist_cache/')
    print('   👉  Commit server/data/mnist_cache/*.gz to git so deployed')
    print('       servers never need to download anything.\n')


def choose_pin():
    print('── Step 2: Choose your 9-digit admin PIN ─────────────────────────────')
    while True:
        pin = input('   Enter a 9-digit PIN (digits only): ').strip()
        if len(pin) == 9 and pin.isdigit():
            confirm = input(f'   Confirm PIN [{pin}]: ').strip()
            if confirm == pin:
                return pin
            print('   PINs do not match, try again.')
        else:
            print('   PIN must be exactly 9 digits.')


def main():
    print('╔══════════════════════════════════════════════════════════╗')
    print('║         neural-net-scratch — Admin Setup Script          ║')
    print('╚══════════════════════════════════════════════════════════╝\n')

    download_mnist()

    pin = choose_pin()
    pin_hash = compute_sha256(pin)

    print('\n── Step 3: Security summary ──────────────────────────────────────────')
    print(f'   Raw PIN    : {"*" * 9}  (never stored or transmitted)')
    print(f'   SHA-256    : {pin_hash}')
    print('   Algorithm  : SHA-256 (one-way — hash cannot be reversed to PIN)')
    print('   Comparison : hmac.compare_digest (constant-time, prevents timing attacks)')
    print('   Token flow : browser hashes PIN → server verifies hash → issues UUID token')

    write_env(pin_hash)

    print('── Done ──────────────────────────────────────────────────────────────')
    print('   Next steps:')
    print('   1. git add server/data/mnist_cache/')
    print('   2. git add server/models/weights.npz  (after training locally)')
    print('   3. git commit -m "add: pre-downloaded MNIST and trained weights"')
    print('   4. Deploy — server starts with zero downloads needed\n')


if __name__ == '__main__':
    main()
