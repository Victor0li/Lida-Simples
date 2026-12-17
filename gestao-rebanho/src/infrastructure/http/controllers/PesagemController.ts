import type { Request, Response } from 'express'
import type { CriarPesagem } from '../../../application/use-cases/pesagem/CriarPesagem.js'
import type { ListarPesagem } from '../../../application/use-cases/pesagem/ListarPesagem.js'
import { respondError } from '../respondError.js'

export class PesagemController {
  constructor(
    private readonly criarPesagem: CriarPesagem,
    private readonly listarPesagem: ListarPesagem,
  ) {}

  async registrar(requisicao: Request, resposta: Response): Promise<void> {
    try {
      const pesagem = await this.criarPesagem.executar(requisicao.body)
      resposta.status(201).json(pesagem)
    } catch (erro) {
      respondError(resposta, erro)
    }
  }

  async listarPorAnimal(requisicao: Request, resposta: Response): Promise<void> {
    try {
      const pesagens = await this.listarPesagem.executar(String(requisicao.params.id))
      resposta.json(pesagens)
    } catch (erro) {
      respondError(resposta, erro)
    }
  }
}
