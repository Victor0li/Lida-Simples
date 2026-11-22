-- Remove somente o conjunto criado por criar-dados-teste.sql.

BEGIN;

DELETE FROM pesagem
WHERE animal_id IN (
  SELECT animal.id
  FROM animal
  JOIN propriedade ON propriedade.id = animal.propriedade_id
  JOIN usuario ON usuario.id = propriedade.usuario_id
  WHERE animal.identificacao = 'LIDA-PESAGEM-TESTE'
    AND propriedade.nome = '[TESTE] Propriedade Pesagem'
    AND usuario.telefone = 'LIDA-TESTE-REMOVER'
);

DELETE FROM animal
USING propriedade, usuario
WHERE animal.propriedade_id = propriedade.id
  AND propriedade.usuario_id = usuario.id
  AND animal.identificacao = 'LIDA-PESAGEM-TESTE'
  AND propriedade.nome = '[TESTE] Propriedade Pesagem'
  AND usuario.telefone = 'LIDA-TESTE-REMOVER';

DELETE FROM propriedade
USING usuario
WHERE propriedade.usuario_id = usuario.id
  AND propriedade.nome = '[TESTE] Propriedade Pesagem'
  AND usuario.telefone = 'LIDA-TESTE-REMOVER';

DELETE FROM usuario
WHERE nome = '[TESTE] Usuário Pesagem'
  AND telefone = 'LIDA-TESTE-REMOVER';

COMMIT;
