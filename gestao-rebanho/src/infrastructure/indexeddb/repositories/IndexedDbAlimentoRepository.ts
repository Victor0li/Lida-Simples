import { Alimento } from '../../../domain/entities/Alimento.js'
import type { AlimentoRepository } from '../../../domain/repositories/AlimentoRepositoryContract.js'
import type { PropriedadeResumo } from '../../../domain/repositories/PropriedadeRepositoryContract.js'
import type { ContextoIdb } from '../database.js'

interface AlimentoRegistro {
  id: number
  propriedadeId: number
  nome: string
  unidade: string
  quantidadeDisponivel: number
}

interface PropriedadeRegistro {
  id: number
  nome: string
}

function paraAlimento(registro: AlimentoRegistro): Alimento {
  return new Alimento({
    id: registro.id,
    propriedadeId: registro.propriedadeId,
    nome: registro.nome,
    unidade: registro.unidade,
    quantidadeDisponivel: registro.quantidadeDisponivel,
  })
}

export class IndexedDbAlimentoRepository implements AlimentoRepository {
  constructor(private readonly contexto: ContextoIdb) {}

  async listar(): Promise<Alimento[]> {
    const alimentos = await this.contexto.obterTodos<AlimentoRegistro>('alimento')
    return alimentos
      .sort((a, b) => a.nome.localeCompare(b.nome, 'pt-BR') || a.id - b.id)
      .map(paraAlimento)
  }

  async criar(alimento: Alimento): Promise<Alimento> {
    const id = await this.contexto.adicionar('alimento', {
      propriedadeId: alimento.propriedadeId,
      nome: alimento.nome,
      unidade: alimento.unidade,
      quantidadeDisponivel: alimento.quantidadeDisponivel,
    })
    return paraAlimento({
      id,
      propriedadeId: alimento.propriedadeId,
      nome: alimento.nome,
      unidade: alimento.unidade,
      quantidadeDisponivel: alimento.quantidadeDisponivel,
    })
  }

  async buscarPorId(id: number): Promise<Alimento | null> {
    if (!Number.isInteger(id) || id <= 0) return null
    const alimento = await this.contexto.obter<AlimentoRegistro>('alimento', id)
    return alimento ? paraAlimento(alimento) : null
  }

  async atualizar(alimento: Alimento): Promise<Alimento | null> {
    if (alimento.id === null) return null
    const atual = await this.contexto.obter<AlimentoRegistro>('alimento', alimento.id)
    if (!atual) return null
    const registro: AlimentoRegistro = {
      id: alimento.id,
      propriedadeId: Number(atual.propriedadeId),
      nome: alimento.nome,
      unidade: alimento.unidade,
      quantidadeDisponivel: alimento.quantidadeDisponivel,
    }
    await this.contexto.colocar('alimento', registro)
    return paraAlimento(registro)
  }

  async buscarPropriedadePorId(id: number): Promise<PropriedadeResumo | null> {
    if (!Number.isInteger(id) || id <= 0) return null
    const propriedade = await this.contexto.obter<PropriedadeRegistro>('propriedade', id)
    return propriedade ? { id: propriedade.id, nome: propriedade.nome } : null
  }
}
