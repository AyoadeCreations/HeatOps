# HeatOps

**AI heat operations manager** — turns hyperlocal heat forecasts into operational decisions.

> Core Loop: Forecast → Detect → Quantify → Decide → Act

---

## Demo Scenario

**Acme Construction** · 120 workers · 3 sites in Phoenix, AZ  
Tomorrow: concrete pouring, steel framing, interior finishing  
Heat exposure: **$8,420** → recommended plan: **$3,031** (saves $5,389)

---

## Tech Stack

| Layer | Tech |
|-------|------|
| Frontend | React 18 + TypeScript + Tailwind CSS |
| Backend | Node.js + Express |
| API | FortyGuard Temperature API (+ mock fallback) |
| Deploy | Vercel (frontend) · Railway/Render (backend) |

---

## Project Structure

```
heatops/
├── backend/
│   ├── server.js
│   ├── .env
│   ├── package.json
│   ├── routes/
│   │   ├── health.js
│   │   ├── operations.js
│   │   └── fortyguard.js
│   ├── services/
│   │   ├── heatAnalyzer.js
│   │   └── fortyguardClient.js
│   └── data/
│       └── mockData.js
│
└── frontend/
    ├── src/
    │   ├── components/
    │   │   ├── Dashboard.tsx
    │   │   ├── HeatCostBlock.tsx
    │   │   ├── SiteCard.tsx
    │   │   ├── RecommendationCard.tsx
    │   │   └── ComparisonView.tsx
    │   ├── hooks/
    │   │   ├── useFortyGuard.ts
    │   │   ├── useOperations.ts
    │   │   └── useAnalysis.ts
    │   ├── types/index.ts
    │   ├── utils/
    │   │   ├── calculations.ts
    │   │   ├── formatters.ts
    │   │   └── api.ts
    │   ├── context/HeatContext.tsx
    │   ├── App.tsx
    │   └── index.css
    ├── public/
    ├── package.json
    ├── tsconfig.json
    └── tailwind.config.js
```

---

## Quick Start

### Backend

```bash
cd backend
npm install
cp .env.example .env     # Add your FortyGuard API key
npm run dev              # Runs on http://localhost:5000
```

### Frontend

```bash
cd frontend
npm install
npm run dev              # Runs on http://localhost:3000
```

---

## API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/health` | Health check |
| GET | `/api/operations/company` | Acme Construction data |
| GET | `/api/heat-forecast` | Phoenix forecast (real or mock) |
| POST | `/api/operations/analyze` | Heat cost analysis + recommendations |

---

## Environment Variables

### Backend `.env`
```
PORT=5000
FORTYGUARD_API_KEY=your_api_key_here
FORTYGUARD_BASE_URL=https://api.fortyguard.com
NODE_ENV=development
```

### Frontend `.env`
```
VITE_API_BASE_URL=http://localhost:5000
```

---

## Deployment

- **Frontend**: Connect repo to [Vercel](https://vercel.com), set `VITE_API_BASE_URL` to your backend URL
- **Backend**: Deploy to [Railway](https://railway.app) or [Render](https://render.com), set all env vars

---

## Algorithm

Heat exposure cost formula:

```
Productivity Loss = f(WBGT °C, task intensity)
Cost Exposure = Hours × Workers × Hourly Rate × Productivity Loss
```

Baseline productivity loss by WBGT:
- 20°C → 0% loss
- 25°C → 2% loss  
- 28°C → 7% loss
- 31°C → 15% loss
- 32°C → 25% loss
- 33°C → 40% loss

High-intensity multiplier: 1.2x · Low-intensity multiplier: 0.7x

---

## Hackathon Sprint: Aug 3–17, 2026

Built for the 14-day hackathon. Success criteria: functional, correct, usable, deployable, demifiable, distinctive, defensible.
