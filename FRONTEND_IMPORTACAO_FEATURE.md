# 📋 FRONTEND - FUNCIONALIDADE DE IMPORTAÇÃO DE BENS PDF

## 🎯 ESCOPO DA FUNCIONALIDADE
Implementar **APENAS** a funcionalidade de importação de relatórios PDF de bens permanentes da UEG. Esta é uma feature **adicional** ao sistema de patrimônio já existente.

## 🔗 INTEGRAÇÃO COM SISTEMA EXISTENTE
- **Reutilizar**: Autenticação, layout, componentes base já implementados
- **Adicionar**: Nova seção "Importação" no menu lateral
- **Resultado**: Bens importados aparecem na listagem geral existente

## 📡 API ENDPOINTS PARA IMPORTAÇÃO

### Upload e Controle
```
POST /api/importacao/upload          - Upload PDF
GET /api/importacao                  - Listar importações do usuário  
GET /api/importacao/:id              - Detalhes de uma importação
DELETE /api/importacao/:id           - Excluir importação
```

### Processamento
```
GET /api/importacao/:id/itens        - Itens extraídos do PDF
POST /api/importacao/:id/reprocessar - Reprocessar normalização
POST /api/importacao/:id/confirmar   - Confirmar e criar bens
POST /api/importacao/:id/cancelar    - Cancelar importação
```

### Dados Auxiliares (usar endpoints existentes)
```
GET /api/categorias                  - Para mapeamento
GET /api/locais                      - Para mapeamento
```

## 📱 NOVAS TELAS NECESSÁRIAS

### 1. 📋 LISTA DE IMPORTAÇÕES (`/bens/importacao`)
**Arquivo**: `src/pages/ImportacaoList.tsx`

```tsx
interface ImportacaoListProps {
  // Reutilizar layout da página de bens existente
}
```

**Conteúdo**:
- Header com título "Importações de PDF" + botão "Nova Importação"
- Cards de estatísticas: Total, Confirmadas, Pendentes, Com Erro
- Tabela de importações com colunas: Arquivo, Status, Data, Total Itens, Ações
- Botões: Ver Detalhes, Confirmar, Cancelar, Excluir

### 2. 📤 MODAL DE UPLOAD
**Arquivo**: `src/components/importacao/UploadPDFModal.tsx`

**Estados**:
- Drag & drop area para PDF
- Validação: apenas PDF, máx 10MB
- Progress bar durante upload
- Redirecionamento para detalhes após sucesso

### 3. 📊 DETALHES DA IMPORTAÇÃO (`/bens/importacao/:id`)
**Arquivo**: `src/pages/ImportacaoDetalhes.tsx`

**Layout com 3 Abas**:

#### Aba 1: Resumo
- Info do arquivo (nome, tamanho, data)
- Status atual com badge colorido
- Estatísticas: Total, Criados, Ignorados, Erros
- Ações principais: Confirmar, Cancelar, Reprocessar

#### Aba 2: Itens Extraídos  
- Tabela com itens do PDF
- Filtros por status: PENDING, READY, DUPLICATE, ERROR
- Colunas: Status, Descrição, Patrimônio, Valor, Local, Categoria, Erro
- Busca por descrição/patrimônio

#### Aba 3: Normalização
- **Seção Locais**: Lista de locais não mapeados + dropdown para mapear
- **Seção Categorias**: Lista de categorias não mapeadas + dropdown para mapear
- Botão "Aplicar Mapeamentos" + "Reprocessar"

## 🎨 COMPONENTES ESPECÍFICOS

### StatusBadge para Importação
```tsx
// src/components/importacao/StatusBadge.tsx
interface ImportacaoStatus {
  PARSED: 'bg-blue-100 text-blue-800';    // Pronto para revisão
  CONFIRMED: 'bg-green-100 text-green-800'; // Bens criados
  CANCELLED: 'bg-red-100 text-red-800';     // Cancelada
  FAILED: 'bg-orange-100 text-orange-800';  // Erro no processamento
}

interface ItemStatus {
  PENDING: 'bg-yellow-100 text-yellow-800';   // Aguardando normalização
  READY: 'bg-green-100 text-green-800';       // Pronto para criação
  DUPLICATE: 'bg-purple-100 text-purple-800'; // Patrimônio já existe
  ERROR: 'bg-red-100 text-red-800';           // Erro de validação
  CREATED: 'bg-blue-100 text-blue-800';       // Bem criado
}
```

### Tabela de Itens
```tsx
// src/components/importacao/ItensTable.tsx
const ItensTable = ({ itens, loading }) => {
  return (
    <Table>
      {/* Header */}
      <tbody>
        {itens.map(item => (
          <tr key={item.id} className={getRowStyle(item.status)}>
            <td><StatusBadge status={item.status} /></td>
            <td>
              <div className="font-medium">{item.descricao}</div>
              <div className="text-sm text-gray-500">{item.especie} • {item.classe}</div>
            </td>
            <td>
              {item.numero_patrimonio ? (
                <code className="px-2 py-1 bg-gray-100 rounded">{item.numero_patrimonio}</code>
              ) : (
                <span className="text-gray-400">-</span>
              )}
            </td>
            <td>{formatCurrency(item.valor_atual)}</td>
            <td><LocalBadge item={item} /></td>
            <td><CategoriaBadge item={item} /></td>
            <td><ErrorTooltip item={item} /></td>
          </tr>
        ))}
      </tbody>
    </Table>
  );
};
```

### Mapeamento de Locais/Categorias
```tsx
// src/components/importacao/MapeamentoSection.tsx
const MapeamentoSection = ({ tipo, naoMapeados, opcoes, onAplicar }) => {
  const [mapeamentos, setMapeamentos] = useState({});
  
  return (
    <div className="space-y-4">
      <h3>Mapear {tipo}s</h3>
      {naoMapeados.map(item => (
        <div key={item} className="flex items-center space-x-4 p-4 border rounded">
          <div className="flex-1">
            <strong>"{item}"</strong>
            <div className="text-sm text-gray-500">
              {getQuantidadeItens(item)} itens afetados
            </div>
          </div>
          <Select 
            placeholder={`Selecionar ${tipo.toLowerCase()}...`}
            value={mapeamentos[item]}
            onChange={(value) => setMapeamentos(prev => ({...prev, [item]: value}))}
          >
            {opcoes.map(opcao => (
              <Option key={opcao.id} value={opcao.id}>
                {opcao.nome}
              </Option>
            ))}
          </Select>
        </div>
      ))}
      <Button onClick={() => onAplicar(mapeamentos)}>
        Aplicar Mapeamentos
      </Button>
    </div>
  );
};
```

## 🎪 FLUXO DE USUÁRIO SIMPLIFICADO

### Passo 1: Acesso
- Menu lateral: "Bens" → "Importações"
- Página lista importações existentes
- Botão "Nova Importação" abre modal

### Passo 2: Upload
- Modal com drag & drop para PDF
- Validação automática (tipo, tamanho)
- Upload + processamento com progress
- Redirecionamento para detalhes

### Passo 3: Revisão
- Aba "Itens": Tabela com dados extraídos
- Filtros por status para ver problemas
- Identificação visual de erros/duplicatas

### Passo 4: Normalização  
- Aba "Normalização": Mapear locais e categorias
- Dropdowns com opções existentes
- Botão "Reprocessar" atualiza status dos itens

### Passo 5: Confirmação
- Quando todos itens READY → Botão "Confirmar" ativo
- Modal final com resumo e warnings
- Confirmação cria bens na tabela principal

## 🔧 ESTADOS E TIPOS TYPESCRIPT

```typescript
// Tipos principais
interface ImportacaoBem {
  id: string;
  arquivo_nome: string;
  status: 'PARSED' | 'CONFIRMED' | 'CANCELLED' | 'FAILED';
  total_linhas: number;
  criadas: number;
  ignoradas: number;
  com_erro: number;
  created_at: string;
  usuario: {
    nome: string;
    email: string;
  };
}

interface ImportacaoBemItem {
  id: string;
  row_index: number;
  
  // Dados do PDF
  local_nome: string;
  descricao: string;
  numero_patrimonio: string;
  valor_atual?: number;
  
  // Mapeamentos
  cod_categoria?: number;
  cod_local?: number;
  
  // Status
  status: 'PENDING' | 'READY' | 'DUPLICATE' | 'ERROR' | 'CREATED';
  mensagem_erro?: string;
}

// Hook personalizado
const useImportacao = (id?: string) => {
  const [importacao, setImportacao] = useState<ImportacaoBem | null>(null);
  const [itens, setItens] = useState<ImportacaoBemItem[]>([]);
  const [loading, setLoading] = useState(false);
  
  const uploadPDF = async (file: File) => { /* ... */ };
  const confirmarImportacao = async () => { /* ... */ };
  const reprocessar = async () => { /* ... */ };
  
  return { importacao, itens, loading, uploadPDF, confirmarImportacao, reprocessar };
};
```

## 📦 ARQUIVOS A CRIAR

```
src/
  pages/
    ImportacaoList.tsx           - Lista de importações
    ImportacaoDetalhes.tsx       - Detalhes com abas
  
  components/importacao/
    UploadPDFModal.tsx          - Modal de upload
    StatusBadge.tsx             - Badge de status
    ItensTable.tsx              - Tabela de itens
    MapeamentoSection.tsx       - Seção de normalização
    ConfirmarModal.tsx          - Modal de confirmação
    
  hooks/
    useImportacao.ts            - Hook para API calls
    
  types/
    importacao.ts               - Tipos TypeScript
```

## 🎯 PONTOS DE INTEGRAÇÃO

1. **Menu Lateral**: Adicionar item "Importações" em "Bens"
2. **Rotas**: Adicionar `/bens/importacao/*` no router
3. **API Client**: Adicionar métodos de importação no service existente
4. **Notifications**: Usar sistema de toast já implementado

---

**🎉 Este prompt foca EXCLUSIVAMENTE na funcionalidade de importação, assumindo que o resto do sistema (autenticação, layout, componentes base) já está implementado!**
