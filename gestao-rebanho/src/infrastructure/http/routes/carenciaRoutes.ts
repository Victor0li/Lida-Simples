import { Router } from 'express'
import type { CarenciaController } from '../controllers/CarenciaController.js'

export function createCarenciaRoutes(controller: CarenciaController): Router {
  const routes = Router()
  routes.get('/carencias', controller.listar.bind(controller))
  return routes
}
