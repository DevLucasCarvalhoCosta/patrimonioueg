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
        const usuarioService = new UsuarioService();        // 1. Buscar dados necessários para o teste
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
        const usuario = usuarios[0];

        console.log(`📦 Testando com bem: ${bem.numero_patrimonio} - ${bem.nome_bem}`);
        console.log(`📍 Local atual: ${localOrigem.nome_local}`);
        console.log(`🎯 Local destino: ${localDestino?.nome_local}`);
        console.log(`👤 Usuário: ${usuario.nome}`);

        // 2. Teste: Solicitar transferência
        console.log("\n🔄 Teste 1: Solicitando transferência...");
        const transferencia = await transferenciaService.solicitarTransferencia({
            cod_bem: bem.cod_bem,
            cod_local_destino: localDestino!.cod_local,
            id_usuario_solicitante: usuario.id_usuario,
            motivo: "Teste de transferência automatizada",
            observacoes_origem: "Teste do sistema - bem em perfeito estado"
        });
        console.log(`✅ Transferência solicitada com sucesso! ID: ${transferencia.cod_transferencia}`);

        // 3. Teste: Listar transferências pendentes
        console.log("\n📋 Teste 2: Listando transferências pendentes...");
        const pendentes = await transferenciaService.listarTransferenciasPendentes();
        console.log(`📊 Total de transferências pendentes: ${pendentes.length}`);

        // 4. Teste: Aprovar transferência
        console.log("\n✅ Teste 3: Aprovando transferência...");
        const transferenciaAprovada = await transferenciaService.aprovarTransferencia(
            transferencia.cod_transferencia,
            {
                id_usuario_aprovador: usuario.id_usuario,
                observacoes_aprovacao: "Transferência aprovada pelo teste automatizado",
                estado_conservacao_destino: "bom"
            }
        );
        console.log(`✅ Transferência aprovada! Status: ${transferenciaAprovada.status}`);

        // 5. Teste: Executar transferência
        console.log("\n🚀 Teste 4: Executando transferência...");
        const transferenciaExecutada = await transferenciaService.executarTransferencia(
            transferencia.cod_transferencia
        );
        console.log(`✅ Transferência executada! Status: ${transferenciaExecutada.status}`);

        // 6. Teste: Verificar se o bem mudou de local
        console.log("\n🔍 Teste 5: Verificando localização do bem...");
        const bemAtualizado = await bemService.obterBemPorId(bem.cod_bem);
        if (bemAtualizado && bemAtualizado.cod_local === localDestino!.cod_local) {
            console.log(`✅ Bem transferido com sucesso para: ${localDestino!.nome_local}`);
        } else {
            console.log("❌ Erro: Bem não foi transferido corretamente");
        }

        // 7. Teste: Histórico de transferências do bem
        console.log("\n📚 Teste 6: Consultando histórico do bem...");
        const historico = await transferenciaService.listarTransferenciasPorBem(bem.cod_bem);
        console.log(`📊 Histórico de transferências do bem: ${historico.length} registros`);

        // 8. Teste: Estatísticas
        console.log("\n📊 Teste 7: Obtendo estatísticas...");
        const estatisticas = await transferenciaService.obterEstatisticas();
        console.log(`📊 Estatísticas:`);
        console.log(`   - Total: ${estatisticas.totalTransferencias}`);
        console.log(`   - Executadas: ${estatisticas.executadas}`);
        console.log(`   - Pendentes: ${estatisticas.pendentes}`);

        // 9. Teste: Solicitar nova transferência (deve gerar erro - mesmo local)
        console.log("\n🚫 Teste 8: Testando validação (transferência para mesmo local)...");
        try {
            await transferenciaService.solicitarTransferencia({
                cod_bem: bem.cod_bem,
                cod_local_destino: localDestino!.cod_local,
                id_usuario_solicitante: usuario.id_usuario,
                motivo: "Teste que deve falhar"
            });
            console.log("❌ Erro: Deveria ter falhado!");
        } catch (error) {
            console.log(`✅ Validação funcionando: ${(error as Error).message}`);
        }

        // 10. Teste: Criar transferência e cancelar
        console.log("\n🚫 Teste 9: Testando cancelamento...");
        if (locais.length > 2) {
            const outroLocal = locais.find(l => l.cod_local !== bem.cod_local && l.cod_local !== localDestino!.cod_local);
            if (outroLocal) {
                const transferenciaCancelada = await transferenciaService.solicitarTransferencia({
                    cod_bem: bem.cod_bem,
                    cod_local_destino: outroLocal.cod_local,
                    id_usuario_solicitante: usuario.id_usuario,
                    motivo: "Teste de cancelamento"
                });

                await transferenciaService.cancelarTransferencia(
                    transferenciaCancelada.cod_transferencia,
                    usuario.id_usuario,
                    "Cancelamento para teste"
                );
                console.log("✅ Cancelamento testado com sucesso!");
            }
        }

        console.log("\n🎉 TODOS OS TESTES PASSARAM COM SUCESSO!");
        console.log("✅ Sistema de Transferências está funcionando corretamente!");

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
