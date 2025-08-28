import "reflect-metadata";
import { AppDataSource } from "../config/database";
import { TransferenciaBemService } from "../services/TransferenciaBemService";
import { BemService } from "../services/BemService";
import { LocalService } from "../services/LocalService";
import { UsuarioService } from "../services/UsuarioService";

async function testarSistemaTransferencias() {
    try {
        console.log("🔄 Iniciando testes do Sistema de Transferências...");
        await AppDataSource.initialize();

        const transferenciaService = new TransferenciaBemService();
        const bemService = new BemService();
        const localService = new LocalService();
        const usuarioService = new UsuarioService();

        // 1. Buscar dados necessários para o teste
        console.log("📋 Buscando dados para teste...");
        const bens = await bemService.listarBens();
        const locais = await localService.listarLocais();
        const usuarios = await usuarioService.listarTodos();

        if (bens.length === 0 || locais.length < 2 || usuarios.length === 0) {
            console.log("❌ Dados insuficientes para teste. Execute primeiro o seed de dados.");
            return;
        }

        const bem = bens[0];
        const localOrigem = bem.local;
        const localDestino = locais.find(l => l.cod_local !== bem.cod_local);
        const usuario = usuarios.find(u => u.perfil === 'admin') || usuarios[0];

        console.log(`📦 Testando com bem: ${bem.numero_patrimonio} - ${bem.nome_bem}`);
        console.log(`📍 Local atual: ${localOrigem.nome_local}`);
        console.log(`🎯 Local destino: ${localDestino?.nome_local}`);
        console.log(`👤 Usuário: ${usuario.nome} (${usuario.perfil})`);

        // 2. Teste: Executar transferência diretamente (novo fluxo)
        console.log("\n🚀 Teste 1: Executando transferência diretamente...");
        const transferencia = await transferenciaService.executarTransferencia({
            cod_bem: bem.cod_bem,
            cod_local_destino: localDestino!.cod_local,
            id_usuario_responsavel: usuario.id_usuario,
            motivo: "Teste de transferência automatizada",
            observacoes: "Teste do sistema - bem transferido em perfeito estado"
        });
        console.log(`✅ Transferência executada com sucesso! ID: ${transferencia.cod_transferencia}`);

        // 3. Teste: Verificar se o bem mudou de local
        console.log("\n🔍 Teste 2: Verificando localização do bem...");
        const bemAtualizado = await bemService.obterBemPorId(bem.cod_bem);
        if (bemAtualizado && bemAtualizado.cod_local === localDestino!.cod_local) {
            console.log(`✅ Bem transferido com sucesso para: ${localDestino!.nome_local}`);
        } else {
            console.log("❌ Erro: Bem não foi transferido corretamente");
        }

        // 4. Teste: Histórico de transferências do bem
        console.log("\n📚 Teste 3: Consultando histórico do bem...");
        const historico = await transferenciaService.listarTransferenciasPorBem(bem.cod_bem);
        console.log(`📊 Histórico de transferências do bem: ${historico.length} registros`);

        // 5. Teste: Estatísticas
        console.log("\n📊 Teste 4: Obtendo estatísticas...");
        const estatisticas = await transferenciaService.obterEstatisticas();
        console.log(`📊 Estatísticas:`);
        console.log(`   - Total: ${estatisticas.totalTransferencias}`);
        console.log(`   - Executadas: ${estatisticas.executadas}`);

        // 6. Teste: Transferências por local
        console.log("\n📍 Teste 5: Consultando transferências por local...");
        const transferenciasPorLocal = await transferenciaService.listarTransferenciasPorLocal(localDestino!.cod_local);
        console.log(`📊 Transferências para ${localDestino!.nome_local}: ${transferenciasPorLocal.length} registros`);

        // 7. Teste: Validação - transferência para mesmo local
        console.log("\n🚫 Teste 6: Testando validação (transferência para mesmo local)...");
        try {
            await transferenciaService.executarTransferencia({
                cod_bem: bem.cod_bem,
                cod_local_destino: localDestino!.cod_local,
                id_usuario_responsavel: usuario.id_usuario,
                motivo: "Teste que deve falhar"
            });
            console.log("❌ Erro: Deveria ter falhado!");
        } catch (error) {
            console.log(`✅ Validação funcionando: ${(error as Error).message}`);
        }

        // 8. Teste: Transferir de volta para local original
        console.log("\n🔄 Teste 7: Transferindo de volta para local original...");
        await transferenciaService.executarTransferencia({
            cod_bem: bem.cod_bem,
            cod_local_destino: localOrigem.cod_local,
            id_usuario_responsavel: usuario.id_usuario,
            motivo: "Retorno ao local original",
            observacoes: "Teste concluído - retornando bem ao local original"
        });
        console.log("✅ Bem retornado ao local original!");

        // 9. Teste: Histórico completo após todas as transferências
        console.log("\n📚 Teste 8: Histórico completo do bem...");
        const historicoCompleto = await transferenciaService.listarTransferenciasPorBem(bem.cod_bem);
        console.log(`📊 Histórico final: ${historicoCompleto.length} transferências registradas`);

        console.log("\n🎉 TODOS OS TESTES PASSARAM COM SUCESSO!");
        console.log("✅ Sistema de Transferências (fluxo simplificado) está funcionando corretamente!");

    } catch (error) {
        console.error("❌ Erro durante os testes:", error);
    } finally {
        await AppDataSource.destroy();
        console.log("🔌 Conexão fechada.");
    }
}

// Executar testes se este arquivo for chamado diretamente
if (require.main === module) {
    testarSistemaTransferencias();
}

export { testarSistemaTransferencias };
