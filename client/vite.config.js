import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// API ir nuotraukų užklausos nukreipiamos į Express serverį
const API_URL = 'http://localhost:3001';

export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    proxy: { '/api': API_URL, '/uploads': API_URL },
  },
});
