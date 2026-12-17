import { Router } from 'express'
import type { AlimentoController } from '../controllers/AlimentoController.js'

export function createAlimentoRoutes(controller: AlimentoController): Router {
  const routes = Router()
  routes.get('/alimentos', controller.listar.bind(controller))
  routes.post('/alimentos', controller.criar.bind(controller))
  routes.get('/alimentos/:id', controller.buscar.bind(controller))
  routes.put('/alimentos/:id', controller.atualizar.bind(controller))
  return routes
}
