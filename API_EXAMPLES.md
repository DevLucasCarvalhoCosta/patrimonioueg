# 📋 Exemplos de Uso da API

## 🔐 Autenticação

### 1. Cadastrar um usuário
```bash
POST /api/auth/register
Content-Type: application/json

{
  "nome": "João Silva",
  "cargo": "Técnico",
  "email": "joao@ueg.br",
  "senha": "123456",
  "telefone": "(62) 99999-9999",
  "cod_setor": 1,
  "perfil": "local"
}
```

### 2. Cadastrar um admin
```bash
POST /api/auth/register
Content-Type: application/json

{
  "nome": "Maria Admin",
  "cargo": "Coordenadora",
  "email": "maria@ueg.br",
  "senha": "admin123",
  "telefone": "(62) 88888-8888",
  "cod_setor": 1,
  "perfil": "admin"
}
```

### 3. Fazer login
```bash
POST /api/auth/login
Content-Type: application/json

{
  "email": "joao@ueg.br",
  "senha": "123456"
}
```

**Resposta esperada:**
```json
{
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "perfil": "local",
  "usuario": {
    "id": 1,
    "nome": "João Silva",
    "email": "joao@ueg.br",
    "perfil": "local"
  }
}
```

## 🛡️ Rotas Protegidas

### 4. Ver perfil (usuário autenticado)
```bash
GET /api/perfil
Authorization: Bearer SEU_TOKEN_AQUI
```

### 5. Listar usuários (apenas admin)
```bash
GET /api/admin/usuarios
Authorization: Bearer TOKEN_DO_ADMIN
```

### 6. Dados restritos (apenas admin)
```bash
GET /api/dados-restritos
Authorization: Bearer TOKEN_DO_ADMIN
```

### 7. Área local (apenas perfil local)
```bash
GET /api/area-local
Authorization: Bearer TOKEN_LOCAL
```

## 🔧 Configuração

1. Copie o arquivo `.env.example` para `.env`
2. Configure as variáveis de ambiente
3. Crie o banco PostgreSQL
4. Execute `npm run dev`
