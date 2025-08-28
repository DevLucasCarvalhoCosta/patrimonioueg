import express from 'express';
import { autenticar, autorizarPerfil } from '../middlewares/authMiddleware';
import { TransferenciaBemController } from '../controllers/TransferenciaBemController';

const router = express.Router();
const transferenciaController = new TransferenciaBemController();

// Rotas protegidas de Transferências de Bens

// Solicitar uma nova transferência (qualquer usuário autenticado)
router.post('/transferencias', autenticar, (req, res) => 
    transferenciaController.solicitarTransferencia(req, res)
);

// Listar todas as transferências (apenas admin)
router.get('/transferencias', autenticar, autorizarPerfil('admin'), (req, res) => 
    transferenciaController.listarTransferencias(req, res)
);

// Listar minhas transferências (qualquer usuário autenticado)
router.get('/transferencias/minhas', autenticar, (req, res) => 
    transferenciaController.listarMinhasTransferencias(req, res)
);

// Listar transferências pendentes (apenas admin)
router.get('/transferencias/pendentes', autenticar, autorizarPerfil('admin'), (req, res) => 
    transferenciaController.listarTransferenciasPendentes(req, res)
);

// Obter estatísticas de transferências (apenas admin)
router.get('/transferencias/estatisticas', autenticar, autorizarPerfil('admin'), (req, res) => 
    transferenciaController.obterEstatisticas(req, res)
);

// Obter estatísticas por período (apenas admin)
router.get('/transferencias/estatisticas/periodo', autenticar, autorizarPerfil('admin'), (req, res) => 
    transferenciaController.obterEstatisticasPorPeriodo(req, res)
);

// Obter transferência específica
router.get('/transferencias/:cod_transferencia', autenticar, (req, res) => 
    transferenciaController.obterTransferencia(req, res)
);

// Aprovar transferência (apenas admin)
router.put('/transferencias/:cod_transferencia/aprovar', autenticar, autorizarPerfil('admin'), (req, res) => 
    transferenciaController.aprovarTransferencia(req, res)
);

// Executar transferência (apenas admin)
router.put('/transferencias/:cod_transferencia/executar', autenticar, autorizarPerfil('admin'), (req, res) => 
    transferenciaController.executarTransferencia(req, res)
);

// Rejeitar transferência (apenas admin)
router.put('/transferencias/:cod_transferencia/rejeitar', autenticar, autorizarPerfil('admin'), (req, res) => 
    transferenciaController.rejeitarTransferencia(req, res)
);

// Cancelar transferência (solicitante ou admin)
router.put('/transferencias/:cod_transferencia/cancelar', autenticar, (req, res) => 
    transferenciaController.cancelarTransferencia(req, res)
);

// Listar transferências por status (apenas admin)
router.get('/transferencias/status/:status', autenticar, autorizarPerfil('admin'), (req, res) => 
    transferenciaController.listarTransferenciasPorStatus(req, res)
);

// Listar transferências por bem (qualquer usuário autenticado)
router.get('/bens/:cod_bem/transferencias', autenticar, (req, res) => 
    transferenciaController.listarTransferenciasPorBem(req, res)
);

// Listar transferências por local (qualquer usuário autenticado)
router.get('/locais/:cod_local/transferencias', autenticar, (req, res) => 
    transferenciaController.listarTransferenciasPorLocal(req, res)
);

// Listar transferências por setor (qualquer usuário autenticado)
router.get('/setores/:cod_setor/transferencias', autenticar, (req, res) => 
    transferenciaController.listarTransferenciasPorSetor(req, res)
);

export default router;
