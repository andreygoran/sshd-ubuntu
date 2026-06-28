import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  build: {
    // Emit the production build straight into the .NET app's wwwroot so the
    // backend can serve the React assets as static files.
    outDir: '../server/wwwroot',
    emptyOutDir: true,
  },
  server: {
    // During `npm run dev`, proxy API calls to the running .NET backend.
    proxy: {
      '/api': 'http://localhost:5000',
    },
  },
})
