# Script PowerShell para reset do banco (versão Windows/desenvolvimento)

Write-Host "🔥 ATENÇÃO: Este script vai DROPAR e RECRIAR todo o banco de dados!" -ForegroundColor Red
Write-Host "📊 Todos os dados serão perdidos permanentemente!" -ForegroundColor Red
Write-Host ""
$confirmacao = Read-Host "Tem certeza que deseja continuar? Digite 'CONFIRMO' para prosseguir"

if ($confirmacao -ne "CONFIRMO") {
    Write-Host "❌ Operação cancelada." -ForegroundColor Red
    exit 1
}

Write-Host ""
Write-Host "🔄 Iniciando reset do banco de dados..." -ForegroundColor Yellow

try {
    # Verificar se está no diretório correto
    if (-not (Test-Path "package.json")) {
        Write-Host "❌ Execute este script no diretório do projeto (onde está o package.json)" -ForegroundColor Red
        exit 1
    }

    # Para desenvolvimento local, assume que o banco roda via Docker ou local
    Write-Host "🗄️  Dropando e recriando banco..." -ForegroundColor Yellow
    
    # Comando para dropar e recriar (ajuste conforme seu ambiente)
    psql -h localhost -p 5433 -U postgres -c "DROP DATABASE IF EXISTS patrimonio;"
    psql -h localhost -p 5433 -U postgres -c "CREATE DATABASE patrimonio;"
    psql -h localhost -p 5433 -U postgres -c "GRANT ALL PRIVILEGES ON DATABASE patrimonio TO patrimonio;"
    
    Write-Host "🔄 Executando migrações..." -ForegroundColor Yellow
    npm run migration:run
    
    Write-Host "🌱 Executando seed de dados..." -ForegroundColor Yellow
    npm run seed
    
    Write-Host "✅ Reset do banco concluído com sucesso!" -ForegroundColor Green
    Write-Host "📊 Banco limpo e pronto para uso" -ForegroundColor Green
    
} catch {
    Write-Host "❌ Erro durante o reset: $($_.Exception.Message)" -ForegroundColor Red
    Write-Host "💡 Verifique se:" -ForegroundColor Yellow
    Write-Host "   - O túnel SSH está ativo" -ForegroundColor White
    Write-Host "   - As credenciais estão corretas" -ForegroundColor White
    Write-Host "   - O PostgreSQL está rodando" -ForegroundColor White
}
