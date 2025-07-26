import express from 'express';
import { autenticar, autorizarPerfil } from '../middlewares/authMiddleware';
import { UsuarioController } from '../controllers/UsuarioController';

const router = express.Router();
const usuarioController = new UsuarioController();

// Rota acessível apenas para admins
router.get('/admin/usuarios', autenticar, autorizarPerfil('admin'), (req, res) =>
    usuarioController.listarUsuarios(req, res)
);

// Rota acessível para usuários autenticados (admin e local)
router.get('/perfil', autenticar, (req, res) =>
    usuarioController.obterPerfil(req, res)
);

export default router;
