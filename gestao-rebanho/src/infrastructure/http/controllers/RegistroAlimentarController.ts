import type { Request, Response } from 'express'
import type { RegistrarConsumo } from '../../../application/use-cases/alimentacao/RegistrarConsumo.js'
import { respondError } from '../respondError.js'

export class RegistroAlimentarController {
  constructor(private readonly registrarConsumo: RegistrarConsumo) {}

  async registrar(requisicao: Request, resposta: Response): Promise<void> {
    try {
      resposta.status(201).json(await this.registrarConsumo.executar(requisicao.body))
    } catch (erro) {
      respondError(resposta, erro)
    }
  }
}
