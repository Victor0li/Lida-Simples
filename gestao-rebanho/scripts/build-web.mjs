// Gera a versão estática do frontend em dist-web/ para o Capacitor.
// O backend Express serve frontend/ts/*.ts convertendo os tipos em runtime;
// aqui fazemos o mesmo em tempo de build, gerando dist-web/js/*.js.
import { stripTypeScriptTypes } from 'node:module'
import { cp, mkdir, readdir, readFile, rm, writeFile } from 'node:fs/promises'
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

const scriptsDir = path.join(outputDir, 'js')
await mkdir(scriptsDir, { recursive: true })

const origemTs = path.join(frontendDir, 'ts')
for (const arquivo of await readdir(origemTs)) {
  if (!arquivo.endsWith('.ts')) continue
  const codigo = await readFile(path.join(origemTs, arquivo), 'utf8')
  const javascript = stripTypeScriptTypes(codigo, { mode: 'strip' })
  await writeFile(path.join(scriptsDir, arquivo.replace(/\.ts$/, '.js')), javascript, 'utf8')
}

console.log(`Frontend estático gerado em ${path.relative(projectRoot, outputDir)}`)
