import "reflect-metadata";
import { AppDataSource } from "../config/database";

async function runMigrations() {
    try {
        console.log("🔄 Inicializando conexão com o banco de dados...");
        await AppDataSource.initialize();
        
        console.log("🔄 Executando migrações...");
        await AppDataSource.runMigrations();
        
        console.log("✅ Migrações executadas com sucesso!");
        
        await AppDataSource.destroy();
        console.log("🔌 Conexão fechada.");
    } catch (error) {
        console.error("❌ Erro ao executar migrações:", error);
        process.exit(1);
    }
}

async function revertMigrations() {
    try {
        console.log("🔄 Inicializando conexão com o banco de dados...");
        await AppDataSource.initialize();
        
        console.log("🔄 Revertendo última migração...");
        await AppDataSource.undoLastMigration();
        
        console.log("✅ Migração revertida com sucesso!");
        
        await AppDataSource.destroy();
        console.log("🔌 Conexão fechada.");
    } catch (error) {
        console.error("❌ Erro ao reverter migração:", error);
        process.exit(1);
    }
}

async function showMigrations() {
    try {
        console.log("🔄 Inicializando conexão com o banco de dados...");
        await AppDataSource.initialize();
        
        const executedMigrations = await AppDataSource.showMigrations();
        console.log("📋 Status das migrações:", executedMigrations);
        
        await AppDataSource.destroy();
        console.log("🔌 Conexão fechada.");
    } catch (error) {
        console.error("❌ Erro ao mostrar migrações:", error);
        process.exit(1);
    }
}

// Verificar argumento da linha de comando
const command = process.argv[2];

switch (command) {
    case "run":
        runMigrations();
        break;
    case "revert":
        revertMigrations();
        break;
    case "show":
        showMigrations();
        break;
    default:
        console.log("📋 Comandos disponíveis:");
        console.log("  npm run migration:run    - Executar migrações");
        console.log("  npm run migration:revert - Reverter última migração");
        console.log("  npm run migration:show   - Mostrar status das migrações");
        break;
}
