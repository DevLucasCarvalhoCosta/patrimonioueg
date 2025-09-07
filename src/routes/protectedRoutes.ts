import express from 'express';
import { autenticar, autorizarPerfil } from '../middlewares/authMiddleware';
import { UsuarioController } from '../controllers/UsuarioController';
import { SetorController } from '../controllers/SetorController';
import { BemController } from '../controllers/BemController';
import { CategoriaController } from '../controllers/CategoriaController';
import { LocalController } from '../controllers/LocalController';
import { uploadBens } from '../config/upload';
import transferenciasRoutes from './transferenciasRoutes';

const router = express.Router();
const usuarioController = new UsuarioController();
const setorController = new SetorController();
const bemController = new BemController();
const categoriaController = new CategoriaController();
const localController = new LocalController();

// Middleware para logar todas as requisições nas rotas protegidas
router.use((req, res, next) => {
    console.log(`🟠 PROTECTED ROUTES: ${req.method} ${req.path} - URL: ${req.url} - OriginalUrl: ${req.originalUrl}`);
    next();
});

// Rotas de Usuários
// Listar usuários ativos - apenas admin
router.get('/admin/usuarios', autenticar, autorizarPerfil('admin'), (req, res) =>
    usuarioController.listarUsuarios(req, res)
);

// Listar todos os usuários (ativos e inativos) - apenas admin
router.get('/admin/usuarios/todos', autenticar, autorizarPerfil('admin'), (req, res) =>
    usuarioController.listarTodosUsuarios(req, res)
);

// Obter usuário específico - apenas admin
router.get('/admin/usuarios/:id', autenticar, autorizarPerfil('admin'), (req, res) =>
    usuarioController.obterUsuario(req, res)
);

// Atualizar usuário - apenas admin
router.put('/admin/usuarios/:id', autenticar, autorizarPerfil('admin'), (req, res) =>
    usuarioController.atualizarUsuario(req, res)
);

// Excluir (desativar) usuário - apenas admin
router.delete('/admin/usuarios/:id', autenticar, autorizarPerfil('admin'), (req, res) =>
    usuarioController.excluirUsuario(req, res)
);

// Reativar usuário - apenas admin
router.patch('/admin/usuarios/:id/reativar', autenticar, autorizarPerfil('admin'), (req, res) =>
    usuarioController.reativarUsuario(req, res)
);

// Listar usuários por setor - apenas admin
router.get('/admin/setores/:cod_setor/usuarios', autenticar, autorizarPerfil('admin'), (req, res) =>
    usuarioController.listarUsuariosPorSetor(req, res)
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

// Rotas protegidas de Bens
// NOTA: /bens/tangiveis e /bens/intangiveis estão nas rotas PÚBLICAS para acesso sem autenticação
router.post('/bens/tangivel', autenticar, autorizarPerfil('admin'), (req, res) => bemController.criarBemTangivel(req, res));
router.post('/bens/intangivel', autenticar, autorizarPerfil('admin'), (req, res) => bemController.criarBemIntangivel(req, res));
router.delete('/bens/excluir-todos', autenticar, autorizarPerfil('admin'), (req, res) => bemController.excluirTodosBens(req, res));
router.delete('/bens/:cod_bem/cascade', autenticar, autorizarPerfil('admin'), (req, res) => bemController.excluirBemComCascade(req, res));
router.put('/bens/:cod_bem', autenticar, autorizarPerfil('admin'), (req, res) => bemController.atualizarBem(req, res));
router.patch('/bens/:cod_bem/baixa', autenticar, autorizarPerfil('admin'), (req, res) => bemController.darBaixa(req, res));
router.delete('/bens/:cod_bem', autenticar, autorizarPerfil('admin'), (req, res) => bemController.excluirBem(req, res));
router.get('/bens-estatisticas', autenticar, autorizarPerfil('admin'), (req, res) => bemController.obterEstatisticasPorStatus(req, res));
router.get('/bens-estatisticas/painel', autenticar, autorizarPerfil('admin'), (req, res) => bemController.obterPainelEstatisticas(req, res));

// Upload de até 3 imagens para um bem (admin)
router.post('/bens/:cod_bem/imagens', autenticar, autorizarPerfil('admin'), uploadBens.array('imagens', 3), (req, res) =>
    bemController.uploadImagens(req, res)
);
router.delete('/bens/:cod_bem/imagens/:index', autenticar, autorizarPerfil('admin'), (req, res) =>
    bemController.removerImagem(req, res)
);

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

// Incluir rotas de transferências
router.use(transferenciasRoutes);

export default router;
