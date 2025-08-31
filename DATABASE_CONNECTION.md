# 🔌 Conexão com Banco PostgreSQL - PatrimônioUEG

## 📋 Situação Atual

O banco PostgreSQL está rodando no servidor **200.137.241.42** e precisa ser acessado via tunnel SSH para desenvolvimento local.

## 🛠️ Passos para Conectar

### 1. **Configurar Tunnel SSH**

Você tem duas opções:

#### Opção A: Script Automático (Recomendado)
```powershell
# Execute no PowerShell
.\connect-db.ps1
```

#### Opção B: Comando Manual
```bash
# Substitua "SEU_USUARIO" pelo usuário do servidor
ssh -N -L 5433:localhost:5432 SEU_USUARIO@200.137.241.42 -p 8740
```

### 2. **Verificar Conexão**
```bash
# Em outro terminal (mantenha o SSH aberto)
npm run test-connection
```

### 3. **Executar Migrações**
```bash
# Após conexão bem-sucedida
npm run migration:run
```

### 4. **Testar Sistema de Importação**
```bash
npm run test-importacao
```

## 🔧 Configuração Atual (.env)

```env
# Tunnel SSH ativo (para desenvolvimento)
DB_HOST=127.0.0.1
DB_PORT=5433
DB_USERNAME=patrimonio
DB_PASSWORD=123456
DB_DATABASE=patrimonio
```

## ❌ Solucionando Problemas

### Erro: "Conexão recusada" (ECONNREFUSED)
- ✅ Verifique se o tunnel SSH está ativo
- ✅ Execute: `ssh -N -L 5433:localhost:5432 usuario@200.137.241.42 -p 8740`

### Erro: "Autenticação falhou" (28P01)
- ✅ Verifique usuário/senha no .env
- ✅ Confirme se o usuário 'patrimonio' existe no servidor

### Erro: "Banco não existe" (3D000)
- ✅ Execute no servidor: `CREATE DATABASE patrimonio;`

### SSH não conecta
- ✅ Verifique se você tem acesso ao servidor 200.137.241.42
- ✅ Confirme se a porta 8740 está aberta
- ✅ Verifique suas credenciais SSH

## 📞 Informações Necessárias

Para conectar, você precisa saber:

1. **Usuário SSH** do servidor (não é o usuário do banco)
2. **Senha SSH** ou ter chave SSH configurada  
3. **Acesso** ao servidor 200.137.241.42 na porta 8740

## 🎯 Próximos Passos

1. **Configurar tunnel SSH** com suas credenciais
2. **Testar conexão** com `npm run test-connection`
3. **Executar migrações** com `npm run migration:run`
4. **Testar importação** com `npm run test-importacao`

## 📚 Links Úteis

- [Tutorial SSH Tunneling](https://www.ssh.com/academy/ssh/tunneling/example)
- [Configuração PostgreSQL](https://www.postgresql.org/docs/current/client-authentication.html)

---

**⚠️ Importante:** Mantenha o terminal do tunnel SSH aberto durante todo o desenvolvimento. Feche apenas quando terminar de trabalhar.
