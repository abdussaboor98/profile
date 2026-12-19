import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
    plugins: [react()],
    server: {
        port: 4321,
        strictPort: true,
        // Keep local research, profile notes and archived images outside the dev site.
        fs: { allow: ['index.html', 'src', 'public', 'node_modules'] },
    },
    preview: { port: 4321, strictPort: true },
    build: { outDir: 'build' },
});
