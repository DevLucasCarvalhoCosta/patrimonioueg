@echo off
chcp 65001 >nul
echo ===============================================
echo PatrimônioUEG - Script de Instalação
echo ===============================================
echo.

REM Verificar se Node.js está instalado
echo Verificando Node.js...
node --version >nul 2>&1
if errorlevel 1 (
    echo ERRO: Node.js não encontrado!
    echo Por favor, instale o Node.js 20+ de: https://nodejs.org/
    pause
    exit /b 1
) else (
    echo OK: Node.js encontrado:
    node --version
)
echo.

REM Verificar se npm está disponível
echo Verificando npm...
npm --version >nul 2>&1
if errorlevel 1 (
    echo ERRO: npm não encontrado!
    pause
    exit /b 1
) else (
    echo OK: npm encontrado:
    npm --version
)
echo.

REM Instalar dependências
echo Instalando dependências...
echo Aguarde, isso pode levar alguns minutos...
npm install
if errorlevel 1 (
    echo ERRO: Erro ao instalar dependências!
    pause
    exit /b 1
)
echo OK: Dependências instaladas com sucesso!
echo.

REM Criar arquivo .env se não existir
if not exist .env (
    echo Criando arquivo .env...
    copy .env.example .env >nul 2>&1
    if errorlevel 1 (
        echo AVISO: Arquivo .env.example não encontrado!
        echo Você precisará criar o arquivo .env manualmente.
    ) else (
        echo OK: Arquivo .env criado!
        echo LEMBRE-SE: Configure o arquivo .env com suas credenciais!
    )
) else (
    echo OK: Arquivo .env já existe.
)
echo.

REM Verificar se PostgreSQL está acessível (opcional)
echo Verificando PostgreSQL...
pg_isready >nul 2>&1
if errorlevel 1 (
    echo AVISO: PostgreSQL não está acessível ou não está instalado.
    echo Certifique-se de que o PostgreSQL está instalado e rodando.
    echo Configure as credenciais no arquivo .env
) else (
    echo OK: PostgreSQL está acessível!
)
echo.

REM Testar build
echo Testando build do projeto...
npm run build
if errorlevel 1 (
    echo ERRO: Erro no build do projeto!
    echo Verifique os erros acima e corrija antes de continuar.
    pause
    exit /b 1
) else (
    echo OK: Build realizado com sucesso!
)
echo.

echo ===============================================
echo INSTALAÇÃO CONCLUÍDA COM SUCESSO!
echo ===============================================
echo.
echo Próximos passos:
echo 1. Configure o arquivo .env com suas credenciais
echo 2. Crie o banco de dados PostgreSQL
echo 3. Execute: npm run create-admin (para criar usuário admin)
echo 4. Execute: npm run dev (para iniciar o servidor)
echo.
echo Documentação disponível em:
echo - README.md
echo - API_EXAMPLES.md
echo - DEPLOY.md
echo.
pause
