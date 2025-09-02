import 'reflect-metadata';
import { AppDataSource } from '../config/database';
import { BemService } from '../services/BemService';
import { UsuarioService } from '../services/UsuarioService';
import { Usuario } from '../entities/Usuario';

async function testExcluirTodosBens() {
    try {
        // Inicializar conexão com banco
        await AppDataSource.initialize();
        console.log('✅ Conexão com banco estabelecida');

        const bemService = new BemService();
        const usuarioService = new UsuarioService();

        // Verificar se existe pelo menos um admin no sistema
        const usuarios: Usuario[] = await usuarioService.listarTodos();
        const admin = usuarios.find((u: Usuario) => u.perfil === 'admin');
        
        if (!admin) {
            console.log('❌ Nenhum usuário admin encontrado no sistema');
            return;
        }

        console.log(`👤 Usuário admin encontrado: ${admin.nome} (ID: ${admin.id_usuario})`);

        // Verificar quantos bens ativos existem antes da exclusão
        const bensAtivos = await bemService.listarBens();
        console.log(`📊 Bens ativos antes da exclusão: ${bensAtivos.length}`);

        if (bensAtivos.length === 0) {
            console.log('ℹ️ Nenhum bem ativo encontrado para testar a exclusão');
            return;
        }

        // Listar alguns exemplos de bens
        console.log('\n📋 Exemplos de bens que seriam excluídos:');
        bensAtivos.slice(0, 5).forEach(bem => {
            console.log(`- ${bem.numero_patrimonio}: ${bem.nome_bem} (Local: ${bem.local?.nome_local || 'N/A'})`);
        });

        // ATENÇÃO: Descomente a linha abaixo apenas para testar em ambiente de desenvolvimento
        // const resultado = await bemService.excluirTodosBens();
        // console.log('\n✅ Resultado da exclusão:', resultado);

        console.log('\n⚠️ TESTE SIMULADO - Para executar a exclusão real, descomente a linha correspondente no código');
        console.log('\n💡 Para testar via API, use:');
        console.log('npm run test-exclusao-massa');

        // Verificar novamente quantos bens ativos restaram
        // const bensAposExclusao = await bemService.listarBens();
        // console.log(`📊 Bens ativos após exclusão: ${bensAposExclusao.length}`);

    } catch (error) {
        console.error('❌ Erro durante o teste:', error);
    } finally {
        await AppDataSource.destroy();
        console.log('🔒 Conexão com banco encerrada');
    }
}

// Executar o teste
testExcluirTodosBens().catch(console.error);
