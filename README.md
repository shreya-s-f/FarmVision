# FarmVision 3D — Smart Gardening & Agriculture Ecosystem

> **Grow Smarter. Live Greener.**  
> *"Whether you own two flower pots or twenty acres of farmland, FarmVision 3D helps you grow smarter."*

## Overview

FarmVision 3D is a full-stack, interactive 3D smart gardening and agriculture platform supporting both **Home Gardeners** (indoor/outdoor pots, balconies, terraces, herbs) and **Agricultural Farmers** (farms, fields, greenhouses, multi-zone crop monitoring).

## Architecture

- `client/` — React 18, TypeScript, Vite, Tailwind CSS, Three.js / React Three Fiber / Drei, Framer Motion, GSAP, Recharts, React Router
- `server/` — Node.js, Express.js, MongoDB & Mongoose, JWT Authentication, Gemini AI Plant Doctor, Cloudinary / local image upload, Weather integration

## Getting Started

1. Copy environment templates:
   ```bash
   cp server/.env.example server/.env
   cp client/.env.example client/.env
   ```
2. Install dependencies:
   ```bash
   npm run install:all
   ```
3. Run development servers:
   ```bash
   npm run dev
   ```
4. Run test suites:
   ```bash
   npm test
   ```
