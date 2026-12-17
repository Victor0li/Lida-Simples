import type { Request, Response } from 'express'
import type { ListarControleCarencia } from '../../../application/use-cases/carencia/ListarControleCarencia.js'
import { respondError } from '../respondError.js'

export class CarenciaController {
  constructor(private readonly listarCarencias: ListarControleCarencia) {}

  async listar(_requisicao: Request, resposta: Response): Promise<void> {
    try {
      resposta.json(await this.listarCarencias.executar())
    } catch (erro) {
      respondError(resposta, erro)
    }
  }
}
