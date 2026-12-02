import { defineConfig, loadEnv } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

export default defineConfig(({ mode }) => {
  const environment = loadEnv(mode, '.', '')
  if (mode === 'production') {
    const apiBaseUrl = environment.VITE_API_BASE_URL
    if (!apiBaseUrl) {
      throw new Error('VITE_API_BASE_URL must be set for production builds.')
    }

    let parsedApiUrl: URL
    try {
      parsedApiUrl = new URL(apiBaseUrl)
    } catch {
      throw new Error('VITE_API_BASE_URL must be a valid HTTPS URL.')
    }
    if (parsedApiUrl.protocol !== 'https:') {
      throw new Error('VITE_API_BASE_URL must use HTTPS in production.')
    }
  }

  return {
    plugins: [react(), tailwindcss()],
  }
})
