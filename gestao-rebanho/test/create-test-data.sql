-- Execute manual e opcionalmente para testar o formulário com o PostgreSQL real.
-- O marcador LIDA-PESAGEM-TESTE permite remover somente estes dados depois.

BEGIN;

WITH novo_usuario AS (
  INSERT INTO usuario (nome, telefone)
  VALUES ('[TESTE] Usuário Pesagem', 'LIDA-TESTE-REMOVER')
  RETURNING id
), nova_propriedade AS (
  INSERT INTO propriedade (usuario_id, nome, municipio, estado)
  SELECT id, '[TESTE] Propriedade Pesagem', 'Fortaleza', 'CE'
  FROM novo_usuario
  RETURNING id
)
INSERT INTO animal (propriedade_id, identificacao, sexo, raca, status)
SELECT id, 'LIDA-PESAGEM-TESTE', 'MACHO', 'TESTE', 'ATIVO'
FROM nova_propriedade;

COMMIT;
