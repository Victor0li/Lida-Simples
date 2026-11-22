import { Router } from 'express'
import type { AnimalController } from '../controllers/AnimalController.js'

export function createAnimalRoutes(controller: AnimalController): Router {
  const routes = Router()
  routes.get('/animais', controller.listar.bind(controller))
  routes.post('/animais', controller.criar.bind(controller))
  routes.get('/animais/:id', controller.buscar.bind(controller))
  routes.put('/animais/:id', controller.atualizar.bind(controller))
  routes.get('/animais/:id/historico', controller.historico.bind(controller))
  return routes
}
