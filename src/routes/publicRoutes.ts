import express from 'express';
import { BemController } from '../controllers/BemController';
import { CategoriaController } from '../controllers/CategoriaController';
import { LocalController } from '../controllers/LocalController';
import { TransferenciaBemController } from '../controllers/TransferenciaBemController';

const router = express.Router();
const bemController = new BemController();
const categoriaController = new CategoriaController();
const localController = new LocalController();
const transferenciaController = new TransferenciaBemController();

// Rotas públicas de bens
router.get('/bens', (req, res) => bemController.listarBens(req, res));
router.get('/bens/:cod_bem', (req, res) => bemController.obterBem(req, res));

// Rotas públicas de categorias
router.get('/categorias', (req, res) => categoriaController.listarCategorias(req, res));
router.get('/categorias/:cod_categoria', (req, res) => categoriaController.obterCategoria(req, res));

// Rotas públicas de locais
router.get('/locais', (req, res) => localController.listarLocais(req, res));
router.get('/locais/:cod_local', (req, res) => localController.obterLocal(req, res));

// Rotas públicas de histórico de transferências (apenas executadas)
router.get('/bens/:cod_bem/historico-transferencias', (req, res) => {
    // Filtra apenas transferências executadas para exibição pública
    req.query.status = 'executada';
    transferenciaController.listarTransferenciasPorBem(req, res);
});

export default router;
