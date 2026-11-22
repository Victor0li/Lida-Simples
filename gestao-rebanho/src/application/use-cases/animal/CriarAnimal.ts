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

type CriarAnimalRepository = Pick<
  AnimalRepository,
  'criar' | 'buscarPorIdentificacaoNaPropriedade' | 'buscarPropriedadePorId'
>

export class CriarAnimal {
  private readonly animalRepository: CriarAnimalRepository

  constructor(animalRepository: Partial<AnimalRepository>) {
    this.animalRepository = validateAnimalRepositoryContract(animalRepository, [
      'criar',
      'buscarPorIdentificacaoNaPropriedade',
      'buscarPropriedadePorId',
    ])
  }

  async executar(dados: Omit<AnimalProps, 'id' | 'status'>): Promise<AnimalDetalhado> {
    const animal = new Animal({ ...dados, status: 'ATIVO' })
    const propriedade = await this.animalRepository.buscarPropriedadePorId(animal.propriedadeId)

    if (!propriedade) {
      throw new ErroDeValidacaoAnimal('A propriedade selecionada não existe.')
    }

    const existente = await this.animalRepository.buscarPorIdentificacaoNaPropriedade(
      animal.identificacao,
      animal.propriedadeId,
    )
    if (existente) {
      throw new ErroDeConflitoAnimal('Já existe um animal com esta identificação na propriedade.')
    }

    return this.animalRepository.criar(animal)
  }
}
