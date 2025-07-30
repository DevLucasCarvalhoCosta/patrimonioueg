import { LocalRepository } from "../repositories/LocalRepository";
import { SetorRepository } from "../repositories/SetorRepository";
import { Local } from "../entities/Local";

export class LocalService {
    private localRepository: LocalRepository;
    private setorRepository: SetorRepository;

    constructor() {
        this.localRepository = new LocalRepository();
        this.setorRepository = new SetorRepository();
    }

    async listarLocais(): Promise<Local[]> {
        return this.localRepository.findAll();
    }

    async obterLocalPorId(cod_local: number): Promise<Local | null> {
        return this.localRepository.findById(cod_local);
    }

    async listarLocaisPorSetor(cod_setor: number): Promise<Local[]> {
        return this.localRepository.findBySetor(cod_setor);
    }

    async criarLocal(dadosLocal: {
        nome_local: string;
        tipo_local?: string;
        descricao?: string;
        andar?: string;
        bloco?: string;
        cod_setor: number;
    }): Promise<Local> {
        // Verificar se o setor existe
        const setor = await this.setorRepository.findById(dadosLocal.cod_setor);
        if (!setor) {
            throw new Error("Setor não encontrado");
        }

        // Verificar se já existe um local com o mesmo nome
        const localExistente = await this.localRepository.findByNome(dadosLocal.nome_local);
        if (localExistente) {
            throw new Error("Já existe um local com este nome");
        }

        return this.localRepository.create(dadosLocal);
    }

    async atualizarLocal(cod_local: number, dadosLocal: Partial<Local>): Promise<Local | null> {
        const localExistente = await this.localRepository.findById(cod_local);
        if (!localExistente) {
            throw new Error("Local não encontrado");
        }

        // Verificar se o setor existe (se estiver sendo alterado)
        if (dadosLocal.cod_setor) {
            const setor = await this.setorRepository.findById(dadosLocal.cod_setor);
            if (!setor) {
                throw new Error("Setor não encontrado");
            }
        }

        // Verificar se o novo nome já existe (se estiver sendo alterado)
        if (dadosLocal.nome_local && dadosLocal.nome_local !== localExistente.nome_local) {
            const localComMesmoNome = await this.localRepository.findByNome(dadosLocal.nome_local);
            if (localComMesmoNome) {
                throw new Error("Já existe um local com este nome");
            }
        }

        return this.localRepository.update(cod_local, dadosLocal);
    }

    async excluirLocal(cod_local: number): Promise<void> {
        const localExistente = await this.localRepository.findById(cod_local);
        if (!localExistente) {
            throw new Error("Local não encontrado");
        }

        // Verificar se o local tem bens vinculados
        const quantidadeBens = await this.localRepository.countBensByLocal(cod_local);
        if (quantidadeBens > 0) {
            throw new Error("Não é possível excluir um local que possui bens vinculados");
        }

        await this.localRepository.delete(cod_local);
    }

    async obterLocalComBens(cod_local: number): Promise<Local | null> {
        return this.localRepository.findWithBens(cod_local);
    }

    async contarBensPorLocal(cod_local: number): Promise<number> {
        return this.localRepository.countBensByLocal(cod_local);
    }
}
