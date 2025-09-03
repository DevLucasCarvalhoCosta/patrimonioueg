import express from 'express';
import { AuthController } from '../controllers/AuthController';
import { autenticar } from '../middlewares/authMiddleware';

const router = express.Router();
const authController = new AuthController();

router.post('/login', (req, res) => authController.login(req, res));
router.post('/register', (req, res) => authController.register(req, res));
router.post('/alterar-senha-temporaria', autenticar, (req, res) => authController.alterarSenhaTemporaria(req, res));

export default router;
