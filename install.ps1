# PatrimônioUEG - Script de Instalação PowerShell
# Execute com: PowerShell -ExecutionPolicy Bypass -File install.ps1

Write-Host "===============================================" -ForegroundColor Blue
Write-Host "🏛️ PatrimônioUEG - Instalação Automática" -ForegroundColor Blue
Write-Host "Sistema Completo de Gestão de Patrimônio" -ForegroundColor Blue
Write-Host "===============================================" -ForegroundColor Blue
Write-Host ""

# Verificar se Node.js está instalado
Write-Host "✅ Verificando Node.js..." -ForegroundColor Green
try {
    $nodeVersion = node --version 2>$null
    if ($nodeVersion) {
        Write-Host "✅ Node.js encontrado: $nodeVersion" -ForegroundColor Green
    } else {
        throw "Node.js não encontrado"
    }
} catch {
    Write-Host "❌ Node.js não encontrado!" -ForegroundColor Red
    Write-Host "📋 Por favor, instale o Node.js 20+ de: https://nodejs.org/" -ForegroundColor Yellow
    Read-Host "Pressione Enter para sair"
    exit 1
}
Write-Host ""

# Verificar se npm está disponível
Write-Host "✅ Verificando npm..." -ForegroundColor Green
try {
    $npmVersion = npm --version 2>$null
    if ($npmVersion) {
        Write-Host "✅ npm encontrado: $npmVersion" -ForegroundColor Green
    } else {
        throw "npm não encontrado"
    }
} catch {
    Write-Host "❌ npm não encontrado!" -ForegroundColor Red
    Read-Host "Pressione Enter para sair"
    exit 1
}
Write-Host ""

# Instalar dependências
Write-Host "📦 Instalando dependências..." -ForegroundColor Blue
Write-Host "⏳ Aguarde, isso pode levar alguns minutos..." -ForegroundColor Yellow
try {
    npm install
    if ($LASTEXITCODE -eq 0) {
        Write-Host "✅ Dependências instaladas com sucesso!" -ForegroundColor Green
    } else {
        throw "Erro na instalação"
    }
} catch {
    Write-Host "❌ Erro ao instalar dependências!" -ForegroundColor Red
    Read-Host "Pressione Enter para sair"
    exit 1
}
Write-Host ""

# Criar arquivo .env se não existir
if (-not (Test-Path ".env")) {
    Write-Host "📝 Criando arquivo .env..." -ForegroundColor Blue
    if (Test-Path ".env.example") {
        Copy-Item ".env.example" ".env"
        Write-Host "✅ Arquivo .env criado!" -ForegroundColor Green
        Write-Host "⚠️  LEMBRE-SE: Configure o arquivo .env com suas credenciais!" -ForegroundColor Yellow
    } else {
        Write-Host "⚠️  Arquivo .env.example não encontrado!" -ForegroundColor Yellow
        Write-Host "📋 Você precisará criar o arquivo .env manualmente." -ForegroundColor Yellow
    }
} else {
    Write-Host "✅ Arquivo .env já existe." -ForegroundColor Green
}
Write-Host ""

# Verificar se PostgreSQL está acessível (opcional)
Write-Host "🔍 Verificando PostgreSQL..." -ForegroundColor Blue
try {
    $pgResult = pg_isready 2>$null
    if ($LASTEXITCODE -eq 0) {
        Write-Host "✅ PostgreSQL está acessível!" -ForegroundColor Green
    } else {
        Write-Host "⚠️  PostgreSQL não está acessível ou não está instalado." -ForegroundColor Yellow
        Write-Host "📋 Certifique-se de que o PostgreSQL está instalado e rodando." -ForegroundColor Yellow
        Write-Host "📋 Configure as credenciais no arquivo .env" -ForegroundColor Yellow
    }
} catch {
    Write-Host "⚠️  PostgreSQL não encontrado no PATH." -ForegroundColor Yellow
    Write-Host "📋 Instale o PostgreSQL e configure as credenciais no arquivo .env" -ForegroundColor Yellow
}
Write-Host ""

# Testar build
Write-Host "🔨 Testando build do projeto..." -ForegroundColor Blue
try {
    npm run build
    if ($LASTEXITCODE -eq 0) {
        Write-Host "✅ Build realizado com sucesso!" -ForegroundColor Green
    } else {
        throw "Erro no build"
    }
} catch {
    Write-Host "❌ Erro no build do projeto!" -ForegroundColor Red
    Write-Host "📋 Verifique os erros acima e corrija antes de continuar." -ForegroundColor Yellow
    Read-Host "Pressione Enter para sair"
    exit 1
}
Write-Host ""

Write-Host "===============================================" -ForegroundColor Green
Write-Host "🎉 INSTALAÇÃO CONCLUÍDA COM SUCESSO!" -ForegroundColor Green
Write-Host "===============================================" -ForegroundColor Green
Write-Host ""
Write-Host "📋 Próximos passos:" -ForegroundColor Blue
Write-Host "1. Configure o arquivo .env com suas credenciais"
Write-Host "2. Crie o banco de dados PostgreSQL"
Write-Host "3. Execute: " -NoNewline
Write-Host "npm run create-admin" -ForegroundColor Yellow -NoNewline
Write-Host " (para criar usuário admin)"
Write-Host "4. Execute: " -NoNewline
Write-Host "npm run dev" -ForegroundColor Yellow -NoNewline
Write-Host " (para iniciar o servidor)"
Write-Host ""
Write-Host "📚 Documentação disponível em:" -ForegroundColor Blue
Write-Host "- README.md - Guia principal do projeto"
Write-Host "- API_FRONTEND.md - Guia de integração para frontend"
Write-Host "- TRANSFERENCIAS.md - Sistema de transferências de bens"
Write-Host ""
Write-Host "🔄 Funcionalidades incluídas:" -ForegroundColor Cyan
Write-Host "✅ Gestão completa de patrimônio (bens, locais, categorias)"
Write-Host "✅ Sistema avançado de transferências entre locais"
Write-Host "✅ Controle de acesso por perfis (admin/local)"
Write-Host "✅ Upload de imagens para bens"
Write-Host "✅ Relatórios e estatísticas detalhadas"
Write-Host "✅ API REST completa para integração"
Write-Host ""
Write-Host "🌐 Após inicializar, acesse: http://localhost:3000" -ForegroundColor Green
Write-Host ""
Read-Host "Pressione Enter para finalizar"
