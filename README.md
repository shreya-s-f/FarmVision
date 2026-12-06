# FarmVision 3D — Smart Gardening & Agriculture Ecosystem

> **Grow Smarter. Live Greener.**  
> *"Whether you own two flower pots or twenty acres of farmland, FarmVision 3D helps you grow smarter."*

## Implemented Modules

1. **Cinematic Home Page**: Three.js / React Three Fiber 3D Hero Garden, GSAP & Framer Motion animations, parallax botanical accents, dual-mode showcase, and 2D WebGL fallback.
2. **Authentication & Profile Security**: JWT auth, `bcryptjs` password hashing, forgot/reset password flow, protected routes, and user profile management.
3. **Dual-Mode Dashboard**: Instant switch between **Home Garden Mode** and **Agriculture Mode** with real MongoDB-aggregated KPIs, empty states, care tasks, and AI summary.
4. **My Garden & My Farm**: Full CRUD for virtual gardens, flower pots, agricultural farms, crop zones, inspection logs, and secure image uploads (Cloudinary or local `/uploads`).
5. **Interactive 3D Garden & Farm Explorer**: Live React Three Fiber twin synced to registered plants & crop zones, watering particle animations, lighting modes, and 3D pot repositioning.
6. **AI Plant Doctor**: Google Gemini vision integration for leaf/flower/stem/crop photos with uncertainty disclaimers, configuration status check, and MongoDB history.
7. **Smart Care Planner**: Per-plant watering, fertilizing, sunlight, pruning, and repotting reminders, 7-day care calendar, task completion logs, and missed-task alerts.
8. **Growth Analytics**: Recharts height/health trends, care activity charts, and progress photo comparison timelines based strictly on logged user records.
9. **Weather & Environment**: OpenWeatherMap / Open-Meteo integration with heat, humidity, rain, and wind plant-care recommendations.
10. **Plant Knowledge Hub**: Searchable, category-filtered guides across 10 gardening and sustainable farming topics.
11. **Notifications Center**: Read/unread tracking for watering, missed tasks, AI scan completion, and broadcasts.
12. **Profile & Settings**: Theme switching (Dark Botanical / Light Cream), avatar upload, location & preferences, password updates.
13. **Admin Control Center**: Role-protected platform metrics, user suspension/activation, knowledge CMS, and system broadcasts.

## Setup & Local Development

```bash
cp server/.env.example server/.env
cp client/.env.example client/.env
npm run install:all
npm run dev
```

- Frontend runs on `http://localhost:5173`
- Backend API runs on `http://localhost:5055` (configurable via `PORT` in `server/.env` and `VITE_API_PROXY` in `client`)
- Local dev database persists automatically to `server/.mongodb-data` when no external `MONGODB_URI` daemon is running
- Tests: `npm test`
