import { AppDataSource } from '../config/database';

/**
 * Script para testar conexão com o banco de dados
 */
async function testConnection() {
    console.log('🔍 Testando conexão com banco PostgreSQL...');
    console.log('');
    
    // Mostrar configurações (sem senha)
    const config = {
        host: process.env.DB_HOST,
        port: process.env.DB_PORT,
        username: process.env.DB_USERNAME,
        database: process.env.DB_DATABASE
    };
    
    console.log('📋 Configurações de conexão:');
    Object.entries(config).forEach(([key, value]) => {
        console.log(`   ${key}: ${value}`);
    });
    console.log('');

    try {
        console.log('🔌 Tentando conectar...');
        
        // Inicializar conexão
        await AppDataSource.initialize();
        console.log('✅ Conexão estabelecida com sucesso!');
        
        // Testar consulta simples
        console.log('');
        console.log('🧪 Testando consulta simples...');
        const result = await AppDataSource.query('SELECT NOW() as current_time, version() as postgres_version');
        
        console.log('✅ Consulta executada com sucesso!');
        console.log(`   Hora do servidor: ${result[0].current_time}`);
        console.log(`   Versão PostgreSQL: ${result[0].postgres_version.split(' ')[0]}`);
        
        // Testar se as tabelas existem
        console.log('');
        console.log('📊 Verificando estrutura do banco...');
        
        const tables = await AppDataSource.query(`
            SELECT table_name 
            FROM information_schema.tables 
            WHERE table_schema = 'public' 
            ORDER BY table_name
        `);
        
        if (tables.length > 0) {
            console.log(`✅ ${tables.length} tabelas encontradas:`);
            tables.forEach((table: any) => {
                console.log(`   - ${table.table_name}`);
            });
        } else {
            console.log('⚠️  Nenhuma tabela encontrada. Execute as migrações:');
            console.log('   npm run migration:run');
        }
        
        console.log('');
        console.log('🎉 Teste de conexão concluído com sucesso!');
        
    } catch (error: any) {
        console.log('❌ Erro na conexão:');
        console.log('');
        
        if (error.code === 'ECONNREFUSED') {
            console.log('🔌 Erro: Conexão recusada');
            console.log('');
            console.log('Possíveis causas:');
            console.log('1. PostgreSQL não está rodando no servidor');
            console.log('2. Tunnel SSH não está ativo');
            console.log('3. Porta incorreta');
            console.log('');
            console.log('✋ Para resolver:');
            console.log('1. Execute: .\\connect-db.ps1');
            console.log('2. Ou estabeleça o tunnel manualmente:');
            console.log('   ssh -N -L 5433:localhost:5432 usuario@200.137.241.42 -p 8740');
            
        } else if (error.code === '28P01') {
            console.log('🔐 Erro: Falha na autenticação');
            console.log('');
            console.log('Possíveis causas:');
            console.log('1. Usuário ou senha incorretos');
            console.log('2. Usuário não tem permissão no banco');
            console.log('');
            console.log('✋ Verifique no arquivo .env:');
            console.log('   DB_USERNAME=patrimonio');
            console.log('   DB_PASSWORD=123456');
            
        } else if (error.code === '3D000') {
            console.log('🗄️  Erro: Banco de dados não existe');
            console.log('');
            console.log('✋ Execute no servidor:');
            console.log('   CREATE DATABASE patrimonio;');
            
        } else {
            console.log(`❌ Erro: ${error.message}`);
            console.log(`   Código: ${error.code || 'N/A'}`);
            console.log('');
            console.log('📋 Detalhes completos:');
            console.log(error);
        }
        
        process.exit(1);
    } finally {
        // Fechar conexão
        if (AppDataSource.isInitialized) {
            await AppDataSource.destroy();
            console.log('');
            console.log('🔌 Conexão fechada');
        }
    }
}

// Executar teste se chamado diretamente
if (require.main === module) {
    testConnection()
        .catch(error => {
            console.error('❌ Erro fatal:', error.message);
            process.exit(1);
        });
}

export { testConnection };
