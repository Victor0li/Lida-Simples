import {
  Animal,
  ErroDeConflitoAnimal,
  ErroDeValidacaoAnimal,
  type AnimalDetalhado,
  type AnimalProps,
} from '../../../domain/entities/Animal.js'
import {
  validateAnimalRepositoryContract,
  type AnimalRepository,
} from '../../../domain/repositories/AnimalRepositoryContract.js'

type AtualizarAnimalRepository = Pick<
  AnimalRepository,
  'buscarPorId' | 'atualizar' | 'buscarPropriedadePorId' | 'buscarPorIdentificacaoNaPropriedade'
>

export class AtualizarAnimal {
  private readonly repository: AtualizarAnimalRepository

  constructor(repository: Partial<AnimalRepository>) {
    this.repository = validateAnimalRepositoryContract(repository, [
      'buscarPorId',
      'atualizar',
      'buscarPropriedadePorId',
      'buscarPorIdentificacaoNaPropriedade',
    ])
  }

  async executar(valorId: number | string, dados: Omit<AnimalProps, 'id'>): Promise<AnimalDetalhado | null> {
    const atual = await this.repository.buscarPorId(Number(valorId))
    if (!atual) throw new ErroDeValidacaoAnimal('Animal não encontrado.')
    const animal = new Animal({ ...dados, id: atual.id, status: dados.status ?? atual.status })
    if (!await this.repository.buscarPropriedadePorId(animal.propriedadeId)) {
      throw new ErroDeValidacaoAnimal('A propriedade selecionada não existe.')
    }
    const repetido = await this.repository.buscarPorIdentificacaoNaPropriedade(animal.identificacao, animal.propriedadeId)
    if (repetido && Number(repetido.id) !== animal.id) {
      throw new ErroDeConflitoAnimal('Já existe um animal com esta identificação na propriedade.')
    }
    return this.repository.atualizar(animal)
  }
}
