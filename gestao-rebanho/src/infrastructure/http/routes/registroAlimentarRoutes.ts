import { Router } from 'express'
import type { RegistroAlimentarController } from '../controllers/RegistroAlimentarController.js'

export function createRegistroAlimentarRoutes(controller: RegistroAlimentarController): Router {
  const routes = Router()
  routes.post('/registros-alimentares', controller.registrar.bind(controller))
  return routes
}
