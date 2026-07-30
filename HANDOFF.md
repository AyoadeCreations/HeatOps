# HeatOps — Agent Handoff Document
> Last updated: 2026-07-30 · TypeScript: ✅ 0 errors

---

## 1. What HeatOps Is

Heat exposure cost management SaaS for construction site managers. Ingests WBGT weather data, calculates productivity loss per task/site/hour, and recommends reschedules to cut labor cost exposure.

**Stack:**
- Frontend: React 18 + TypeScript + Vite + Tailwind CSS (custom theme)
- Backend: Node.js/Express (no TypeScript)
- Data: FortyGuard WBGT API (falls back to mock data)
- Auth: localStorage demo auth (no real backend auth)

**Dev commands:**
```
# Frontend (port 5173)
cd C:\Users\PC\heatops\frontend
npm run dev

# Backend (port 5000)
cd C:\Users\PC\heatops\backend
node server.js
```

---

## 2. Project Structure

```
heatops/
├── frontend/src/
│   ├── App.tsx                    ← All route definitions
│   ├── main.tsx
│   ├── index.css                  ← Tailwind + component classes
│   ├── pages/
│   │   ├── LandingPage.tsx        ← Public marketing page
│   │   ├── AuthPage.tsx           ← Login/signup + getAuth/clearAuth/saveAuth
│   │   ├── AppPage.tsx            ← Manager shell (Sidebar + Outlet + MobileNav)
│   │   ├── WorkerPage.tsx         ← Dark worker briefing interface
│   │   ├── MapScreen.tsx          ← Sites map with WBGT pins
│   │   └── ScheduleScreen.tsx     ← Task risk table
│   ├── components/
│   │   ├── Dashboard.tsx          ← Manager main view (KPI row + all sub-views)
│   │   ├── Sidebar.tsx            ← Left nav (desktop), collapses to icons
│   │   ├── SiteCard.tsx           ← Per-site forecast + exposure card
│   │   ├── HeatCostBlock.tsx      ← Big cost display with risk indicator
│   │   ├── ComparisonView.tsx     ← Current vs recommended scenario bars
│   │   ├── RecommendationCard.tsx ← Single AI recommendation card
│   │   └── Navbar.tsx             ← Legacy — no longer used (replaced by Sidebar)
│   ├── context/
│   │   └── HeatContext.tsx        ← All data state (company, forecast, analysis)
│   ├── hooks/
│   │   ├── useAnalysis.ts
│   │   ├── useFortyGuard.ts
│   │   └── useOperations.ts
│   ├── utils/
│   │   ├── api.ts                 ← fetchCompany, fetchForecast, fetchAnalysis
│   │   ├── calculations.ts        ← WBGT math, risk levels, savings calc
│   │   └── formatters.ts         ← Currency, temp, time, workers formatters
│   └── types/index.ts             ← All TypeScript interfaces
├── backend/
│   ├── server.js
│   ├── routes/
│   │   ├── health.js
│   │   ├── fortyguard.js          ← GET /api/heat-forecast
│   │   └── operations.js          ← GET /api/operations/company, POST /api/operations/analyze
│   ├── services/
│   │   ├── heatAnalyzer.js        ← Core cost/productivity calculation engine
│   │   └── fortyguardClient.js    ← FortyGuard API wrapper + mock fallback
│   └── data/
│       └── mockData.js            ← Acme Construction demo company data
└── tailwind.config.js             ← Custom color system (heat.*, primary.*, success, danger)
```

---

## 3. Routing Map

```
/                   → LandingPage (public)
/auth               → AuthPage (login/signup — routes to /app or /worker on submit)
/redirect           → AuthRedirect (reads localStorage, goes to right interface)
/app                → AppPage shell (manager, auth-guarded)
  /app              → Dashboard (index — KPI row + analysis + site cards)
  /app/map          → MapScreen (WBGT pin map)
  /app/schedule     → ScheduleScreen (task risk table)
  /app/reports      → ComingSoon stub
  /app/settings     → ComingSoon stub
/worker             → WorkerPage (dark mode, worker auth-guarded)
*                   → Navigate to /
```

**Auth routing logic:**
- `AuthPage.tsx` calls `navigate(userType === 'worker' ? '/worker' : '/app')` on login
- `/redirect` route reads `getAuth()` and redirects accordingly
- Both `/app` and `/worker` check `getAuth()?.authed` and redirect to `/auth` if not set

---

## 4. Completed Features (All 4 from the sprint)

### ✅ 1. Left Sidebar Nav (replaces top header for manager)
- **File:** `src/components/Sidebar.tsx`
- Desktop: `w-14` icon-only → `lg:w-52` with labels
- Shows logo, nav items (Dashboard / Sites Map / Schedule / Reports), Settings, user chip, Sign Out
- Active pill: left-edge colored bar + `bg-primary/10` highlight
- **File:** `src/pages/AppPage.tsx`
- Uses `<Sidebar />` on desktop; `<MobileTopBar />` + `<MobileBottomNav />` on mobile
- `<Outlet />` renders child routes inside the shell

### ✅ 2. KPI Stat Row (4 cards)
- **File:** `src/components/Dashboard.tsx` (lines ~280–360)
- 4 cards in a `grid grid-cols-2 lg:grid-cols-4`:
  1. **Total Exposure** — current plan cost in red (`heat-critical`)
  2. **Active Sites** — count from company data
  3. **Workers at Risk** — `affectedWorkers` from analysis
  4. **Savings Available** — `currentCost - recommendedCost` in green
- Each card has icon badge, stat label, loading skeleton

### ✅ 3. Worker Interface (`/worker` route)
- **File:** `src/pages/WorkerPage.tsx`
- Full dark mode (`#0F1117` background)
- Sections: Current Conditions (big temp + WBGT), Safe Hours hourly strip, My Task Today, Hydration Widget (30-min timer), Emergency 911 button
- Auth guard: redirects to `/auth` if not authed
- `AuthPage` automatically routes workers to `/worker` on login/signup

### ✅ 4. Sites Map (`/app/map`)
- **File:** `src/pages/MapScreen.tsx`
- CSS-based map (no external library needed) — gradient background, grid lines
- Colored circular pins with WBGT value — green/amber/orange/red by risk level
- Hover callouts with site name, worker count, peak temp/WBGT
- Side panel with site cards and risk legend
- Extreme risk sites get a `animate-ping` pulse ring

---

## 5. Key Design System

**Tailwind custom tokens** (defined in `tailwind.config.js`):
```
heat-low      #2DCC71  (green)
heat-moderate #F39C12  (amber)
heat-high     #E67E22  (orange)
heat-critical #E74C3C  (red)
heat-extreme  #C0392B  (dark red)

primary       #0052CC
primary-600   #0043A3
success       #27AE60
```

**Component classes** (in `index.css`):
- `.card` — white rounded shadow box
- `.badge` — inline risk pill
- `.stat-label` — uppercase tracking label
- `.data-row` — flex row with bottom border
- `.skeleton` — shimmer loading placeholder
- `.btn-primary`, `.btn-ghost`, `.btn-success`

---

## 6. Data Flow

```
Backend (/api/operations/company)
  → Company { sites[], tasks[], workers, dailyLaborRate }
  
Backend (/api/heat-forecast?location=Phoenix,AZ&date=tomorrow)
  → HeatForecast { siteForecasts[{ siteId, hourlyForecast[{ hour, wbgt_c, temp_f, ... }] }] }

Backend (POST /api/operations/analyze { companyId, date, scenario })
  → AnalysisResult { scenario, analysis: { totalExposure, exposureByTime[], recommendations[] } }
  
HeatContext.tsx loads all 3 in parallel → provides to all manager screens
WorkerPage.tsx fetches forecast + analysis directly (not via context)
```

---

## 7. Known Issues / Minor Bugs Fixed This Session

1. **Sidebar active pill** — `NavLink` was missing `relative` class; the `absolute` left-edge indicator would escape its container. **Fixed** by adding `relative` to NavLink className.

---

## 8. What's Left to Build (Post-Sprint Roadmap)

### High priority
- **Reports screen** (`/app/reports`) — currently a stub. Should show: weekly exposure trend chart, cost saved this week, sites sorted by cumulative risk
- **Settings screen** (`/app/settings`) — company profile, labor rate override, notification preferences
- **Real auth** — swap localStorage demo auth for JWT + backend `/auth/login` + `/auth/signup` endpoints
- **Mobile sidebar** — currently hidden on mobile (replaced by bottom nav). Could add a slide-in drawer triggered by hamburger

### Medium priority
- **Map improvements** — replace CSS mock map with Mapbox GL or Leaflet for real geographic accuracy
- **Worker assignment** — workers should see their specific assigned site/task, not always `site-a`. Add user–site mapping in backend
- **Push notifications** — `WorkerPage` could trigger browser notifications when WBGT crosses threshold
- **Multi-day forecast** — currently always "tomorrow". Add date picker or 7-day view

### Low priority / Nice to have
- **Navbar.tsx** — the old top `Navbar.tsx` component is now unused. Safe to delete.
- **Reports export** — PDF/CSV export of daily analysis
- **Dark mode for manager** — worker interface is dark; manager uses light theme. Could add a toggle.

---

## 9. Backend API Reference

```
GET  /api/health
GET  /api/operations/company
     → { id, name, workers, dailyLaborRate, sites[], tasks[] }

GET  /api/heat-forecast?location=Phoenix,AZ&date=tomorrow
     → { location, date, source, siteForecasts[] }

POST /api/operations/analyze
     Body: { companyId: "acme-construction", date: "tomorrow", scenario: "current"|"recommended" }
     → { scenario, date, analysis: { totalExposure, exposureByTime[], recommendations[] } }
```

The backend uses `fortyguardClient.js` for live WBGT data and falls back to `mockData.js` if the API key is missing or the request fails. `.env` file has `FORTYGUARD_API_KEY` and `PORT=5000`.

---

## 10. Quick Reproduction Steps

```bash
# 1. Start backend
cd C:\Users\PC\heatops\backend
node server.js
# Should print: HeatOps backend running on port 5000

# 2. Start frontend  
cd C:\Users\PC\heatops\frontend
npm run dev
# Opens at http://localhost:5173

# 3. Test the flows
# Manager:  / → /auth → select "Site Manager" → "Skip demo" → /app
# Worker:   / → /auth → select "Field Worker" → "Skip demo" → /worker
```

---

## 11. Files Modified This Session

| File | Status | Notes |
|------|--------|-------|
| `src/components/Sidebar.tsx` | ✅ Complete | `relative` added to NavLink (active pill fix) |
| `src/pages/AppPage.tsx` | ✅ Complete | Sidebar + Outlet shell, mobile top/bottom nav |
| `src/components/Dashboard.tsx` | ✅ Complete | KPI stat row built in |
| `src/pages/WorkerPage.tsx` | ✅ Complete | Full dark worker interface |
| `src/pages/MapScreen.tsx` | ✅ Complete | WBGT pin map |
| `src/pages/ScheduleScreen.tsx` | ✅ Complete | Task risk table |
| `src/App.tsx` | ✅ Complete | All routes including /worker + AuthRedirect |

**TypeScript status:** `npx tsc --noEmit` → 0 errors ✅
