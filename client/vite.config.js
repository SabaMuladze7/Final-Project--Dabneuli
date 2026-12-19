import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  // the simulator's 93 tasks are plain text bundled with the app, so the main chunk is a bit larger
  build: { chunkSizeWarningLimit: 700 },
});
