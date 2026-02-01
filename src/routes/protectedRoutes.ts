import express from "express";
import { autenticar, autorizarPerfil } from "../middlewares/authMiddleware";
import { UsuarioController } from "../controllers/UsuarioController";
import { SetorController } from "../controllers/SetorController";
import { BemController } from "../controllers/BemController";
import { CategoriaController } from "../controllers/CategoriaController";
import { LocalController } from "../controllers/LocalController";
import { uploadCategorias } from "../config/upload";
import transferenciasRoutes from "./transferenciasRoutes";

const router = express.Router();
const usuarioController = new UsuarioController();
const setorController = new SetorController();
const bemController = new BemController();
const categoriaController = new CategoriaController();
const localController = new LocalController();

// Usuários
router.get("/admin/usuarios", autenticar, autorizarPerfil("admin"), (req, res) =>
  usuarioController.listarUsuarios(req, res)
);
router.get("/admin/usuarios/todos", autenticar, autorizarPerfil("admin"), (req, res) =>
  usuarioController.listarTodosUsuarios(req, res)
);
router.get("/admin/usuarios/:id", autenticar, autorizarPerfil("admin"), (req, res) =>
  usuarioController.obterUsuario(req, res)
);
router.put("/admin/usuarios/:id", autenticar, autorizarPerfil("admin"), (req, res) =>
  usuarioController.atualizarUsuario(req, res)
);
router.delete("/admin/usuarios/:id", autenticar, autorizarPerfil("admin"), (req, res) =>
  usuarioController.excluirUsuario(req, res)
);
router.patch("/admin/usuarios/:id/reativar", autenticar, autorizarPerfil("admin"), (req, res) =>
  usuarioController.reativarUsuario(req, res)
);
router.get("/admin/setores/:cod_setor/usuarios", autenticar, autorizarPerfil("admin"), (req, res) =>
  usuarioController.listarUsuariosPorSetor(req, res)
);
router.get("/perfil", autenticar, (req, res) => usuarioController.obterPerfil(req, res));

// Setores
router.get("/setores", autenticar, (req, res) => setorController.listarSetores(req, res));
router.get("/setores/:cod_setor", autenticar, (req, res) => setorController.obterSetor(req, res));
router.post("/setores", autenticar, autorizarPerfil("admin"), (req, res) => setorController.criarSetor(req, res));
router.put("/setores/:cod_setor", autenticar, autorizarPerfil("admin"), (req, res) =>
  setorController.atualizarSetor(req, res)
);
router.delete("/setores/:cod_setor", autenticar, autorizarPerfil("admin"), (req, res) =>
  setorController.excluirSetor(req, res)
);

// Bens
router.post("/bens/tangivel", autenticar, autorizarPerfil("admin"), (req, res) =>
  bemController.criarBemTangivel(req, res)
);
router.post("/bens/intangivel", autenticar, autorizarPerfil("admin"), (req, res) =>
  bemController.criarBemIntangivel(req, res)
);
router.delete("/bens/excluir-todos", autenticar, autorizarPerfil("admin"), (req, res) =>
  bemController.excluirTodosBens(req, res)
);
router.delete("/bens/:cod_bem/cascade", autenticar, autorizarPerfil("admin"), (req, res) =>
  bemController.excluirBemComCascade(req, res)
);
router.put("/bens/:cod_bem", autenticar, autorizarPerfil("admin"), (req, res) =>
  bemController.atualizarBem(req, res)
);
router.patch("/bens/:cod_bem/baixa", autenticar, autorizarPerfil("admin"), (req, res) =>
  bemController.darBaixa(req, res)
);
router.delete("/bens/:cod_bem", autenticar, autorizarPerfil("admin"), (req, res) =>
  bemController.excluirBem(req, res)
);
router.get("/bens-estatisticas", autenticar, autorizarPerfil("admin"), (req, res) =>
  bemController.obterEstatisticasPorStatus(req, res)
);
router.get("/bens-estatisticas/painel", autenticar, autorizarPerfil("admin"), (req, res) =>
  bemController.obterPainelEstatisticas(req, res)
);
router.get("/bens/status/:status", autenticar, autorizarPerfil("admin"), (req, res) =>
  bemController.listarBensPorStatus(req, res)
);

// Categorias
router.post("/categorias", autenticar, autorizarPerfil("admin"), (req, res) =>
  categoriaController.criarCategoria(req, res)
);
router.put("/categorias/:cod_categoria", autenticar, autorizarPerfil("admin"), (req, res) =>
  categoriaController.atualizarCategoria(req, res)
);
router.delete("/categorias/:cod_categoria", autenticar, autorizarPerfil("admin"), (req, res) =>
  categoriaController.excluirCategoria(req, res)
);
router.get("/categorias/:cod_categoria/bens", autenticar, (req, res) =>
  categoriaController.obterCategoriaComBens(req, res)
);
router.get("/categorias/:cod_categoria/contar-bens", autenticar, (req, res) =>
  categoriaController.contarBensPorCategoria(req, res)
);
router.post(
  "/categorias/:cod_categoria/imagens",
  autenticar,
  autorizarPerfil("admin"),
  uploadCategorias.array("imagens", 10),
  (req, res) => categoriaController.uploadImagens(req, res)
);
router.delete("/categorias/:cod_categoria/imagens/:index", autenticar, autorizarPerfil("admin"), (req, res) =>
  categoriaController.removerImagem(req, res)
);

// Locais
router.post("/locais", autenticar, autorizarPerfil("admin"), (req, res) => localController.criarLocal(req, res));
router.put("/locais/:cod_local", autenticar, autorizarPerfil("admin"), (req, res) =>
  localController.atualizarLocal(req, res)
);
router.delete("/locais/:cod_local", autenticar, autorizarPerfil("admin"), (req, res) =>
  localController.excluirLocal(req, res)
);
router.get("/locais/:cod_local/bens", autenticar, (req, res) => localController.obterLocalComBens(req, res));
router.get("/locais/:cod_local/contar-bens", autenticar, (req, res) => localController.contarBensPorLocal(req, res));

// Transferências
router.use(transferenciasRoutes);

export default router;
