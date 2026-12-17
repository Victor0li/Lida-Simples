import express, { type Express } from 'express'
import { build } from 'esbuild'
import { existsSync } from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { createContainer, type ApplicationContainer } from './container.js'
import { createAnimalRoutes } from '../infrastructure/http/routes/animalRoutes.js'
import { createPropriedadeRoutes } from '../infrastructure/http/routes/propriedadeRoutes.js'
import { createPesagemRoutes } from '../infrastructure/http/routes/pesagemRoutes.js'
import { createManejoRoutes } from '../infrastructure/http/routes/manejoRoutes.js'
import { createProdutoSanitarioRoutes } from '../infrastructure/http/routes/produtoSanitarioRoutes.js'
import { createCarenciaRoutes } from '../infrastructure/http/routes/carenciaRoutes.js'
import { createAlimentoRoutes } from '../infrastructure/http/routes/alimentoRoutes.js'
import { createRegistroAlimentarRoutes } from '../infrastructure/http/routes/registroAlimentarRoutes.js'

const currentDirectory = path.dirname(fileURLToPath(import.meta.url))
const projectRoot = path.resolve(currentDirectory, '../..')
const frontendTsDir = path.join(projectRoot, 'frontend', 'ts')

export function createApplication({
  pesagemController,
  animalController,
  propriedadeController,
  manejoController,
  produtoSanitarioController,
  carenciaController,
  alimentoController,
  registroAlimentarController,
}: ApplicationContainer): Express {
  const app = express()

  app.use(express.json())

  app.get('/js/:arquivo', async (req, res, next) => {
    const arquivo = path.basename(String(req.params.arquivo))
    if (!arquivo.endsWith('.js')) {
      next()
      return
    }

    const sourcePath = path.join(frontendTsDir, arquivo.replace(/\.js$/, '.ts'))
    if (!existsSync(sourcePath)) {
      next()
      return
    }

    try {
      const resultado = await build({
        entryPoints: [sourcePath],
        bundle: true,
        write: false,
        format: 'esm',
        platform: 'browser',
        target: ['es2020'],
      })
      const outputText = resultado.outputFiles[0]?.text ?? ''
      res.type('application/javascript; charset=utf-8').send(outputText)
    } catch (error) {
      next(error)
    }
  })

  app.use(express.static(path.join(projectRoot, 'frontend')))
  app.use('/api', createAnimalRoutes(animalController))
  app.use('/api', createPropriedadeRoutes(propriedadeController))
  app.use('/api', createPesagemRoutes(pesagemController))
  app.use('/api', createManejoRoutes(manejoController))
  app.use('/api', createProdutoSanitarioRoutes(produtoSanitarioController))
  app.use('/api', createCarenciaRoutes(carenciaController))
  app.use('/api', createAlimentoRoutes(alimentoController))
  app.use('/api', createRegistroAlimentarRoutes(registroAlimentarController))

  return app
}

async function start(): Promise<void> {
  const app = createApplication(createContainer())
  const port = Number(process.env.PORT) || 3000

  app.listen(port, () => {
    console.log(`Lida disponível em http://localhost:${port}`)
  })
}

start().catch((error: unknown) => {
  const message = error instanceof Error ? error.message : String(error)
  console.error(`Não foi possível iniciar o servidor: ${message}`)
  process.exitCode = 1
})
