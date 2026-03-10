# Dog Emotion Classification 🐾

A full-stack AI web app that predicts dog emotions from images and provides behavioural analysis using Google Gemini.

![React](https://img.shields.io/badge/React-Frontend-blue)
![FastAPI](https://img.shields.io/badge/FastAPI-Backend-green)
![Docker](https://img.shields.io/badge/Docker-Ready-blue)

## � Key Features
*   **Emotion Recognition**: Classifies Happy, Sad, Angry, Relaxed, and Alert dogs.
*   **AI Analysis**: Generates care tips and insights using Gemini AI.
*   **Modern UI**: Responsive React interface.

---

## 🐳 Run with Docker (Recommended)

**Prerequisites:** [Docker Desktop](https://www.docker.com/products/docker-desktop/)

1.  **Clone & Enter:**
    ```bash
    git clone <your-repo-url>
    cd <your-repo-folder>
    ```

2.  **Set API Key:**
    Create a `.env` file in the project root and add your [Gemini API Key](https://aistudio.google.com/):
    ```env
    GEMINI_API_KEY=your_actual_key_here
    ```

3.  **Start App:**
    ```bash
    docker-compose up --build
    ```
4.  **Access:** Open [http://localhost:5173](http://localhost:5173).

---

## 💻 Run Locally (Manual Setup)

**Prerequisites:** Python 3.9+, Node.js 18+

### 1. Backend (FastAPI)
```bash
cd backend
python -m venv venv
# Windows: venv\Scripts\activate | Mac/Linux: source venv/bin/activate
pip install -r requirements.txt
export GEMINI_API_KEY="your_key"  # Windows PowerShell: $env:GEMINI_API_KEY="your_key"
uvicorn main:app --reload --port 8000
```

### 2. Frontend (React)
```bash
# Open new terminal
cd frontend
npm install
npm run dev
```
Open [http://localhost:5173](http://localhost:5173).

---

## 👤 Credits
**Developed by:** Wickramarathna H P G K M (IT21234866)
