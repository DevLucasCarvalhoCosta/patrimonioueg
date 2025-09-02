# Exemplos de Uso - Endpoint Exclusão de Todos os Bens

## 1. Usando cURL

### Primeiro, fazer login para obter o token:
```bash
curl -X POST http://localhost:3000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "nome_usuario": "admin",
    "senha": "sua_senha_admin"
  }'
```

### Resposta do login:
```json
{
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "usuario": {
    "id_usuario": 1,
    "nome_usuario": "admin",
    "perfil": "admin"
  }
}
```

### Excluir todos os bens:
```bash
curl -X DELETE http://localhost:3000/api/bens/excluir-todos \
  -H "Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..." \
  -H "Content-Type: application/json" \
  -d '{
    "confirmacao": "EXCLUIR_TODOS_OS_BENS"
  }'
```

## 2. Usando PowerShell (Windows)

```powershell
# Fazer login
$loginResponse = Invoke-RestMethod -Uri "http://localhost:3000/api/auth/login" `
  -Method POST `
  -Headers @{"Content-Type"="application/json"} `
  -Body '{"nome_usuario":"admin","senha":"sua_senha_admin"}'

$token = $loginResponse.token

# Excluir todos os bens
$resultado = Invoke-RestMethod -Uri "http://localhost:3000/api/bens/excluir-todos" `
  -Method DELETE `
  -Headers @{
    "Authorization"="Bearer $token"
    "Content-Type"="application/json"
  } `
  -Body '{"confirmacao":"EXCLUIR_TODOS_OS_BENS"}'

Write-Host "Resultado: $($resultado | ConvertTo-Json -Depth 3)"
```

## 3. Usando JavaScript/Fetch

```javascript
// Fazer login primeiro
async function excluirTodosBens() {
  try {
    // 1. Login
    const loginResponse = await fetch('http://localhost:3000/api/auth/login', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        nome_usuario: 'admin',
        senha: 'sua_senha_admin'
      })
    });
    
    const loginData = await loginResponse.json();
    const token = loginData.token;
    
    // 2. Excluir todos os bens
    const deleteResponse = await fetch('http://localhost:3000/api/bens/excluir-todos', {
      method: 'DELETE',
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        confirmacao: 'EXCLUIR_TODOS_OS_BENS'
      })
    });
    
    const resultado = await deleteResponse.json();
    console.log('Resultado:', resultado);
    
  } catch (error) {
    console.error('Erro:', error);
  }
}

// Executar
excluirTodosBens();
```

## 4. Postman Collection

### Request 1: Login
- **Method**: POST
- **URL**: `{{baseUrl}}/api/auth/login`
- **Headers**: 
  - `Content-Type: application/json`
- **Body** (raw JSON):
```json
{
  "nome_usuario": "admin",
  "senha": "sua_senha_admin"
}
```
- **Tests** (para capturar o token):
```javascript
if (pm.response.code === 200) {
    const response = pm.response.json();
    pm.environment.set("authToken", response.token);
}
```

### Request 2: Excluir Todos os Bens
- **Method**: DELETE
- **URL**: `{{baseUrl}}/api/bens/excluir-todos`
- **Headers**: 
  - `Authorization: Bearer {{authToken}}`
  - `Content-Type: application/json`
- **Body** (raw JSON):
```json
{
  "confirmacao": "EXCLUIR_TODOS_OS_BENS"
}
```

## 5. Cenários de Teste

### Teste 1: Sucesso
**Request**:
```json
{
  "confirmacao": "EXCLUIR_TODOS_OS_BENS"
}
```

**Expected Response** (200):
```json
{
  "success": true,
  "totalExcluidos": 127,
  "totalComTransferencias": 23,
  "message": "127 bens excluídos com sucesso. 23 bens possuíam histórico de transferências."
}
```

### Teste 2: Confirmação incorreta
**Request**:
```json
{
  "confirmacao": "CONFIRMO"
}
```

**Expected Response** (400):
```json
{
  "erro": "Confirmação obrigatória. Envie { \"confirmacao\": \"EXCLUIR_TODOS_OS_BENS\" } no body da requisição."
}
```

### Teste 3: Sem confirmação
**Request**:
```json
{}
```

**Expected Response** (400):
```json
{
  "erro": "Confirmação obrigatória. Envie { \"confirmacao\": \"EXCLUIR_TODOS_OS_BENS\" } no body da requisição."
}
```

### Teste 4: Usuário não admin
Com token de usuário com perfil 'local':

**Expected Response** (403):
```json
{
  "erro": "Acesso negado"
}
```

### Teste 5: Sem token
Sem header Authorization:

**Expected Response** (401):
```json
{
  "erro": "Token não fornecido"
}
```

## 6. Monitoramento

### Logs esperados no servidor:
```
[EXCLUSÃO MASSA] Usuário 1 executou exclusão em massa: 127 bens excluídos
```

### Em caso de erro:
```
[EXCLUSÃO MASSA ERRO] Usuário 1: Erro ao conectar com banco de dados
```

## 7. Verificação pós-exclusão

Para verificar se a exclusão foi bem-sucedida:

```bash
# Listar bens ativos (deve retornar array vazio)
curl -X GET http://localhost:3000/api/bens/tangiveis \
  -H "Authorization: Bearer <token>"

# Verificar estatísticas
curl -X GET http://localhost:3000/api/bens-estatisticas \
  -H "Authorization: Bearer <token>"
```
