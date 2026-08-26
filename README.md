# 🛡️ RiskLens AI — Enterprise AI Risk Intelligence & Management Platform

RiskLens AI is a modern, full-stack Enterprise Risk Management platform powered by **Google Gemini AI (`gemini-3.6-flash`)**. It enables teams to identify, evaluate, visualize, and mitigate business and technical risks with real-time telemetry, automated risk matrices, and AI-driven root cause analyses.

---

## 🌟 Key Features

- **🔐 Secure JWT Authentication:** User registration, password encryption with `bcryptjs`, and session state management.
- **📊 Real-time Analytics Dashboard:**
  - Executive KPI summary cards (Total Risks, Critical, High, Moderate, Low, AI Deep-Dives).
  - Time-series risk score trend charts with Recharts.
  - Severity breakdown & categorical exposure bars.
  - Interactive 5x5 Risk Heatmap & Probability-Impact Matrix.
- **📋 Full-Featured Risk Register (CRUD):**
  - Add, edit, and delete risks with live automatic score calculation (`Score = Probability × Impact`).
  - Search across titles, descriptions, owners, and mitigations.
  - Multi-filtering by Severity, Category, and Lifecycle Status (`Open`, `In Progress`, `Mitigated`, `Closed`).
  - 1-Click enterprise sample risk seeder for quick demonstration.
- **🔬 Gemini AI Risk Analyser Laboratory (`/ai-analyser`):**
  - Root Cause Analysis
  - Business & Financial Impact Forecasting
  - Early Warning Indicators
  - Recommended Mitigation Blueprints
  - Long-term Prevention Strategies
  - AI Confidence Score (0-100%)
- **🤖 Contextual AI Risk Assistant (`/ai-assistant`):**
  - Conversational chatbot with live MongoDB risk portfolio awareness.
  - Suggestion prompt chips for quick strategic queries.
  - Rich Markdown response formatting.

---

## 🛠️ Technology Stack

- **Frontend:** React 19, TypeScript, Vite, Recharts, Lucide Icons, React Router v7, React Markdown, Custom Vanilla CSS.
- **Backend:** Node.js, Express.js, MongoDB (Mongoose), JWT, bcryptjs, `@google/generative-ai` (`gemini-3.6-flash`).

---

## 🚀 Getting Started Locally

### 1. Clone the Repository
```bash
git clone https://github.com/<your-username>/<your-repo-name>.git
cd RiskManager-AI
```

### 2. Backend Setup
```bash
cd server
npm install
```
Create a `.env` file in `server/` (see `server/.env.example`):
```env
PORT=5000
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=your_jwt_secret_key
GEMINI_API_KEY=your_gemini_api_key
```
Start backend:
```bash
npm start
# Runs on http://localhost:5000
```

### 3. Frontend Setup
```bash
cd ../client
npm install
npm run dev
# Runs on http://localhost:5173
```

---

## 🌐 Deploying to the Web (Free & Easy)

### Step 1: Deploy Backend (e.g. Render / Railway)
1. Push your repository to GitHub.
2. Sign in to [Render.com](https://render.com) or [Railway.app](https://railway.app).
3. Create a **New Web Service** connected to your GitHub repo.
4. Set:
   - **Root Directory:** `server`
   - **Build Command:** `npm install`
   - **Start Command:** `node server.js`
5. Add Environment Variables:
   - `MONGO_URI`
   - `JWT_SECRET`
   - `GEMINI_API_KEY`
6. Copy your deployed backend URL (e.g. `https://risklens-api.onrender.com`).

### Step 2: Deploy Frontend (e.g. Vercel / Netlify)
1. Sign in to [Vercel](https://vercel.com).
2. Click **Add New Project** and select your GitHub repo.
3. Set:
   - **Framework Preset:** `Vite`
   - **Root Directory:** `client`
   - **Build Command:** `npm run build`
   - **Output Directory:** `dist`
4. Add Environment Variable:
   - `VITE_API_URL` = `https://risklens-api.onrender.com/api` (your deployed backend URL)
5. Click **Deploy**! 🚀
