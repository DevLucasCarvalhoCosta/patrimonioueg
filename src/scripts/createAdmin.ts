import "reflect-metadata";
import { AppDataSource } from "../config/database";
import { UsuarioService } from "../services/UsuarioService";

async function criarUsuarioAdmin() {
    try {
        await AppDataSource.initialize();
        console.log("📦 Banco de dados conectado!");

        const usuarioService = new UsuarioService();

        // Verifica se já existe um admin
        const adminExistente = await usuarioService.buscarPorEmail("admin@ueg.br");
        if (adminExistente) {
            console.log("⚠️  Usuário admin já existe!");
            return;
        }

        // Cria o primeiro usuário admin
        const admin = await usuarioService.criarUsuario({
            nome: "Administrador Sistema",
            cargo: "Administrador",
            email: "admin@ueg.br",
            senha: "admin123",
            telefone: "(62) 99999-9999",
            cod_setor: 1,
            perfil: "admin"
        });

        console.log("✅ Usuário admin criado com sucesso!");
        console.log("📧 Email: admin@ueg.br");
        console.log("🔑 Senha: admin123");
        console.log("⚠️  ALTERE A SENHA APÓS O PRIMEIRO LOGIN!");

    } catch (error) {
        console.error("❌ Erro ao criar usuário admin:", error);
    } finally {
        await AppDataSource.destroy();
    }
}

criarUsuarioAdmin();
