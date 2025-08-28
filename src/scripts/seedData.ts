import "reflect-metadata";
import { AppDataSource } from "../config/database";
import { SetorService } from "../services/SetorService";
import { LocalService } from "../services/LocalService";
import { CategoriaService } from "../services/CategoriaService";
import { UsuarioService } from "../services/UsuarioService";
import { TransferenciaBemService } from "../services/TransferenciaBemService";
import { BemService } from "../services/BemService";

async function popularDadosIniciais() {
    try {
        console.log("🔄 Inicializando conexão com o banco de dados...");
        await AppDataSource.initialize();
          const setorService = new SetorService();
        const localService = new LocalService();
        const categoriaService = new CategoriaService();
        const usuarioService = new UsuarioService();
        const transferenciaService = new TransferenciaBemService();
        const bemService = new BemService();

        console.log("📋 Criando setores iniciais...");
        
        // Criar setores
        const setores = [
            {
                nome_setor: "Tecnologia da Informação",
                descricao: "Setor responsável pela infraestrutura tecnológica",
                sigla: "TI"
            },
            {
                nome_setor: "Administração",
                descricao: "Setor administrativo geral",
                sigla: "ADM"
            },
            {
                nome_setor: "Manutenção",
                descricao: "Setor de manutenção predial e equipamentos",
                sigla: "MAN"
            }
        ];

        const setoresCriados = [];
        for (const setorData of setores) {
            try {
                const setor = await setorService.criarSetor(setorData);
                setoresCriados.push(setor);
                console.log(`✅ Setor criado: ${setor.nome_setor}`);
            } catch (error) {
                console.log(`⚠️  Setor já existe: ${setorData.nome_setor}`);
            }
        }

        console.log("📋 Criando locais iniciais...");

        // Obter setores para referência
        const todosSetores = await setorService.listarSetores();
        const setorTI = todosSetores.find(s => s.sigla === "TI");
        const setorAdm = todosSetores.find(s => s.sigla === "ADM");
        const setorMan = todosSetores.find(s => s.sigla === "MAN");

        if (setorTI && setorAdm && setorMan) {
            const locais = [
                {
                    nome_local: "Salas de Aula",
                    tipo_local: "Educacional",
                    descricao: "Salas destinadas às atividades de ensino",
                    andar: "1º Andar",
                    bloco: "A",
                    cod_setor: setorAdm.cod_setor
                },
                {
                    nome_local: "Laboratórios",
                    tipo_local: "Técnica",
                    descricao: "Laboratórios para atividades práticas",
                    andar: "2º Andar",
                    bloco: "B",
                    cod_setor: setorTI.cod_setor
                },
                {
                    nome_local: "Biblioteca",
                    tipo_local: "Acadêmica",
                    descricao: "Biblioteca institucional",
                    andar: "Térreo",
                    bloco: "C",
                    cod_setor: setorAdm.cod_setor
                },
                {
                    nome_local: "Sala dos Professores",
                    tipo_local: "Administrativa",
                    descricao: "Sala de descanso e trabalho dos professores",
                    andar: "1º Andar",
                    bloco: "A",
                    cod_setor: setorAdm.cod_setor
                },
                {
                    nome_local: "Secretaria",
                    tipo_local: "Administrativa",
                    descricao: "Secretaria geral da instituição",
                    andar: "Térreo",
                    bloco: "A",
                    cod_setor: setorAdm.cod_setor
                },
                {
                    nome_local: "Administrativo",
                    tipo_local: "Administrativa",
                    descricao: "Setor administrativo geral",
                    andar: "1º Andar",
                    bloco: "A",
                    cod_setor: setorAdm.cod_setor
                },
                {
                    nome_local: "Sala Coordenador",
                    tipo_local: "Administrativa",
                    descricao: "Sala do coordenador de curso",
                    andar: "2º Andar",
                    bloco: "A",
                    cod_setor: setorAdm.cod_setor
                },
                {
                    nome_local: "Sala Reitor",
                    tipo_local: "Executiva",
                    descricao: "Gabinete do reitor",
                    andar: "3º Andar",
                    bloco: "A",
                    cod_setor: setorAdm.cod_setor
                }
            ];

            for (const localData of locais) {
                try {
                    const local = await localService.criarLocal(localData);
                    console.log(`✅ Local criado: ${local.nome_local}`);
                } catch (error) {
                    console.log(`⚠️  Local já existe: ${localData.nome_local}`);
                }
            }
        }

        console.log("📋 Criando categorias iniciais...");

        const categorias = [
            {
                nome_categoria: "Cadeiras",
                descricao: "Cadeiras para salas de aula e escritórios",
                codigo_categoria: "CADEIRAS"
            },
            {
                nome_categoria: "Mesas",
                descricao: "Mesas para salas de aula e escritórios",
                codigo_categoria: "MESAS"
            },
            {
                nome_categoria: "Hardware",
                descricao: "Equipamentos de informática e eletrônicos",
                codigo_categoria: "HARDWARE"
            },
            {
                nome_categoria: "Software",
                descricao: "Licenças de software e sistemas",
                codigo_categoria: "SOFTWARE"
            },
            {
                nome_categoria: "Ar Condicionado",
                descricao: "Equipamentos de ar condicionado",
                codigo_categoria: "AR-COND"
            },
            {
                nome_categoria: "Ventilador",
                descricao: "Ventiladores de teto e mesa",
                codigo_categoria: "VENTILADOR"
            },
            {
                nome_categoria: "Quadro",
                descricao: "Quadros para salas de aula",
                codigo_categoria: "QUADRO"
            },
            {
                nome_categoria: "Equipamentos de Rede",
                descricao: "Switches, roteadores e equipamentos de rede",
                codigo_categoria: "EQP-REDE"
            }
        ];

        for (const categoriaData of categorias) {
            try {
                const categoria = await categoriaService.criarCategoria(categoriaData);
                console.log(`✅ Categoria criada: ${categoria.nome_categoria}`);
            } catch (error) {
                console.log(`⚠️  Categoria já existe: ${categoriaData.nome_categoria}`);
            }
        }

        console.log("👤 Criando usuário administrador padrão...");

        let adminUser = null;
        if (setorTI) {
            try {
                adminUser = await usuarioService.criarUsuario({
                    nome: "Administrador do Sistema",
                    cargo: "Administrador",
                    email: "admin@patrimonioueg.com.br",
                    senha: "admin123",
                    telefone: "(62) 9999-9999",
                    cod_setor: setorTI.cod_setor,
                    perfil: "admin"
                });
                console.log(`✅ Usuário administrador criado: ${adminUser.email}`);
            } catch (error) {
                console.log(`⚠️  Usuário administrador já existe`);
                // Buscar o usuário existente
                adminUser = await usuarioService.buscarPorEmail("admin@patrimonioueg.com.br");
            }
        }

        // Definir o admin como responsável pelo setor de TI
        if (adminUser && setorTI) {
            try {
                await setorService.definirResponsavel(setorTI.cod_setor, adminUser.id_usuario);
                console.log(`✅ Administrador definido como responsável pelo setor de TI`);
            } catch (error) {
                console.log(`⚠️  Erro ao definir responsável: ${error}`);
            }        }

        // Criar algumas transferências de exemplo para demonstrar o sistema
        console.log("📦 Criando transferências de exemplo...");
        try {
            // Buscar alguns bens e locais para criar transferências
            const bens = await bemService.listarBens();
            const locais = await localService.listarLocais();
            
            if (bens.length >= 2 && locais.length >= 2 && adminUser) {
                // Criar transferência executada (histórico)
                const transferencia1 = await transferenciaService.solicitarTransferencia({
                    cod_bem: bens[0].cod_bem,
                    cod_local_destino: locais[1].cod_local,
                    id_usuario_solicitante: adminUser.id_usuario,
                    motivo: "Relocação para melhor utilização do equipamento",
                    observacoes_origem: "Bem em bom estado de conservação"
                });

                await transferenciaService.aprovarTransferencia(transferencia1.cod_transferencia, {
                    id_usuario_aprovador: adminUser.id_usuario,
                    observacoes_aprovacao: "Transferência aprovada para otimização dos recursos",
                    estado_conservacao_destino: "bom"
                });

                await transferenciaService.executarTransferencia(transferencia1.cod_transferencia);
                console.log("✅ Transferência executada criada como exemplo");

                // Criar transferência pendente
                if (bens.length >= 3) {
                    await transferenciaService.solicitarTransferencia({
                        cod_bem: bens[2].cod_bem,
                        cod_local_destino: locais[0].cod_local,
                        id_usuario_solicitante: adminUser.id_usuario,
                        motivo: "Necessidade do setor de destino",
                        observacoes_origem: "Equipamento subutilizado no local atual"
                    });
                    console.log("✅ Transferência pendente criada como exemplo");
                }
            }
        } catch (error) {
            console.log("⚠️  Erro ao criar transferências de exemplo:", (error as Error).message);
        }

        await AppDataSource.destroy();
        console.log("✅ Dados iniciais populados com sucesso!");
        console.log("🔌 Conexão fechada.");

    } catch (error) {
        console.error("❌ Erro ao popular dados iniciais:", error);
        process.exit(1);
    }
}

popularDadosIniciais();
