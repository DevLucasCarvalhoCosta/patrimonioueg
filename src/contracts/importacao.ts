export interface BemImportacaoDTO {
  numero_patrimonio: string;
  nome_bem: string;
  descricao?: string;
  marca?: string;
  modelo?: string;
  numero_serie?: string;
  valor_aquisicao?: number;
  data_aquisicao?: string; // YYYY-MM-DD
  estado_conservacao?: string; // novo|bom|regular|ruim|péssimo
  observacoes?: string;
  local: {
    nome_local: string;
    tipo_local?: string;
    descricao?: string;
    andar?: string;
    bloco?: string;
    setor: {
      nome_setor: string;
      descricao?: string;
      responsavel?: string;
    };
  };
  categoria: {
    nome_categoria: string;
    descricao?: string;
    codigo_categoria?: string;
  };
}

export interface ImportacaoLoteRequestDTO {
  bens: BemImportacaoDTO[];
  validacao_duplicatas?: boolean;
  auto_criar_relacionamentos?: boolean;
}
