import pdfParse from 'pdf-parse';
import { ImportacaoBemItem, ImportacaoBemItemStatus } from '../entities/ImportacaoBemItem';

export interface PDFParseResult {
    localNome: string;
    items: Omit<ImportacaoBemItem, 'id' | 'importacao_id' | 'importacao' | 'created_at' | 'updated_at'>[];
    totalLinhas: number;
    erros: string[];
    // opcional: texto bruto para depuração (não persistido)
    rawText?: string;
}

export class PDFParserService {
    
    /**
     * Parse do PDF de relatório de bens permanentes
     */
    async parsePDF(pdfBuffer: Buffer): Promise<PDFParseResult> {
        try {
            const data = await pdfParse(pdfBuffer);
            const text = data.text;
            const parsed = this.extractDataFromText(text);
            // Incluir rawText apenas para chamadas de teste
            return { ...parsed, rawText: text };
        } catch (error: any) {
            throw new Error(`Erro ao processar PDF: ${error.message}`);
        }
    }

    /**
     * Extrai dados estruturados do texto do PDF
     */
    private extractDataFromText(text: string): PDFParseResult {
        const rawLines = text.split('\n').map(line => line.trim());
        const lines = rawLines.filter(line => line.length > 0);
        const items: Omit<ImportacaoBemItem, 'id' | 'importacao_id' | 'importacao' | 'created_at' | 'updated_at'>[] = [];
        const erros: string[] = [];

        let localNome = '';
        let currentIndex = 0;
        let inTableSection = false;
        let currentSection = '';
        let multiLineHeaderMode = false; // quando o cabeçalho vem quebrado em várias linhas

        for (let i = 0; i < lines.length; i++) {
            const line = lines[i];

            // 1) Localização em uma ou duas linhas (ex: "LOCALIZAÇÃO:" + próxima linha)
            if (!localNome) {
                if (this.isLocationLine(line)) {
                    const extracted = this.extractLocationName(line);
                    if (extracted) {
                        localNome = extracted;
                        currentSection = localNome;
                        inTableSection = false;
                        continue;
                    }
                }
                if (/^LOCALIZAÇÃO[:]?$/i.test(line)) {
                    const next = lines[i + 1]?.trim();
                    if (next) {
                        localNome = next;
                        currentSection = localNome;
                        inTableSection = false;
                        i++; // consumir a próxima linha
                        continue;
                    }
                }
            }

            // 2) Detectar início de cabeçalho da tabela
            if (this.isTableHeaderLine(line)) {
                inTableSection = true;
                multiLineHeaderMode = false;
                continue;
            }

            // 3) Detectar cabeçalho distribuído em várias linhas (ex: DESCRIÇÃO / VALOR / ATUAL ...)
            if (!inTableSection && this.looksLikeMultiLineHeader(lines, i)) {
                inTableSection = true;
                multiLineHeaderMode = true;
                // pular as linhas de cabeçalho detectadas
                const skip = this.countMultiLineHeaderSpan(lines, i);
                i += (skip - 1);
                continue;
            }

            // 4) Processar dados
            if (inTableSection) {
                if (!multiLineHeaderMode) {
                    // Modo antigo: cada item em uma linha
                    if (this.isDataLine(line)) {
                        try {
                            const item = this.parseTableDataLine(line, currentIndex++, currentSection);
                            if (item) items.push(item);
                        } catch (error: any) {
                            erros.push(`Linha ${i + 1}: ${error.message}`);
                        }
                    }
                    if (this.isEndOfTableSection(line)) {
                        inTableSection = false;
                    }
                } else {
                    // Novo modo: itens em blocos de múltiplas linhas
                    // Ignorar sub-cabeçalhos residuais como "TOMBAMENTO" / "N. SÉRIE"
                    if (this.isResidualHeaderWord(line)) {
                        continue;
                    }

                    // Detectar início de uma descrição
                    if (this.looksLikeDescriptionStart(line)) {
                        const block: string[] = [line];

                        // Coletar linhas até detectar começo de um próximo item ou fim da seção
                        let j = i + 1;
                        for (; j < lines.length; j++) {
                            const l = lines[j];
                            if (this.isEndOfTableSection(l)) break;
                            // Se a próxima linha parece um novo início de descrição e já temos sinais de item atual, parar
                            if (this.looksLikeDescriptionStart(l) && this.blockHasCoreSignals(block)) {
                                break;
                            }
                            // Evitar incluir linhas que são claramente cabeçalho quebrado
                            if (this.isResidualHeaderWord(l)) {
                                continue;
                            }
                            block.push(l);
                        }

                        try {
                            const item = this.parseItemBlock(block, currentIndex++, currentSection);
                            if (item) items.push(item);
                        } catch (error: any) {
                            erros.push(`Bloco iniciando na linha ${i + 1}: ${error.message}`);
                        }

                        i = j - 1; // avançar até o ponto onde paramos
                        continue;
                    }

                    // Se uma linha aleatória aparecer que não seja descrição nem rodapé, pode fazer parte do bloco anterior (ignorar)
                }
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

    // Cabeçalho composto por várias linhas curtas consecutivas (ex: VALOR / ATUAL / ESPÉCIE ...)
    private looksLikeMultiLineHeader(lines: string[], start: number): boolean {
        const windowSize = 12; // olhar para frente algumas linhas
        let count = 0;
        for (let i = start; i < Math.min(lines.length, start + windowSize); i++) {
            if (this.isResidualHeaderWord(lines[i])) count++;
        }
        return count >= 6; // achou várias palavras de cabeçalho
    }

    private countMultiLineHeaderSpan(lines: string[], start: number): number {
        let span = 0;
        for (let i = start; i < lines.length; i++) {
            if (this.isResidualHeaderWord(lines[i])) span++; else break;
        }
        return Math.max(span, 0);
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

    private isResidualHeaderWord(line: string): boolean {
        const words = [
            'DESCRIÇÃO','VALOR','ATUAL','ESPÉCIE','TOMBAMENTO','ANTERIOR','CLASSE','AQUISIÇÃO','MARCA','ESTADO','CONSERVAÇÃO','N. SÉRIE','Nº SÉRIE'
        ];
        const up = line.toUpperCase();
        return words.includes(up);
    }

    private looksLikeDescriptionStart(line: string): boolean {
        const up = line.toUpperCase();
        // Não começa com padrões de valor/numéricos/headers
        if (this.isResidualHeaderWord(line)) return false;
        if (/^R\$\s*[\d.,]+$/.test(line)) return false;
        if (/^\d{6,}$/.test(line)) return false;
        if (this.isEndOfTableSection(line)) return false;
        // Descrição costuma ser linha com letras, possivelmente vírgulas e espaços
        return /[A-ZÁÀÂÃÉÊÍÓÔÕÚÇ]/i.test(up);
    }

    private blockHasCoreSignals(block: string[]): boolean {
        // Um bloco já parece conter dados quando encontramos ao menos um valor monetário
        // ou um número de patrimônio longo
        return block.some(l => /^R\$\s*[\d.,]+$/.test(l)) || block.some(l => /\b\d{6,}\b/.test(l));
    }

    private parseItemBlock(
        block: string[],
        rowIndex: number,
        localNome: string
    ): Omit<ImportacaoBemItem, 'id' | 'importacao_id' | 'importacao' | 'created_at' | 'updated_at'> | null {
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

        const textoAcumulado: string[] = [];
        const especieOuClasse: string[] = [];

        // A primeira linha que não é número nem valor nem header é a descrição
        for (let i = 0; i < block.length; i++) {
            const line = block[i].trim();
            if (!line) continue;

            if (!data.descricao && this.looksLikeDescriptionStart(line)) {
                // juntar até encontrar um sinal forte de que outros campos começaram
                const descParts: string[] = [line];
                let j = i + 1;
                for (; j < block.length; j++) {
                    const l = block[j].trim();
                    if (!l || this.isResidualHeaderWord(l) || /^R\$\s*[\d.,]+$/.test(l) || /\b\d{6,}\b/.test(l)) break;
                    // Evitar absorver linhas que parecem claramente classe (muito longas com vírgulas)
                    if (/[,]/.test(l) && l.length > 25) break;
                    descParts.push(l);
                }
                data.descricao = this.cleanDescription(descParts.join(' '));
                i = j - 1;
                continue;
            }

            // Valor monetário
            if (/^R\$\s*[\d.,]+$/.test(line)) {
                if (!data.valor_atual) {
                    data.valor_atual_raw = line;
                    data.valor_atual = this.parseMonetaryValue(line);
                } else if (!data.valor_aquisicao) {
                    data.valor_aquisicao_raw = line;
                    data.valor_aquisicao = this.parseMonetaryValue(line);
                }
                continue;
            }

            // Números longos => patrimônio e série
            if (/^\d{6,}$/.test(line)) {
                if (!data.numero_patrimonio) data.numero_patrimonio = line;
                else if (!data.numero_serie) data.numero_serie = line;
                continue;
            }

            // Marca
            if (line.toUpperCase().includes('MARCA')) {
                data.marca = line.toUpperCase().includes('NÃO INFORMADA') ? 'NÃO INFORMADA' : line.replace(/MARCA[:\s]*/i, '').trim();
                continue;
            }

            // Estado
            const estadoMatch = line.match(/\b(BOM|REGULAR|RUIM|NOVO|ÓTIMO|PÉSSIMO)\b/i);
            if (estadoMatch) {
                data.estado_conservacao = estadoMatch[1].toUpperCase();
                continue;
            }

            // Classe (frases longas com vírgulas costumam ser classe)
            if (!data.classe && /[,]/.test(line) && line.length > 20) {
                data.classe = line.replace(/\s+/g, ' ').trim();
                continue;
            }

            // Espécie: palavras ou frases curtas (ex: RÉGUA, CÂMARA FRIA, AR CONDICIONADO)
            if (!data.especie && /[A-ZÁÀÂÃÉÊÍÓÔÕÚÇ]/i.test(line) && line.length <= 30) {
                especieOuClasse.push(line);
                continue;
            }

            textoAcumulado.push(line);
        }

        if (!data.especie && especieOuClasse.length) {
            data.especie = especieOuClasse.join(' ').replace(/\s+/g, ' ').trim();
        }

        // Se não veio valor de aquisição, usar o atual
        if (!data.valor_aquisicao && data.valor_atual) {
            data.valor_aquisicao = data.valor_atual;
            data.valor_aquisicao_raw = data.valor_atual_raw;
        }

        // Inferir classe a partir da descrição se ainda faltou
        if (!data.classe && data.descricao) {
            data.classe = this.inferClassFromDescription(data.descricao);
        }

        // Validação mínima
        if (!data.numero_patrimonio && !data.descricao) {
            return null;
        }

        return data;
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
