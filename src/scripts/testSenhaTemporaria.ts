import "reflect-metadata";
import { AppDataSource } from "../config/database";
import { UsuarioService } from "../services/UsuarioService";

async function testarSenhaTemporaria() {
    try {
        console.log('🔄 Inicializando conexão com o banco de dados...');
        await AppDataSource.initialize();
        console.log('✅ Conexão estabelecida com sucesso!');

        const usuarioService = new UsuarioService();

        console.log('\n🧪 Testando funcionalidade de senha temporária\n');

        // Teste 1: Criar usuário com senha temporária
        console.log('📝 Teste 1: Criando usuário de teste com senha temporária');
        
        const dadosUsuario = {
            nome: 'Teste Senha Temporaria',
            cargo: 'Testador',
            email: 'teste.temporario@email.com',
            senha: 'senha123',
            telefone: '(62) 99999-0000',
            cod_setor: 1,
            perfil: 'local' as const
        };

        try {
            // Primeiro, verificar se já existe e excluir se necessário
            const usuarioExistente = await usuarioService.buscarPorEmail(dadosUsuario.email);
            if (usuarioExistente) {
                console.log('⚠️ Usuário já existe, pulando criação...');
            } else {
                const novoUsuario = await usuarioService.criarUsuario(dadosUsuario);
                console.log(`✅ Usuário criado: ID ${novoUsuario.id_usuario}`);
                console.log(`   - Senha temporária: ${novoUsuario.senha_temporaria}`);
                console.log(`   - Primeiro login: ${novoUsuario.primeiro_login || 'Não registrado'}`);
            }
        } catch (error: any) {
            if (error.message !== 'Email já cadastrado') {
                throw error;
            }
            console.log('⚠️ Usuário já existe, continuando testes...');
        }

        // Teste 2: Verificar usuário com senha temporária
        console.log('\n🔍 Teste 2: Verificando status da senha temporária');
        const usuario = await usuarioService.buscarPorEmail(dadosUsuario.email);
        
        if (usuario) {
            console.log(`✅ Usuário encontrado: ${usuario.nome}`);
            console.log(`   - ID: ${usuario.id_usuario}`);
            console.log(`   - Email: ${usuario.email}`);
            console.log(`   - Senha temporária: ${usuario.senha_temporaria}`);
            console.log(`   - Primeiro login: ${usuario.primeiro_login || 'Não registrado'}`);
            console.log(`   - Perfil: ${usuario.perfil}`);
            console.log(`   - Ativo: ${usuario.ativo}`);

            // Teste 3: Simular primeiro login
            if (usuario.senha_temporaria && !usuario.primeiro_login) {
                console.log('\n⏰ Teste 3: Simulando primeiro login');
                await usuarioService.registrarPrimeiroLogin(usuario.id_usuario);
                
                const usuarioAposPrimeiroLogin = await usuarioService.buscarPorId(usuario.id_usuario);
                console.log(`✅ Primeiro login registrado: ${usuarioAposPrimeiroLogin?.primeiro_login}`);
            }

            // Teste 4: Simular mudança de senha temporária para definitiva
            if (usuario.senha_temporaria) {
                console.log('\n🔐 Teste 4: Simulando definição de senha definitiva');
                
                // Simular criptografia de uma nova senha
                const bcrypt = require('bcrypt');
                const novaSenhaCriptografada = await bcrypt.hash('minhaNovaSenha123', 10);
                
                await usuarioService.definirSenhaDefinitiva(usuario.id_usuario, novaSenhaCriptografada);
                
                const usuarioComSenhaDefinitiva = await usuarioService.buscarPorId(usuario.id_usuario);
                console.log(`✅ Senha definida como definitiva`);
                console.log(`   - Senha temporária: ${usuarioComSenhaDefinitiva?.senha_temporaria}`);
            }

            // Teste 5: Atualizar usuário (deve marcar senha como temporária novamente)
            console.log('\n📝 Teste 5: Testando atualização de senha via edição de usuário');
            const bcrypt = require('bcrypt');
            const senhaEditadaCriptografada = await bcrypt.hash('senhaEditada123', 10);
            
            await usuarioService.atualizarUsuario(usuario.id_usuario, {
                senha: senhaEditadaCriptografada
            });
            
            const usuarioComSenhaEditada = await usuarioService.buscarPorId(usuario.id_usuario);
            console.log(`✅ Usuário atualizado com nova senha`);
            console.log(`   - Senha temporária: ${usuarioComSenhaEditada?.senha_temporaria}`);
            console.log(`   - Primeiro login: ${usuarioComSenhaEditada?.primeiro_login || 'Resetado'}`);

        } else {
            console.log('❌ Usuário não encontrado para testes');
        }

        console.log('\n✅ Todos os testes de senha temporária executados!');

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
    testarSenhaTemporaria();
}

export default testarSenhaTemporaria;
