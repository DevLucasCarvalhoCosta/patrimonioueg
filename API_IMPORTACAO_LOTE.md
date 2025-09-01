# API de Importação em Lote de Bens

Esta documentação descreve a nova API para importação em lote de bens patrimoniais, que substitui o sistema anterior de upload de PDF.

## Visão Geral

O novo sistema permite:
- ✅ Importação em lote de bens via JSON
- ✅ Auto-criação de relacionamentos (setores, locais, categorias)
- ✅ Validação prévia antes da persistência
- ✅ Controle de duplicatas
- ✅ Criação individual de bens com relacionamentos
- ❌ **Removido**: Upload e processamento de PDF
- ❌ **Removido**: Salvamento de arquivos no backend

## Fluxo de Importação

1. **Frontend**: Lê arquivo PDF/Excel localmente
2. **Frontend**: Extrai dados e formata em JSON
3. **Frontend**: Envia dados via API para validação (opcional)
4. **Backend**: Valida dados e retorna relatório
5. **Frontend**: Mostra preview e erros para usuário
6. **Frontend**: Envia dados para importação final
7. **Backend**: Cria relacionamentos automaticamente e persiste bens

## Endpoints

### 1. Validar Importação em Lote

**POST** `/api/importacao-lote/validar`

Valida os dados antes da importação, verificando duplicatas e relacionamentos.

**Headers:**
```
Authorization: Bearer <token>
Content-Type: application/json
```

**Body:**
```json
{
  "bens": [
    {
      "numero_patrimonio": "123456",
      "nome_bem": "Computador Desktop Dell",
      "descricao": "Computador para uso administrativo",
      "marca": "DELL",
      "modelo": "OptiPlex 3090",
      "numero_serie": "DLL123456",
      "valor_aquisicao": 2500.00,
      "data_aquisicao": "2024-01-15",
      "estado_conservacao": "novo",
      "observacoes": "Equipamento recém adquirido",
      "local": {
        "nome_local": "Sala de Informática 101",
        "tipo_local": "laboratório",
        "descricao": "Laboratório de informática",
        "andar": "1º andar",
        "bloco": "Bloco A",
        "setor": {
          "nome_setor": "Departamento de Informática",
          "descricao": "Setor de TI"
        }
      },
      "categoria": {
        "nome_categoria": "Equipamentos de Processamento de Dados",
        "descricao": "Equipamentos de informática",
        "codigo_categoria": "EPD001"
      }
    }
  ],
  "validacao_duplicatas": true
}
```

**Response:**
```json
{
  "message": "Validação concluída",
  "validacao": {
    "total_bens": 1,
    "validos": 1,
    "invalidos": 0,
    "duplicatas": 0,
    "itens": [
      {
        "index": 0,
        "numero_patrimonio": "123456",
        "valido": true,
        "erros": [],
        "avisos": [],
        "duplicata": false,
        "local_existe": false,
        "categoria_existe": false,
        "setor_existe": false
      }
    ],
    "relacionamentos_necessarios": {
      "categorias_criar": ["Equipamentos de Processamento de Dados"],
      "locais_criar": ["Sala de Informática 101"],
      "setores_criar": ["Departamento de Informática"]
    }
  }
}
```

### 2. Executar Importação em Lote

**POST** `/api/importacao-lote/executar`

Executa a importação dos bens, criando automaticamente os relacionamentos necessários.

**Body:** Mesmo formato do endpoint de validação, com parâmetros adicionais:
```json
{
  "bens": [...],
  "validacao_duplicatas": true,
  "auto_criar_relacionamentos": true
}
```

**Response:**
```json
{
  "message": "Importação em lote executada com sucesso",
  "resultado": {
    "total_processados": 1,
    "criados": 1,
    "ignorados": 0,
    "com_erro": 0,
    "setores_criados": 1,
    "locais_criados": 1,
    "categorias_criadas": 1,
    "detalhes": {
      "bens_criados": ["123456"],
      "bens_ignorados": [],
      "bens_com_erro": []
    }
  }
}
```

### 3. Criar Bem Individual

**POST** `/api/importacao-lote/bem`

Cria um bem individual com auto-criação de relacionamentos.

**Body:**
```json
{
  "numero_patrimonio": "123456",
  "nome_bem": "Computador Desktop Dell",
  "descricao": "Computador para uso administrativo",
  "marca": "DELL",
  "modelo": "OptiPlex 3090",
  "numero_serie": "DLL123456",
  "valor_aquisicao": 2500.00,
  "data_aquisicao": "2024-01-15",
  "estado_conservacao": "novo",
  "observacoes": "Equipamento recém adquirido",
  "local": {
    "nome_local": "Sala de Informática 101",
    "tipo_local": "laboratório",
    "descricao": "Laboratório de informática",
    "andar": "1º andar",
    "bloco": "Bloco A",
    "setor": {
      "nome_setor": "Departamento de Informática",
      "descricao": "Setor de TI"
    }
  },
  "categoria": {
    "nome_categoria": "Equipamentos de Processamento de Dados",
    "descricao": "Equipamentos de informática",
    "codigo_categoria": "EPD001"
  }
}
```

### 4. Criar/Atualizar Categoria

**POST** `/api/importacao-lote/categoria`

**Body:**
```json
{
  "nome_categoria": "Equipamentos de Processamento de Dados",
  "descricao": "Equipamentos utilizados para processamento de dados",
  "codigo_categoria": "EPD001"
}
```

### 5. Criar/Atualizar Local

**POST** `/api/importacao-lote/local`

**Body:**
```json
{
  "nome_local": "Sala de Informática 101",
  "tipo_local": "laboratório",
  "descricao": "Laboratório de informática para ensino",
  "andar": "1º andar",
  "bloco": "Bloco A",
  "setor": {
    "nome_setor": "Departamento de Informática",
    "descricao": "Setor responsável pela TI"
  }
}
```

### 6. Criar/Atualizar Setor

**POST** `/api/importacao-lote/setor`

**Body:**
```json
{
  "nome_setor": "Departamento de Informática",
  "descricao": "Setor responsável pela tecnologia da informação",
  "responsavel": "João Silva"
}
```

### 7. Estatísticas

**GET** `/api/importacao-lote/estatisticas`

**Response:**
```json
{
  "total_bens": 150,
  "por_categoria": [
    { "categoria": "Equipamentos de Processamento de Dados", "total": 45 },
    { "categoria": "Mobiliário", "total": 30 },
    { "categoria": "Equipamentos de Impressão", "total": 25 }
  ],
  "por_local": [
    { "local": "Laboratório de Informática 01", "total": 20 },
    { "local": "Secretaria Acadêmica", "total": 15 }
  ],
  "por_setor": [
    { "setor": "Departamento de Informática", "total": 65 },
    { "setor": "Administração", "total": 40 }
  ],
  "por_estado": [
    { "estado": "bom", "total": 80 },
    { "estado": "novo", "total": 45 },
    { "estado": "regular", "total": 25 }
  ]
}
```

## Estrutura de Dados

### BemImportacao
```typescript
interface BemImportacao {
  numero_patrimonio: string;           // Obrigatório
  nome_bem: string;                   // Obrigatório
  descricao?: string;
  marca?: string;
  modelo?: string;
  numero_serie?: string;
  valor_aquisicao?: number;
  data_aquisicao?: string;            // ISO date string
  estado_conservacao?: string;        // 'novo' | 'bom' | 'regular' | 'ruim' | 'péssimo'
  observacoes?: string;
  local: LocalImportacao;             // Obrigatório
  categoria: CategoriaImportacao;     // Obrigatório
}
```

### LocalImportacao
```typescript
interface LocalImportacao {
  nome_local: string;                 // Obrigatório
  tipo_local?: string;
  descricao?: string;
  andar?: string;
  bloco?: string;
  setor: SetorImportacao;             // Obrigatório
}
```

### CategoriaImportacao
```typescript
interface CategoriaImportacao {
  nome_categoria: string;             // Obrigatório
  descricao?: string;
  codigo_categoria?: string;
}
```

### SetorImportacao
```typescript
interface SetorImportacao {
  nome_setor: string;                 // Obrigatório
  descricao?: string;
  responsavel?: string;
}
```

## Códigos de Status HTTP

- **200** - Sucesso
- **201** - Criado com sucesso
- **400** - Dados inválidos
- **401** - Não autorizado
- **403** - Acesso negado (apenas admins)
- **404** - Recurso não encontrado
- **500** - Erro interno do servidor

## Exemplos de Uso com Frontend

### JavaScript/TypeScript

```javascript
// Validar dados antes de importar
const validarImportacao = async (bens) => {
  const response = await fetch('/api/importacao-lote/validar', {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${token}`,
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({
      bens,
      validacao_duplicatas: true
    })
  });
  
  return response.json();
};

// Executar importação
const executarImportacao = async (bens) => {
  const response = await fetch('/api/importacao-lote/executar', {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${token}`,
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({
      bens,
      validacao_duplicatas: true,
      auto_criar_relacionamentos: true
    })
  });
  
  return response.json();
};
```

## Vantagens do Novo Sistema

1. **Sem Salvamento de Arquivos**: PDFs são processados apenas no frontend
2. **Estrutura Flexível**: Permite importação de qualquer fonte de dados
3. **Auto-criação**: Cria automaticamente setores/locais/categorias que não existem
4. **Validação Prévia**: Valida dados antes de persistir
5. **Processamento em Lote**: Eficiente para grandes quantidades de bens
6. **Controle Granular**: Permite criação individual de cada tipo de entidade
7. **Feedback Detalhado**: Relatórios completos de sucesso/erro
8. **Estatísticas**: Endpoints para acompanhar o crescimento do patrimônio

## Migração dos Dados Existentes

Se houver dados antigos de importação no banco, eles serão automaticamente removidos pelas migrations. As tabelas relacionadas foram:

- `importacao_bem` - Removida
- `importacao_bem_item` - Removida

## Limitações e Considerações

- **Payload máximo**: 25MB (configurado no express)
- **Autorização**: Apenas usuários admin podem executar importações
- **Sem histórico**: Dados são processados diretamente (não há persistência de imports)
- **Frontend responsável**: Todo processamento de arquivo ocorre no frontend
- **Dependências removidas**: `pdf-parse` e `@types/pdf-parse` foram removidas

## Scripts de Teste

```bash
# Testar a nova funcionalidade de importação em lote
npm run test-importacao-lote

# Testar conectividade básica
curl -X GET http://localhost:3000/api/test/ping
```
