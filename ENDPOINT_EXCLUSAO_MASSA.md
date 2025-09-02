# Endpoint para Exclusão em Massa de Bens

## Descrição
Este endpoint permite excluir todos os bens ativos do sistema de patrimônio. É uma operação crítica que deve ser utilizada com extrema cautela.

## Endpoint
```
DELETE /api/bens/excluir-todos
```

## Autenticação e Autorização
- **Autenticação**: Bearer Token obrigatório
- **Autorização**: Apenas usuários com perfil `admin`

## Request

### Headers
```
Authorization: Bearer <JWT_TOKEN>
Content-Type: application/json
```

### Body
```json
{
  "confirmacao": "EXCLUIR_TODOS_OS_BENS"
}
```

**Importante**: O campo `confirmacao` com o valor exato `"EXCLUIR_TODOS_OS_BENS"` é obrigatório para confirmar a operação.

## Response

### Sucesso (200)
```json
{
  "success": true,
  "totalExcluidos": 150,
  "totalComTransferencias": 45,
  "message": "150 bens excluídos com sucesso. 45 bens possuíam histórico de transferências."
}
```

### Erro - Confirmação não fornecida (400)
```json
{
  "erro": "Confirmação obrigatória. Envie { \"confirmacao\": \"EXCLUIR_TODOS_OS_BENS\" } no body da requisição."
}
```

### Erro - Token não fornecido (401)
```json
{
  "erro": "Token não fornecido"
}
```

### Erro - Acesso negado (403)
```json
{
  "erro": "Acesso negado"
}
```

### Erro interno (500)
```json
{
  "erro": "Erro ao excluir todos os bens: [detalhes do erro]"
}
```

## Comportamento Técnico

### Soft Delete
- O sistema utiliza **soft delete**, alterando o `status` de `'ativo'` para `'baixado'`
- Os registros não são removidos fisicamente do banco de dados
- O campo `data_atualizacao` é atualizado automaticamente

### Relacionamentos
- **TransferenciaBem**: Bens com histórico de transferências são mantidos no banco com status baixado
- As transferências existentes permanecem íntegras para fins de auditoria
- As foreign keys utilizam `RESTRICT`, mas como é soft delete, não há conflito

### Log e Auditoria
- Todas as operações são logadas no console do servidor
- Include informações do usuário que executou a operação
- Registra a quantidade de bens excluídos

## Casos de Uso

### 1. Reset completo do sistema
```bash
curl -X DELETE http://localhost:3000/api/bens/excluir-todos \
  -H "Authorization: Bearer <token>" \
  -H "Content-Type: application/json" \
  -d '{"confirmacao": "EXCLUIR_TODOS_OS_BENS"}'
```

### 2. Nenhum bem ativo
Se não houver bens ativos, a resposta será:
```json
{
  "success": true,
  "totalExcluidos": 0,
  "totalComTransferencias": 0,
  "message": "Nenhum bem ativo encontrado para exclusão"
}
```

## Considerações de Segurança

1. **Dupla validação**: Middleware de autenticação + autorização admin
2. **Confirmação explícita**: Campo confirmacao obrigatório
3. **Log de auditoria**: Todas as operações são registradas
4. **Soft delete**: Preserva dados para recuperação se necessário

## Implementação

### Arquivos Modificados
- `src/repositories/BemRepository.ts`: Método `deleteAll()`
- `src/services/BemService.ts`: Método `excluirTodosBens()`
- `src/controllers/BemController.ts`: Método `excluirTodosBens()`
- `src/routes/protectedRoutes.ts`: Nova rota

### Arquivos Criados
- `src/scripts/testExcluirTodosBens.ts`: Script de teste

## Teste
Execute o script de teste (ambiente de desenvolvimento):
```bash
npx ts-node src/scripts/testExcluirTodosBens.ts
```

**⚠️ AVISO**: Esta é uma operação irreversível (soft delete). Use apenas quando necessário e sempre em ambiente controlado.
