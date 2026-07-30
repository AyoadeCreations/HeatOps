# HeatOps — Design Moodboard & Interface Specification
**Two interfaces. Two users. One product.**

---

## Visual DNA — Extracted from References

| Element | Source | Applied to HeatOps |
|---|---|---|
| Illustrated weather hero cards | NGIJIK, Oripio | Site condition cards with heat illustrations |
| Warm orange/teal gradient cards | NGIJIK, Oripio | Risk-level colored bento tiles |
| Left icon sidebar + content area | NGIJIK, Oripio | Manager nav: Dashboard / Sites / Schedule / Reports |
| KPI stat row (4 numbers across top) | Boltshift | Manager: Total Exposure / Sites / Workers / Savings |
| Bar chart + gauge | Boltshift | Weekly exposure trend / daily risk gauge |
| Data table with status badges | Boltshift | Task schedule table with risk badges |
| Dark mode 7-day forecast strip | Dark weather | Worker: 7-hour safe window strip |
| Global map with pinned locations | Oripio, Dark weather | Manager: site map with WBGT pins |
| City/location list panel | Dark weather | Worker: site assignment + conditions |
| Soft rounded cards, lots of white space | All four | Consistent card radius 12–16px, bg white/slate-50 |

---

## Color System

### Manager Interface — "Command" palette
```
Primary blue     #0052CC   → KPI headers, active nav, primary CTA
Sky blue         #2e9ef4   → Charts, forecast gradients
Lime accent      #c8f135   → Savings callouts, positive deltas
Heat critical    #E74C3C   → Danger zone, stop-work alerts
Heat high        #E67E22   → Caution, monitor closely
Heat moderate    #F39C12   → Attention needed
Heat safe        #2DCC71   → Safe windows, recommended state
Background       #FAFBFC   → Page background
Card surface     #FFFFFF   → All cards
Border           #ECEFF1   → Subtle dividers
```

### Worker Interface — "Field" palette
```
Background       #0F1117   → Dark mode base (Image 4 reference)
Card surface     #1A1D24   → Elevated cards
Card border      #2A2D35   → Subtle separation
Primary accent   #4D94FF   → Highlights, active state
Safe green       #2DCC71   → Safe hours, go indicators
Danger red       #E74C3C   → Stop work, danger hours
Warning orange   #E67E22   → Caution, slow down
Text primary     #FFFFFF   → Main labels
Text secondary   #8A9BB0   → Supporting info
```
> Worker is dark because: outdoor glare makes light UIs unreadable on phone screens in direct sunlight. Dark backgrounds hold contrast better at 110°F on a construction site.

---

## Typography

| Usage | Size | Weight | Reference |
|---|---|---|---|
| Page title | 28–32px | 700 | Boltshift "Sales Overview" |
| KPI number | 36–48px | 700 | Boltshift "$8,220" |
| Card title | 16–18px | 600 | NGIJIK card headers |
| Body / labels | 13–14px | 400–500 | All references |
| Stat label | 11px uppercase | 600 | Boltshift "Total Sales" |
| Worker big temp | 56–72px | 800 | Dark weather "16°" |
| Worker status | 18–20px | 700 | NGIJIK "22°C Partly Cloudy" |

Font: **Inter** (already installed) — matches all four references exactly.

---

## Component Library

### Shared components (both interfaces)
- `HeatBadge` — pill badge: SAFE / CAUTION / DANGER / EXTREME
- `WBGTBar` — single horizontal bar colored by WBGT level
- `HourBlock` — 1-hour tile showing temp + risk color (from dark weather ref)
- `SitePin` — map pin with embedded risk color dot

---

## INTERFACE 1: EMPLOYER / SITE MANAGER
**Platform:** Desktop-first, responsive to tablet
**Mental model:** "Command center" — I need to make scheduling decisions for all 3 sites before the crew arrives

### Layout — Boltshift + Oripio hybrid
```
┌─────┬──────────────────────────────────────────────────┐
│     │  [KPI ROW: Total Exposure / Sites / Workers / Savings] │
│SIDE │──────────────────────────────────────────────────┤
│ NAV │  [Savings Banner — "Reschedule saves $3,864 today"]    │
│     │──────────────────────┬───────────────────────────┤
│ 🔥  │  LEFT COL (2/5)      │  RIGHT COL (3/5)          │
│ 📍  │  Scenario Toggle     │  Plan Comparison          │
│ 📅  │  Cost Block          │  (current vs recommended) │
│ 📊  │  "What this means"   │  AI Recommendations       │
│ ⚙️  │  Breakdown table     │                           │
│     │──────────────────────┴───────────────────────────┤
│     │  [SITE CARDS ROW — 3 cols]                        │
└─────┴──────────────────────────────────────────────────┘
```

### Sidebar Nav (NGIJIK / Oripio reference)
- Narrow icon sidebar (56px wide), expands to labeled on hover/md+
- Icons: Dashboard 🔥, Sites 📍, Schedule 📅, Reports 📊, Settings ⚙️
- Active state: orange pill indicator (Oripio style)
- Bottom: user avatar + sign out

### KPI Stat Row (Boltshift reference)
4 cards across the top, each with:
- Small label (uppercase, 11px)
- Big number (36px bold)
- Delta vs yesterday (↑↓ with color)
- Icon in colored circle (Boltshift style)

```
┌─────────────────┐ ┌─────────────────┐ ┌─────────────────┐ ┌─────────────────┐
│ 🔥 EXPOSURE     │ │ 📍 ACTIVE SITES  │ │ 👷 AT RISK       │ │ 💰 SAVINGS AVAIL │
│ $5,001          │ │ 3               │ │ 85 workers      │ │ $3,864          │
│ ↑ 12% vs avg   │ │ all operational  │ │ during peak hrs  │ │ by rescheduling  │
└─────────────────┘ └─────────────────┘ └─────────────────┘ └─────────────────┘
```

### Site Cards (NGIJIK illustrated cards reference)
Each card has:
- Illustrated weather header (gradient sky, sun/haze illustration)
- Site name + worker count
- One-line plain-language status
- Minimal WBGT chart (3 rows only)
- Task row with ✓/⚠ + cost

### Employer-Specific Screens

**Screen 1: Dashboard** (current — improved per moodboard)
**Screen 2: Sites Map** — Oripio map reference, pins colored by WBGT, click pin → site detail drawer
**Screen 3: Schedule** — Boltshift data table style: task rows, time column, risk badge, cost column, reschedule button
**Screen 4: Weekly Report** — Boltshift bar chart: daily exposure this week, gauge for month-to-date risk level

---

## INTERFACE 2: CONSTRUCTION WORKER
**Platform:** Mobile-first (phone). Tablet secondary.
**Mental model:** "Today's briefing" — I need to know: am I safe right now? When should I work? When should I rest?

> Worker does NOT need costs, recommendations, or comparison views.
> Worker needs: current conditions, safe hours today, personal alert.

### Layout — Dark weather reference
```
┌─────────────────────────────────┐
│  👷 Hey, Marcus        Site A   │  ← greeting + assigned site
│  Phoenix, AZ    Thu Jul 31      │
├─────────────────────────────────┤
│                                 │
│  🌡️  RIGHT NOW                  │
│      113°F  ·  33.9°C WBGT     │  ← big temp (Dark weather "16°" ref)
│                                 │
│  ████████████ EXTREME HEAT      │  ← color fill risk bar
│  Avoid heavy physical work      │
│                                 │
├─────────────────────────────────┤
│  YOUR SAFE HOURS TODAY          │
│  ┌──┬──┬──┬──┬──┬──┬──┬──┐    │
│  │6 │7 │8 │9 │10│11│12│1 │    │  ← hourly tiles (Dark weather ref)
│  │🟢│🟢│🟢│🟡│🔴│🔴│🔴│🔴│    │
│  └──┴──┴──┴──┴──┴──┴──┴──┘    │
│  Best window: 6am – 9am ✓      │
├─────────────────────────────────┤
│  YOUR TASKS TODAY               │
│  ✓ Concrete Pouring             │  ← task assigned to worker
│    Moved to 6am–9am · Safe ✓   │
│    Wear PPE + hydrate q30min    │
├─────────────────────────────────┤
│  💧 HYDRATION REMINDER          │
│  Last drink: 18 min ago         │
│  [I drank water ✓]              │
└─────────────────────────────────┘
```

### Worker-Specific Screens

**Screen 1: Today's Briefing** (home screen — described above)
**Screen 2: My Hours** — full 6am–6pm hourly strip, tap any hour for details
**Screen 3: My Tasks** — list of assigned tasks with safe/unsafe status, PPE requirements
**Screen 4: Alerts** — push notification history: "Heat alert: take shelter 12pm–3pm"

### Worker UX Principles
- **Largest possible text** — gloves + sunlight means fat fingers and squinting
- **Color first, text second** — green/red must be obvious without reading
- **One action per screen** — no cognitive load, one thing to act on
- **Haptic alerts** — phone vibrates at heat threshold crossings (future)
- **No scrolling on critical info** — danger status must be above the fold always

---

## Interaction Patterns

| Pattern | Manager | Worker |
|---|---|---|
| Primary nav | Left sidebar (icon + label) | Bottom tab bar (4 tabs) |
| Data density | High — tables, charts, multi-col | Low — 1 key fact per card |
| Charts | Bar chart, gauge, WBGT timeline | Simple hourly colored tiles |
| Color mode | Light (#FAFBFC bg) | Dark (#0F1117 bg) |
| Font size range | 11px–48px | 16px–72px |
| Primary action | "Apply Recommendations" button | "I drank water ✓" / acknowledge |
| Alert style | Top banner (non-blocking) | Full-screen overlay (blocking) |

---

## Illustration Style (NGIJIK / Oripio reference)
- Soft 3D-style weather illustrations for site cards
- Sun/haze for extreme heat, not rain clouds
- Worker silhouette illustration in hero of worker briefing screen
- Consistent orange/teal gradient in illustrated cards
- Keep illustrations small (card header height ~80px) — functional not decorative

---

## What to Build Next (Priority Order)

### Manager interface updates
1. Add left sidebar nav (replaces top header)
2. Add KPI stat row at top of dashboard
3. Add Sites Map screen (basic, with colored pins)
4. Add Schedule table screen (task list with risk badges)

### Worker interface (net new)
1. Build dark-mode worker shell (separate route `/worker`)
2. Today's Briefing screen — big temp, safe hours strip, task list
3. Hydration reminder widget
4. Bottom tab nav

### Auth routing
- Manager login → `/app` (light dashboard)
- Worker login → `/worker` (dark briefing)
- Already captured in `userType` from `localStorage`

---

## Implementation Notes
- No new dependencies needed — Tailwind dark mode via `class` strategy
- Worker interface: add `dark` class to root div, all colors via dark: variants
- Illustrations: use SVG inline or emoji-based — no image CDN dependency
- Charts: currently custom SVG/div-based — sufficient for hackathon, Recharts for post-hackathon
