# API de Gerenciamento de Usuários

Esta documentação descreve as APIs para gerenciamento de usuários no sistema de patrimônio, incluindo o sistema de senhas temporárias.

## Sistema de Senhas Temporárias

O sistema implementa senhas temporárias para novos usuários e quando senhas são redefinidas por administradores:

- **Criação de usuário**: Toda senha inicial é marcada como temporária
- **Edição de usuário**: Quando um admin altera a senha de um usuário, ela se torna temporária
- **Primeiro login**: O usuário deve alterar a senha temporária na primeira utilização
- **Redirecionamento**: Usuários com senha temporária devem ser redirecionados para alteração

## Rotas de Autenticação

### 1. Login
```
POST /login
```
**Body:**
```json
{
  "email": "usuario@email.com",
  "senha": "minhasenha123"
}
```

**Resposta:**
```json
{
  "token": "jwt_token_here",
  "perfil": "admin",
  "senha_temporaria": true,
  "primeiro_login": true,
  "usuario": {
    "id": 1,
    "nome": "João Silva",
    "email": "joao@email.com",
    "perfil": "admin"
  }
}
```

**Campos importantes na resposta:**
- `senha_temporaria`: indica se o usuário tem senha temporária
- `primeiro_login`: indica se é o primeiro login com senha temporária

### 2. Alterar Senha Temporária
```
POST /alterar-senha-temporaria
```
**Autorização:** Usuário autenticado
**Body:**
```json
{
  "senha_atual": "senhaTemporaria123",
  "nova_senha": "minhaNovaSenhaSegura456",
  "confirmar_senha": "minhaNovaSenhaSegura456"
}
```

**Validações:**
- Senha atual deve conferir
- Nova senha deve ter pelo menos 6 caracteres
- Nova senha e confirmação devem ser iguais

**Resposta:**
```json
{
  "mensagem": "Senha alterada com sucesso",
  "senha_temporaria": false
}
```

## Rotas Disponíveis

### 1. Listar Usuários Ativos
```
GET /admin/usuarios
```
**Autorização:** Apenas administradores
**Resposta:**
```json
{
  "usuarios": [
    {
      "id_usuario": 1,
      "nome": "João Silva",
      "email": "joao@email.com",
      "cargo": "Gerente",
      "perfil": "admin",
      "telefone": "(62) 99999-9999",
      "cod_setor": 1,
      "data_criacao": "2024-01-01T10:00:00.000Z",
      "ativo": true,
      "setor": {
        "cod_setor": 1,
        "nome_setor": "Administração"
      }
    }
  ]
}
```

### 2. Listar Todos os Usuários (Ativos e Inativos)
```
GET /admin/usuarios/todos
```
**Autorização:** Apenas administradores
**Resposta:** Similar à anterior, mas inclui usuários com `"ativo": false`

### 3. Obter Usuário Específico
```
GET /admin/usuarios/:id
```
**Autorização:** Apenas administradores
**Parâmetros:**
- `id` (path): ID do usuário

**Resposta:**
```json
{
  "usuario": {
    "id_usuario": 1,
    "nome": "João Silva",
    "email": "joao@email.com",
    "cargo": "Gerente",
    "perfil": "admin",
    "telefone": "(62) 99999-9999",
    "cod_setor": 1,
    "data_criacao": "2024-01-01T10:00:00.000Z",
    "ativo": true,
    "setor": {
      "cod_setor": 1,
      "nome_setor": "Administração"
    }
  }
}
```

### 4. Atualizar Usuário
```
PUT /admin/usuarios/:id
```
**Autorização:** Apenas administradores
**Parâmetros:**
- `id` (path): ID do usuário

**Body:**
```json
{
  "nome": "João Silva Santos",
  "cargo": "Gerente Geral", 
  "email": "joao.santos@email.com",
  "telefone": "(62) 98888-8888",
  "cod_setor": 2,
  "perfil": "admin",
  "senha": "novaSenha123" // opcional
}
```

**Validações:**
- `nome`, `cargo`, `email`, `cod_setor` são obrigatórios
- `perfil` deve ser "admin" ou "local"
- `email` deve ser único (exceto o próprio usuário)
- `cod_setor` deve existir
- `senha` é opcional, se fornecida será criptografada

**Resposta:**
```json
{
  "mensagem": "Usuário atualizado com sucesso",
  "usuario": {
    // dados atualizados do usuário
  }
}
```

### 5. Excluir Usuário (Desativar)
```
DELETE /admin/usuarios/:id
```
**Autorização:** Apenas administradores
**Parâmetros:**
- `id` (path): ID do usuário

**Regras:**
- O usuário não pode excluir a si mesmo
- A exclusão é lógica (marca como `ativo: false`)

**Resposta:**
```json
{
  "mensagem": "Usuário excluído com sucesso"
}
```

### 6. Reativar Usuário
```
PATCH /admin/usuarios/:id/reativar
```
**Autorização:** Apenas administradores
**Parâmetros:**
- `id` (path): ID do usuário

**Resposta:**
```json
{
  "mensagem": "Usuário reativado com sucesso",
  "usuario": {
    // dados do usuário reativado
  }
}
```

### 7. Listar Usuários por Setor
```
GET /admin/setores/:cod_setor/usuarios
```
**Autorização:** Apenas administradores
**Parâmetros:**
- `cod_setor` (path): Código do setor

**Resposta:**
```json
{
  "usuarios": [
    // lista de usuários do setor
  ]
}
```

### 8. Obter Perfil do Usuário Logado
```
GET /perfil
```
**Autorização:** Usuários autenticados (admin e local)

**Resposta:**
```json
{
  "usuario": {
    // dados do usuário logado
  }
}
```

## Códigos de Erro

- **400 Bad Request:** Dados inválidos ou campos obrigatórios ausentes
- **401 Unauthorized:** Token não fornecido ou inválido
- **403 Forbidden:** Usuário sem permissão para acessar o recurso
- **404 Not Found:** Usuário não encontrado
- **409 Conflict:** Email já está sendo usado por outro usuário
- **500 Internal Server Error:** Erro interno do servidor

## Exemplos de Uso

### Atualizar apenas a senha de um usuário:
```bash
curl -X PUT http://localhost:3000/admin/usuarios/1 \
  -H "Authorization: Bearer {token}" \
  -H "Content-Type: application/json" \
  -d '{
    "nome": "João Silva",
    "cargo": "Gerente", 
    "email": "joao@email.com",
    "cod_setor": 1,
    "senha": "novaSenha123"
  }'
```

### Excluir um usuário:
```bash
curl -X DELETE http://localhost:3000/admin/usuarios/1 \
  -H "Authorization: Bearer {token}"
```

### Reativar um usuário:
```bash
curl -X PATCH http://localhost:3000/admin/usuarios/1/reativar \
  -H "Authorization: Bearer {token}"
```

## Notas Importantes

1. **Segurança:** Todas as rotas administrativas requerem token JWT válido e perfil de administrador
2. **Exclusão:** A exclusão de usuários é lógica, preservando dados para auditoria
3. **Senhas:** Senhas são sempre criptografadas antes do armazenamento
4. **Validações:** O sistema valida a existência de setores e unicidade de emails
5. **Auto-exclusão:** Usuários não podem excluir seus próprios registros por segurança
