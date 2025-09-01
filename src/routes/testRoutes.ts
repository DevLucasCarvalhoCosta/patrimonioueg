import express from 'express';
import { PDFParserService } from '../services/PDFParserService';
import multer from 'multer';

const router = express.Router();
const upload = multer({ storage: multer.memoryStorage() });
const pdfParser = new PDFParserService();

/**
 * Endpoint simples para testar parsing de PDF
 */
router.post('/test-pdf-parse', upload.single('arquivo'), async (req, res) => {
    try {
        if (!req.file) {
            return res.status(400).json({ 
                success: false, 
                message: 'Nenhum arquivo enviado' 
            });
        }

        console.log('📄 Testando parsing do arquivo:', req.file.originalname);
        
        const parseResult = await pdfParser.parsePDF(req.file.buffer);
        // Pequena amostra do texto bruto para depuração
        // Observação: não armazenado, apenas retornado neste endpoint de teste
        const rawPreview = (() => {
            try {
                const txt = (parseResult as any).rawText as string | undefined; // pode não existir
                return txt ? txt.split('\n').slice(0, 50).map(s => s.trim()).filter(Boolean) : undefined;
            } catch { return undefined; }
        })();
        
        res.json({
            success: true,
            data: {
                localNome: parseResult.localNome,
                totalLinhas: parseResult.totalLinhas,
                erros: parseResult.erros,
                exemplos: parseResult.items.slice(0, 3), // Mostrar apenas 3 exemplos
                resumo: {
                    totalItens: parseResult.items.length,
                    comPatrimonio: parseResult.items.filter(i => i.numero_patrimonio).length,
                    comValor: parseResult.items.filter(i => i.valor_atual).length,
                    comDescricao: parseResult.items.filter(i => i.descricao).length
                },
                rawPreview
            }
        });

    } catch (error: any) {
        console.error('❌ Erro no teste de parsing:', error);
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
});

/**
 * Endpoint para testar dados simulados
 */
router.get('/test-simulated', async (req, res) => {
    try {
        // Criar dados simulados para teste
        const dadosSimulados = `
UNIVERSIDADE ESTADUAL DE GOIÁS
RELATÓRIO DE BENS PERMANENTES

LOCALIZAÇÃO: CAMPUS HENRIQUE SANTILLO - ANÁPOLIS

DESCRIÇÃO                           TOMBAMENTO    VALOR ATUAL    MARCA          ESTADO
COMPUTADOR DESKTOP DELL OPTIPLEX    123456        R$ 2.500,00    DELL          BOM
NOTEBOOK LENOVO THINKPAD            234567        R$ 3.200,00    LENOVO        ÓTIMO
IMPRESSORA MULTIFUNCIONAL HP        345678        R$ 800,00      HP            REGULAR
MONITOR LED 24 POLEGADAS            456789        R$ 450,00      SAMSUNG       BOM
MESA DE ESCRITÓRIO                  567890        R$ 350,00      NÃO INFORMADA BOM
CADEIRA ERGONÔMICA                  678901        R$ 280,00      NÃO INFORMADA REGULAR

TOTAL DE ITENS: 6
VALOR TOTAL: R$ 7.580,00
`;

        const pdfBuffer = Buffer.from(dadosSimulados, 'utf-8');
        const parseResult = await pdfParser.parsePDF(pdfBuffer);
        
        res.json({
            success: true,
            message: 'Teste com dados simulados executado com sucesso',
            data: parseResult
        });

    } catch (error: any) {
        console.error('❌ Erro no teste simulado:', error);
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
});

export default router;
