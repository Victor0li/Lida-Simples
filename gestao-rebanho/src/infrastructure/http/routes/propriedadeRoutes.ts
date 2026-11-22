import { Router } from 'express'
import type { PropriedadeController } from '../controllers/PropriedadeController.js'

export function createPropriedadeRoutes(controller: PropriedadeController): Router {
  const routes = Router()
  routes.get('/propriedades', controller.listar.bind(controller))
  return routes
}
