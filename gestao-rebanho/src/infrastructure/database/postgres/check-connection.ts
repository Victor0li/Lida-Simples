async function testConnection(): Promise<void> {
  let closePool: (() => Promise<void>) | undefined

  try {
    const connectionModule = await import('./connection.js')
    closePool = connectionModule.closePool
    const result = await connectionModule.pool.query<{ now: Date }>('SELECT NOW()')

    console.log('Conexão com o PostgreSQL realizada com sucesso.')
    console.log(`Data e hora retornadas pelo banco: ${result.rows[0].now.toISOString()}`)
  } catch (erro) {
    const mensagem = erro instanceof Error ? erro.message : String(erro)
    console.error(`Não foi possível conectar ao PostgreSQL: ${mensagem}`)
    process.exitCode = 1
  } finally {
    if (closePool) await closePool()
  }
}

testConnection()
