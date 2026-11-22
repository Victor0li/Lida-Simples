import { Router } from 'express'
import type { ManejoController } from '../controllers/ManejoController.js'

export function createManejoRoutes(controller: ManejoController): Router {
  const routes = Router()
  routes.post('/manejos', controller.registrar.bind(controller))
  routes.post('/manejos/morte', controller.registrarMorte.bind(controller))
  return routes
}
