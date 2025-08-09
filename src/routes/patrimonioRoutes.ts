import express from 'express';
import { autenticar, autorizarPerfil } from '../middlewares/authMiddleware';
import { BemController } from '../controllers/BemController';
import { CategoriaController } from '../controllers/CategoriaController';
import { LocalController } from '../controllers/LocalController';

const router = express.Router();
const bemController = new BemController();
const categoriaController = new CategoriaController();
const localController = new LocalController();

// Rotas protegidas de Bens
router.get('/bens/tangiveis', autenticar, (req, res) => bemController.listarBensTangiveis(req, res));
router.get('/bens/intangiveis', autenticar, (req, res) => bemController.listarBensIntangiveis(req, res));
router.post('/bens/tangivel', autenticar, autorizarPerfil('admin'), (req, res) => bemController.criarBemTangivel(req, res));
router.post('/bens/intangivel', autenticar, autorizarPerfil('admin'), (req, res) => bemController.criarBemIntangivel(req, res));
router.put('/bens/:cod_bem', autenticar, autorizarPerfil('admin'), (req, res) => bemController.atualizarBem(req, res));
router.delete('/bens/:cod_bem', autenticar, autorizarPerfil('admin'), (req, res) => bemController.excluirBem(req, res));
router.get('/bens-estatisticas', autenticar, autorizarPerfil('admin'), (req, res) => bemController.obterEstatisticasPorStatus(req, res));

// Rotas protegidas de Categorias
router.post('/categorias', autenticar, autorizarPerfil('admin'), (req, res) => categoriaController.criarCategoria(req, res));
router.put('/categorias/:cod_categoria', autenticar, autorizarPerfil('admin'), (req, res) => categoriaController.atualizarCategoria(req, res));
router.delete('/categorias/:cod_categoria', autenticar, autorizarPerfil('admin'), (req, res) => categoriaController.excluirCategoria(req, res));
router.get('/categorias/:cod_categoria/bens', autenticar, (req, res) => categoriaController.obterCategoriaComBens(req, res));
router.get('/categorias/:cod_categoria/contar-bens', autenticar, (req, res) => categoriaController.contarBensPorCategoria(req, res));

// Rotas protegidas de Locais
router.post('/locais', autenticar, autorizarPerfil('admin'), (req, res) => localController.criarLocal(req, res));
router.put('/locais/:cod_local', autenticar, autorizarPerfil('admin'), (req, res) => localController.atualizarLocal(req, res));
router.delete('/locais/:cod_local', autenticar, autorizarPerfil('admin'), (req, res) => localController.excluirLocal(req, res));
router.get('/locais/:cod_local/bens', autenticar, (req, res) => localController.obterLocalComBens(req, res));
router.get('/locais/:cod_local/contar-bens', autenticar, (req, res) => localController.contarBensPorLocal(req, res));

export default router;
