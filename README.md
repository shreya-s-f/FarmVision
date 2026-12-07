# FarmVision 3D

> **Grow Smarter. Live Greener.**  
> *A dual-mode 3D smart gardening and agriculture web application for managing balcony flower pots, home gardens, and multi-zone farms.*

---

## Features

- **Interactive 3D Botanical Hero & Explorer**: Live Three.js / React Three Fiber 3D plants (`Crimson Rose`, `Monstera Deliciosa`, `Snake Plant`), mouse hover look-around, drag orbit/pan, zoom controls, lighting modes (`Morning`, `Noon`, `Sunset`), 3D watering animations, and pot/zone placement editing.
- **Dual Ecosystem Mode**: Switch seamlessly between **Home Garden Mode** (balconies, terraces, flower pots, indoor herbs) and **Agriculture Mode** (crop zones, fields, polyhouses, and farm inspections) under one account.
- **My Garden & My Farm Management**: Create virtual gardens or farms, add plants/crop zones with quick botanical presets, upload real photos, filter by category or health status, and log watering in one click.
- **AI Plant Doctor (Google Gemini)**: Upload leaf, flower, stem, or crop photos for structured AI health triage (possible issue, severity, possible causes, next steps) plus a live **AI Plant-Care Assistant** Q&A chat.
- **Smart Care Planner**: Create custom watering, fertilizing, pruning, sunlight, repotting, and pest-check reminders, auto-sync schedules from registered plants, view a 7-day calendar, and mark tasks complete.
- **Growth Analytics & Progress Timeline**: Track logged height, leaf count, health score charts (Weekly / Monthly), completed care activity, and a real photo progress gallery.
- **Weather & Microclimate Advice**: Local forecast and actionable garden protection alerts (heat, humidity, wind, rain) powered by OpenWeatherMap with Open-Meteo fallback.
- **Plant Knowledge Hub & Notifications**: Searchable botanical guides across 10 topics plus read/unread activity notifications and Dark Botanical / Light Cream theme switching.

---

## Tech Stack

| Layer | Technologies |
| --- | --- |
| **Frontend** | React 18, TypeScript, Vite 5, React Router v6, Tailwind CSS |
| **3D & Motion** | Three.js, React Three Fiber (`@react-three/fiber`, `@react-three/drei`), Framer Motion, GSAP |
| **Charts & Icons** | Recharts, Lucide React |
| **Backend** | Node.js, Express 4, JWT (`jsonwebtoken`), `bcryptjs`, Helmet, CORS, Express Rate Limit, Express Validator |
| **Database** | MongoDB, Mongoose 8 (plus persistent local `mongodb-memory-server` runner for dev/tests) |
| **AI & External APIs** | Google Gemini API (`@google/generative-ai`, `gemini-2.5-flash-lite`), OpenWeatherMap API / Open-Meteo API |
| **Media & Uploads** | Multer, Cloudinary (optional) or local `/uploads` |
| **Testing** | Vitest, React Testing Library, Supertest |

---

## How It Works

1. **Account & Ecosystem Mode**: Register or sign in via JWT-secured authentication (`Home Gardener`, `Farmer`, or `Both`). Switch between **Garden** and **Farm** modes anytime from the sidebar or Dashboard.
2. **Virtual Space & 3D Twin**: Create a virtual garden or farm and register your plants or crop zones with photos. Every entry syncs automatically into the **3D Explorer**, where you can inspect health status, trigger watering animations, switch daylight angles, and save 3D coordinates to MongoDB.
3. **AI Plant Doctor (Gemini)**: Upload a leaf, flower, or crop image (`multipart/form-data` via Multer) or ask a care question. The Express backend sends the request to Google Gemini (`gemini-2.5-flash-lite` with model fallback), saves advisory reports in MongoDB, and triggers a notification.
4. **Care Planner & Growth Analytics**: Auto-sync watering schedules from your registered plants, complete daily reminders, and log real height, leaf count, health score, and progress photos to visualize Weekly/Monthly trends in Recharts.
5. **Weather & Knowledge**: Fetch live city weather alerts paired with gardening recommendations alongside searchable plant-care guides.

### Quick Start

```bash
cp server/.env.example server/.env   # Add GEMINI_API_KEY (and optional OPENWEATHER_API_KEY)
npm run install:all
npm run dev                          # Client: http://localhost:5173 | API: http://localhost:5055 | DB: 27017
```

---

## Outputs

### 1. Home Page — Hero & Interactive 3D Garden Preview
![Home Page Hero 3D Garden](outputs/01-home-page-hero-3d-garden.jpg)

### 2. Home Page — About & Dual Mode (Home Garden / Agriculture)
![Home Page Dual Mode Switcher](outputs/02-home-page-dual-mode.jpg)

### 3. Home Page — Platform Benefits Overview
![Home Page Platform Benefits](outputs/03-home-page-platform-benefits.jpg)

### 4. Dashboard Page — Home Garden Mode
![Dashboard Home Garden Mode](outputs/04-dashboard-home-garden.jpg)

### 5. Dashboard Page — Agriculture (Farm) Mode
![Dashboard Agriculture Mode](outputs/05-dashboard-agriculture-farm.jpg)

### 6. My Garden & Flower Pots Page
![My Garden and Flower Pots Page](outputs/06-my-garden-flower-pots.jpg)

### 7. 3D Garden & Farm Explorer Page
![3D Garden and Farm Explorer Page](outputs/07-3d-garden-explorer.jpg)

### 8. AI Plant Doctor Page
![AI Plant Doctor Page](outputs/08-ai-plant-doctor.jpg)

### 9. Growth Analytics & Progress Page
![Growth Analytics and Progress Page](outputs/09-growth-analytics-progress.jpg)

### 10. Plant Knowledge Hub Page
![Plant Knowledge Hub Page](outputs/10-knowledge-hub.jpg)
