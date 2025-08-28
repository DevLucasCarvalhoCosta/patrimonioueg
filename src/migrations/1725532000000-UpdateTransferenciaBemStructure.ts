import { MigrationInterface, QueryRunner } from "typeorm";

export class UpdateTransferenciaBemStructure1725532000000 implements MigrationInterface {
    name = 'UpdateTransferenciaBemStructure1725532000000'

    public async up(queryRunner: QueryRunner): Promise<void> {
        // 1. Remover colunas desnecessárias do fluxo antigo
        await queryRunner.query(`
            ALTER TABLE transferencia_bem 
            DROP COLUMN IF EXISTS id_usuario_solicitante,
            DROP COLUMN IF EXISTS id_usuario_aprovador,
            DROP COLUMN IF EXISTS observacoes_origem,
            DROP COLUMN IF EXISTS observacoes_destino,
            DROP COLUMN IF EXISTS observacoes_aprovacao,
            DROP COLUMN IF EXISTS data_solicitacao,
            DROP COLUMN IF EXISTS data_aprovacao,
            DROP COLUMN IF EXISTS data_execucao,
            DROP COLUMN IF EXISTS data_cancelamento
        `);

        // 2. Adicionar nova coluna para usuário responsável
        await queryRunner.query(`
            ALTER TABLE transferencia_bem 
            ADD COLUMN id_usuario_responsavel int NOT NULL DEFAULT 1
        `);

        // 3. Adicionar nova coluna de observações simplificada
        await queryRunner.query(`
            ALTER TABLE transferencia_bem 
            ADD COLUMN observacoes varchar(500)
        `);

        // 4. Adicionar coluna de data de transferência
        await queryRunner.query(`
            ALTER TABLE transferencia_bem 
            ADD COLUMN data_transferencia timestamp DEFAULT CURRENT_TIMESTAMP
        `);

        // 5. Alterar status padrão para 'executada'
        await queryRunner.query(`
            ALTER TABLE transferencia_bem 
            ALTER COLUMN status SET DEFAULT 'executada'
        `);

        // 6. Atualizar transferências existentes
        await queryRunner.query(`
            UPDATE transferencia_bem 
            SET status = 'executada', 
                data_transferencia = COALESCE(data_criacao, CURRENT_TIMESTAMP)
            WHERE status != 'executada'
        `);

        // 7. Adicionar foreign key para usuário responsável
        await queryRunner.query(`
            ALTER TABLE transferencia_bem
            ADD CONSTRAINT fk_transferencia_bem_usuario_responsavel
            FOREIGN KEY (id_usuario_responsavel) REFERENCES usuario(id_usuario)
            ON DELETE CASCADE
        `);

        // 8. Remover índices antigos e criar novos
        await queryRunner.query(`
            DROP INDEX IF EXISTS idx_transferencia_bem_usuario_solicitante;
            DROP INDEX IF EXISTS idx_transferencia_bem_usuario_aprovador;
            DROP INDEX IF EXISTS idx_transferencia_bem_data_solicitacao;
            DROP INDEX IF EXISTS idx_transferencia_bem_status;
        `);

        await queryRunner.query(`
            CREATE INDEX idx_transferencia_bem_usuario_responsavel ON transferencia_bem(id_usuario_responsavel);
            CREATE INDEX idx_transferencia_bem_data_transferencia ON transferencia_bem(data_transferencia);
        `);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        // Reverter as mudanças
        await queryRunner.query(`
            DROP INDEX IF EXISTS idx_transferencia_bem_data_transferencia;
            DROP INDEX IF EXISTS idx_transferencia_bem_usuario_responsavel;
        `);

        await queryRunner.query(`
            ALTER TABLE transferencia_bem
            DROP CONSTRAINT IF EXISTS fk_transferencia_bem_usuario_responsavel
        `);

        await queryRunner.query(`
            ALTER TABLE transferencia_bem 
            DROP COLUMN IF EXISTS data_transferencia,
            DROP COLUMN IF EXISTS observacoes,
            DROP COLUMN IF EXISTS id_usuario_responsavel
        `);

        await queryRunner.query(`
            ALTER TABLE transferencia_bem 
            ALTER COLUMN status SET DEFAULT 'pendente'
        `);

        // Recriar colunas antigas (estrutura básica)
        await queryRunner.query(`
            ALTER TABLE transferencia_bem 
            ADD COLUMN id_usuario_solicitante int,
            ADD COLUMN id_usuario_aprovador int,
            ADD COLUMN observacoes_origem varchar(500),
            ADD COLUMN observacoes_destino varchar(500),
            ADD COLUMN observacoes_aprovacao varchar(500),
            ADD COLUMN data_solicitacao timestamp DEFAULT CURRENT_TIMESTAMP,
            ADD COLUMN data_aprovacao timestamp,
            ADD COLUMN data_execucao timestamp,
            ADD COLUMN data_cancelamento timestamp
        `);
    }
}
