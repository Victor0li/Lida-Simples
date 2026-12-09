import { Router } from 'express'
import type { PropriedadeController } from '../controllers/PropriedadeController.js'

export function createPropriedadeRoutes(controller: PropriedadeController): Router {
  const routes = Router()
  routes.get('/propriedades', controller.listar.bind(controller))
  routes.get('/propriedades/:id', controller.buscar.bind(controller))
  routes.post('/propriedades', controller.criar.bind(controller))
  routes.put('/propriedades/:id', controller.atualizar.bind(controller))
  routes.delete('/propriedades/:id', controller.excluir.bind(controller))
  return routes
}
