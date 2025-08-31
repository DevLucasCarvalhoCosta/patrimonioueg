# Script para conectar ao banco PostgreSQL via SSH tunnel
# PatrimônioUEG - Conexão com Servidor de Produção

Write-Host "🔌 Configurando conexão com banco PostgreSQL do servidor..." -ForegroundColor Green

# Verificar se SSH está disponível
try {
    ssh -V
    Write-Host "✅ SSH está disponível" -ForegroundColor Green
} catch {
    Write-Host "❌ SSH não encontrado. Instale o OpenSSH ou use WSL" -ForegroundColor Red
    Write-Host "Para instalar no Windows:" -ForegroundColor Yellow
    Write-Host "- Windows 10/11: Configurações > Apps > Recursos Opcionais > OpenSSH" -ForegroundColor Yellow
    Write-Host "- Ou use o WSL (Windows Subsystem for Linux)" -ForegroundColor Yellow
    exit 1
}

Write-Host ""
Write-Host "📋 Para conectar ao servidor, você precisa:" -ForegroundColor Cyan
Write-Host "1. IP ou hostname do servidor: 200.137.241.42" -ForegroundColor White
Write-Host "2. Porta SSH: 8740" -ForegroundColor White
Write-Host "3. Usuário do servidor (não o do banco)" -ForegroundColor White
Write-Host "4. Senha ou chave SSH" -ForegroundColor White
Write-Host ""

# Solicitar credenciais
$servidor = "200.137.241.42"
$portaSSH = "8740"
$usuario = Read-Host "Digite o usuário do servidor SSH"

if (-not $usuario) {
    Write-Host "❌ Usuário é obrigatório" -ForegroundColor Red
    exit 1
}

Write-Host ""
Write-Host "🔧 Comando para estabelecer o tunnel:" -ForegroundColor Yellow
Write-Host "ssh -N -L 5433:localhost:5432 $usuario@$servidor -p $portaSSH" -ForegroundColor White
Write-Host ""
Write-Host "📝 Instruções:" -ForegroundColor Cyan
Write-Host "1. Execute o comando acima em um terminal separado" -ForegroundColor White
Write-Host "2. Deixe o terminal aberto (o tunnel ficará ativo)" -ForegroundColor White
Write-Host "3. Digite a senha quando solicitado" -ForegroundColor White
Write-Host "4. Em outro terminal, execute: npm run test-connection" -ForegroundColor White
Write-Host ""

$resposta = Read-Host "Deseja que eu execute o comando automaticamente? (s/n)"

if ($resposta -eq "s" -or $resposta -eq "S") {
    Write-Host ""
    Write-Host "🚀 Estabelecendo tunnel SSH..." -ForegroundColor Green
    Write-Host "⚠️  Mantenha este terminal aberto para manter a conexão!" -ForegroundColor Yellow
    Write-Host "⚠️  Pressione Ctrl+C para fechar o tunnel" -ForegroundColor Yellow
    Write-Host ""
    
    # Executar comando SSH
    try {
        ssh -N -L 5433:localhost:5432 "$usuario@$servidor" -p $portaSSH
    } catch {
        Write-Host "❌ Erro ao conectar via SSH" -ForegroundColor Red
        Write-Host "Verifique:" -ForegroundColor Yellow
        Write-Host "- Se o servidor está acessível" -ForegroundColor Yellow
        Write-Host "- Se as credenciais estão corretas" -ForegroundColor Yellow
        Write-Host "- Se a porta 8740 está aberta" -ForegroundColor Yellow
    }
} else {
    Write-Host ""
    Write-Host "✋ Execute o comando manualmente quando estiver pronto:" -ForegroundColor Yellow
    Write-Host "ssh -N -L 5433:localhost:5432 $usuario@$servidor -p $portaSSH" -ForegroundColor White
    Write-Host ""
    Write-Host "Depois teste a conexão com: npm run test-connection" -ForegroundColor Green
}

Write-Host ""
Write-Host "📚 Mais informações sobre túneis SSH:" -ForegroundColor Cyan
Write-Host "https://www.ssh.com/academy/ssh/tunneling/example" -ForegroundColor Blue
