import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// In development, API and uploaded-file requests are proxied to the Flask server.
export default defineConfig({
  plugins: [react()],
  server: { proxy: { '/api': 'http://127.0.0.1:5000', '/uploads': 'http://127.0.0.1:5000' } },
});
