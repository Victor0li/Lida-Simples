import { Router } from 'express'
import type { PesagemController } from '../controllers/PesagemController.js'

export function createPesagemRoutes(controller: PesagemController): Router {
  const routes = Router()

  routes.get('/animais', controller.listarAnimaisAtivos.bind(controller))
  routes.post('/pesagens', controller.registrar.bind(controller))
  routes.get('/animais/:id/pesagens', controller.listarPorAnimal.bind(controller))

  return routes
}
