import express from 'express';

const router = express.Router();

/**
 * Endpoint para testar conectividade da API
 */
router.get('/ping', async (req, res) => {
    try {
        res.json({
            success: true,
            message: 'API funcionando corretamente',
            timestamp: new Date().toISOString()
        });
    } catch (error: any) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
});

/**
 * Endpoint para testar estrutura de dados de importação em lote
 */
router.get('/test-batch-structure', async (req, res) => {
    try {
        // Exemplo de estrutura para importação em lote
        const exemploEstrutura = {
            bens: [
                {
                    numero_patrimonio: "123456",
                    nome_bem: "Computador Desktop Dell OptiPlex",
                    descricao: "Computador desktop para uso administrativo",
                    marca: "DELL",
                    modelo: "OptiPlex 3090",
                    numero_serie: "ABC123456",
                    valor_aquisicao: 2500.00,
                    data_aquisicao: "2024-01-15",
                    estado_conservacao: "bom",
                    observacoes: "Equipamento em perfeito funcionamento",
                    local: {
                        nome_local: "Sala de Informática 101",
                        tipo_local: "laboratório",
                        descricao: "Laboratório de informática para ensino",
                        andar: "1º andar",
                        bloco: "Bloco A",
                        setor: {
                            nome_setor: "Departamento de Informática",
                            descricao: "Setor responsável pela tecnologia da informação"
                        }
                    },
                    categoria: {
                        nome_categoria: "Equipamentos de Processamento de Dados",
                        descricao: "Equipamentos utilizados para processamento de dados",
                        codigo_categoria: "EPD001"
                    }
                },
                {
                    numero_patrimonio: "234567",
                    nome_bem: "Impressora Multifuncional HP",
                    descricao: "Impressora multifuncional para escritório",
                    marca: "HP",
                    modelo: "LaserJet MFP M428",
                    valor_aquisicao: 800.00,
                    estado_conservacao: "regular",
                    local: {
                        nome_local: "Secretaria Acadêmica",
                        tipo_local: "escritório",
                        andar: "Térreo",
                        bloco: "Bloco Principal",
                        setor: {
                            nome_setor: "Secretaria Acadêmica",
                            descricao: "Setor responsável pelos serviços acadêmicos"
                        }
                    },
                    categoria: {
                        nome_categoria: "Equipamentos de Impressão",
                        descricao: "Equipamentos para impressão e digitalização"
                    }
                }
            ],
            validacao_duplicatas: true,
            auto_criar_relacionamentos: true
        };
        
        res.json({
            success: true,
            message: 'Estrutura de exemplo para importação em lote',
            exemplo: exemploEstrutura,
            documentacao: {
                validacao: "/api/importacao-lote/validar",
                execucao: "/api/importacao-lote/executar",
                bem_individual: "/api/importacao-lote/bem",
                categoria: "/api/importacao-lote/categoria",
                local: "/api/importacao-lote/local",
                setor: "/api/importacao-lote/setor",
                estatisticas: "/api/importacao-lote/estatisticas"
            }
        });

    } catch (error: any) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
});

export default router;
