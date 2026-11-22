import type { Request, Response } from 'express'
import type { RegistrarManejo } from '../../../application/use-cases/manejo/RegistrarManejo.js'
import { respondError } from '../respondError.js'

export class ManejoController {
  private readonly registrarManejo: RegistrarManejo

  constructor(registrarManejo: RegistrarManejo) {
    this.registrarManejo = registrarManejo
  }

  async registrar(requisicao: Request, resposta: Response): Promise<void> {
    try {
      const manejo = await this.registrarManejo.executar(requisicao.body)
      resposta.status(201).json(manejo)
    } catch (erro) {
      respondError(resposta, erro)
    }
  }

  async registrarMorte(requisicao: Request, resposta: Response): Promise<void> {
    try {
      const descricaoBase = typeof requisicao.body?.descricao === 'string' && requisicao.body.descricao.trim()
        ? `Morte registrada: ${requisicao.body.descricao.trim()}`
        : 'Morte registrada'
      const manejo = await this.registrarManejo.executar({
        animalId: requisicao.body?.animalId,
        data: requisicao.body?.data,
        tipo: 'OUTRO',
        descricao: descricaoBase,
        marcarMorto: true,
      })
      resposta.status(201).json(manejo)
    } catch (erro) {
      respondError(resposta, erro)
    }
  }
}
