#!/bin/bash

# Script de Setup Inicial no Servidor - Execute UMA VEZ apenas
# Execute como: bash server-setup.sh

set -e

echo "🚀 PatrimônioUEG - Setup Inicial do Servidor"
echo "============================================"

# Verificar se já foi executado
if [ -f ~/.patrimonioueg-setup-done ]; then
    echo "⚠️  Setup já foi executado anteriormente!"
    echo "Se quiser reexecutar, remova o arquivo: ~/.patrimonioueg-setup-done"
    exit 0
fi

echo "📦 Atualizando sistema..."
sudo apt update

echo "🔧 Instalando dependências..."
sudo apt install -y nodejs npm postgresql postgresql-contrib git

echo "🌐 Instalando PM2 globalmente..."
sudo npm install -g pm2

echo "🗄️ Configurando PostgreSQL..."
sudo -u postgres psql -c "CREATE USER patrimonio WITH PASSWORD '123456';" || echo "Usuário já existe"
sudo -u postgres psql -c "CREATE DATABASE patrimonio OWNER patrimonio;" || echo "Database já existe"
sudo -u postgres psql -c "GRANT ALL PRIVILEGES ON DATABASE patrimonio TO patrimonio;"

echo "📁 Criando diretório de uploads..."
sudo mkdir -p /var/lib/patrimonio-uploads
sudo chown -R $USER:$USER /var/lib/patrimonio-uploads
chmod 755 /var/lib/patrimonio-uploads

echo "📂 Clonando repositório..."
cd ~
if [ ! -d "patrimonioueg" ]; then
    git clone https://teamlucas@bitbucket.org/patrimonioueg/patrimonioueg.git patrimonioueg
fi

cd patrimonioueg

echo "📝 Copiando arquivo de configuração de produção..."
if [ -f ".env.production" ]; then
    cp .env.production .env
else
    echo "⚠️  Arquivo .env.production não encontrado, usando .env padrão"
fi

echo "📦 Instalando dependências do projeto..."
npm ci

echo "🔨 Fazendo build inicial..."
npm run build

echo "🗃️ Executando migrações..."
npm run migration:run

echo "👤 Criando usuário admin..."
npm run create-admin

echo "🌱 Populando dados iniciais..."
npm run seed

echo "📁 Criando diretórios necessários..."
mkdir -p logs

echo "🚀 Iniciando aplicação com PM2..."
pm2 start ecosystem.config.js
pm2 save
pm2 startup

echo "✅ Setup inicial concluído!"
echo "🌐 Aplicação rodando em: http://localhost:3000"
echo ""
echo "📋 Comandos úteis:"
echo "  pm2 status          - Ver status da aplicação"
echo "  pm2 logs patrimonioueg  - Ver logs"
echo "  pm2 restart patrimonioueg - Reiniciar aplicação"
echo "  pm2 stop patrimonioueg    - Parar aplicação"
echo ""

# Marcar como executado
touch ~/.patrimonioueg-setup-done

echo "🎉 PatrimônioUEG está pronto para uso!"
