import express from 'express';
import { autenticar, autorizarPerfil } from '../middlewares/authMiddleware';
import { ImportacaoBemController } from '../controllers/ImportacaoBemController';
import { uploadImportacao } from '../config/upload';

const router = express.Router();
const importacaoController = new ImportacaoBemController();

// Rotas de importação de bens (apenas admins)
router.post('/importacao/upload', 
    autenticar, 
    autorizarPerfil('admin'),
    uploadImportacao.single('pdf'),
    (req, res) => importacaoController.uploadPDF(req, res)
);

router.get('/importacao', 
    autenticar, 
    autorizarPerfil('admin'),
    (req, res) => importacaoController.listarImportacoes(req, res)
);

router.get('/importacao/:id', 
    autenticar, 
    autorizarPerfil('admin'),
    (req, res) => importacaoController.obterImportacao(req, res)
);

router.get('/importacao/:id/itens', 
    autenticar, 
    autorizarPerfil('admin'),
    (req, res) => importacaoController.obterItensImportacao(req, res)
);

router.post('/importacao/:id/reprocessar', 
    autenticar, 
    autorizarPerfil('admin'),
    (req, res) => importacaoController.reprocessarNormalizacao(req, res)
);

router.post('/importacao/:id/confirmar', 
    autenticar, 
    autorizarPerfil('admin'),
    (req, res) => importacaoController.confirmarImportacao(req, res)
);

router.post('/importacao/:id/cancelar', 
    autenticar, 
    autorizarPerfil('admin'),
    (req, res) => importacaoController.cancelarImportacao(req, res)
);

router.delete('/importacao/:id', 
    autenticar, 
    autorizarPerfil('admin'),
    (req, res) => importacaoController.excluirImportacao(req, res)
);

router.get('/importacao-estatisticas', 
    autenticar, 
    autorizarPerfil('admin'),
    (req, res) => importacaoController.obterEstatisticas(req, res)
);

export default router;
