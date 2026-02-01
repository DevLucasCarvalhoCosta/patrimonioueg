#!/bin/bash

# Script para corrigir problemas do Docker no servidor
# Problemas identificados:
# 1. nginx-gateway com upstream duplicado
# 2. patrimonio-backend com healthcheck incorreto (/health ao invés de /healthz)

set -e

echo "🔧 Corrigindo problemas do Docker..."

cd ~/docker-ueg-projects

# ============================================
# 1. Corrigir upstream duplicado do nginx
# ============================================
echo "📝 Corrigindo upstream duplicado..."

# Remover upstreams do default.conf (devem estar apenas em upstreams.conf)
if grep -q "upstream estresse_app" ~/docker-ueg-projects/docker/nginx/conf.d/default.conf; then
    echo "   Removendo upstream duplicado de default.conf..."
    # Fazer backup
    cp ~/docker-ueg-projects/docker/nginx/conf.d/default.conf ~/docker-ueg-projects/docker/nginx/conf.d/default.conf.bkp-$(date +%Y%m%d_%H%M%S)
    
    # Remover bloco upstream (assumindo que está no início do arquivo)
    sed -i '/upstream patrimonio_backend/,/^}/d' ~/docker-ueg-projects/docker/nginx/conf.d/default.conf
    sed -i '/upstream estresse_app/,/^}/d' ~/docker-ueg-projects/docker/nginx/conf.d/default.conf
    sed -i '/upstream ana_backend/,/^}/d' ~/docker-ueg-projects/docker/nginx/conf.d/default.conf
    sed -i '/upstream n8n_app/,/^}/d' ~/docker-ueg-projects/docker/nginx/conf.d/default.conf
    
    echo "   ✅ Upstreams removidos de default.conf"
fi

# ============================================
# 2. Corrigir healthcheck do patrimonio-backend
# ============================================
echo "📝 Corrigindo healthcheck do patrimonio-backend..."

# Fazer backup do docker-compose.yml
cp docker-compose.yml docker-compose.yml.bkp-$(date +%Y%m%d_%H%M%S)

# Substituir /health por /healthz no healthcheck do patrimonio-backend
sed -i 's|http://localhost:3000/health|http://localhost:3000/healthz|g' docker-compose.yml

echo "   ✅ Healthcheck corrigido para /healthz"

# ============================================
# 3. Reiniciar containers
# ============================================
echo "🔄 Reiniciando containers..."

# Parar nginx-gateway
echo "   Parando nginx-gateway..."
docker-compose stop nginx

# Reiniciar patrimonio-backend
echo "   Reiniciando patrimonio-backend..."
docker-compose restart patrimonio-backend

# Aguardar backend inicializar
echo "   Aguardando backend inicializar..."
sleep 10

# Iniciar nginx-gateway
echo "   Iniciando nginx-gateway..."
docker-compose up -d nginx

# Aguardar nginx inicializar
sleep 5

# ============================================
# 4. Verificar status
# ============================================
echo ""
echo "📊 Status dos containers:"
docker-compose ps

echo ""
echo "🧪 Testando healthcheck do patrimonio-backend:"
docker exec patrimonio-backend wget -qO- http://localhost:3000/healthz && echo "✅ Healthcheck OK" || echo "❌ Healthcheck FALHOU"

echo ""
echo "🔍 Verificando logs do nginx:"
docker logs nginx-gateway --tail 20

echo ""
echo "✅ Correções aplicadas!"
echo ""
echo "📋 Próximos passos:"
echo "   1. Verifique se nginx-gateway está rodando: docker ps | grep nginx"
echo "   2. Verifique se patrimonio-backend está healthy: docker ps | grep patrimonio-backend"
echo "   3. Acesse a aplicação e teste"
