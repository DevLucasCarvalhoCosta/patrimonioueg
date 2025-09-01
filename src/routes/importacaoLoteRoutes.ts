import express from 'express';
import { autenticar, autorizarPerfil } from '../middlewares/authMiddleware';
import { ImportacaoLoteController } from '../controllers/ImportacaoLoteController';

const router = express.Router();
const importacaoLoteController = new ImportacaoLoteController();

// Rotas de importação em lote de bens (apenas admins)

/**
 * POST /api/importacao-lote/validar
 * Valida dados de importação em lote antes de persistir
 */
router.post('/importacao-lote/validar', 
    autenticar, 
    autorizarPerfil('admin'),
    (req, res) => importacaoLoteController.validarImportacao(req, res)
);

/**
 * POST /api/importacao-lote/executar
 * Executa importação em lote de bens
 */
router.post('/importacao-lote/executar', 
    autenticar, 
    autorizarPerfil('admin'),
    (req, res) => importacaoLoteController.executarImportacao(req, res)
);

/**
 * POST /api/importacao-lote/bem
 * Cria bem individual com auto-criação de relacionamentos
 */
router.post('/importacao-lote/bem', 
    autenticar, 
    autorizarPerfil('admin'),
    (req, res) => importacaoLoteController.criarBem(req, res)
);

/**
 * POST /api/importacao-lote/categoria
 * Cria ou atualiza categoria
 */
router.post('/importacao-lote/categoria', 
    autenticar, 
    autorizarPerfil('admin'),
    (req, res) => importacaoLoteController.criarOuAtualizarCategoria(req, res)
);

/**
 * POST /api/importacao-lote/local
 * Cria ou atualiza local
 */
router.post('/importacao-lote/local', 
    autenticar, 
    autorizarPerfil('admin'),
    (req, res) => importacaoLoteController.criarOuAtualizarLocal(req, res)
);

/**
 * POST /api/importacao-lote/setor
 * Cria ou atualiza setor
 */
router.post('/importacao-lote/setor', 
    autenticar, 
    autorizarPerfil('admin'),
    (req, res) => importacaoLoteController.criarOuAtualizarSetor(req, res)
);

/**
 * GET /api/importacao-lote/estatisticas
 * Obtém estatísticas de bens por categoria/local
 */
router.get('/importacao-lote/estatisticas', 
    autenticar, 
    autorizarPerfil('admin'),
    (req, res) => importacaoLoteController.obterEstatisticas(req, res)
);

export default router;
