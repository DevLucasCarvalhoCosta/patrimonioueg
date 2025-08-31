import pdfParse from 'pdf-parse';
import { ImportacaoBemItem, ImportacaoBemItemStatus } from '../entities/ImportacaoBemItem';

export interface PDFParseResult {
    localNome: string;
    items: Omit<ImportacaoBemItem, 'id' | 'importacao_id' | 'importacao' | 'created_at' | 'updated_at'>[];
    totalLinhas: number;
    erros: string[];
}

export class PDFParserService {
    
    /**
     * Parse do PDF de relatório de bens permanentes
     */
    async parsePDF(pdfBuffer: Buffer): Promise<PDFParseResult> {
        try {
            const data = await pdfParse(pdfBuffer);
            const text = data.text;
            
            return this.extractDataFromText(text);
        } catch (error: any) {
            throw new Error(`Erro ao processar PDF: ${error.message}`);
        }
    }

    /**
     * Extrai dados estruturados do texto do PDF
     */
    private extractDataFromText(text: string): PDFParseResult {
        const lines = text.split('\n').map(line => line.trim()).filter(line => line.length > 0);
        const items: Omit<ImportacaoBemItem, 'id' | 'importacao_id' | 'importacao' | 'created_at' | 'updated_at'>[] = [];
        const erros: string[] = [];
        
        let localNome = '';
        let currentIndex = 0;
        let inTableSection = false;
        let currentSection = '';
        
        for (let i = 0; i < lines.length; i++) {
            const line = lines[i];
            
            // Identificar cabeçalhos de seção
            if (this.isLocationLine(line)) {
                localNome = this.extractLocationName(line);
                inTableSection = false;
                currentSection = localNome;
                continue;
            }
            
            // Identificar início de tabela de dados
            if (this.isTableHeaderLine(line)) {
                inTableSection = true;
                continue;
            }
            
            // Processar linhas de dados dentro da seção de tabela
            if (inTableSection && this.isDataLine(line)) {
                try {
                    const item = this.parseTableDataLine(line, currentIndex++, currentSection);
                    if (item) {
                        items.push(item);
                    }
                } catch (error: any) {
                    erros.push(`Linha ${i + 1}: ${error.message}`);
                }
            }
            
            // Detectar fim da seção de tabela
            if (inTableSection && this.isEndOfTableSection(line)) {
                inTableSection = false;
            }
        }

        if (!localNome) {
            // Se não encontrou localização no cabeçalho, tentar inferir do contexto
            localNome = this.inferLocationFromContext(text);
        }

        return {
            localNome: localNome || 'Localização não identificada',
            items,
            totalLinhas: items.length,
            erros
        };
    }

    /**
     * Identifica se a linha contém informação de localização/setor
     */
    private isLocationLine(line: string): boolean {
        const patterns = [
            /LOCALIZAÇÃO[:]\s*(.+)/i,
            /LOCAL[:]\s*(.+)/i,
            /SETOR[:]\s*(.+)/i,
            /LOCALIZAÇÃO\s+(.+)/i,
            /UNIDADE[:]\s*(.+)/i,
            /DEPARTAMENTO[:]\s*(.+)/i
        ];
        
        return patterns.some(pattern => pattern.test(line));
    }

    /**
     * Extrai o nome da localização da linha
     */
    private extractLocationName(line: string): string {
        const patterns = [
            /(?:LOCALIZAÇÃO|LOCAL|SETOR|UNIDADE|DEPARTAMENTO)[:]\s*(.+)/i,
            /(?:LOCALIZAÇÃO|LOCAL|SETOR|UNIDADE|DEPARTAMENTO)\s+(.+)/i
        ];
        
        for (const pattern of patterns) {
            const match = line.match(pattern);
            if (match) {
                return match[1].trim();
            }
        }
        
        return '';
    }

    /**
     * Identifica cabeçalho de tabela de dados
     */
    private isTableHeaderLine(line: string): boolean {
        const headerKeywords = [
            'DESCRIÇÃO', 'TOMBAMENTO', 'PATRIMÔNIO', 'SÉRIE', 'MARCA', 
            'ESTADO', 'CONSERVAÇÃO', 'VALOR', 'ESPÉCIE', 'CLASSE'
        ];
        
        const upperLine = line.toUpperCase();
        const matchCount = headerKeywords.filter(keyword => upperLine.includes(keyword)).length;
        
        return matchCount >= 3; // Se tem pelo menos 3 palavras-chave, provavelmente é cabeçalho
    }

    /**
     * Identifica se é uma linha de dados (não cabeçalho, não vazia, tem padrões de dados)
     */
    private isDataLine(line: string): boolean {
        // Padrões que indicam linha de dados:
        const patterns = [
            /\d{4,}/, // Número de patrimônio (4+ dígitos)
            /R\$\s*[\d.,]+/, // Valor monetário
            /\b(BOM|REGULAR|RUIM|NOVO|ÓTIMO)\b/i, // Estado de conservação
            /(COMPUTADOR|NOTEBOOK|EQUIPAMENTO|IMPRESSORA|MONITOR|MESA|CADEIRA|ARMÁRIO)/i // Equipamentos
        ];
        
        return patterns.some(pattern => pattern.test(line)) && 
               !this.isTableHeaderLine(line) &&
               !this.isLocationLine(line);
    }

    /**
     * Identifica fim da seção de tabela
     */
    private isEndOfTableSection(line: string): boolean {
        const endPatterns = [
            /TOTAL/i,
            /SUBTOTAL/i,
            /RESUMO/i,
            /^[-=]+$/, // Linha de separação
            /PÁGINA/i,
            /FOLHA/i
        ];
        
        return endPatterns.some(pattern => pattern.test(line));
    }

    /**
     * Faz parse de uma linha de dados tabulares
     */
    private parseTableDataLine(
        line: string, 
        rowIndex: number, 
        localNome: string
    ): Omit<ImportacaoBemItem, 'id' | 'importacao_id' | 'importacao' | 'created_at' | 'updated_at'> | null {
        
        // Dividir linha por separadores comuns (tabs, múltiplos espaços, pipes)
        const parts = this.splitDataLine(line);
        
        const data = {
            row_index: rowIndex,
            local_nome: localNome,
            descricao: '',
            especie: '',
            classe: '',
            numero_patrimonio: '',
            numero_serie: '',
            marca: '',
            estado_conservacao: '',
            valor_atual_raw: '',
            valor_aquisicao_raw: '',
            valor_atual: undefined as number | undefined,
            valor_aquisicao: undefined as number | undefined,
            cod_categoria: undefined as number | undefined,
            cod_local: undefined as number | undefined,
            status: 'PENDING' as ImportacaoBemItemStatus,
            mensagem_erro: undefined as string | undefined
        };

        try {
            // Estratégia: buscar padrões específicos na linha completa
            
            // 1. Número de patrimônio (geralmente 4-8 dígitos)
            const patrimonioMatch = line.match(/\b(\d{4,8})\b/);
            if (patrimonioMatch) {
                data.numero_patrimonio = patrimonioMatch[1];
            }

            // 2. Valores monetários (podem aparecer múltiplos)
            const valoresRegex = /R\$\s*([\d.,]+)/g;
            const valoresMatch = Array.from(line.matchAll(valoresRegex));
            if (valoresMatch.length > 0) {
                data.valor_atual_raw = valoresMatch[0][0];
                data.valor_atual = this.parseMonetaryValue(valoresMatch[0][0]);
                
                if (valoresMatch.length > 1) {
                    data.valor_aquisicao_raw = valoresMatch[1][0];
                    data.valor_aquisicao = this.parseMonetaryValue(valoresMatch[1][0]);
                } else {
                    // Se só tem um valor, considerar como valor de aquisição
                    data.valor_aquisicao_raw = data.valor_atual_raw;
                    data.valor_aquisicao = data.valor_atual;
                }
            }

            // 3. Descrição/Nome do bem (palavras-chave de equipamentos)
            const descricaoPatterns = [
                /(COMPUTADOR[^R$]*)/i,
                /(NOTEBOOK[^R$]*)/i,
                /(IMPRESSORA[^R$]*)/i,
                /(MONITOR[^R$]*)/i,
                /(EQUIPAMENTO[^R$]*)/i,
                /(MESA[^R$]*)/i,
                /(CADEIRA[^R$]*)/i,
                /(ARMÁRIO[^R$]*)/i,
                /([A-ZÁÀÂÃÉÊÍÓÔÕÚÇ\s]+(?:COMPUTADOR|NOTEBOOK|IMPRESSORA|MONITOR|EQUIPAMENTO|MESA|CADEIRA|ARMÁRIO)[A-ZÁÀÂÃÉÊÍÓÔÕÚÇ\s]*)/i
            ];
            
            for (const pattern of descricaoPatterns) {
                const match = line.match(pattern);
                if (match) {
                    data.descricao = this.cleanDescription(match[1]);
                    break;
                }
            }

            // 4. Marca (padrão: MARCA ou após descrição)
            const marcaPatterns = [
                /MARCA[\s:]*([A-Za-z0-9\s]+?)(?:\s|$|R\$)/i,
                /\b([A-Z]{2,})\s+(?:COMPUTADOR|NOTEBOOK|IMPRESSORA|MONITOR)/i,
                /(?:MARCA\s+)?([A-Z][A-Za-z]+)\s*$/
            ];
            
            for (const pattern of marcaPatterns) {
                const match = line.match(pattern);
                if (match && !match[1].includes('NÃO INFORMADA')) {
                    data.marca = match[1].trim();
                    break;
                }
            }
            
            if (line.toUpperCase().includes('MARCA NÃO INFORMADA')) {
                data.marca = 'NÃO INFORMADA';
            }

            // 5. Estado de conservação
            const estadoMatch = line.match(/\b(BOM|REGULAR|RUIM|NOVO|ÓTIMO|PÉSSIMO)\b/i);
            if (estadoMatch) {
                data.estado_conservacao = estadoMatch[1].toUpperCase();
            }

            // 6. Número de série
            const seriePatterns = [
                /(?:SÉRIE|S\/N|SN|SERIAL)[\s:]*([A-Za-z0-9\-_]+)/i,
                /N[\.\s]*SÉRIE[\s:]*([A-Za-z0-9\-_]+)/i
            ];
            
            for (const pattern of seriePatterns) {
                const match = line.match(pattern);
                if (match) {
                    data.numero_serie = match[1].trim();
                    break;
                }
            }

            // 7. Espécie (pode estar junto com descrição)
            if (data.descricao) {
                data.especie = this.extractSpeciesFromDescription(data.descricao);
            }

            // 8. Classe (inferir a partir da descrição/espécie)
            data.classe = this.inferClassFromDescription(data.descricao || '');

            // Validação básica: deve ter pelo menos número de patrimônio OU descrição válida
            if (!data.numero_patrimonio && !data.descricao) {
                return null;
            }

            return data;
            
        } catch (error: any) {
            throw new Error(`Erro ao processar item: ${error.message}`);
        }
    }

    /**
     * Divide linha de dados por separadores comuns
     */
    private splitDataLine(line: string): string[] {
        // Tentar diferentes separadores
        if (line.includes('\t')) {
            return line.split('\t').map(s => s.trim());
        }
        if (line.includes('|')) {
            return line.split('|').map(s => s.trim());
        }
        // Dividir por 2+ espaços consecutivos
        return line.split(/\s{2,}/).map(s => s.trim());
    }

    /**
     * Limpa descrição removendo ruídos
     */
    private cleanDescription(desc: string): string {
        return desc
            .replace(/\s+/g, ' ')
            .replace(/\d+$/, '') // Remove números no final
            .replace(/R\$.*$/, '') // Remove valores no final
            .trim();
    }

    /**
     * Extrai espécie da descrição
     */
    private extractSpeciesFromDescription(descricao: string): string {
        const desc = descricao.toUpperCase();
        
        if (desc.includes('DESKTOP') || desc.includes('PC')) return 'DESKTOP';
        if (desc.includes('NOTEBOOK') || desc.includes('LAPTOP')) return 'NOTEBOOK';
        if (desc.includes('IMPRESSORA')) return 'IMPRESSORA';
        if (desc.includes('MONITOR')) return 'MONITOR';
        if (desc.includes('MESA')) return 'MESA';
        if (desc.includes('CADEIRA')) return 'CADEIRA';
        if (desc.includes('ARMÁRIO')) return 'ARMÁRIO';
        if (desc.includes('EQUIPAMENTO')) return 'EQUIPAMENTO';
        
        return 'OUTROS';
    }

    /**
     * Tenta inferir localização do contexto quando não encontrada no cabeçalho
     */
    private inferLocationFromContext(text: string): string {
        const locationPatterns = [
            /(?:CAMPUS|UNIDADE)\s+([A-ZÁÀÂÃÉÊÍÓÔÕÚÇ\s]+)/i,
            /RELATÓRIO.*?([A-ZÁÀÂÃÉÊÍÓÔÕÚÇ\s]{10,})/i,
            /UNIVERSIDADE.*?([A-ZÁÀÂÃÉÊÍÓÔÕÚÇ\s]+)/i
        ];
        
        for (const pattern of locationPatterns) {
            const match = text.match(pattern);
            if (match) {
                return match[1].trim().substring(0, 100); // Limitar tamanho
            }
        }
        
        return '';
    }

    /**
     * Converte valor monetário em string para number
     */
    private parseMonetaryValue(valorStr: string): number | undefined {
        try {
            // Remove "R$", espaços e caracteres especiais
            const cleanValue = valorStr
                .replace(/R\$\s*/g, '')
                .replace(/[^\d.,]/g, '') // Manter apenas dígitos, pontos e vírgulas
                .replace(/\.(?=\d{3})/g, '') // Remove pontos de milhares (antes de 3 dígitos)
                .replace(',', '.'); // Substitui vírgula decimal por ponto
                
            const valor = parseFloat(cleanValue);
            return isNaN(valor) ? undefined : valor;
        } catch {
            return undefined;
        }
    }

    /**
     * Infere a classe/categoria a partir da descrição
     */
    private inferClassFromDescription(descricao: string): string {
        const desc = descricao.toUpperCase();
        
        // Mapeamento de palavras-chave para classes
        const mappings = {
            'EQUIPAMENTOS DE PROCESSAMENTO DE DADOS': [
                'COMPUTADOR', 'NOTEBOOK', 'PC', 'DESKTOP', 'CPU', 'PROCESSADOR'
            ],
            'EQUIPAMENTOS DE IMPRESSÃO': [
                'IMPRESSORA', 'SCANNER', 'MULTIFUNCIONAL', 'COPIADORA'
            ],
            'EQUIPAMENTOS DE VÍDEO': [
                'MONITOR', 'DISPLAY', 'TELA', 'TELEVISOR', 'TV', 'PROJETOR'
            ],
            'EQUIPAMENTOS DE ÁUDIO': [
                'CAIXA DE SOM', 'MICROFONE', 'ALTO-FALANTE', 'HEADSET'
            ],
            'MOBILIÁRIO': [
                'MESA', 'CADEIRA', 'ARMÁRIO', 'ESTANTE', 'ARQUIVO', 'GAVETEIRO'
            ],
            'EQUIPAMENTOS DE REFRIGERAÇÃO': [
                'AR CONDICIONADO', 'VENTILADOR', 'CLIMATIZADOR', 'GELADEIRA'
            ],
            'EQUIPAMENTOS DE SEGURANÇA': [
                'CÂMERA', 'ALARME', 'COFRE', 'EXTINTOR'
            ]
        };

        for (const [classe, keywords] of Object.entries(mappings)) {
            if (keywords.some(keyword => desc.includes(keyword))) {
                return classe;
            }
        }
        
        return 'OUTROS EQUIPAMENTOS';
    }
}
