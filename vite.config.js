import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  server: {
    host: '172.16.150.94', // <- permite acceso desde otros dispositivos
    port: 5174       // <- puedes cambiar el puerto si quieres
  }
})
