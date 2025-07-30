import { SetorRepository } from "../repositories/SetorRepository";
import { Setor } from "../entities/Setor";
import { UsuarioService } from "./UsuarioService";

export class SetorService {
    private setorRepository: SetorRepository;
    private usuarioService: UsuarioService;

    constructor() {
        this.setorRepository = new SetorRepository();
        this.usuarioService = new UsuarioService();
    }

    async listarSetores(): Promise<Setor[]> {
        return this.setorRepository.findAll();
    }

    async obterSetorPorId(cod_setor: number): Promise<Setor | null> {
        return this.setorRepository.findById(cod_setor);
    }

    async criarSetor(dadosSetor: {
        nome_setor: string;
        descricao?: string;
        sigla?: string;
        id_responsavel?: number;
    }): Promise<Setor> {
        // Verificar se já existe um setor com o mesmo nome
        const setorExistente = await this.setorRepository.findByNome(dadosSetor.nome_setor);
        if (setorExistente) {
            throw new Error("Já existe um setor com este nome");
        }

        // Verificar se o responsável existe (se fornecido)
        if (dadosSetor.id_responsavel) {
            const responsavel = await this.usuarioService.buscarPorId(dadosSetor.id_responsavel);
            if (!responsavel) {
                throw new Error("Usuário responsável não encontrado");
            }
        }

        return this.setorRepository.create(dadosSetor);
    }

    async atualizarSetor(cod_setor: number, dadosSetor: Partial<Setor>): Promise<Setor | null> {
        const setorExistente = await this.setorRepository.findById(cod_setor);
        if (!setorExistente) {
            throw new Error("Setor não encontrado");
        }

        // Verificar se o novo nome já existe (se estiver sendo alterado)
        if (dadosSetor.nome_setor && dadosSetor.nome_setor !== setorExistente.nome_setor) {
            const setorComMesmoNome = await this.setorRepository.findByNome(dadosSetor.nome_setor);
            if (setorComMesmoNome) {
                throw new Error("Já existe um setor com este nome");
            }
        }

        // Verificar se o responsável existe (se estiver sendo alterado)
        if (dadosSetor.id_responsavel !== undefined) {
            if (dadosSetor.id_responsavel !== null) {
                const responsavel = await this.usuarioService.buscarPorId(dadosSetor.id_responsavel);
                if (!responsavel) {
                    throw new Error("Usuário responsável não encontrado");
                }
            }
        }

        return this.setorRepository.update(cod_setor, dadosSetor);
    }

    async excluirSetor(cod_setor: number): Promise<void> {
        const setorExistente = await this.setorRepository.findById(cod_setor);
        if (!setorExistente) {
            throw new Error("Setor não encontrado");
        }

        // Verificar se o setor tem usuários ou locais vinculados
        const setorComUsuarios = await this.setorRepository.findWithUsuarios(cod_setor);
        if (setorComUsuarios && setorComUsuarios.usuarios.length > 0) {
            throw new Error("Não é possível excluir um setor que possui usuários vinculados");
        }

        const setorComLocais = await this.setorRepository.findWithLocais(cod_setor);
        if (setorComLocais && setorComLocais.locais.length > 0) {
            throw new Error("Não é possível excluir um setor que possui locais vinculados");
        }

        await this.setorRepository.delete(cod_setor);
    }

    async obterSetorComUsuarios(cod_setor: number): Promise<Setor | null> {
        return this.setorRepository.findWithUsuarios(cod_setor);
    }

    async obterSetorComLocais(cod_setor: number): Promise<Setor | null> {
        return this.setorRepository.findWithLocais(cod_setor);
    }

    async listarSetoresPorResponsavel(id_responsavel: number): Promise<Setor[]> {
        return this.setorRepository.findByResponsavel(id_responsavel);
    }

    async definirResponsavel(cod_setor: number, id_responsavel: number): Promise<Setor | null> {
        // Verificar se o setor existe
        const setor = await this.setorRepository.findById(cod_setor);
        if (!setor) {
            throw new Error("Setor não encontrado");
        }

        // Verificar se o usuário existe
        const usuario = await this.usuarioService.buscarPorId(id_responsavel);
        if (!usuario) {
            throw new Error("Usuário não encontrado");
        }

        // Atualizar o responsável
        return this.setorRepository.update(cod_setor, { id_responsavel });
    }

    async removerResponsavel(cod_setor: number): Promise<Setor | null> {
        // Verificar se o setor existe
        const setor = await this.setorRepository.findById(cod_setor);
        if (!setor) {
            throw new Error("Setor não encontrado");
        }

        // Remover o responsável
        return this.setorRepository.update(cod_setor, { id_responsavel: undefined });
    }
}
