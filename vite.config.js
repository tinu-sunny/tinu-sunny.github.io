import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

const now = new Date()

// Format build date in Indian Standard Time (IST): "DD Month YYYY" (e.g. "06 December 2026")
const buildDateIST = new Intl.DateTimeFormat('en-GB', {
  timeZone: 'Asia/Kolkata',
  day: '2-digit',
  month: 'long',
  year: 'numeric',
}).format(now)

// Format build date in IST as YYYY-MM-DD for <time datetime> and sitemap <lastmod>
const istParts = new Intl.DateTimeFormat('en-CA', {
  timeZone: 'Asia/Kolkata',
  year: 'numeric',
  month: '2-digit',
  day: '2-digit',
}).formatToParts(now)

const buildIsoDateIST = `${istParts.find((p) => p.type === 'year').value}-${istParts.find((p) => p.type === 'month').value}-${istParts.find((p) => p.type === 'day').value}`

function updateSitemapLastmodPlugin() {
  return {
    name: 'update-sitemap-lastmod',
    closeBundle() {
      const rootDir = path.dirname(fileURLToPath(import.meta.url))
      const sitemapPath = path.resolve(rootDir, 'dist', 'sitemap.xml')
      if (fs.existsSync(sitemapPath)) {
        const xml = fs.readFileSync(sitemapPath, 'utf8')
        const updated = xml.replace(
          /<lastmod>[^<]*<\/lastmod>/,
          `<lastmod>${buildIsoDateIST}</lastmod>`
        )
        fs.writeFileSync(sitemapPath, updated, 'utf8')
      }
      const indexPath = path.resolve(rootDir, 'dist', 'index.html')
      const fallbackPath = path.resolve(rootDir, 'dist', '404.html')
      if (fs.existsSync(indexPath)) {
        fs.copyFileSync(indexPath, fallbackPath)
      }
    },
  }
}

// https://vite.dev/config/
export default defineConfig({
  base: '/',
  define: {
    __BUILD_DATE_IST__: JSON.stringify(buildDateIST),
    __BUILD_ISO_IST__: JSON.stringify(buildIsoDateIST),
  },
  plugins: [tailwindcss(), react(), updateSitemapLastmodPlugin()],
})
