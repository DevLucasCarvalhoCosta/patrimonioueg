import { AppDataSource } from '../config/database';
import { ImportacaoLoteService } from '../services/ImportacaoLoteService';
import { BemImportacao } from '../controllers/ImportacaoLoteController';

/**
 * Script para testar a nova funcionalidade de importação em lote
 */
async function testarImportacaoLote() {
    try {
        await AppDataSource.initialize();
        console.log('📦 Conectado ao banco de dados');

        const importacaoService = new ImportacaoLoteService();

        // Dados de exemplo para teste
        const bensExemplo: BemImportacao[] = [
            {
                numero_patrimonio: "TEST001",
                nome_bem: "Computador Desktop Dell OptiPlex 3090",
                descricao: "Computador para uso administrativo com Windows 11",
                marca: "DELL",
                modelo: "OptiPlex 3090",
                numero_serie: "DLL001234",
                valor_aquisicao: 2800.00,
                data_aquisicao: "2024-01-15",
                estado_conservacao: "novo",
                observacoes: "Equipamento recém adquirido para o laboratório",
                local: {
                    nome_local: "Laboratório de Informática 01",
                    tipo_local: "laboratório",
                    descricao: "Lab de informática para aulas práticas",
                    andar: "1º andar",
                    bloco: "Bloco A",
                    setor: {
                        nome_setor: "Departamento de Ciência da Computação",
                        descricao: "Setor responsável pelos cursos de TI"
                    }
                },
                categoria: {
                    nome_categoria: "Equipamentos de Processamento de Dados",
                    descricao: "Equipamentos para processamento e análise de dados",
                    codigo_categoria: "EPD"
                }
            },
            {
                numero_patrimonio: "TEST002",
                nome_bem: "Impressora Multifuncional HP LaserJet",
                descricao: "Impressora laser multifuncional com scanner",
                marca: "HP",
                modelo: "LaserJet MFP M428",
                numero_serie: "HP567890",
                valor_aquisicao: 850.00,
                estado_conservacao: "bom",
                local: {
                    nome_local: "Secretaria do Departamento",
                    tipo_local: "escritório",
                    descricao: "Secretaria administrativa do departamento",
                    andar: "Térreo",
                    bloco: "Bloco A",
                    setor: {
                        nome_setor: "Departamento de Ciência da Computação",
                        descricao: "Setor responsável pelos cursos de TI"
                    }
                },
                categoria: {
                    nome_categoria: "Equipamentos de Impressão",
                    descricao: "Equipamentos para impressão e digitalização de documentos"
                }
            },
            {
                numero_patrimonio: "TEST003",
                nome_bem: "Mesa de Escritório L",
                descricao: "Mesa em formato L para estação de trabalho",
                marca: "MÓVEIS SILVA",
                valor_aquisicao: 450.00,
                estado_conservacao: "bom",
                local: {
                    nome_local: "Sala de Professores",
                    tipo_local: "sala",
                    descricao: "Sala para uso dos professores",
                    andar: "1º andar",
                    bloco: "Bloco A",
                    setor: {
                        nome_setor: "Departamento de Ciência da Computação",
                        descricao: "Setor responsável pelos cursos de TI"
                    }
                },
                categoria: {
                    nome_categoria: "Mobiliário",
                    descricao: "Móveis e equipamentos de escritório"
                }
            }
        ];

        console.log('\n🔍 Executando validação...');
        const validacao = await importacaoService.validarBens(bensExemplo, true);
        
        console.log('📊 Resultado da validação:');
        console.log(`   Total de bens: ${validacao.total_bens}`);
        console.log(`   Válidos: ${validacao.validos}`);
        console.log(`   Inválidos: ${validacao.invalidos}`);
        console.log(`   Duplicatas: ${validacao.duplicatas}`);
        
        console.log('\n📝 Relacionamentos a serem criados:');
        console.log(`   Setores: ${validacao.relacionamentos_necessarios.setores_criar.join(', ')}`);
        console.log(`   Locais: ${validacao.relacionamentos_necessarios.locais_criar.join(', ')}`);
        console.log(`   Categorias: ${validacao.relacionamentos_necessarios.categorias_criar.join(', ')}`);

        if (validacao.validos > 0) {
            console.log('\n⚡ Executando importação...');
            const resultado = await importacaoService.executarImportacaoLote(
                bensExemplo,
                1, // ID do usuário admin
                true, // verificar duplicatas
                true  // auto-criar relacionamentos
            );

            console.log('✅ Resultado da importação:');
            console.log(`   Total processados: ${resultado.total_processados}`);
            console.log(`   Criados: ${resultado.criados}`);
            console.log(`   Ignorados: ${resultado.ignorados}`);
            console.log(`   Com erro: ${resultado.com_erro}`);
            console.log(`   Setores criados: ${resultado.setores_criados}`);
            console.log(`   Locais criados: ${resultado.locais_criados}`);
            console.log(`   Categorias criadas: ${resultado.categorias_criadas}`);
            
            if (resultado.detalhes.bens_criados.length > 0) {
                console.log(`   Bens criados: ${resultado.detalhes.bens_criados.join(', ')}`);
            }
            
            if (resultado.detalhes.bens_com_erro.length > 0) {
                console.log('❌ Erros encontrados:');
                resultado.detalhes.bens_com_erro.forEach(erro => {
                    console.log(`   ${erro.numero_patrimonio}: ${erro.erro}`);
                });
            }
        }

        console.log('\n📈 Estatísticas do sistema:');
        const stats = await importacaoService.obterEstatisticasBens();
        console.log(`   Total de bens: ${stats.total_bens}`);
        console.log('   Por categoria:');
        stats.por_categoria.forEach(cat => {
            console.log(`     ${cat.categoria}: ${cat.total}`);
        });

    } catch (error: any) {
        console.error('❌ Erro durante o teste:', error.message);
    } finally {
        await AppDataSource.destroy();
        console.log('🔌 Conexão com o banco de dados encerrada');
    }
}

// Executar o teste se o script for chamado diretamente
if (require.main === module) {
    testarImportacaoLote()
        .then(() => {
            console.log('✅ Teste concluído com sucesso!');
            process.exit(0);
        })
        .catch((error) => {
            console.error('❌ Teste falhou:', error);
            process.exit(1);
        });
}

export { testarImportacaoLote };
