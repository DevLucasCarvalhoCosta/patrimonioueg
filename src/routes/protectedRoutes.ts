import express from 'express';
import { autenticar, autorizarPerfil } from '../middlewares/authMiddleware';
import { UsuarioController } from '../controllers/UsuarioController';
import { SetorController } from '../controllers/SetorController';

const router = express.Router();
const usuarioController = new UsuarioController();
const setorController = new SetorController();

// Rotas de Usuários
// Rota acessível apenas para admins
router.get('/admin/usuarios', autenticar, autorizarPerfil('admin'), (req, res) =>
    usuarioController.listarUsuarios(req, res)
);

// Rota acessível para usuários autenticados (admin e local)
router.get('/perfil', autenticar, (req, res) =>
    usuarioController.obterPerfil(req, res)
);

// Rotas de Setores
// Listar todos os setores - acessível para usuários autenticados
router.get('/setores', autenticar, (req, res) =>
    setorController.listarSetores(req, res)
);

// Obter setor específico - acessível para usuários autenticados
router.get('/setores/:cod_setor', autenticar, (req, res) =>
    setorController.obterSetor(req, res)
);

// Criar setor - apenas admin
router.post('/setores', autenticar, autorizarPerfil('admin'), (req, res) =>
    setorController.criarSetor(req, res)
);

// Atualizar setor - apenas admin
router.put('/setores/:cod_setor', autenticar, autorizarPerfil('admin'), (req, res) =>
    setorController.atualizarSetor(req, res)
);

// Excluir setor - apenas admin
router.delete('/setores/:cod_setor', autenticar, autorizarPerfil('admin'), (req, res) =>
    setorController.excluirSetor(req, res)
);

export default router;
