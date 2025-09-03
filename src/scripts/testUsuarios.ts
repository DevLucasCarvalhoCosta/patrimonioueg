import "reflect-metadata";
import { AppDataSource } from "../config/database";
import { UsuarioService } from "../services/UsuarioService";

async function testarFuncionalidadesUsuario() {
    try {
        console.log('🔄 Inicializando conexão com o banco de dados...');
        await AppDataSource.initialize();
        console.log('✅ Conexão estabelecida com sucesso!');

        const usuarioService = new UsuarioService();

        // Teste 1: Listar todos os usuários
        console.log('\n📋 Teste 1: Listar todos os usuários');
        const usuarios = await usuarioService.listarTodos();
        console.log(`Usuários ativos encontrados: ${usuarios.length}`);
        
        if (usuarios.length > 0) {
            console.log('Primeiro usuário:', {
                id: usuarios[0].id_usuario,
                nome: usuarios[0].nome,
                email: usuarios[0].email,
                perfil: usuarios[0].perfil,
                setor: usuarios[0].setor?.nome_setor
            });

            const usuarioParaTeste = usuarios[0];

            // Teste 2: Buscar usuário por ID
            console.log('\n🔍 Teste 2: Buscar usuário por ID');
            const usuarioEncontrado = await usuarioService.buscarPorId(usuarioParaTeste.id_usuario);
            console.log('Usuário encontrado:', usuarioEncontrado ? 'Sim' : 'Não');

            // Teste 3: Atualizar usuário (apenas telefone para não interferir)
            console.log('\n📝 Teste 3: Atualizar telefone do usuário');
            const telefoneOriginal = usuarioParaTeste.telefone;
            const novoTelefone = '(62) 99999-9999';
            
            await usuarioService.atualizarUsuario(usuarioParaTeste.id_usuario, {
                telefone: novoTelefone
            });
            console.log(`Telefone atualizado de "${telefoneOriginal}" para "${novoTelefone}"`);

            // Verificar atualização
            const usuarioAtualizado = await usuarioService.buscarPorId(usuarioParaTeste.id_usuario);
            console.log('Telefone após atualização:', usuarioAtualizado?.telefone);

            // Restaurar telefone original
            await usuarioService.atualizarUsuario(usuarioParaTeste.id_usuario, {
                telefone: telefoneOriginal
            });
            console.log('Telefone restaurado para o valor original');
        }

        // Teste 4: Listar usuários por setor (se houver)
        console.log('\n🏢 Teste 4: Listar usuários por setor');
        if (usuarios.length > 0 && usuarios[0].cod_setor) {
            const usuariosPorSetor = await usuarioService.listarPorSetor(usuarios[0].cod_setor);
            console.log(`Usuários no setor ${usuarios[0].cod_setor}: ${usuariosPorSetor.length}`);
        }

        // Teste 5: Listar todos incluindo inativos
        console.log('\n👥 Teste 5: Listar todos os usuários (incluindo inativos)');
        const todosUsuarios = await usuarioService.listarTodosIncluindoInativos();
        console.log(`Total de usuários (ativos e inativos): ${todosUsuarios.length}`);
        console.log(`Usuários ativos: ${todosUsuarios.filter(u => u.ativo).length}`);
        console.log(`Usuários inativos: ${todosUsuarios.filter(u => !u.ativo).length}`);

        console.log('\n✅ Todos os testes executados com sucesso!');

    } catch (error) {
        console.error('❌ Erro durante os testes:', error);
    } finally {
        if (AppDataSource.isInitialized) {
            await AppDataSource.destroy();
            console.log('🔌 Conexão com banco fechada');
        }
    }
}

// Executar apenas se chamado diretamente
if (require.main === module) {
    testarFuncionalidadesUsuario();
}

export default testarFuncionalidadesUsuario;
