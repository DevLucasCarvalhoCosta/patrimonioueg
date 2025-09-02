#!/bin/bash

# Script para dropar e recriar o banco de dados PostgreSQL
# PatrimônioUEG - Reset Completo

echo "🔥 ATENÇÃO: Este script vai DROPAR e RECRIAR todo o banco de dados!"
echo "📊 Todos os dados serão perdidos permanentemente!"
echo ""
echo "Tem certeza que deseja continuar? Digite 'CONFIRMO' para prosseguir:"
read confirmacao

if [ "$confirmacao" != "CONFIRMO" ]; then
    echo "❌ Operação cancelada."
    exit 1
fi

echo ""
echo "🔄 Iniciando reset do banco de dados..."

# Parar a aplicação
echo "🛑 Parando aplicação..."
pm2 stop patrimonioueg

# Conectar ao PostgreSQL como superuser e dropar/recriar banco
echo "🗄️  Dropando banco existente..."
sudo -u postgres psql -c "DROP DATABASE IF EXISTS patrimonio;"

echo "🆕 Criando novo banco..."
sudo -u postgres psql -c "CREATE DATABASE patrimonio;"

echo "👤 Criando usuário do banco..."
sudo -u postgres psql -c "DROP USER IF EXISTS patrimonio;"
sudo -u postgres psql -c "CREATE USER patrimonio WITH PASSWORD '123456';"
sudo -u postgres psql -c "GRANT ALL PRIVILEGES ON DATABASE patrimonio TO patrimonio;"
sudo -u postgres psql -c "ALTER USER patrimonio CREATEDB;"

# Conceder permissões no banco criado
echo "🔐 Configurando permissões..."
sudo -u postgres psql -d patrimonio -c "GRANT ALL ON SCHEMA public TO patrimonio;"
sudo -u postgres psql -d patrimonio -c "GRANT ALL PRIVILEGES ON ALL TABLES IN SCHEMA public TO patrimonio;"
sudo -u postgres psql -d patrimonio -c "GRANT ALL PRIVILEGES ON ALL SEQUENCES IN SCHEMA public TO patrimonio;"
sudo -u postgres psql -d patrimonio -c "ALTER DEFAULT PRIVILEGES IN SCHEMA public GRANT ALL ON TABLES TO patrimonio;"
sudo -u postgres psql -d patrimonio -c "ALTER DEFAULT PRIVILEGES IN SCHEMA public GRANT ALL ON SEQUENCES TO patrimonio;"

echo "🔄 Executando migrações..."
cd ~/patrimonioueg
npm run migration:run

echo "🌱 Executando seed de dados..."
npm run seed

echo "🚀 Reiniciando aplicação..."
pm2 start patrimonioueg

echo ""
echo "✅ Reset do banco concluído com sucesso!"
echo "📊 Banco limpo e aplicação reiniciada"
echo ""
echo "🧪 Para testar a conexão, execute:"
echo "npm run test-connection"
