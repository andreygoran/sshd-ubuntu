# Weather Forecast App

A small full-stack demo: an ASP.NET Core minimal API that returns a (fake)
weather forecast for 5 cities, with a React (Vite) frontend whose built assets
are served by the .NET backend.

```
WeatherApp/
├── server/   # ASP.NET Core 8 minimal API (also serves the React build)
└── client/   # React + Vite frontend
```

## How it works

- `GET /api/weather` returns randomized forecast data for London, New York,
  Tokyo, Sydney and Cape Town.
- The React app is built (`npm run build`) into `server/wwwroot`, and the
  backend serves those static files. `MapFallbackToFile("index.html")` makes
  client-side routing work.

## Prerequisites

- [.NET SDK 8.0](https://dotnet.microsoft.com/download)
- [Node.js 18+](https://nodejs.org/)

## Run in production mode (backend serves React)

```bash
# 1. Build the React frontend into server/wwwroot
cd client
npm install
npm run build

# 2. Run the .NET backend
cd ../server
dotnet run
```

Then open the URL printed by the backend (e.g. http://localhost:5000). The
React UI and the `/api/weather` endpoint are both served from the same origin.

## Develop the frontend with hot reload

Run the backend (`dotnet run` in `server/`), then in another terminal:

```bash
cd client
npm run dev
```

Vite serves the UI on http://localhost:5173 and proxies `/api` requests to the
backend (configured in `vite.config.js`).
