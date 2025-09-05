import { BemRepository } from "../repositories/BemRepository";
import { LocalRepository } from "../repositories/LocalRepository";
import { CategoriaRepository } from "../repositories/CategoriaRepository";
import { Bem } from "../entities/Bem";
import { BemTangivel } from "../entities/BemTangivel";
import { BemIntangivel } from "../entities/BemIntangivel";
import { deleteUploadImageSafe } from "../utils/files";

export class BemService {
    private bemRepository: BemRepository;
    private localRepository: LocalRepository;
    private categoriaRepository: CategoriaRepository;

    constructor() {
        this.bemRepository = new BemRepository();
        this.localRepository = new LocalRepository();
        this.categoriaRepository = new CategoriaRepository();
    }

    async listarBens(): Promise<Bem[]> {
        return this.bemRepository.findAll();
    }

    async obterBemPorId(cod_bem: number): Promise<Bem | null> {
        return this.bemRepository.findById(cod_bem);
    }

    async obterBemPorNumeroPatrimonio(numero_patrimonio: string): Promise<Bem | null> {
        return this.bemRepository.findByNumeroPatrimonio(numero_patrimonio);
    }

    async listarBensPorLocal(cod_local: number): Promise<Bem[]> {
        return this.bemRepository.findByLocal(cod_local);
    }

    async listarBensPorCategoria(cod_categoria: number): Promise<Bem[]> {
        return this.bemRepository.findByCategoria(cod_categoria);
    }

    async listarBensPorSetor(cod_setor: number): Promise<Bem[]> {
        return this.bemRepository.findBySetor(cod_setor);
    }

    async listarBensPorStatus(status: string): Promise<Bem[]> {
        return this.bemRepository.findByStatus(status);
    }

    // Métodos para Bens Tangíveis
    async listarBensTangiveis(): Promise<BemTangivel[]> {
        return this.bemRepository.findAllTangiveis();
    }

    async obterBemTangivelPorId(cod_bem: number): Promise<BemTangivel | null> {
        return this.bemRepository.findTangivelById(cod_bem);
    }

    async criarBemTangivel(dadosBem: {
        numero_patrimonio: string;
        nome_bem: string;
        descricao?: string;
        marca?: string;
        modelo?: string;
        numero_serie?: string;
        valor_aquisicao?: number;
        data_aquisicao?: Date;
        estado_conservacao?: string;
        observacoes?: string;
        cod_local: number;
        cod_categoria: number;
        // Campos específicos do bem tangível
        peso?: number;
        cor?: string;
        material?: string;
        dimensoes?: string;
        movimentavel?: boolean;
        fornecedor?: string;
        numero_nota_fiscal?: string;
        data_garantia?: Date;
        taxa_depreciacao?: number;
    }): Promise<BemTangivel> {
        await this.validarDadosComuns(dadosBem);

        return this.bemRepository.createTangivel(dadosBem);
    }

    // Métodos para Bens Intangíveis
    async listarBensIntangiveis(): Promise<BemIntangivel[]> {
        return this.bemRepository.findAllIntangiveis();
    }

    async obterBemIntangivelPorId(cod_bem: number): Promise<BemIntangivel | null> {
        return this.bemRepository.findIntangivelById(cod_bem);
    }

    async criarBemIntangivel(dadosBem: {
        numero_patrimonio: string;
        nome_bem: string;
        descricao?: string;
        marca?: string;
        modelo?: string;
        numero_serie?: string;
        valor_aquisicao?: number;
        data_aquisicao?: Date;
        estado_conservacao?: string;
        observacoes?: string;
        cod_local: number;
        cod_categoria: number;
        // Campos específicos do bem intangível
        tipo_licenca?: string;
        data_vencimento_licenca?: Date;
        versao?: string;
        desenvolvedor?: string;
        chave_licenca?: string;
        numero_usuarios_licenciados?: number;
        plataforma?: string;
        requisitos_sistema?: string;
        renovacao_automatica?: boolean;
        valor_renovacao?: number;
    }): Promise<BemIntangivel> {
        await this.validarDadosComuns(dadosBem);

        return this.bemRepository.createIntangivel(dadosBem);
    }

    async atualizarBem(cod_bem: number, dadosBem: Partial<Bem>): Promise<Bem | null> {
        const bemExistente = await this.bemRepository.findById(cod_bem);
        if (!bemExistente) {
            throw new Error("Bem não encontrado");
        }

        // Validar local e categoria se estiverem sendo alterados
        if (dadosBem.cod_local) {
            const local = await this.localRepository.findById(dadosBem.cod_local);
            if (!local) {
                throw new Error("Local não encontrado");
            }
        }

        if (dadosBem.cod_categoria) {
            const categoria = await this.categoriaRepository.findById(dadosBem.cod_categoria);
            if (!categoria) {
                throw new Error("Categoria não encontrada");
            }
        }

        // Verificar se o novo número de patrimônio já existe (se estiver sendo alterado)
        if (dadosBem.numero_patrimonio && dadosBem.numero_patrimonio !== bemExistente.numero_patrimonio) {
            const bemComMesmoNumero = await this.bemRepository.findByNumeroPatrimonio(dadosBem.numero_patrimonio);
            if (bemComMesmoNumero) {
                throw new Error("Já existe um bem com este número de patrimônio");
            }
        }

        return this.bemRepository.update(cod_bem, dadosBem);
    }

    async darBaixa(cod_bem: number, observacoes?: string): Promise<Bem | null> {
        const bemExistente = await this.bemRepository.findById(cod_bem);
        if (!bemExistente) {
            throw new Error("Bem não encontrado");
        }

        // Não remove imagens nem dependências; apenas status
        return this.bemRepository.baixar(cod_bem, observacoes);
    }

    async excluirBem(cod_bem: number): Promise<void> {
        const bemExistente = await this.bemRepository.findById(cod_bem);
        if (!bemExistente) {
            throw new Error("Bem não encontrado");
        }

        // Verificar se tem dependências
        const dependencias = await this.bemRepository.checkDependencias(cod_bem);
        
        if (dependencias.temDependencias) {
            throw new Error(
                `Não é possível excluir o bem pois possui dependências: ${dependencias.detalhes.join(', ')}. ` +
                `Use exclusão em cascade se necessário.`
            );
        }

    // Remover imagens do disco e limpar colunas
    await Promise.all([
        deleteUploadImageSafe(bemExistente.imagem1),
        deleteUploadImageSafe(bemExistente.imagem2),
        deleteUploadImageSafe(bemExistente.imagem3)
    ]);
    await this.bemRepository.clearImages(cod_bem);

    // Se não tem dependências, pode excluir (hard delete)
    await this.bemRepository.delete(cod_bem);
    }

    async excluirBemComCascade(cod_bem: number): Promise<{
        bem_excluido: string;
        transferencias_excluidas: number;
        detalhes: string[];
    }> {
        const bemExistente = await this.bemRepository.findById(cod_bem);
        if (!bemExistente) {
            throw new Error("Bem não encontrado");
        }

    // Verificar dependências antes de excluir
        const dependencias = await this.bemRepository.checkDependencias(cod_bem);

    // Remover imagens do disco e limpar colunas antes do hard delete
    await Promise.all([
        deleteUploadImageSafe(bemExistente.imagem1),
        deleteUploadImageSafe(bemExistente.imagem2),
        deleteUploadImageSafe(bemExistente.imagem3)
    ]);
    await this.bemRepository.clearImages(cod_bem);

        // Excluir com cascade
        await this.bemRepository.deleteWithCascade(cod_bem);

        return {
            bem_excluido: bemExistente.numero_patrimonio,
            transferencias_excluidas: dependencias.transferencias,
            detalhes: dependencias.detalhes
        };
    }

    async obterEstatisticasPorStatus(filtro?: { cod_local?: number; cod_setor?: number }): Promise<{ [key: string]: number }> {
        return this.bemRepository.statsByStatus(filtro);
    }

    async obterPainelEstatisticas(filtro?: { cod_local?: number; cod_setor?: number }) {
        const [porStatus, porTipo, porEstado, porCategoria, porLocal, porSetor, porAno, totalValor, totalPorCategoria] = await Promise.all([
            this.bemRepository.statsByStatus(filtro),
            this.bemRepository.statsByTipo(filtro),
            this.bemRepository.statsByEstado(filtro),
            this.bemRepository.statsByCategoria(filtro),
            this.bemRepository.statsByLocal(filtro),
            this.bemRepository.statsBySetor(filtro),
            this.bemRepository.statsByAnoAquisicao(filtro),
            this.bemRepository.sumValor(filtro),
            this.bemRepository.sumValorPorCategoria(filtro),
        ]);

        return {
            porStatus,
            porTipo,
            porEstado,
            porCategoria,
            porLocal,
            porSetor,
            porAnoAquisicao: porAno,
            totalValorAquisicao: totalValor,
            totalValorPorCategoria: totalPorCategoria,
        };
    }

    private async validarDadosComuns(dadosBem: { 
        numero_patrimonio: string; 
        cod_local: number; 
        cod_categoria: number; 
    }): Promise<void> {
        // Verificar se já existe um bem com o mesmo número de patrimônio
        const bemExistente = await this.bemRepository.findByNumeroPatrimonio(dadosBem.numero_patrimonio);
        if (bemExistente) {
            throw new Error("Já existe um bem com este número de patrimônio");
        }

        // Verificar se o local existe
        const local = await this.localRepository.findById(dadosBem.cod_local);
        if (!local) {
            throw new Error("Local não encontrado");
        }

        // Verificar se a categoria existe
        const categoria = await this.categoriaRepository.findById(dadosBem.cod_categoria);
        if (!categoria) {
            throw new Error("Categoria não encontrada");
        }
    }

    // Imagens
    async atualizarImagens(cod_bem: number, caminhosRelativos: string[]): Promise<Bem | null> {
        const bem = await this.bemRepository.findById(cod_bem);
        if (!bem) throw new Error('Bem não encontrado');

        const [i1, i2, i3] = caminhosRelativos;
        return this.bemRepository.update(cod_bem, {
            imagem1: i1 ?? bem.imagem1,
            imagem2: i2 ?? bem.imagem2,
            imagem3: i3 ?? bem.imagem3,
        });
    }

    async removerImagem(cod_bem: number, index: 1 | 2 | 3): Promise<Bem | null> {
        const bem = await this.bemRepository.findById(cod_bem);
        if (!bem) throw new Error('Bem não encontrado');

        const data: Partial<Bem> = {};
        if (index === 1) data.imagem1 = null as any;
        if (index === 2) data.imagem2 = null as any;
        if (index === 3) data.imagem3 = null as any;
        return this.bemRepository.update(cod_bem, data);
    }

    async excluirTodosBens(): Promise<{ 
        success: boolean;
        totalExcluidos: number;
        totalComTransferencias: number;
        message: string;
    }> {
        try {
            // Listar bens ativos para limpar imagens associadas
            const bensAtivos = await this.bemRepository.findAll();
            const totalAtivos = bensAtivos.length;
            
            if (totalAtivos === 0) {
                return {
                    success: true,
                    totalExcluidos: 0,
                    totalComTransferencias: 0,
                    message: 'Nenhum bem ativo encontrado para exclusão'
                };
            }

            // Remover imagens de todos os bens ativos
            await Promise.all(bensAtivos.flatMap(b => [
                deleteUploadImageSafe(b.imagem1),
                deleteUploadImageSafe(b.imagem2),
                deleteUploadImageSafe(b.imagem3)
            ]));

            // Executar a exclusão em massa (hard delete de bens ativos)
            const resultado = await this.bemRepository.deleteAll();

            return {
                success: true,
                totalExcluidos: resultado.totalExcluidos,
                totalComTransferencias: resultado.totalComTransferencias,
                message: `${resultado.totalExcluidos} bens excluídos com sucesso. ${resultado.totalComTransferencias} bens possuíam histórico de transferências.`
            };

        } catch (error: any) {
            throw new Error(`Erro ao excluir todos os bens: ${error.message}`);
        }
    }
}
