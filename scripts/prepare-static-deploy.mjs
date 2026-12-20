/**
 * Post-build helpers for static SPA hosting (e.g. GitHub Pages).
 *
 * TanStack Start SPA build emits dist/client/_shell.html.
 * Static hosts expect index.html; client-side routes need a 404.html fallback.
 */
import { copyFileSync, existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'

const clientDir = join(process.cwd(), 'dist', 'client')
const shell = join(clientDir, '_shell.html')
const index = join(clientDir, 'index.html')
const notFound = join(clientDir, '404.html')

if (!existsSync(clientDir)) {
  console.error('dist/client not found — run `npm run build` first')
  process.exit(1)
}

if (!existsSync(shell) && !existsSync(index)) {
  console.error('Neither _shell.html nor index.html found in dist/client')
  process.exit(1)
}

const source = existsSync(shell) ? shell : index

if (!existsSync(index)) {
  copyFileSync(source, index)
  console.log('Wrote dist/client/index.html')
}

// GitHub Pages: unknown paths serve 404.html → SPA boots and client router takes over
copyFileSync(existsSync(index) ? index : source, notFound)
console.log('Wrote dist/client/404.html (SPA fallback)')

// Ensure robots.txt is present (Vite public/ should copy it; re-check)
const robots = join(clientDir, 'robots.txt')
if (!existsSync(robots)) {
  writeFileSync(
    robots,
    [
      'User-agent: *',
      'Disallow: /',
      '',
      'User-agent: Googlebot',
      'Disallow: /',
      '',
    ].join('\n'),
    'utf8',
  )
  console.log('Wrote fallback dist/client/robots.txt')
} else {
  console.log('robots.txt OK')
}

// Touch .nojekyll for GitHub Pages
writeFileSync(join(clientDir, '.nojekyll'), '', 'utf8')
console.log('Wrote dist/client/.nojekyll')

console.log('Static deploy prep done → dist/client')
