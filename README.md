# Neural Network — From Scratch

A full-stack web application that trains and runs a handwritten digit classifier built entirely from mathematical primitives. No ML frameworks are used in the network itself — every layer, activation function, loss computation, and gradient update is implemented in pure NumPy.

Draw a digit on the canvas and watch the network predict it in real time.

---

## What's inside

### Neural Network (NumPy only)
- 3-layer feedforward network: **784 → 128 → 64 → 10**
- Activations: ReLU (hidden layers), Softmax (output)
- Loss: Cross-entropy with numerically stable log
- Training: Mini-batch SGD with He weight initialisation and L2 regularisation
- Trained on **60,000 MNIST samples**, evaluated on **10,000 test samples**
- Achieves **~97–98% test accuracy**

### Backend (FastAPI)
- `POST /predict` — accepts 784 pixel values, returns digit + confidence scores
- `GET /train/stream` — streams training progress epoch-by-epoch via Server-Sent Events
- `POST /train/auth` — admin-only endpoint; issues a one-time token to authorise training

### Frontend (React + Vite)
- **Playground** — draw a digit, get a real-time prediction with confidence bars
- **Train** — live loss/accuracy chart streamed from the backend as training runs
- **About** — architecture walkthrough with an interactive SVG network diagram

---

## Tech Stack

| Layer | Technology |
|---|---|
| Neural network | NumPy |
| API server | FastAPI + Uvicorn |
| Frontend | React, Vite, Tailwind CSS |
| Charts | Recharts |
| Animations | Framer Motion |
| Routing | React Router DOM |
| HTTP client | Axios |

---

## Local Setup

### Prerequisites
- Python 3.11+
- Node.js 18+

### Backend
```bash
cd server
python -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
uvicorn main:app --reload --port 8000
```

### Frontend
```bash
cd client
npm install
npm run dev
```

The app will be available at `http://localhost:5173`.

---

## Environment Variables

### Server (`server/.env`)
```
TRAIN_SECRET_HASH=<sha256-of-your-admin-pin>
CORS_ORIGINS=http://localhost:5173
```

For production, set these as secrets on your hosting platform.  
`CORS_ORIGINS` should be updated to your deployed frontend URL.

---

## How to Use

1. **Train** — Go to the Train page, enter the admin PIN to unlock training, and click Start Training. The chart updates live as the network learns.
2. **Predict** — Go to Playground, draw any digit (0–9) on the canvas, and click Predict.
3. **Explore** — Visit the About page for a visual explanation of the network architecture.

---

## Project Structure

```
neural-net-scratch/
├── client/                  # React frontend
│   └── src/
│       ├── api/             # Axios + EventSource API layer
│       ├── components/      # DrawingCanvas, TrainingChart, NetworkVisualizer, ...
│       ├── hooks/           # useCanvas, useSSE
│       └── pages/           # PlaygroundPage, TrainingPage, ExplainerPage
│
└── server/                  # FastAPI backend
    ├── neural_network/      # Network, layers, activations, losses, trainer
    ├── data/                # MNIST loader + cached dataset files
    ├── models/              # Saved weights (weights.npz)
    └── api/
        └── routes/          # /predict, /train/stream, /train/auth
```

---