export type NomeLoja =
  | 'propriedade'
  | 'animal'
  | 'pesagem'
  | 'produto_sanitario'
  | 'manejo'
  | 'alimento'
  | 'registro_alimentar'
  | 'controle_carencia'

export const LOJAS_INDEXEDDB: readonly NomeLoja[] = [
  'propriedade',
  'animal',
  'pesagem',
  'produto_sanitario',
  'manejo',
  'alimento',
  'registro_alimentar',
  'controle_carencia',
]

const NOME_BANCO = 'lida-simples'
const VERSAO_BANCO = 1
const MENSAGEM_ERRO_GENERICA = 'Não foi possível concluir a operação.'

let promessaBanco: Promise<IDBDatabase> | null = null

function abrirConexao(): Promise<IDBDatabase> {
  return new Promise<IDBDatabase>((resolve, reject) => {
    if (typeof indexedDB === 'undefined') {
      reject(new Error('IndexedDB não está disponível neste ambiente.'))
      return
    }

    const requisicao = indexedDB.open(NOME_BANCO, VERSAO_BANCO)

    requisicao.onupgradeneeded = () => {
      const banco = requisicao.result
      for (const loja of LOJAS_INDEXEDDB) {
        if (!banco.objectStoreNames.contains(loja)) {
          banco.createObjectStore(loja, { keyPath: 'id', autoIncrement: true })
        }
      }
    }

    requisicao.onsuccess = () => {
      const banco = requisicao.result
      banco.onversionchange = () => {
        banco.close()
        promessaBanco = null
      }
      resolve(banco)
    }

    requisicao.onerror = () => reject(requisicao.error ?? new Error(MENSAGEM_ERRO_GENERICA))
    requisicao.onblocked = () => reject(new Error(MENSAGEM_ERRO_GENERICA))
  })
}

export function abrirBancoLocal(): Promise<IDBDatabase> {
  if (!promessaBanco) {
    promessaBanco = abrirConexao().catch((erro) => {
      promessaBanco = null
      throw erro
    })
  }
  return promessaBanco
}

function promisificarRequisicao<T>(requisicao: IDBRequest<T>): Promise<T> {
  return new Promise<T>((resolve, reject) => {
    requisicao.onsuccess = () => resolve(requisicao.result)
    requisicao.onerror = () => reject(requisicao.error ?? new Error(MENSAGEM_ERRO_GENERICA))
  })
}

export class ContextoIdb {
  constructor(private readonly transacao: IDBTransaction) {}

  private loja(nome: NomeLoja): IDBObjectStore {
    return this.transacao.objectStore(nome)
  }

  possuiLoja(nome: NomeLoja): boolean {
    return this.transacao.objectStoreNames.contains(nome)
  }

  obter<T>(nome: NomeLoja, chave: IDBValidKey): Promise<T | undefined> {
    return promisificarRequisicao<T | undefined>(this.loja(nome).get(chave))
  }

  obterTodos<T>(nome: NomeLoja): Promise<T[]> {
    return promisificarRequisicao<T[]>(this.loja(nome).getAll())
  }

  adicionar(nome: NomeLoja, valor: unknown): Promise<number> {
    return promisificarRequisicao<IDBValidKey>(this.loja(nome).add(valor)).then((chave) => Number(chave))
  }

  colocar(nome: NomeLoja, valor: unknown): Promise<void> {
    return promisificarRequisicao<IDBValidKey>(this.loja(nome).put(valor)).then(() => undefined)
  }

  excluir(nome: NomeLoja, chave: IDBValidKey): Promise<void> {
    return promisificarRequisicao<undefined>(this.loja(nome).delete(chave)).then(() => undefined)
  }
}

export async function executarTransacao<T>(
  lojas: NomeLoja[],
  modo: IDBTransactionMode,
  operacao: (contexto: ContextoIdb) => Promise<T>,
): Promise<T> {
  const banco = await abrirBancoLocal()

  return new Promise<T>((resolve, reject) => {
    const transacao = banco.transaction(lojas, modo)
    const contexto = new ContextoIdb(transacao)
    let resultado: T
    let erroOperacao: unknown
    let finalizado = false

    const resolver = (valor: T): void => {
      if (finalizado) return
      finalizado = true
      resolve(valor)
    }

    const rejeitar = (erro: unknown): void => {
      if (finalizado) return
      finalizado = true
      reject(erro)
    }

    transacao.oncomplete = () => resolver(resultado)
    transacao.onabort = () => rejeitar(erroOperacao ?? transacao.error ?? new Error(MENSAGEM_ERRO_GENERICA))
    transacao.onerror = () => {
      // O evento de abort da transação entrega o erro final ao chamador.
    }

    void operacao(contexto).then(
      (valor) => {
        resultado = valor
      },
      (erro: unknown) => {
        erroOperacao = erro
        try {
          transacao.abort()
        } catch {
          rejeitar(erro)
        }
      },
    )
  })
}

export async function fecharBancoLocal(): Promise<void> {
  if (!promessaBanco) return
  const promessaAtual = promessaBanco
  promessaBanco = null
  try {
    const banco = await promessaAtual
    banco.close()
  } catch {
    // Se a abertura falhou, não há conexão para fechar.
  }
}

export async function apagarBancoLocal(): Promise<void> {
  await fecharBancoLocal()
  if (typeof indexedDB === 'undefined') return

  await new Promise<void>((resolve, reject) => {
    const requisicao = indexedDB.deleteDatabase(NOME_BANCO)
    requisicao.onsuccess = () => resolve()
    requisicao.onerror = () => reject(requisicao.error ?? new Error(MENSAGEM_ERRO_GENERICA))
    requisicao.onblocked = () => resolve()
  })
}
