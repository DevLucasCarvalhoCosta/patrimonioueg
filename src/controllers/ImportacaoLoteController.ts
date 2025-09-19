import { Request, Response } from 'express';
import { ImportacaoLoteService } from '../services/ImportacaoLoteService';

export interface BemImportacao {
    numero_patrimonio: string;
    nome_bem: string;
    descricao?: string;
    marca?: string;
    modelo?: string;
    numero_serie?: string;
    valor_aquisicao?: number;
    valor_atual?: number;
    data_aquisicao?: string;
    estado_conservacao?: string;
    observacoes?: string;
    local: {
        nome_local: string;
        tipo_local?: string;
        descricao?: string;
        andar?: string;
        bloco?: string;
        setor: {
            nome_setor: string;
            descricao?: string;
            responsavel?: string;
        };
    };
    categoria: {
        nome_categoria: string;
        descricao?: string;
        codigo_categoria?: string;
    };
}

export interface ImportacaoLoteRequest {
    bens: BemImportacao[];
    validacao_duplicatas?: boolean; // default: true
    auto_criar_relacionamentos?: boolean; // default: true (criar local/categoria se não existir)
}

export class ImportacaoLoteController {
    private importacaoService = new ImportacaoLoteService();

    /**
     * Valida dados de importação em lote antes de persistir
     */
    async validarImportacao(req: Request, res: Response): Promise<Response> {
        try {
            const { bens, validacao_duplicatas = true }: ImportacaoLoteRequest = req.body;

            if (!bens || !Array.isArray(bens) || bens.length === 0) {
                return res.status(400).json({ 
                    erro: 'Lista de bens é obrigatória e deve conter ao menos um item' 
                });
            }

            // Validar estrutura básica de cada bem
            for (let i = 0; i < bens.length; i++) {
                const bem = bens[i];
                const errors = this.validarEstruturaBem(bem, i);
                if (errors.length > 0) {
                    return res.status(400).json({
                        erro: 'Dados inválidos',
                        detalhes: errors
                    });
                }
            }

            const resultado = await this.importacaoService.validarBens(bens, validacao_duplicatas);

            return res.json({
                message: 'Validação concluída',
                validacao: resultado
            });
        } catch (error: any) {
            console.error('Erro na validação de importação:', error);
            return res.status(400).json({ erro: error.message });
        }
    }

    /**
     * Executa importação em lote de bens
     */
    async executarImportacao(req: Request, res: Response): Promise<Response> {
        try {
            const { 
                bens, 
                validacao_duplicatas = true, 
                auto_criar_relacionamentos = true 
            }: ImportacaoLoteRequest = req.body;

            if (!bens || !Array.isArray(bens) || bens.length === 0) {
                return res.status(400).json({ 
                    erro: 'Lista de bens é obrigatória e deve conter ao menos um item' 
                });
            }

            const id_usuario = (req.user as any)?.id_usuario ?? (req.user as any)?.id;
            if (!id_usuario) {
                return res.status(401).json({ erro: 'Usuário não identificado no token' });
            }

            // Validar estrutura básica de cada bem
            for (let i = 0; i < bens.length; i++) {
                const bem = bens[i];
                const errors = this.validarEstruturaBem(bem, i);
                if (errors.length > 0) {
                    return res.status(400).json({
                        erro: 'Dados inválidos',
                        detalhes: errors
                    });
                }
            }

            const resultado = await this.importacaoService.executarImportacaoLote(
                bens,
                id_usuario,
                validacao_duplicatas,
                auto_criar_relacionamentos
            );

            return res.status(201).json({
                message: 'Importação em lote executada com sucesso',
                resultado
            });
        } catch (error: any) {
            console.error('Erro na execução da importação:', error);
            return res.status(400).json({ erro: error.message });
        }
    }

    /**
     * Cria ou atualiza categoria
     */
    async criarOuAtualizarCategoria(req: Request, res: Response): Promise<Response> {
        try {
            const { 
                nome_categoria, 
                descricao, 
                codigo_categoria 
            } = req.body;

            if (!nome_categoria?.trim()) {
                return res.status(400).json({ 
                    erro: 'Nome da categoria é obrigatório' 
                });
            }

            const categoria = await this.importacaoService.criarOuObterCategoria({
                nome_categoria: nome_categoria.trim(),
                descricao: descricao?.trim(),
                codigo_categoria: codigo_categoria?.trim()
            });

            return res.status(201).json({
                message: 'Categoria processada com sucesso',
                categoria
            });
        } catch (error: any) {
            console.error('Erro ao criar/atualizar categoria:', error);
            return res.status(400).json({ erro: error.message });
        }
    }

    /**
     * Cria ou atualiza local
     */
    async criarOuAtualizarLocal(req: Request, res: Response): Promise<Response> {
        try {
            const { 
                nome_local, 
                tipo_local, 
                descricao, 
                andar, 
                bloco,
                setor 
            } = req.body;

            if (!nome_local?.trim()) {
                return res.status(400).json({ 
                    erro: 'Nome do local é obrigatório' 
                });
            }

            if (!setor || !setor.nome_setor?.trim()) {
                return res.status(400).json({ 
                    erro: 'Dados do setor são obrigatórios (nome_setor)' 
                });
            }

            const local = await this.importacaoService.criarOuObterLocal({
                nome_local: nome_local.trim(),
                tipo_local: tipo_local?.trim(),
                descricao: descricao?.trim(),
                andar: andar?.trim(),
                bloco: bloco?.trim()
            }, {
                nome_setor: setor.nome_setor.trim(),
                descricao: setor.descricao?.trim(),
                responsavel: setor.responsavel?.trim()
            });

            return res.status(201).json({
                message: 'Local processado com sucesso',
                local
            });
        } catch (error: any) {
            console.error('Erro ao criar/atualizar local:', error);
            return res.status(400).json({ erro: error.message });
        }
    }

    /**
     * Cria ou atualiza setor
     */
    async criarOuAtualizarSetor(req: Request, res: Response): Promise<Response> {
        try {
            const { 
                nome_setor, 
                descricao, 
                responsavel 
            } = req.body;

            if (!nome_setor?.trim()) {
                return res.status(400).json({ 
                    erro: 'Nome do setor é obrigatório' 
                });
            }

            const setor = await this.importacaoService.criarOuObterSetor({
                nome_setor: nome_setor.trim(),
                descricao: descricao?.trim(),
                responsavel: responsavel?.trim()
            });

            return res.status(201).json({
                message: 'Setor processado com sucesso',
                setor
            });
        } catch (error: any) {
            console.error('Erro ao criar/atualizar setor:', error);
            return res.status(400).json({ erro: error.message });
        }
    }

    /**
     * Cria bem individual com auto-criação de relacionamentos
     */
    async criarBem(req: Request, res: Response): Promise<Response> {
        try {
            const bemData: BemImportacao = req.body;

            // Validar estrutura do bem
            const errors = this.validarEstruturaBem(bemData, 0);
            if (errors.length > 0) {
                return res.status(400).json({
                    erro: 'Dados do bem inválidos',
                    detalhes: errors
                });
            }

            const bem = await this.importacaoService.criarBemComRelacionamentos(bemData);

            return res.status(201).json({
                message: 'Bem criado com sucesso',
                bem
            });
        } catch (error: any) {
            console.error('Erro ao criar bem:', error);
            return res.status(400).json({ erro: error.message });
        }
    }

    /**
     * Obtém estatísticas de bens por categoria/local
     */
    async obterEstatisticas(req: Request, res: Response): Promise<Response> {
        try {
            const stats = await this.importacaoService.obterEstatisticasBens();
            return res.json(stats);
        } catch (error: any) {
            console.error('Erro ao obter estatísticas:', error);
            return res.status(500).json({ erro: error.message });
        }
    }

    /**
     * Valida a estrutura básica de um bem antes do processamento
     */
    private validarEstruturaBem(bem: BemImportacao, index: number): string[] {
        const errors: string[] = [];

        // Validações obrigatórias
        if (!bem.numero_patrimonio?.trim()) {
            errors.push(`Item ${index}: Número de patrimônio é obrigatório`);
        }

        if (!bem.nome_bem?.trim()) {
            errors.push(`Item ${index}: Nome do bem é obrigatório`);
        }

        // Validações do local
        if (!bem.local) {
            errors.push(`Item ${index}: Dados do local são obrigatórios`);
        } else {
            if (!bem.local.nome_local?.trim()) {
                errors.push(`Item ${index}: Nome do local é obrigatório`);
            }

            if (!bem.local.setor) {
                errors.push(`Item ${index}: Dados do setor são obrigatórios`);
            } else if (!bem.local.setor.nome_setor?.trim()) {
                errors.push(`Item ${index}: Nome do setor é obrigatório`);
            }
        }

        // Validações da categoria
        if (!bem.categoria) {
            errors.push(`Item ${index}: Dados da categoria são obrigatórios`);
        } else if (!bem.categoria.nome_categoria?.trim()) {
            errors.push(`Item ${index}: Nome da categoria é obrigatório`);
        }

        // Validações opcionais com formato
        if (bem.valor_aquisicao !== undefined && 
            (typeof bem.valor_aquisicao !== 'number' || bem.valor_aquisicao < 0)) {
            errors.push(`Item ${index}: Valor de aquisição deve ser um número positivo`);
        }

        if (bem.valor_atual !== undefined && 
            (typeof bem.valor_atual !== 'number' || bem.valor_atual < 0)) {
            errors.push(`Item ${index}: Valor atual deve ser um número positivo`);
        }

        if (bem.data_aquisicao && !this.validarFormatoData(bem.data_aquisicao)) {
            errors.push(`Item ${index}: Data de aquisição deve estar no formato YYYY-MM-DD`);
        }

        if (bem.estado_conservacao && 
            !['novo', 'bom', 'regular', 'ruim', 'péssimo'].includes(bem.estado_conservacao.toLowerCase())) {
            errors.push(`Item ${index}: Estado de conservação inválido. Use: novo, bom, regular, ruim ou péssimo`);
        }

        return errors;
    }

    /**
     * Valida formato de data
     */
    private validarFormatoData(dataStr: string): boolean {
        const regex = /^\d{4}-\d{2}-\d{2}$/;
        if (!regex.test(dataStr)) return false;
        
        const data = new Date(dataStr);
        return !isNaN(data.getTime());
    }
}
