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

    // Imagens da categoria (até 10)
    async atualizarImagens(cod_categoria: number, caminhosRelativos: string[]): Promise<Categoria | null> {
        const categoria = await this.categoriaRepository.findById(cod_categoria);
        if (!categoria) throw new Error('Categoria não encontrada');

        const [i1, i2, i3, i4, i5, i6, i7, i8, i9, i10] = caminhosRelativos;
        const data: Partial<Categoria> = {
            imagem1: i1 ?? categoria.imagem1,
            imagem2: i2 ?? categoria.imagem2,
            imagem3: i3 ?? categoria.imagem3,
            imagem4: i4 ?? categoria.imagem4,
            imagem5: i5 ?? categoria.imagem5,
            imagem6: i6 ?? categoria.imagem6,
            imagem7: i7 ?? categoria.imagem7,
            imagem8: i8 ?? categoria.imagem8,
            imagem9: i9 ?? categoria.imagem9,
            imagem10: i10 ?? categoria.imagem10,
        };
        return this.categoriaRepository.update(cod_categoria, data);
    }

    async removerImagem(cod_categoria: number, index: 1|2|3|4|5|6|7|8|9|10): Promise<Categoria | null> {
        const categoria = await this.categoriaRepository.findById(cod_categoria);
        if (!categoria) throw new Error('Categoria não encontrada');
        const data: Partial<Categoria> = {};
        const key = `imagem${index}` as keyof Categoria;
        (data as any)[key] = null as any;
        return this.categoriaRepository.update(cod_categoria, data);
    }
}
