import preact from '@preact/preset-vite'
import {defineConfig} from 'vite'

export default defineConfig({
  server: {
    allowHosts: ['sb-2xgtgpcxzr8o.vercel.run']
  },
  plugins: [preact()],
})
