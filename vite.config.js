import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  test: {
    environment: 'jsdom',
  },
  optimizeDeps: {
    exclude: ['maplibre-gl'],
  },
  build: {
    rolldownOptions: {
      output: {
        codeSplitting: {
          groups: [
            {
              name: 'maplibre-vendor',
              priority: 20,
              test: /node_modules[\\/](maplibre-gl|@maplibre|@vis\.gl|react-map-gl)[\\/]/,
            },
            {
              name: 'three-vendor',
              priority: 10,
              test: /node_modules[\\/](three|@react-three|react-three-map|three-stdlib)[\\/]/,
            },
            {
              name: 'leaflet-vendor',
              test: /node_modules[\\/](leaflet|react-leaflet|@react-leaflet)[\\/]/,
            },
            {
              name: 'react-vendor',
              test: /node_modules[\\/](react|react-dom|scheduler|react-router|react-router-dom|react-redux|@reduxjs|redux|immer)[\\/]/,
            },
          ],
        },
      },
    },
  },
  server: {
    proxy: {
      '/api/adsbfi': {
        target: 'https://opendata.adsb.fi',
        changeOrigin: true,
        rewrite: (path) => path.replace(/^\/api\/adsbfi/, ''),
        configure: (proxy) => {
          proxy.on('proxyReq', (proxyReq) => {
            proxyReq.removeHeader('origin');
            proxyReq.removeHeader('referer');
            proxyReq.setHeader('user-agent', 'SkyLens/1.0');
          });
        }
      },
      '/hexdb': {
        target: 'https://hexdb.io',
        changeOrigin: true,
        rewrite: (path) => path.replace(/^\/hexdb/, '')
      },
      '/planespotters': {
        target: 'https://api.planespotters.net',
        changeOrigin: true,
        headers: {
          'User-Agent': 'SkyLens/1.0 (+https://github.com/07nc/SkyLens)'
        },
        rewrite: (path) => path.replace(/^\/planespotters/, '')
      },
      '/api/adsb': {
        target: 'https://api.adsb.lol',
        changeOrigin: true,
        rewrite: (path) => path.replace(/^\/api\/adsb/, '')
      },
      '/api/opensky': {
        target: 'https://opensky-network.org/api',
        changeOrigin: true,
        rewrite: (path) => path.replace(/^\/api\/opensky/, '')
      },
      '/auth/opensky': {
        target: 'https://auth.opensky-network.org/auth',
        changeOrigin: true,
        rewrite: (path) => path.replace(/^\/auth\/opensky/, '')
      }
    }
  }
})
