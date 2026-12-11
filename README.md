# SukoonAI (React.js + Express.js)

Converted full-stack JavaScript architecture using **React.js (Vite)** for the frontend and **Node.js + Express.js** for the backend, preserving all UI, animations, routing, Supabase integrations, and features from the original Next.js + TypeScript application.

## Folder Structure

```
Sukoon_Re/
├── package.json                  # Workspace helper scripts
├── backend/                      # Node.js + Express.js API server (JavaScript)
│   ├── .env.example
│   ├── package.json
│   └── src/
│       ├── app.js                # Express app setup (CORS, JSON, logging, routes)
│       ├── server.js             # HTTP server entry point
│       ├── config/
│       │   ├── env.js            # Environment variables config
│       │   └── supabase.js       # Supabase public/admin/user-scoped clients
│       ├── controllers/
│       │   ├── chatController.js
│       │   ├── contactController.js
│       │   ├── counsellorController.js
│       │   └── healthController.js
│       ├── middleware/
│       │   ├── authMiddleware.js # JWT Bearer verification via Supabase Auth
│       │   └── errorMiddleware.js
│       ├── routes/
│       │   ├── index.js
│       │   ├── chatRoutes.js
│       │   ├── contactRoutes.js
│       │   ├── counsellorRoutes.js
│       │   └── healthRoutes.js
│       └── services/
│           └── aiService.js      # Dr. Emily Hartman AI service (External agent / Groq / fallback)
└── frontend/                     # React.js + Vite SPA (JavaScript)
    ├── .env.example
    ├── index.html
    ├── jsconfig.json
    ├── package.json
    ├── vite.config.js            # Vite config with @ alias & /api proxy to backend
    ├── public/                   # Static assets & sounds
    └── src/
        ├── App.jsx               # React Router & global providers
        ├── main.jsx              # React DOM entry point
        ├── index.css             # Tailwind v4 + OKLCH design tokens
        ├── hooks/                # Custom hooks
        ├── lib/                  # Supabase client, API client, gamification, translations, utils
        ├── components/           # UI primitives (components/ui) & feature components
        └── pages/                # Route pages (auth, dashboard, counsellor, counsellors, chat, journal, meeting, contact, info)
```

## Getting Started

1. **Install dependencies**
   ```bash
   npm run install:all
   ```

2. **Start the Express backend** (runs on `http://localhost:5000`)
   ```bash
   npm run dev:backend
   ```

3. **Start the React frontend** (runs on `http://localhost:5173`, proxies `/api` to Express)
   ```bash
   npm run dev:frontend
   ```

