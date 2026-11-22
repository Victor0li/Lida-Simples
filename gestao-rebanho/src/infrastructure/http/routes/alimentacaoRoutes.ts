import { Router } from 'express'
import type { AlimentacaoController } from '../controllers/AlimentacaoController.js'

export function createAlimentacaoRoutes(controller: AlimentacaoController): Router {
  const routes = Router()
  routes.get('/alimentos', controller.listar.bind(controller))
  routes.post('/alimentos', controller.criar.bind(controller))
  routes.get('/alimentos/:id', controller.buscar.bind(controller))
  routes.put('/alimentos/:id', controller.atualizar.bind(controller))
  routes.post('/registros-alimentares', controller.consumo.bind(controller))
  return routes
}
