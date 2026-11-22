import express, { type Express } from 'express'
import { readFile } from 'node:fs/promises'
import { existsSync } from 'node:fs'
import { stripTypeScriptTypes } from 'node:module'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import type { AnimalController } from '../infrastructure/http/controllers/AnimalController.js'
import type { PesagemController } from '../infrastructure/http/controllers/PesagemController.js'
import type { PropriedadeController } from '../infrastructure/http/controllers/PropriedadeController.js'
import type { ManejoController } from '../infrastructure/http/controllers/ManejoController.js'
import type { ProdutoSanitarioController } from '../infrastructure/http/controllers/ProdutoSanitarioController.js'
import type { CarenciaController } from '../infrastructure/http/controllers/CarenciaController.js'
import type { AlimentacaoController } from '../infrastructure/http/controllers/AlimentacaoController.js'
import { createAnimalRoutes } from '../infrastructure/http/routes/animalRoutes.js'
import { createPropriedadeRoutes } from '../infrastructure/http/routes/propriedadeRoutes.js'
import { createPesagemRoutes } from '../infrastructure/http/routes/pesagemRoutes.js'
import { createManejoRoutes } from '../infrastructure/http/routes/manejoRoutes.js'
import { createProdutoSanitarioRoutes } from '../infrastructure/http/routes/produtoSanitarioRoutes.js'
import { createCarenciaRoutes } from '../infrastructure/http/routes/carenciaRoutes.js'
import { createAlimentacaoRoutes } from '../infrastructure/http/routes/alimentacaoRoutes.js'

const currentDirectory = path.dirname(fileURLToPath(import.meta.url))
const projectRoot = path.resolve(currentDirectory, '../..')
const frontendTsDir = path.join(projectRoot, 'frontend', 'ts')

export interface ApplicationControllers {
  pesagemController?: PesagemController
  animalController?: AnimalController
  propriedadeController?: PropriedadeController
  manejoController?: ManejoController
  produtoSanitarioController?: ProdutoSanitarioController
  carenciaController?: CarenciaController
  alimentacaoController?: AlimentacaoController
}

export function createApplication({
  pesagemController,
  animalController,
  propriedadeController,
  manejoController,
  produtoSanitarioController,
  carenciaController,
  alimentacaoController,
}: ApplicationControllers): Express {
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
      const source = await readFile(sourcePath, 'utf8')
      const outputText = stripTypeScriptTypes(source, { mode: 'strip' })
      res.type('application/javascript; charset=utf-8').send(outputText)
    } catch (error) {
      next(error)
    }
  })

  app.use(express.static(path.join(projectRoot, 'frontend')))
  if (animalController) app.use('/api', createAnimalRoutes(animalController))
  if (propriedadeController) app.use('/api', createPropriedadeRoutes(propriedadeController))
  if (pesagemController) app.use('/api', createPesagemRoutes(pesagemController))
  if (manejoController) app.use('/api', createManejoRoutes(manejoController))
  if (produtoSanitarioController) app.use('/api', createProdutoSanitarioRoutes(produtoSanitarioController))
  if (carenciaController) app.use('/api', createCarenciaRoutes(carenciaController))
  if (alimentacaoController) app.use('/api', createAlimentacaoRoutes(alimentacaoController))

  return app
}

async function start(): Promise<void> {
  const { createContainer } = await import('./container.js')

  const app = createApplication(createContainer())
  const port = Number(process.env.PORT) || 3000

  app.listen(port, () => {
    console.log(`Lida disponível em http://localhost:${port}`)
  })
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  start().catch((error: unknown) => {
    const message = error instanceof Error ? error.message : String(error)
    console.error(`Não foi possível iniciar o servidor: ${message}`)
    process.exitCode = 1
  })
}
