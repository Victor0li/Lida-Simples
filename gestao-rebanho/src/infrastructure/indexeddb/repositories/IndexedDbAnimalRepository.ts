import {
  Animal,
  ErroDeConflitoAnimal,
  type AnimalDetalhado,
  type HistoricoAnimalItem,
} from '../../../domain/entities/Animal.js'
import type { AnimalRepository } from '../../../domain/repositories/AnimalRepositoryContract.js'
import type { PropriedadeResumo } from '../../../domain/repositories/PropriedadeRepositoryContract.js'
import type { ContextoIdb } from '../database.js'

interface AnimalRegistro {
  id: number
  propriedadeId: number
  identificacao: string
  sexo: string
  raca: string | null
  status: string
}

interface PropriedadeRegistro {
  id: number
  nome: string
}

interface PesagemRegistro {
  id: number
  animalId: number
  data: string
  pesoKg: number
}

interface ManejoRegistro {
  id: number
  animalId: number
  produtoSanitarioId: number | null
  data: string
  tipo: string
  descricao: string | null
}

interface ProdutoRegistro {
  id: number
  nome: string
}

interface RegistroAlimentarRegistro {
  id: number
  animalId: number
  alimentoId: number
  data: string
  quantidade: number
}

interface AlimentoRegistro {
  id: number
  nome: string
  unidade: string
}

function paraDetalhado(
  registro: AnimalRegistro,
  propriedadeNome: string | null,
): AnimalDetalhado {
  const animal = new Animal({
    id: registro.id,
    propriedadeId: registro.propriedadeId,
    identificacao: registro.identificacao,
    sexo: registro.sexo,
    raca: registro.raca,
    status: registro.status,
  })

  return {
    id: animal.id,
    propriedadeId: animal.propriedadeId,
    identificacao: animal.identificacao,
    sexo: animal.sexo,
    raca: animal.raca,
    status: animal.status,
    propriedadeNome,
  }
}

export class IndexedDbAnimalRepository implements AnimalRepository {
  constructor(private readonly contexto: ContextoIdb) {}

  async criar(animal: Animal): Promise<AnimalDetalhado> {
    const repetido = await this.buscarPorIdentificacaoNaPropriedade(
      animal.identificacao,
      animal.propriedadeId,
    )
    if (repetido) {
      throw new ErroDeConflitoAnimal('Já existe um animal com esta identificação na propriedade.')
    }

    const id = await this.contexto.adicionar('animal', {
      propriedadeId: animal.propriedadeId,
      identificacao: animal.identificacao,
      sexo: animal.sexo,
      raca: animal.raca,
      status: animal.status,
    })

    return paraDetalhado({
      id,
      propriedadeId: animal.propriedadeId,
      identificacao: animal.identificacao,
      sexo: animal.sexo,
      raca: animal.raca,
      status: animal.status,
    }, null)
  }

  async listar(): Promise<AnimalDetalhado[]> {
    const [animais, propriedades] = await Promise.all([
      this.contexto.obterTodos<AnimalRegistro>('animal'),
      this.contexto.obterTodos<PropriedadeRegistro>('propriedade'),
    ])

    const nomesPropriedades = new Map(propriedades.map((item) => [item.id, item.nome]))

    return animais
      .filter((animal) => nomesPropriedades.has(Number(animal.propriedadeId)))
      .map((animal) => paraDetalhado(animal, nomesPropriedades.get(Number(animal.propriedadeId)) ?? null))
      .sort((a, b) => a.identificacao.localeCompare(b.identificacao, 'pt-BR') || Number(a.id) - Number(b.id))
  }

  async buscarPorId(id: number): Promise<AnimalDetalhado | null> {
    if (!Number.isInteger(id) || id <= 0) return null
    const animal = await this.contexto.obter<AnimalRegistro>('animal', id)
    if (!animal) return null

    const propriedade = await this.contexto.obter<PropriedadeRegistro>('propriedade', Number(animal.propriedadeId))
    if (!propriedade) return null
    return paraDetalhado(animal, propriedade.nome)
  }

  async atualizar(animal: Animal): Promise<AnimalDetalhado | null> {
    if (animal.id === null) return null
    const atual = await this.contexto.obter<AnimalRegistro>('animal', animal.id)
    if (!atual) return null

    const repetido = await this.buscarPorIdentificacaoNaPropriedade(
      animal.identificacao,
      animal.propriedadeId,
    )
    if (repetido && Number(repetido.id) !== animal.id) {
      throw new ErroDeConflitoAnimal('Já existe um animal com esta identificação na propriedade.')
    }

    const registro: AnimalRegistro = {
      id: animal.id,
      propriedadeId: animal.propriedadeId,
      identificacao: animal.identificacao,
      sexo: animal.sexo,
      raca: animal.raca,
      status: animal.status,
    }
    await this.contexto.colocar('animal', registro)
    return paraDetalhado(registro, null)
  }

  async listarHistorico(animalId: number): Promise<HistoricoAnimalItem[]> {
    if (!Number.isInteger(animalId) || animalId <= 0) return []

    const [pesagens, manejos, produtos, registros, alimentos] = await Promise.all([
      this.contexto.obterTodos<PesagemRegistro>('pesagem'),
      this.contexto.obterTodos<ManejoRegistro>('manejo'),
      this.contexto.obterTodos<ProdutoRegistro>('produto_sanitario'),
      this.contexto.obterTodos<RegistroAlimentarRegistro>('registro_alimentar'),
      this.contexto.obterTodos<AlimentoRegistro>('alimento'),
    ])

    const nomesProdutos = new Map(produtos.map((produto) => [produto.id, produto.nome]))
    const alimentosPorId = new Map(alimentos.map((alimento) => [alimento.id, alimento]))
    const historico: Array<HistoricoAnimalItem & { ordemId: number }> = []

    for (const pesagem of pesagens) {
      if (Number(pesagem.animalId) !== animalId) continue
      historico.push({
        tipo: 'PESAGEM',
        data: String(pesagem.data).slice(0, 10),
        informacao: `${Number(pesagem.pesoKg).toFixed(2)} kg`,
        ordemId: pesagem.id,
      })
    }

    for (const manejo of manejos) {
      if (Number(manejo.animalId) !== animalId) continue
      const descricao = typeof manejo.descricao === 'string' && manejo.descricao.trim()
        ? manejo.descricao.trim()
        : null
      const nomeProduto = manejo.produtoSanitarioId === null
        ? null
        : nomesProdutos.get(Number(manejo.produtoSanitarioId)) ?? null
      historico.push({
        tipo: manejo.tipo || 'MANEJO',
        data: String(manejo.data).slice(0, 10),
        informacao: descricao ?? nomeProduto ?? 'Manejo registrado',
        ordemId: manejo.id,
      })
    }

    for (const registro of registros) {
      if (Number(registro.animalId) !== animalId) continue
      const alimento = alimentosPorId.get(Number(registro.alimentoId))
      const nomeAlimento = alimento?.nome ?? ''
      const unidade = alimento?.unidade ?? ''
      historico.push({
        tipo: 'ALIMENTACAO',
        data: String(registro.data).slice(0, 10),
        informacao: `${nomeAlimento} · ${Number(registro.quantidade).toFixed(3)} ${unidade}`.trim(),
        ordemId: registro.id,
      })
    }

    return historico
      .sort((a, b) => b.data.localeCompare(a.data) || b.ordemId - a.ordemId)
      .map(({ tipo, data, informacao }) => ({ tipo, data, informacao }))
  }

  async buscarPorIdentificacaoNaPropriedade(
    identificacao: string,
    propriedadeId: number,
  ): Promise<{ id: number } | null> {
    const animais = await this.contexto.obterTodos<AnimalRegistro>('animal')
    const alvo = identificacao.trim().toLowerCase()
    const encontrado = animais.find(
      (animal) => Number(animal.propriedadeId) === Number(propriedadeId)
        && animal.identificacao.toLowerCase() === alvo,
    )
    return encontrado ? { id: encontrado.id } : null
  }

  async buscarPropriedadePorId(id: number): Promise<PropriedadeResumo | null> {
    if (!Number.isInteger(id) || id <= 0) return null
    const propriedade = await this.contexto.obter<PropriedadeRegistro>('propriedade', id)
    return propriedade ? { id: propriedade.id, nome: propriedade.nome } : null
  }
}
