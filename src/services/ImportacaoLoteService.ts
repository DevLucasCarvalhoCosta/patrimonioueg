import { LocalRepository } from "../repositories/LocalRepository";
import { CategoriaRepository } from "../repositories/CategoriaRepository";
import { SetorRepository } from "../repositories/SetorRepository";
import { BemRepository } from "../repositories/BemRepository";
import { BemImportacao } from "../controllers/ImportacaoLoteController";
import { Local } from "../entities/Local";
import { Categoria } from "../entities/Categoria";
import { Setor } from "../entities/Setor";
import { BemTangivel } from "../entities/BemTangivel";

export interface ValidacaoItem {
    index: number;
    numero_patrimonio: string;
    valido: boolean;
    erros: string[];
    avisos: string[];
    duplicata?: boolean;
    local_existe?: boolean;
    categoria_existe?: boolean;
    setor_existe?: boolean;
}

export interface ValidacaoResultado {
    total_bens: number;
    validos: number;
    invalidos: number;
    duplicatas: number;
    itens: ValidacaoItem[];
    relacionamentos_necessarios: {
        categorias_criar: string[];
        locais_criar: string[];
        setores_criar: string[];
    };
}

export interface ImportacaoResultado {
    total_processados: number;
    criados: number;
    ignorados: number;
    com_erro: number;
    setores_criados: number;
    locais_criados: number;
    categorias_criadas: number;
    detalhes: {
        bens_criados: string[];
        bens_ignorados: string[];
        bens_com_erro: Array<{ numero_patrimonio: string; erro: string }>;
    };
}

export interface EstatisticasBens {
    total_bens: number;
    por_categoria: Array<{ categoria: string; total: number }>;
    por_local: Array<{ local: string; total: number }>;
    por_setor: Array<{ setor: string; total: number }>;
    por_estado: Array<{ estado: string; total: number }>;
}

export class ImportacaoLoteService {
    private localRepository: LocalRepository;
    private categoriaRepository: CategoriaRepository;
    private setorRepository: SetorRepository;
    private bemRepository: BemRepository;

    constructor() {
        this.localRepository = new LocalRepository();
        this.categoriaRepository = new CategoriaRepository();
        this.setorRepository = new SetorRepository();
        this.bemRepository = new BemRepository();
    }

    /**
     * Valida uma lista de bens antes da importação
     */
    async validarBens(bens: BemImportacao[], verificarDuplicatas: boolean = true): Promise<ValidacaoResultado> {
        const resultado: ValidacaoResultado = {
            total_bens: bens.length,
            validos: 0,
            invalidos: 0,
            duplicatas: 0,
            itens: [],
            relacionamentos_necessarios: {
                categorias_criar: [],
                locais_criar: [],
                setores_criar: []
            }
        };

        // Buscar dados existentes para comparação
        const locaisExistentes = await this.localRepository.findAll();
        const categoriasExistentes = await this.categoriaRepository.findAll();
        const setoresExistentes = await this.setorRepository.findAll();

        const numerosPatrimonio = verificarDuplicatas ? 
            await this.bemRepository.findNumeroPatrimonioExistentes(
                bens.map(b => b.numero_patrimonio)
            ) : [];

        for (let i = 0; i < bens.length; i++) {
            const bem = bens[i];
            const validacao: ValidacaoItem = {
                index: i,
                numero_patrimonio: bem.numero_patrimonio,
                valido: true,
                erros: [],
                avisos: [],
                duplicata: false,
                local_existe: false,
                categoria_existe: false,
                setor_existe: false
            };

            // Validações obrigatórias
            if (!bem.numero_patrimonio?.trim()) {
                validacao.erros.push('Número de patrimônio é obrigatório');
                validacao.valido = false;
            }

            if (!bem.nome_bem?.trim()) {
                validacao.erros.push('Nome do bem é obrigatório');
                validacao.valido = false;
            }

            if (!bem.local?.nome_local?.trim()) {
                validacao.erros.push('Nome do local é obrigatório');
                validacao.valido = false;
            }

            if (!bem.categoria?.nome_categoria?.trim()) {
                validacao.erros.push('Nome da categoria é obrigatório');
                validacao.valido = false;
            }

            if (!bem.local?.setor?.nome_setor?.trim()) {
                validacao.erros.push('Nome do setor é obrigatório');
                validacao.valido = false;
            }

            // Verificar duplicatas
            if (verificarDuplicatas && numerosPatrimonio.includes(bem.numero_patrimonio)) {
                validacao.duplicata = true;
                validacao.avisos.push('Bem já existe no sistema');
                resultado.duplicatas++;
            }

            // Verificar existência de relacionamentos
            validacao.setor_existe = setoresExistentes.some(s => 
                s.nome_setor.toLowerCase().trim() === bem.local.setor.nome_setor.toLowerCase().trim()
            );

            validacao.local_existe = locaisExistentes.some(l => 
                l.nome_local.toLowerCase().trim() === bem.local.nome_local.toLowerCase().trim()
            );

            validacao.categoria_existe = categoriasExistentes.some(c => 
                c.nome_categoria.toLowerCase().trim() === bem.categoria.nome_categoria.toLowerCase().trim()
            );

            // Marcar relacionamentos a serem criados
            if (!validacao.setor_existe && 
                !resultado.relacionamentos_necessarios.setores_criar.includes(bem.local.setor.nome_setor)) {
                resultado.relacionamentos_necessarios.setores_criar.push(bem.local.setor.nome_setor);
            }

            if (!validacao.local_existe && 
                !resultado.relacionamentos_necessarios.locais_criar.includes(bem.local.nome_local)) {
                resultado.relacionamentos_necessarios.locais_criar.push(bem.local.nome_local);
            }

            if (!validacao.categoria_existe && 
                !resultado.relacionamentos_necessarios.categorias_criar.includes(bem.categoria.nome_categoria)) {
                resultado.relacionamentos_necessarios.categorias_criar.push(bem.categoria.nome_categoria);
            }

            // Contabilizar resultado
            if (validacao.valido && !validacao.duplicata) {
                resultado.validos++;
            } else {
                resultado.invalidos++;
            }

            resultado.itens.push(validacao);
        }

        return resultado;
    }

    /**
     * Executa a importação em lote
     */
    async executarImportacaoLote(
        bens: BemImportacao[],
        id_usuario: number,
        verificarDuplicatas: boolean = true,
        autoCriarRelacionamentos: boolean = true
    ): Promise<ImportacaoResultado> {
        const resultado: ImportacaoResultado = {
            total_processados: bens.length,
            criados: 0,
            ignorados: 0,
            com_erro: 0,
            setores_criados: 0,
            locais_criados: 0,
            categorias_criadas: 0,
            detalhes: {
                bens_criados: [],
                bens_ignorados: [],
                bens_com_erro: []
            }
        };

        // Primeiro, validar todos os bens
        const validacao = await this.validarBens(bens, verificarDuplicatas);

        // Se houver relacionamentos a criar e auto-criação estiver habilitada
        if (autoCriarRelacionamentos) {
            // Criar setores necessários
            for (const nomeSetor of validacao.relacionamentos_necessarios.setores_criar) {
                try {
                    const setorData = bens.find(b => b.local.setor.nome_setor === nomeSetor)?.local.setor;
                    if (setorData) {
                        await this.criarOuObterSetor(setorData);
                        resultado.setores_criados++;
                    }
                } catch (error) {
                    console.error(`Erro ao criar setor ${nomeSetor}:`, error);
                }
            }

            // Criar categorias necessárias
            for (const nomeCategoria of validacao.relacionamentos_necessarios.categorias_criar) {
                try {
                    const categoriaData = bens.find(b => b.categoria.nome_categoria === nomeCategoria)?.categoria;
                    if (categoriaData) {
                        await this.criarOuObterCategoria(categoriaData);
                        resultado.categorias_criadas++;
                    }
                } catch (error) {
                    console.error(`Erro ao criar categoria ${nomeCategoria}:`, error);
                }
            }

            // Criar locais necessários
            for (const nomeLocal of validacao.relacionamentos_necessarios.locais_criar) {
                try {
                    const bemComLocal = bens.find(b => b.local.nome_local === nomeLocal);
                    if (bemComLocal) {
                        await this.criarOuObterLocal(bemComLocal.local, bemComLocal.local.setor);
                        resultado.locais_criados++;
                    }
                } catch (error) {
                    console.error(`Erro ao criar local ${nomeLocal}:`, error);
                }
            }
        }

        // Processar cada bem individualmente
        for (const bem of bens) {
            try {
                // Verificar se é duplicata
                if (verificarDuplicatas) {
                    const bemExistente = await this.bemRepository.findByNumeroPatrimonio(bem.numero_patrimonio);
                    if (bemExistente) {
                        resultado.ignorados++;
                        resultado.detalhes.bens_ignorados.push(bem.numero_patrimonio);
                        continue;
                    }
                }

                // Criar o bem
                const bemCriado = await this.criarBemComRelacionamentos(bem);
                resultado.criados++;
                resultado.detalhes.bens_criados.push(bemCriado.numero_patrimonio);

            } catch (error: any) {
                resultado.com_erro++;
                resultado.detalhes.bens_com_erro.push({
                    numero_patrimonio: bem.numero_patrimonio,
                    erro: error.message
                });
            }
        }

        return resultado;
    }

    /**
     * Cria um bem com todos os relacionamentos necessários
     */
    async criarBemComRelacionamentos(bem: BemImportacao): Promise<BemTangivel> {
        // Garantir que setor existe
        const setor = await this.criarOuObterSetor(bem.local.setor);
        
        // Garantir que categoria existe
        const categoria = await this.criarOuObterCategoria(bem.categoria);
        
        // Garantir que local existe
        const local = await this.criarOuObterLocal(bem.local, bem.local.setor);

        // Criar o bem
        const bemData = {
            numero_patrimonio: bem.numero_patrimonio,
            nome_bem: bem.nome_bem,
            descricao: bem.descricao,
            marca: bem.marca,
            modelo: bem.modelo,
            numero_serie: bem.numero_serie,
            valor_aquisicao: bem.valor_aquisicao,
            valor_atual: bem.valor_atual,
            data_aquisicao: bem.data_aquisicao ? new Date(bem.data_aquisicao) : undefined,
            estado_conservacao: bem.estado_conservacao?.toLowerCase() || 'bom',
            observacoes: bem.observacoes,
            cod_local: local.cod_local,
            cod_categoria: categoria.cod_categoria,
            status: 'ativo'
        };

        return this.bemRepository.createTangivel(bemData);
    }

    /**
     * Cria ou obtém setor existente
     */
    async criarOuObterSetor(setorData: { nome_setor: string; descricao?: string; responsavel?: string }): Promise<Setor> {
        // Buscar setor existente
        const setorExistente = await this.setorRepository.findByNome(setorData.nome_setor);
        if (setorExistente) {
            return setorExistente;
        }

        // Criar novo setor
        return this.setorRepository.create({
            nome_setor: setorData.nome_setor,
            descricao: setorData.descricao,
            responsavel: setorData.responsavel,
            ativo: true
        });
    }

    /**
     * Cria ou obtém categoria existente
     */
    async criarOuObterCategoria(categoriaData: { 
        nome_categoria: string; 
        descricao?: string; 
        codigo_categoria?: string 
    }): Promise<Categoria> {
        // Buscar categoria existente
        const categoriaExistente = await this.categoriaRepository.findByNome(categoriaData.nome_categoria);
        if (categoriaExistente) {
            return categoriaExistente;
        }

        // Criar nova categoria
        return this.categoriaRepository.create({
            nome_categoria: categoriaData.nome_categoria,
            descricao: categoriaData.descricao,
            codigo_categoria: categoriaData.codigo_categoria,
            ativo: true
        });
    }

    /**
     * Cria ou obtém local existente
     */
    async criarOuObterLocal(
        localData: { 
            nome_local: string; 
            tipo_local?: string; 
            descricao?: string; 
            andar?: string; 
            bloco?: string 
        },
        setorData: { nome_setor: string; descricao?: string; responsavel?: string }
    ): Promise<Local> {
        // Buscar local existente
        const localExistente = await this.localRepository.findByNome(localData.nome_local);
        if (localExistente) {
            return localExistente;
        }

        // Garantir que o setor existe
        const setor = await this.criarOuObterSetor(setorData);

        // Criar novo local
        return this.localRepository.create({
            nome_local: localData.nome_local,
            tipo_local: localData.tipo_local,
            descricao: localData.descricao,
            andar: localData.andar,
            bloco: localData.bloco,
            cod_setor: setor.cod_setor,
            ativo: true
        });
    }

    /**
     * Obtém estatísticas dos bens do sistema
     */
    async obterEstatisticasBens(): Promise<EstatisticasBens> {
        const [
            totalBens,
            bensPorCategoria,
            bensPorLocal,
            bensPorSetor,
            bensPorEstado
        ] = await Promise.all([
            this.bemRepository.count(),
            this.bemRepository.countByCategoria(),
            this.bemRepository.countByLocal(),
            this.bemRepository.countBySetor(),
            this.bemRepository.countByEstado()
        ]);

        return {
            total_bens: totalBens,
            por_categoria: bensPorCategoria,
            por_local: bensPorLocal,
            por_setor: bensPorSetor,
            por_estado: bensPorEstado
        };
    }

    /**
     * Normaliza string para comparação
     */
    private normalizarString(str: string): string {
        return str.toLowerCase().trim().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
    }

    /**
     * Valida formato de data
     */
    private validarData(dataStr: string): boolean {
        if (!dataStr) return true; // Data é opcional
        
        const data = new Date(dataStr);
        return !isNaN(data.getTime());
    }

    /**
     * Valida valor monetário
     */
    private validarValor(valor: any): boolean {
        if (valor === undefined || valor === null) return true; // Valor é opcional
        
        return typeof valor === 'number' && valor >= 0;
    }

    /**
     * Valida estado de conservação
     */
    private validarEstadoConservacao(estado?: string): boolean {
        if (!estado) return true; // Estado é opcional
        
        const estadosValidos = ['novo', 'bom', 'regular', 'ruim', 'péssimo'];
        return estadosValidos.includes(estado.toLowerCase());
    }
}
