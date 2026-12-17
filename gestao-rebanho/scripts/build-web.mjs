// Gera a versão estática do frontend em dist-web/ para o Capacitor.
// Os scripts em frontend/ts/ importam também os módulos de src/ (casos de uso,
// entidades e repositórios IndexedDB), então o build empacota tudo com esbuild.
import { build } from 'esbuild'
import { cp, mkdir, readdir, rm } from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const projectRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const frontendDir = path.join(projectRoot, 'frontend')
const outputDir = path.join(projectRoot, 'dist-web')

await rm(outputDir, { recursive: true, force: true })
await mkdir(outputDir, { recursive: true })

await cp(path.join(frontendDir, 'index.html'), path.join(outputDir, 'index.html'))
for (const pasta of ['pages', 'styles', 'assets']) {
  await cp(path.join(frontendDir, pasta), path.join(outputDir, pasta), { recursive: true })
}

const origemTs = path.join(frontendDir, 'ts')
const scriptsDir = path.join(outputDir, 'js')
await mkdir(scriptsDir, { recursive: true })

const entryPoints = (await readdir(origemTs))
  .filter((arquivo) => arquivo.endsWith('.ts') && !arquivo.endsWith('.d.ts'))
  .map((arquivo) => path.join(origemTs, arquivo))

await build({
  entryPoints,
  outbase: origemTs,
  outdir: scriptsDir,
  bundle: true,
  splitting: true,
  format: 'esm',
  platform: 'browser',
  target: ['es2020'],
  entryNames: '[name]',
  chunkNames: 'chunks/[name]-[hash]',
  logLevel: 'warning',
})

console.log(`Frontend estático gerado em ${path.relative(projectRoot, outputDir)}`)
