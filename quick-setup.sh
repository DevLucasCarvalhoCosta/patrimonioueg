#!/bin/bash

# Setup rápido no servidor - Execute apenas os comandos necessários
echo "🚀 PatrimônioUEG - Setup Rápido"

# Verificar se PM2 está instalado
if ! command -v pm2 &> /dev/null; then
    echo "📦 Instalando PM2..."
    sudo npm install -g pm2
fi

# Verificar se PostgreSQL está rodando
if ! sudo systemctl is-active --quiet postgresql; then
    echo "🗄️ Iniciando PostgreSQL..."
    sudo systemctl start postgresql
    sudo systemctl enable postgresql
fi

# Criar banco se não existir
echo "🗄️ Configurando banco de dados..."
sudo -u postgres psql -c "SELECT 1 FROM pg_database WHERE datname = 'patrimonio';" | grep -q 1 || sudo -u postgres createdb patrimonio
sudo -u postgres psql -c "SELECT 1 FROM pg_user WHERE usename = 'patrimonio';" | grep -q 1 || sudo -u postgres createuser -P patrimonio

# Criar diretório de uploads
echo "📁 Criando diretório de uploads..."
sudo mkdir -p /var/lib/patrimonio-uploads
sudo chown -R $(whoami):$(whoami) /var/lib/patrimonio-uploads

# No diretório do projeto
cd ~/patrimonioueg

# Copiar configuração de produção
echo "📝 Configurando ambiente..."
cat > .env << EOF
PORT=3000
JWT_SECRET=sua_chave_jwt_super_segura_producao_123456789
DB_HOST=localhost
DB_PORT=5432
DB_USERNAME=patrimonio
DB_PASSWORD=123456
DB_DATABASE=patrimonio
UPLOAD_DIR=/var/lib/patrimonio-uploads
NODE_ENV=production
EOF

# Instalar dependências e build
echo "📦 Instalando dependências..."
npm ci

echo "🔨 Fazendo build..."
npm run build

# Executar migrações
echo "🗃️ Executando migrações..."
npm run migration:run

# Criar logs
mkdir -p logs

# Iniciar com PM2 se não estiver rodando
if ! pm2 list | grep -q "patrimonioueg"; then
    echo "🚀 Iniciando aplicação..."
    pm2 start ecosystem.config.js
    pm2 save
    pm2 startup
fi

echo "✅ Setup concluído!"
pm2 status patrimonioueg
