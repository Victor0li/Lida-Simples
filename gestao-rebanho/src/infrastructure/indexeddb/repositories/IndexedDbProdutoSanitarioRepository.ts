import { ProdutoSanitario } from '../../../domain/entities/ProdutoSanitario.js'
import type { ProdutoSanitarioRepository } from '../../../domain/repositories/ProdutoSanitarioRepositoryContract.js'
import type { ContextoIdb } from '../database.js'

interface ProdutoRegistro {
  id: number
  nome: string
  fabricante: string | null
  carenciaDias: number
}

function paraProduto(registro: ProdutoRegistro): ProdutoSanitario {
  return new ProdutoSanitario({
    id: registro.id,
    nome: registro.nome,
    fabricante: registro.fabricante,
    carenciaDias: registro.carenciaDias,
  })
}

export class IndexedDbProdutoSanitarioRepository implements ProdutoSanitarioRepository {
  constructor(private readonly contexto: ContextoIdb) {}

  async listar(): Promise<ProdutoSanitario[]> {
    const produtos = await this.contexto.obterTodos<ProdutoRegistro>('produto_sanitario')
    return produtos
      .sort((a, b) => a.nome.localeCompare(b.nome, 'pt-BR') || a.id - b.id)
      .map(paraProduto)
  }

  async criar(produto: ProdutoSanitario): Promise<ProdutoSanitario> {
    const id = await this.contexto.adicionar('produto_sanitario', {
      nome: produto.nome,
      fabricante: produto.fabricante,
      carenciaDias: produto.carenciaDias,
    })
    return paraProduto({
      id,
      nome: produto.nome,
      fabricante: produto.fabricante,
      carenciaDias: produto.carenciaDias,
    })
  }

  async buscarPorId(id: number): Promise<ProdutoSanitario | null> {
    if (!Number.isInteger(id) || id <= 0) return null
    const produto = await this.contexto.obter<ProdutoRegistro>('produto_sanitario', id)
    return produto ? paraProduto(produto) : null
  }
}
