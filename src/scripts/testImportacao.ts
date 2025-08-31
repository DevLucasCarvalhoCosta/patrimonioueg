import { AppDataSource } from '../config/database';
import { ImportacaoBemService } from '../services/ImportacaoBemService';
import { PDFParserService } from '../services/PDFParserService';
import { UsuarioRepository } from '../repositories/UsuarioRepository';
import { ImportacaoBemRepository } from '../repositories/ImportacaoBemRepository';
import { BemRepository } from '../repositories/BemRepository';
import { LocalRepository } from '../repositories/LocalRepository';
import { CategoriaRepository } from '../repositories/CategoriaRepository';
import * as fs from 'fs';
import * as path from 'path';

/**
 * Script de teste para validar o sistema de importação de PDFs
 */
async function testImportacaoCompleta() {
    try {
        console.log('🚀 Iniciando teste de importação...');
        
        // Conectar ao banco de dados
        await AppDataSource.initialize();
        console.log('✅ Conexão com banco estabelecida');

        // Criar dados iniciais se necessário
        await criarDadosIniciais();

        // Buscar um usuário para o teste
        const usuarioRepo = new UsuarioRepository();
        const usuarios = await usuarioRepo.findAllActive();
        
        if (usuarios.length === 0) {
            throw new Error('Nenhum usuário encontrado. Execute primeiro o script createAdmin.ts');
        }
        
        const usuario = usuarios[0];
        console.log(`✅ Usuário de teste: ${usuario.nome} (${usuario.email})`);

        // Verificar se existe algum PDF de exemplo
        const uploadsDir = path.join(process.cwd(), 'uploads', 'importacoes');
        const testPdfPath = path.join(uploadsDir, 'test-relatorio.pdf');
        
        let pdfBuffer: Buffer;
        
        if (!fs.existsSync(testPdfPath)) {
            console.log('⚠️  PDF de teste não encontrado. Criando PDF de exemplo com dados simulados...');
            pdfBuffer = await criarPDFTeste();
        } else {
            console.log(`✅ Usando PDF de teste: ${testPdfPath}`);
            pdfBuffer = fs.readFileSync(testPdfPath);
        }

        // Instanciar serviços
        const importacaoService = new ImportacaoBemService();
        const pdfParserService = new PDFParserService();

        console.log('\n📋 Testando parser PDF...');
        
        // 1. Testar parsing do PDF
        const parseResult = await pdfParserService.parsePDF(pdfBuffer);
        console.log(`✅ PDF parseado: ${parseResult.totalLinhas} itens encontrados`);
        console.log(`📍 Localização identificada: ${parseResult.localNome}`);
        
        if (parseResult.erros.length > 0) {
            console.log(`⚠️  Erros de parsing: ${parseResult.erros.length}`);
            parseResult.erros.slice(0, 5).forEach(erro => console.log(`   - ${erro}`));
        }

        if (parseResult.items.length > 0) {
            console.log('\n📊 Exemplo de item parseado:');
            const exemploItem = parseResult.items[0];
            console.log(`   Descrição: ${exemploItem.descricao}`);
            console.log(`   Patrimônio: ${exemploItem.numero_patrimonio}`);
            console.log(`   Valor Atual: R$ ${exemploItem.valor_atual}`);
            console.log(`   Marca: ${exemploItem.marca}`);
            console.log(`   Estado: ${exemploItem.estado_conservacao}`);
        }

        console.log('\n🔄 Testando criação de importação...');
        
        // 2. Testar criação da importação
        const importacao = await importacaoService.criarImportacao(
            pdfBuffer,
            'test-relatorio.pdf',
            'application/pdf',
            './uploads/test-relatorio.pdf',
            usuario.id_usuario
        );
        
        console.log(`✅ Importação criada com ID: ${importacao.id}`);
        console.log(`📊 Status: ${importacao.status}`);
        console.log(`📈 Total de linhas: ${importacao.total_linhas}`);

        console.log('\n🔍 Testando consulta de itens...');
        
        // 3. Testar consulta dos itens da importação
        const itens = await importacaoService.obterItensImportacao(importacao.id);
        console.log(`✅ ${itens.length} itens carregados`);

        if (itens.length > 0) {
            const itensPendentes = itens.filter((item: any) => item.status === 'PENDING');
            const itensComErro = itens.filter((item: any) => item.status === 'ERROR');
            
            console.log(`   📋 Pendentes: ${itensPendentes.length}`);
            console.log(`   ❌ Com erro: ${itensComErro.length}`);
        }

        console.log('\n🎯 Testando normalização...');
        
        // 4. Testar processo de normalização
        await importacaoService.processarNormalizacao(importacao.id);
        console.log(`✅ Normalização processada com sucesso!`);
        
        // Recarregar importação para ver estatísticas atualizadas
        const importacaoAtualizada = await importacaoService.obterImportacao(importacao.id);
        if (importacaoAtualizada) {
            console.log(`   📊 Total de linhas: ${importacaoAtualizada.total_linhas}`);
            console.log(`   ✅ Itens criados: ${importacaoAtualizada.criadas || 0}`);
            console.log(`   ⏸️  Itens ignorados: ${importacaoAtualizada.ignoradas || 0}`);
            console.log(`   ❌ Itens com erro: ${importacaoAtualizada.com_erro || 0}`);
        }

        console.log('\n📊 Verificando dados dos repositórios...');
        
        // 5. Verificar dados auxiliares
        const localRepo = new LocalRepository();
        const categoriaRepo = new CategoriaRepository();
        
        const locais = await localRepo.findAll();
        const categorias = await categoriaRepo.findAll();
        
        console.log(`✅ ${locais.length} locais cadastrados`);
        console.log(`✅ ${categorias.length} categorias cadastradas`);

        console.log('\n🎉 Teste completo finalizado com sucesso!');
        console.log('\n📋 Próximos passos recomendados:');
        console.log('1. Revisar itens com status ERROR na interface');
        console.log('2. Ajustar mapeamentos de categorias se necessário');
        console.log('3. Executar confirmação da importação quando pronto');

    } catch (error: any) {
        console.error('❌ Erro durante o teste:', error.message);
        console.error(error.stack);
    } finally {
        // Fechar conexão
        if (AppDataSource.isInitialized) {
            await AppDataSource.destroy();
        }
    }
}

/**
 * Cria um PDF de exemplo com dados simulados para teste
 */
async function criarPDFTeste(): Promise<Buffer> {
    // Dados simulados de exemplo no formato esperado
    const dadosSimulados = `
UNIVERSIDADE ESTADUAL DE GOIÁS
RELATÓRIO DE BENS PERMANENTES

LOCALIZAÇÃO: CAMPUS HENRIQUE SANTILLO - ANÁPOLIS

DESCRIÇÃO                           TOMBAMENTO    VALOR ATUAL    MARCA          ESTADO
COMPUTADOR DESKTOP DELL OPTIPLEX    123456        R$ 2.500,00    DELL          BOM
NOTEBOOK LENOVO THINKPAD            234567        R$ 3.200,00    LENOVO        ÓTIMO
IMPRESSORA MULTIFUNCIONAL HP        345678        R$ 800,00      HP            REGULAR
MONITOR LED 24 POLEGADAS            456789        R$ 450,00      SAMSUNG       BOM
MESA DE ESCRITÓRIO                  567890        R$ 350,00      NÃO INFORMADA BOM
CADEIRA ERGONÔMICA                  678901        R$ 280,00      NÃO INFORMADA REGULAR

TOTAL DE ITENS: 6
VALOR TOTAL: R$ 7.580,00
`;

    // Para fins de teste, simular um buffer de PDF básico
    // Em produção, você usaria uma biblioteca como PDFKit para gerar PDFs reais
    return Buffer.from(dadosSimulados, 'utf-8');
}

/**
 * Função auxiliar para criar dados de teste se necessário
 */
async function criarDadosIniciais() {
    console.log('🔧 Verificando dados iniciais...');
    
    const localRepo = new LocalRepository();
    const categoriaRepo = new CategoriaRepository();
    
    // Verificar se há locais
    const locais = await localRepo.findAll();
    if (locais.length === 0) {
        console.log('📍 Criando locais de exemplo...');
        
        await localRepo.create({
            cod_local: 1,
            nome_local: 'CAMPUS HENRIQUE SANTILLO - ANÁPOLIS',
            descricao: 'Campus principal da UEG em Anápolis',
            cod_setor: 1,
            ativo: true
        });
        
        await localRepo.create({
            cod_local: 2,
            nome_local: 'CAMPUS CORA CORALINA - GOIÁS',
            descricao: 'Campus da UEG na cidade de Goiás',
            cod_setor: 1,
            ativo: true
        });
    }
    
    // Verificar se há categorias
    const categorias = await categoriaRepo.findAll();
    if (categorias.length === 0) {
        console.log('📂 Criando categorias de exemplo...');
        
        await categoriaRepo.create({
            cod_categoria: 1,
            nome_categoria: 'EQUIPAMENTOS DE PROCESSAMENTO DE DADOS',
            descricao: 'Computadores, notebooks e equipamentos de TI',
            ativo: true
        });
        
        await categoriaRepo.create({
            cod_categoria: 2,
            nome_categoria: 'MOBILIÁRIO',
            descricao: 'Mesas, cadeiras e móveis em geral',
            ativo: true
        });
        
        await categoriaRepo.create({
            cod_categoria: 3,
            nome_categoria: 'EQUIPAMENTOS DE IMPRESSÃO',
            descricao: 'Impressoras e equipamentos de reprodução',
            ativo: true
        });
    }
}

// Executar teste se chamado diretamente
if (require.main === module) {
    testImportacaoCompleta()
        .catch(error => {
            console.error('❌ Erro fatal:', error);
            process.exit(1);
        });
}

export { testImportacaoCompleta, criarDadosIniciais };
