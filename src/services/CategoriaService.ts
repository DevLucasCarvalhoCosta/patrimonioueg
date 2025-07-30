import { CategoriaRepository } from "../repositories/CategoriaRepository";
import { Categoria } from "../entities/Categoria";

export class CategoriaService {
    private categoriaRepository: CategoriaRepository;

    constructor() {
        this.categoriaRepository = new CategoriaRepository();
    }

    async listarCategorias(): Promise<Categoria[]> {
        return this.categoriaRepository.findAll();
    }

    async obterCategoriaPorId(cod_categoria: number): Promise<Categoria | null> {
        return this.categoriaRepository.findById(cod_categoria);
    }

    async criarCategoria(dadosCategoria: {
        nome_categoria: string;
        descricao?: string;
        codigo_categoria?: string;
    }): Promise<Categoria> {
        // Verificar se já existe uma categoria com o mesmo nome
        const categoriaExistente = await this.categoriaRepository.findByNome(dadosCategoria.nome_categoria);
        if (categoriaExistente) {
            throw new Error("Já existe uma categoria com este nome");
        }

        // Verificar se já existe uma categoria com o mesmo código (se fornecido)
        if (dadosCategoria.codigo_categoria) {
            const categoriaComMesmoCodigo = await this.categoriaRepository.findByCodigo(dadosCategoria.codigo_categoria);
            if (categoriaComMesmoCodigo) {
                throw new Error("Já existe uma categoria com este código");
            }
        }

        return this.categoriaRepository.create(dadosCategoria);
    }

    async atualizarCategoria(cod_categoria: number, dadosCategoria: Partial<Categoria>): Promise<Categoria | null> {
        const categoriaExistente = await this.categoriaRepository.findById(cod_categoria);
        if (!categoriaExistente) {
            throw new Error("Categoria não encontrada");
        }

        // Verificar se o novo nome já existe (se estiver sendo alterado)
        if (dadosCategoria.nome_categoria && dadosCategoria.nome_categoria !== categoriaExistente.nome_categoria) {
            const categoriaComMesmoNome = await this.categoriaRepository.findByNome(dadosCategoria.nome_categoria);
            if (categoriaComMesmoNome) {
                throw new Error("Já existe uma categoria com este nome");
            }
        }

        // Verificar se o novo código já existe (se estiver sendo alterado)
        if (dadosCategoria.codigo_categoria && dadosCategoria.codigo_categoria !== categoriaExistente.codigo_categoria) {
            const categoriaComMesmoCodigo = await this.categoriaRepository.findByCodigo(dadosCategoria.codigo_categoria);
            if (categoriaComMesmoCodigo) {
                throw new Error("Já existe uma categoria com este código");
            }
        }

        return this.categoriaRepository.update(cod_categoria, dadosCategoria);
    }

    async excluirCategoria(cod_categoria: number): Promise<void> {
        const categoriaExistente = await this.categoriaRepository.findById(cod_categoria);
        if (!categoriaExistente) {
            throw new Error("Categoria não encontrada");
        }

        // Verificar se a categoria tem bens vinculados
        const quantidadeBens = await this.categoriaRepository.countBensByCategoria(cod_categoria);
        if (quantidadeBens > 0) {
            throw new Error("Não é possível excluir uma categoria que possui bens vinculados");
        }

        await this.categoriaRepository.delete(cod_categoria);
    }

    async obterCategoriaComBens(cod_categoria: number): Promise<Categoria | null> {
        return this.categoriaRepository.findWithBens(cod_categoria);
    }

    async contarBensPorCategoria(cod_categoria: number): Promise<number> {
        return this.categoriaRepository.countBensByCategoria(cod_categoria);
    }
}
