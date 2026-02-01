# 🔧 Correção de Problemas no Servidor Docker

## 📋 Problemas Identificados

### 1. **nginx-gateway** - Status: Restarting (loop infinito)
❌ **Erro:** `duplicate upstream "estresse_app" in /etc/nginx/conf.d/upstreams.conf:13`
- O upstream `estresse_app` está definido em múltiplos arquivos:
  - `/etc/nginx/conf.d/upstreams.conf`
  - `/etc/nginx/conf.d/default.conf`
  - `/etc/nginx/conf.d/default.conf.backup`

### 2. **patrimonio-backend** - Status: Unhealthy
❌ **Erro:** Healthcheck retorna ExitCode 1
- O healthcheck está configurado para `/health` (retorna 404)
- A aplicação expõe `/healthz` (retorna 200)

## 🚀 Solução Rápida

### Opção 1: Executar script automático

```bash
# No servidor
cd ~/docker-ueg-projects

# Fazer backup antes
cp docker-compose.yml docker-compose.yml.backup
cp docker/nginx/conf.d/default.conf docker/nginx/conf.d/default.conf.backup

# Corrigir nginx - remover upstreams duplicados do default.conf
sed -i '/upstream patrimonio_backend/,/^}/d' docker/nginx/conf.d/default.conf
sed -i '/upstream estresse_app/,/^}/d' docker/nginx/conf.d/default.conf
sed -i '/upstream ana_backend/,/^}/d' docker/nginx/conf.d/default.conf
sed -i '/upstream n8n_app/,/^}/d' docker/nginx/conf.d/default.conf

# Corrigir healthcheck do patrimonio-backend
sed -i 's|http://localhost:3000/health|http://localhost:3000/healthz|g' docker-compose.yml

# Reiniciar containers
docker-compose stop nginx
docker-compose restart patrimonio-backend
sleep 10
docker-compose up -d nginx

# Verificar status
docker-compose ps
```

### Opção 2: Correção manual

#### 2.1 Corrigir nginx-gateway

```bash
cd ~/docker-ueg-projects

# Editar default.conf e remover TODOS os blocos upstream
nano docker/nginx/conf.d/default.conf

# Remova estas linhas:
# upstream patrimonio_backend { ... }
# upstream estresse_app { ... }
# upstream ana_backend { ... }
# upstream n8n_app { ... }

# Os upstreams devem estar APENAS em upstreams.conf
```

#### 2.2 Corrigir patrimonio-backend

```bash
cd ~/docker-ueg-projects

# Editar docker-compose.yml
nano docker-compose.yml

# Procure por "patrimonio-backend" e altere o healthcheck:
# DE:   http://localhost:3000/health
# PARA: http://localhost:3000/healthz
```

#### 2.3 Reiniciar containers

```bash
cd ~/docker-ueg-projects

# Parar nginx
docker-compose stop nginx

# Reiniciar backend
docker-compose restart patrimonio-backend

# Aguardar 10 segundos
sleep 10

# Iniciar nginx
docker-compose up -d nginx

# Verificar
docker-compose ps
```

## ✅ Verificação

### Testar healthcheck do backend:
```bash
docker exec patrimonio-backend wget -qO- http://localhost:3000/healthz
# Deve retornar 200 OK
```

### Verificar status dos containers:
```bash
docker ps
```

**Resultados esperados:**
- ✅ `nginx-gateway` - Status: **Up** (não mais Restarting)
- ✅ `patrimonio-backend` - Status: **Up (healthy)** (não mais unhealthy)

### Verificar logs:
```bash
# Nginx (não deve ter mais erro de duplicate upstream)
docker logs nginx-gateway --tail 20

# Backend (deve estar rodando normal)
docker logs patrimonio-backend --tail 20
```

## 📊 Status Final Esperado

```
CONTAINER ID   NAME                  STATUS
nginx-gateway         Up X minutes
patrimonio-backend    Up X minutes (healthy)
```

## 🔄 Se ainda houver problemas

### Reiniciar tudo:
```bash
cd ~/docker-ueg-projects
docker-compose down
docker-compose up -d
docker-compose ps
```

### Verificar configuração do nginx:
```bash
docker exec nginx-gateway nginx -t
```

### Limpar e recriar:
```bash
cd ~/docker-ueg-projects
docker-compose down
docker-compose build --no-cache patrimonio-backend
docker-compose up -d
```

## 📝 Arquivos Modificados

- ✏️ `docker-compose.yml` - Healthcheck corrigido
- ✏️ `docker/nginx/conf.d/default.conf` - Upstreams removidos

## 🎯 Resumo das Mudanças

1. **Upstreams centralizados** - Todos em `upstreams.conf` apenas
2. **Healthcheck correto** - Usando `/healthz` ao invés de `/health`
3. **Containers funcionais** - Nginx e Backend rodando corretamente
