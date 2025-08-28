import express from 'express';
import { autenticar, autorizarPerfil } from '../middlewares/authMiddleware';
import { TransferenciaBemController } from '../controllers/TransferenciaBemController';

const router = express.Router();
const transferenciaController = new TransferenciaBemController();

// Rotas de Transferências - NOVO FLUXO SIMPLIFICADO

/**
 * Execução de Transferências (Apenas Admins)
 */
// Executar transferência diretamente
router.post('/transferencias/executar', autenticar, autorizarPerfil('admin'), (req, res) => 
    transferenciaController.executarTransferencia(req, res)
);

/**
 * Consultas (Admins e Usuários Locais)
 */
// Listar todas as transferências
router.get('/transferencias', autenticar, (req, res) => 
    transferenciaController.listar(req, res)
);

// Obter transferência específica
router.get('/transferencias/:cod_transferencia', autenticar, (req, res) => 
    transferenciaController.obterPorId(req, res)
);

// Histórico de transferências por bem
router.get('/bens/:cod_bem/transferencias', autenticar, (req, res) => 
    transferenciaController.listarPorBem(req, res)
);

// Transferências por local
router.get('/locais/:cod_local/transferencias', autenticar, (req, res) => 
    transferenciaController.listarPorLocal(req, res)
);

// Transferências por setor
router.get('/setores/:cod_setor/transferencias', autenticar, (req, res) => 
    transferenciaController.listarPorSetor(req, res)
);

// Transferências por usuário responsável
router.get('/usuarios/:id_usuario/transferencias', autenticar, (req, res) => 
    transferenciaController.listarPorUsuario(req, res)
);

/**
 * Estatísticas (Apenas Admins)
 */
// Estatísticas gerais
router.get('/transferencias/estatisticas/geral', autenticar, autorizarPerfil('admin'), (req, res) => 
    transferenciaController.obterEstatisticas(req, res)
);

// Estatísticas por período
router.get('/transferencias/estatisticas/periodo', autenticar, autorizarPerfil('admin'), (req, res) => 
    transferenciaController.obterEstatisticasPorPeriodo(req, res)
);

// Transferências recentes (para dashboard)
router.get('/transferencias/dashboard/recentes', autenticar, (req, res) => 
    transferenciaController.obterRecentes(req, res)
);

export default router;
