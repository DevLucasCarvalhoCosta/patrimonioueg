import { ImportacaoBemRepository } from "../repositories/ImportacaoBemRepository";
import { ImportacaoBemItemRepository } from "../repositories/ImportacaoBemItemRepository";
import { LocalRepository } from "../repositories/LocalRepository";
import { CategoriaRepository } from "../repositories/CategoriaRepository";
import { BemRepository } from "../repositories/BemRepository";
import { PDFParserService } from "./PDFParserService";
import { ImportacaoBem, ImportacaoBemStatus } from "../entities/ImportacaoBem";
import { ImportacaoBemItem, ImportacaoBemItemStatus } from "../entities/ImportacaoBemItem";
import { BemTangivel } from "../entities/BemTangivel";

export interface ImportacaoStats {
    total_linhas: number;
    criadas: number;
    ignoradas: number;
    com_erro: number;
}

export class ImportacaoBemService {
    private importacaoRepository: ImportacaoBemRepository;
    private itemRepository: ImportacaoBemItemRepository;
    private localRepository: LocalRepository;
    private categoriaRepository: CategoriaRepository;
    private bemRepository: BemRepository;
    private pdfParser: PDFParserService;

    constructor() {
        this.importacaoRepository = new ImportacaoBemRepository();
        this.itemRepository = new ImportacaoBemItemRepository();
        this.localRepository = new LocalRepository();
        this.categoriaRepository = new CategoriaRepository();
        this.bemRepository = new BemRepository();
        this.pdfParser = new PDFParserService();
    }

    /**
     * Cria uma nova importação a partir de um arquivo PDF
     */
    async criarImportacao(
        pdfBuffer: Buffer,
        arquivo_nome: string,
        arquivo_mime: string,
        arquivo_path: string,
        id_usuario: number
    ): Promise<ImportacaoBem> {
        try {
            // Parse do PDF
            const parseResult = await this.pdfParser.parsePDF(pdfBuffer);
            
            if (parseResult.erros.length > 0 && parseResult.items.length === 0) {
                throw new Error(`Falha no processamento do PDF: ${parseResult.erros.join(', ')}`);
            }

            // Criar registro de importação
            const importacao = await this.importacaoRepository.create({
                arquivo_nome,
                arquivo_mime,
                arquivo_path,
                status: 'PARSED',
                total_linhas: parseResult.totalLinhas,
                criadas: 0,
                ignoradas: 0,
                com_erro: parseResult.erros.length,
                id_usuario
            });

            // Criar itens da importação
            if (parseResult.items.length > 0) {
                const itemsData = parseResult.items.map(item => ({
                    ...item,
                    importacao_id: importacao.id
                }));

                await this.itemRepository.createMany(itemsData);
            }

            // Processar normalização inicial
            await this.processarNormalizacao(importacao.id);

            return importacao;

        } catch (error: any) {
            throw new Error(`Erro ao criar importação: ${error.message}`);
        }
    }

    /**
     * Lista todas as importações do usuário
     */
    async listarImportacoesPorUsuario(id_usuario: number): Promise<ImportacaoBem[]> {
        return this.importacaoRepository.findByUsuario(id_usuario);
    }

    /**
     * Obtém uma importação por ID
     */
    async obterImportacao(id: string): Promise<ImportacaoBem | null> {
        return this.importacaoRepository.findById(id);
    }

    /**
     * Obtém itens de uma importação
     */
    async obterItensImportacao(importacao_id: string): Promise<ImportacaoBemItem[]> {
        return this.itemRepository.findByImportacao(importacao_id);
    }

    /**
     * Processa normalização dos dados (matching com locais e categorias)
     */
    async processarNormalizacao(importacao_id: string): Promise<void> {
        const itens = await this.itemRepository.findByImportacao(importacao_id);
        const locais = await this.localRepository.findAll();
        const categorias = await this.categoriaRepository.findAll();

        for (const item of itens) {
            const updates: Partial<ImportacaoBemItem> = {};
            
            try {
                // Normalizar local
                if (item.local_nome) {
                    const localMatch = this.encontrarLocalPorNome(item.local_nome, locais);
                    if (localMatch) {
                        updates.cod_local = localMatch.cod_local;
                    }
                }

                // Normalizar categoria
                if (item.classe || item.descricao) {
                    const categoriaMatch = this.encontrarCategoriaPorClasse(
                        item.classe || item.descricao || '', 
                        categorias
                    );
                    if (categoriaMatch) {
                        updates.cod_categoria = categoriaMatch.cod_categoria;
                    }
                }

                // Verificar duplicatas
                if (item.numero_patrimonio) {
                    const bemExistente = await this.bemRepository.findByNumeroPatrimonio(item.numero_patrimonio);
                    if (bemExistente) {
                        updates.status = 'DUPLICATE';
                        updates.mensagem_erro = 'Bem já existe no sistema';
                    } else if (updates.cod_local && updates.cod_categoria) {
                        updates.status = 'READY';
                        updates.mensagem_erro = undefined;
                    } else {
                        updates.status = 'ERROR';
                        updates.mensagem_erro = this.gerarMensagemErroNormalizacao(updates);
                    }
                } else {
                    updates.status = 'ERROR';
                    updates.mensagem_erro = 'Número de patrimônio não encontrado';
                }

                await this.itemRepository.update(item.id, updates);

            } catch (error: any) {
                await this.itemRepository.update(item.id, {
                    status: 'ERROR',
                    mensagem_erro: `Erro na normalização: ${error.message}`
                });
            }
        }

        // Atualizar estatísticas da importação
        await this.atualizarEstatisticas(importacao_id);
    }

    /**
     * Confirma uma importação e cria os bens no sistema
     */
    async confirmarImportacao(importacao_id: string): Promise<ImportacaoStats> {
        const importacao = await this.importacaoRepository.findById(importacao_id);
        if (!importacao) {
            throw new Error('Importação não encontrada');
        }

        if (importacao.status !== 'PARSED') {
            throw new Error('Importação não está no status válido para confirmação');
        }

        const itensReady = await this.itemRepository.findReadyItems(importacao_id);
        const bensCreatedIds: string[] = [];
        let criadas = 0;
        let com_erro = 0;

        for (const item of itensReady) {
            try {
                await this.criarBemDoItem(item);
                bensCreatedIds.push(item.id);
                criadas++;
            } catch (error: any) {
                await this.itemRepository.update(item.id, {
                    status: 'ERROR',
                    mensagem_erro: `Erro ao criar bem: ${error.message}`
                });
                com_erro++;
            }
        }

        // Marcar itens como criados
        if (bensCreatedIds.length > 0) {
            await this.itemRepository.markAsCreated(bensCreatedIds);
        }

        // Atualizar status da importação
        const stats: ImportacaoStats = {
            total_linhas: importacao.total_linhas,
            criadas,
            ignoradas: importacao.ignoradas,
            com_erro: importacao.com_erro + com_erro
        };

        await this.importacaoRepository.update(importacao_id, {
            status: 'CONFIRMED',
            criadas: stats.criadas,
            com_erro: stats.com_erro
        });

        return stats;
    }

    /**
     * Cancela uma importação
     */
    async cancelarImportacao(importacao_id: string): Promise<void> {
        await this.importacaoRepository.update(importacao_id, {
            status: 'CANCELLED'
        });
    }

    /**
     * Remove uma importação e seus itens
     */
    async excluirImportacao(importacao_id: string): Promise<void> {
        await this.importacaoRepository.delete(importacao_id);
    }

    /**
     * Obtém estatísticas das importações
     */
    async obterEstatisticas(): Promise<{ [key: string]: number }> {
        return this.importacaoRepository.countByStatus();
    }

    // Métodos privados auxiliares

    private encontrarLocalPorNome(nomeLocal: string, locais: any[]): any | null {
        const normalizado = nomeLocal.toLowerCase().trim();
        
        // Busca exata
        let match = locais.find(local => 
            local.nome_local.toLowerCase().trim() === normalizado
        );
        
        if (!match) {
            // Busca parcial
            match = locais.find(local => 
                local.nome_local.toLowerCase().includes(normalizado) ||
                normalizado.includes(local.nome_local.toLowerCase())
            );
        }
        
        return match;
    }

    private encontrarCategoriaPorClasse(classe: string, categorias: any[]): any | null {
        const normalizado = classe.toLowerCase().trim();
        
        // Mapeamentos específicos
        const mapeamentos = {
            'equipamentos de processamento de dados': ['computador', 'notebook', 'processamento'],
            'equipamentos de impressão': ['impressora', 'scanner'],
            'equipamentos de vídeo': ['monitor', 'display', 'tv'],
            'mobiliário': ['mesa', 'cadeira', 'armário', 'estante']
        };

        // Busca por mapeamento
        for (const [categoria, palavrasChave] of Object.entries(mapeamentos)) {
            if (palavrasChave.some(palavra => normalizado.includes(palavra))) {
                const match = categorias.find(cat => 
                    cat.nome_categoria.toLowerCase().includes(categoria)
                );
                if (match) return match;
            }
        }

        // Busca direta
        return categorias.find(categoria => 
            categoria.nome_categoria.toLowerCase().includes(normalizado) ||
            normalizado.includes(categoria.nome_categoria.toLowerCase())
        );
    }

    private gerarMensagemErroNormalizacao(updates: Partial<ImportacaoBemItem>): string {
        const erros = [];
        
        if (!updates.cod_local) {
            erros.push('Local não encontrado');
        }
        if (!updates.cod_categoria) {
            erros.push('Categoria não encontrada');
        }
        
        return erros.join(', ');
    }

    private async criarBemDoItem(item: ImportacaoBemItem): Promise<BemTangivel> {
        if (!item.cod_local || !item.cod_categoria || !item.numero_patrimonio) {
            throw new Error('Dados insuficientes para criar bem');
        }

        const bemData = {
            numero_patrimonio: item.numero_patrimonio,
            nome_bem: item.descricao || 'Bem importado',
            descricao: item.descricao,
            marca: item.marca,
            numero_serie: item.numero_serie,
            valor_aquisicao: item.valor_aquisicao,
            estado_conservacao: item.estado_conservacao?.toLowerCase() || 'bom',
            cod_local: item.cod_local,
            cod_categoria: item.cod_categoria,
            observacoes: `Importado em ${new Date().toLocaleDateString()}`
        };

        return this.bemRepository.createTangivel(bemData);
    }

    private async atualizarEstatisticas(importacao_id: string): Promise<void> {
        const stats = await this.itemRepository.countByStatus(importacao_id);
        
        await this.importacaoRepository.update(importacao_id, {
            criadas: stats.CREATED || 0,
            ignoradas: (stats.DUPLICATE || 0) + (stats.PENDING || 0),
            com_erro: stats.ERROR || 0
        });
    }
}
