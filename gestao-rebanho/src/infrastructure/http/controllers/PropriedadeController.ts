import type { Request, Response } from 'express'
import type { ListarPropriedade } from '../../../application/use-cases/propriedade/ListarPropriedade.js'
import { respondError } from '../respondError.js'

export class PropriedadeController {
  private readonly listarPropriedade: ListarPropriedade

  constructor(listarPropriedade: ListarPropriedade) {
    this.listarPropriedade = listarPropriedade
  }

  async listar(_requisicao: Request, resposta: Response): Promise<void> {
    try {
      resposta.json(await this.listarPropriedade.executar())
    } catch (erro) {
      respondError(resposta, erro)
    }
  }
}
