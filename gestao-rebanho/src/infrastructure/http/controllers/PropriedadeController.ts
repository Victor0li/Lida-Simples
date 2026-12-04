import type { Request, Response } from 'express'
import type { ListarPropriedade } from '../../../application/use-cases/propriedade/ListarPropriedade.js'
import { respondError } from '../respondError.js'

export class PropriedadeController {
  constructor(private readonly listarPropriedade: ListarPropriedade) {}

  async listar(_requisicao: Request, resposta: Response): Promise<void> {
    try {
      resposta.json(await this.listarPropriedade.executar())
    } catch (erro) {
      respondError(resposta, erro)
    }
  }
}
