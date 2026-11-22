import { Router } from 'express'
import type { ProdutoSanitarioController } from '../controllers/ProdutoSanitarioController.js'

export function createProdutoSanitarioRoutes(controller: ProdutoSanitarioController): Router {
  const routes = Router()
  routes.get('/produtos-sanitarios', controller.listar.bind(controller))
  routes.post('/produtos-sanitarios', controller.criar.bind(controller))
  return routes
}
