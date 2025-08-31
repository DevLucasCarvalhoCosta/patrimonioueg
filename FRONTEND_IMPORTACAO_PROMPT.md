# 📋 PROMPT PARA FRONTEND - SISTEMA DE IMPORTAÇÃO DE BENS VIA PDF

## 🎯 OBJETIVO GERAL
Criar interface completa para importação de relatórios PDF de bens permanentes da Universidade Estadual de Goiás (UEG). O sistema deve permitir upload, visualização, normalização e confirmação de dados antes da inserção final na tabela `bem`.

## 🏗️ ARQUITETURA DO SISTEMA

### 📊 FLUXO DE DADOS
```
1. PDF Upload → importacao_bem (metadados)
2. Parsing → importacao_bem_item (dados temporários) 
3. Normalização → Mapeamento categorias/locais
4. Confirmação → bem (dados permanentes)
```

### 🗄️ ESTRUTURA DE TABELAS
- **`importacao_bem`** - Controle de importações (arquivo, status, estatísticas)
- **`importacao_bem_item`** - Itens extraídos do PDF (dados temporários para revisão)
- **`bem`** - Tabela final onde ficam TODOS os bens (importados + cadastrados manualmente)

## 🔗 API ENDPOINTS DISPONÍVEIS

### 📤 Upload e Listagem
```
POST /api/importacao/upload - Upload PDF (multipart/form-data)
GET /api/importacao - Listar importações do usuário
GET /api/importacao/:id - Detalhes de uma importação
GET /api/importacao-estatisticas - Estatísticas gerais
```

### 📋 Gerenciamento de Itens
```
GET /api/importacao/:id/itens - Listar itens da importação
POST /api/importacao/:id/reprocessar - Reprocessar normalização
```

### ✅ Confirmação e Controle
```
POST /api/importacao/:id/confirmar - Confirmar e criar bens
POST /api/importacao/:id/cancelar - Cancelar importação
DELETE /api/importacao/:id - Excluir importação
```

### 🔍 Dados Auxiliares
```
GET /api/categorias - Listar categorias para mapeamento
GET /api/locais - Listar locais para mapeamento
```

## 📱 INTERFACES DO FRONTEND NECESSÁRIAS

### 🏠 1. PÁGINA PRINCIPAL - LISTA DE IMPORTAÇÕES
**Componente**: `ImportacaoList.tsx`

**Funcionalidades**:
- Tabela com colunas: Nome Arquivo, Status, Data Upload, Total Itens, Ações
- Filtros por status: PARSED, CONFIRMED, CANCELLED, FAILED
- Botões de ação: Visualizar, Confirmar, Cancelar, Excluir
- Badge coloridos para status
- Estatísticas resumidas no topo

**Estados de Status**:
- 🔄 PARSED (Azul) - Pronto para revisão
- ✅ CONFIRMED (Verde) - Bens criados com sucesso
- ❌ CANCELLED (Vermelho) - Importação cancelada
- ⚠️ FAILED (Laranja) - Erro no processamento

### 📤 2. MODAL DE UPLOAD
**Componente**: `UploadPDFModal.tsx`

**Funcionalidades**:
- Drag & drop para arquivos PDF
- Validação: apenas PDFs, tamanho máximo
- Progress bar durante upload
- Preview do arquivo selecionado
- Botão "Processar PDF"

**Estados**:
- Seleção de arquivo
- Upload em progresso
- Processamento do PDF
- Sucesso ou erro

### 📊 3. PÁGINA DE DETALHES DA IMPORTAÇÃO
**Componente**: `ImportacaoDetalhes.tsx`

**Layout em Abas**:

#### 📋 ABA 1: INFORMAÇÕES GERAIS
- Nome do arquivo, data upload, usuário
- Status atual com badge
- Estatísticas: Total linhas, Criadas, Ignoradas, Com erro
- Botões de ação principais

#### 🔍 ABA 2: ITENS EXTRAÍDOS
**Componente**: `ItensImportacao.tsx`

**Tabela com Colunas**:
- Status (badge colorido)
- Descrição do bem
- Nº Patrimônio
- Valor Atual
- Local Identificado
- Categoria Mapeada
- Mensagem de Erro (se houver)

**Filtros por Status**:
- 🟡 PENDING - Aguardando normalização
- 🟢 READY - Pronto para criação
- 🔴 DUPLICATE - Patrimônio já existe
- ❌ ERROR - Erro de validação
- ✅ CREATED - Bem criado no sistema

**Funcionalidades**:
- Busca/filtro por descrição, patrimônio
- Ordenação por colunas
- Seleção múltipla para ações em lote
- Edição inline de mapeamentos

#### 🎯 ABA 3: NORMALIZAÇÃO
**Componente**: `NormalizacaoMapeamentos.tsx`

**Seções**:

**📍 Mapeamento de Locais**:
- Lista de locais não mapeados do PDF
- Dropdown para selecionar local existente
- Botão "Criar Novo Local"
- Preview de quantos itens serão afetados

**📂 Mapeamento de Categorias**:
- Lista de classes/categorias não mapeadas
- Dropdown para selecionar categoria existente
- Botão "Criar Nova Categoria"
- Suggestions baseadas em palavras-chave

**🔄 Ações**:
- Botão "Reprocessar Normalização"
- Botão "Aplicar Mapeamentos"
- Progress feedback

### ⚠️ 4. MODAL DE CONFIRMAÇÃO
**Componente**: `ConfirmarImportacaoModal.tsx`

**Conteúdo**:
- Resumo final: X bens serão criados
- Lista de warnings/conflitos
- Checkbox: "Confirmo que revisei todos os dados"
- Botões: Cancelar, Confirmar Importação

## 🎨 COMPONENTES REUTILIZÁVEIS

### 📊 StatusBadge.tsx
```typescript
interface StatusBadgeProps {
  status: 'PARSED' | 'CONFIRMED' | 'CANCELLED' | 'FAILED' | 'PENDING' | 'READY' | 'DUPLICATE' | 'ERROR' | 'CREATED';
  size?: 'sm' | 'md' | 'lg';
}
```

### 📈 EstatisticasCard.tsx
```typescript
interface EstatisticasProps {
  titulo: string;
  valor: number;
  cor: 'blue' | 'green' | 'red' | 'yellow';
  icone: ReactNode;
}
```

### 📄 FilePreview.tsx
```typescript
interface FilePreviewProps {
  fileName: string;
  fileSize: number;
  mimeType: string;
  onRemove: () => void;
}
```

### 🔄 ProcessingSpinner.tsx
```typescript
interface ProcessingSpinnerProps {
  message: string;
  progress?: number; // 0-100
}
```

## 🎛️ ESTADOS DE APLICAÇÃO (Context/Redux)

### 🗂️ ImportacaoStore
```typescript
interface ImportacaoState {
  importacoes: ImportacaoBem[];
  importacaoAtual: ImportacaoBem | null;
  itens: ImportacaoBemItem[];
  loading: boolean;
  uploading: boolean;
  error: string | null;
  
  // Estados de UI
  modalUploadOpen: boolean;
  modalConfirmacaoOpen: boolean;
  abaAtiva: 'geral' | 'itens' | 'normalizacao';
}

interface ImportacaoActions {
  uploadPDF: (file: File) => Promise<void>;
  listarImportacoes: () => Promise<void>;
  obterImportacao: (id: string) => Promise<void>;
  obterItens: (id: string) => Promise<void>;
  reprocessarNormalizacao: (id: string) => Promise<void>;
  confirmarImportacao: (id: string) => Promise<void>;
  cancelarImportacao: (id: string) => Promise<void>;
  excluirImportacao: (id: string) => Promise<void>;
}
```

## 🎨 UX/UI GUIDELINES

### 📋 Layout Principal
- **Sidebar**: Links para Bens, Importações, Relatórios
- **Header**: Título da página, usuário logado, estatísticas
- **Main Content**: Lista/detalhes conforme rota ativa

### 🎨 Design System
- **Cores primárias**: Azul UEG, Verde sucesso, Vermelho erro, Amarelo atenção
- **Iconografia**: Material Icons ou Feather Icons
- **Typography**: Sans-serif moderna (Inter, Roboto)
- **Spacing**: Grid de 8px (4px, 8px, 16px, 24px, 32px)

### 📱 Responsividade
- **Desktop**: Layout com sidebar fixa
- **Tablet**: Sidebar colapsável
- **Mobile**: Bottom navigation, modais full-screen

## 🚀 FUNCIONALIDADES ESPECÍFICAS

### 📤 Upload com Drag & Drop
```typescript
const onDrop = useCallback((acceptedFiles: File[]) => {
  const pdfFile = acceptedFiles[0];
  if (pdfFile.type !== 'application/pdf') {
    showError('Apenas arquivos PDF são aceitos');
    return;
  }
  if (pdfFile.size > 10 * 1024 * 1024) { // 10MB
    showError('Arquivo muito grande (máx 10MB)');
    return;
  }
  uploadPDF(pdfFile);
}, []);
```

### 🔄 Polling para Status
```typescript
// Verificar status da importação a cada 3s durante processamento
useEffect(() => {
  if (importacao?.status === 'PARSED') {
    const interval = setInterval(() => {
      obterImportacao(importacao.id);
    }, 3000);
    
    return () => clearInterval(interval);
  }
}, [importacao?.status]);
```

### 📊 Tabela Inteligente com Filtros
```typescript
interface FiltrosItens {
  status: ImportacaoBemItemStatus[];
  busca: string;
  localMapeado: boolean | null;
  categoriaMapeada: boolean | null;
}
```

### 🎯 Validações em Tempo Real
- **Patrimônio duplicado**: Highlight vermelho, tooltip com bem existente
- **Local não mapeado**: Badge amarelo, botão "Mapear"
- **Categoria não mapeada**: Badge amarelo, suggestions automáticas
- **Erro de dados**: Tooltip com detalhes do erro

## 📡 INTEGRAÇÃO COM API

### 🔐 Autenticação
```typescript
// Todas as rotas requerem token JWT
headers: {
  'Authorization': `Bearer ${token}`,
  'Content-Type': 'application/json'
}

// Upload usa multipart/form-data
const formData = new FormData();
formData.append('pdf', file);
```

### 📊 Estruturas de Dados da API

#### ImportacaoBem
```typescript
interface ImportacaoBem {
  id: string;
  arquivo_nome: string;
  arquivo_mime: string;
  status: 'PARSED' | 'CONFIRMED' | 'CANCELLED' | 'FAILED';
  total_linhas: number;
  criadas: number;
  ignoradas: number;
  com_erro: number;
  created_at: string;
  updated_at: string;
  usuario: {
    id_usuario: number;
    nome: string;
    email: string;
  };
}
```

#### ImportacaoBemItem
```typescript
interface ImportacaoBemItem {
  id: string;
  row_index: number;
  
  // Dados extraídos do PDF
  local_nome: string;
  descricao: string;
  especie: string;
  classe: string;
  numero_patrimonio: string;
  numero_serie: string;
  marca: string;
  estado_conservacao: string;
  valor_atual_raw: string;
  valor_aquisicao_raw: string;
  
  // Dados normalizados
  valor_atual?: number;
  valor_aquisicao?: number;
  cod_categoria?: number;
  cod_local?: number;
  
  // Status e controle
  status: 'PENDING' | 'READY' | 'DUPLICATE' | 'ERROR' | 'CREATED';
  mensagem_erro?: string;
  created_at: string;
}
```

## 🎪 FLUXO DE USUÁRIO DETALHADO

### 📋 Fase 1: Upload
1. Usuário acessa página "Importação de Bens"
2. Clica "Nova Importação" → Modal de upload abre
3. Arrasta PDF ou clica para selecionar
4. Sistema valida arquivo e mostra preview
5. Clica "Processar PDF" → Upload inicia
6. Progress bar mostra upload + processamento
7. Sucesso → Redireciona para detalhes da importação

### 🔍 Fase 2: Revisão
1. Página de detalhes carrega com 3 abas
2. **Aba Geral**: Mostra estatísticas e resumo
3. **Aba Itens**: Tabela com todos os itens extraídos
4. Usuário filtra por status para ver problemas
5. Itens com erro mostram tooltip explicativo
6. Botão "Reprocessar" se houver mudanças

### 🎯 Fase 3: Normalização
1. **Aba Normalização**: Lista problemas de mapeamento
2. **Locais não mapeados**: Dropdown com locais existentes
3. **Categorias não mapeadas**: Suggestions baseadas em descrição
4. Botão "Aplicar Mapeamentos" → Atualiza itens
5. Indicador visual de progresso da normalização

### ✅ Fase 4: Confirmação
1. Quando todos itens estão READY → Botão "Confirmar" ativo
2. Modal de confirmação com resumo final
3. Lista warnings (duplicatas, conflitos)
4. Checkbox obrigatório de confirmação
5. Clica "Confirmar" → Bens são criados na tabela `bem`
6. Feedback de sucesso com estatísticas finais

## 🎨 LAYOUT E COMPONENTES ESPECÍFICOS

### 📊 Dashboard Card - Estatísticas
```tsx
<div className="grid grid-cols-4 gap-4 mb-6">
  <EstatisticasCard 
    titulo="Total Processadas" 
    valor={stats.total} 
    cor="blue" 
    icone={<DocumentIcon />} 
  />
  <EstatisticasCard 
    titulo="Confirmadas" 
    valor={stats.confirmadas} 
    cor="green" 
    icone={<CheckIcon />} 
  />
  <EstatisticasCard 
    titulo="Pendentes" 
    valor={stats.pendentes} 
    cor="yellow" 
    icone={<ClockIcon />} 
  />
  <EstatisticasCard 
    titulo="Com Erro" 
    valor={stats.com_erro} 
    cor="red" 
    icone={<ExclamationIcon />} 
  />
</div>
```

### 📋 Tabela de Importações
```tsx
<Table>
  <thead>
    <tr>
      <th>Arquivo</th>
      <th>Status</th>
      <th>Data Upload</th>
      <th>Total Itens</th>
      <th>Criados</th>
      <th>Erros</th>
      <th>Ações</th>
    </tr>
  </thead>
  <tbody>
    {importacoes.map(importacao => (
      <tr key={importacao.id}>
        <td>
          <div className="flex items-center">
            <DocumentPdfIcon className="w-5 h-5 text-red-500 mr-2" />
            <span>{importacao.arquivo_nome}</span>
          </div>
        </td>
        <td><StatusBadge status={importacao.status} /></td>
        <td>{formatDate(importacao.created_at)}</td>
        <td>{importacao.total_linhas}</td>
        <td className="text-green-600">{importacao.criadas}</td>
        <td className="text-red-600">{importacao.com_erro}</td>
        <td>
          <ActionButtons importacao={importacao} />
        </td>
      </tr>
    ))}
  </tbody>
</Table>
```

### 🎯 Tabela de Itens com Estados Visuais
```tsx
<Table>
  <tbody>
    {itens.map(item => (
      <tr key={item.id} className={getRowClassName(item.status)}>
        <td><StatusBadge status={item.status} /></td>
        <td>
          <div className="font-medium">{item.descricao}</div>
          <div className="text-sm text-gray-500">{item.especie}</div>
        </td>
        <td>
          <span className={item.numero_patrimonio ? 'font-mono' : 'text-gray-400'}>
            {item.numero_patrimonio || 'N/A'}
          </span>
        </td>
        <td>
          {item.valor_atual ? 
            `R$ ${item.valor_atual.toLocaleString('pt-BR')}` : 
            <span className="text-gray-400">Não informado</span>
          }
        </td>
        <td>
          <LocalMapeamento item={item} />
        </td>
        <td>
          <CategoriaMapeamento item={item} />
        </td>
        <td>
          {item.mensagem_erro && (
            <Tooltip content={item.mensagem_erro}>
              <ExclamationCircleIcon className="w-5 h-5 text-red-500" />
            </Tooltip>
          )}
        </td>
      </tr>
    ))}
  </tbody>
</Table>
```

## 🔧 FUNCIONALIDADES AVANÇADAS

### 🎯 Mapeamento Inteligente
```tsx
const LocalMapeamento = ({ item }: { item: ImportacaoBemItem }) => {
  if (item.cod_local) {
    return <Badge color="green">✅ {locais.find(l => l.cod_local === item.cod_local)?.nome_local}</Badge>;
  }
  
  return (
    <Select 
      placeholder="Mapear local..."
      value={mapeamentos[item.local_nome]}
      onChange={(value) => aplicarMapeamento(item.id, 'local', value)}
    >
      {locaisSugeridos.map(local => (
        <Option key={local.cod_local} value={local.cod_local}>
          {local.nome_local}
        </Option>
      ))}
    </Select>
  );
};
```

### 📊 Progress Tracker
```tsx
const ImportacaoProgress = ({ importacao }: { importacao: ImportacaoBem }) => {
  const total = importacao.total_linhas;
  const processados = importacao.criadas + importacao.ignoradas + importacao.com_erro;
  const progress = total > 0 ? (processados / total) * 100 : 0;
  
  return (
    <div className="space-y-2">
      <div className="flex justify-between text-sm">
        <span>Progresso da Importação</span>
        <span>{processados}/{total} itens</span>
      </div>
      <ProgressBar value={progress} />
      <div className="flex justify-between text-xs text-gray-500">
        <span>✅ {importacao.criadas} criados</span>
        <span>⏸️ {importacao.ignoradas} ignorados</span>
        <span>❌ {importacao.com_erro} com erro</span>
      </div>
    </div>
  );
};
```

## 🚨 TRATAMENTO DE ERROS

### 📋 Mensagens de Erro Amigáveis
```typescript
const ERROR_MESSAGES = {
  DUPLICATE_PATRIMONIO: 'Este número de patrimônio já existe no sistema',
  INVALID_VALUE: 'Valor monetário em formato inválido',
  MISSING_DESCRIPTION: 'Descrição do bem é obrigatória',
  LOCAL_NOT_FOUND: 'Local não foi encontrado ou mapeado',
  CATEGORIA_NOT_FOUND: 'Categoria não foi encontrada ou mapeada',
  INVALID_PDF: 'Arquivo PDF está corrompido ou em formato inválido'
};
```

### 🔄 Recovery Actions
```tsx
const ErrorActions = ({ item }: { item: ImportacaoBemItem }) => {
  const actions = getErrorActions(item.mensagem_erro);
  
  return (
    <div className="flex space-x-2">
      {actions.map(action => (
        <Button 
          key={action.type}
          size="sm" 
          variant="outline"
          onClick={() => executeAction(action, item)}
        >
          {action.label}
        </Button>
      ))}
    </div>
  );
};
```

## 🎪 NOTIFICAÇÕES E FEEDBACK

### 📢 Sistema de Notificações
```typescript
// Sucesso
showNotification({
  type: 'success',
  title: 'Importação confirmada!',
  message: `${stats.criadas} bens foram criados com sucesso`,
  duration: 5000
});

// Warning
showNotification({
  type: 'warning', 
  title: 'Atenção',
  message: `${duplicatas.length} itens duplicados foram ignorados`,
  action: { label: 'Ver detalhes', onClick: () => showDuplicates() }
});

// Erro
showNotification({
  type: 'error',
  title: 'Erro no processamento',
  message: error.message,
  duration: 8000,
  dismissible: true
});
```

### 🔄 Loading States
```tsx
// Global loading para ações críticas
{isConfirming && (
  <LoadingOverlay message="Confirmando importação..." />
)}

// Loading inline para tabelas
{loading ? (
  <TableSkeleton rows={5} cols={7} />
) : (
  <ItensTable itens={itens} />
)}

// Loading em botões
<Button loading={isProcessing} disabled={isProcessing}>
  {isProcessing ? 'Processando...' : 'Confirmar Importação'}
</Button>
```

## 📱 NAVEGAÇÃO E ROTAS

### 🗺️ Estrutura de Rotas
```
/bens/importacao              → Lista de importações
/bens/importacao/nova         → Modal de upload (query param)
/bens/importacao/:id          → Detalhes da importação
/bens/importacao/:id/itens    → Aba de itens (anchor)
/bens/importacao/:id/mapear   → Aba de normalização (anchor)
```

### 🎯 Breadcrumb Navigation
```tsx
<Breadcrumb>
  <BreadcrumbItem href="/bens">Bens</BreadcrumbItem>
  <BreadcrumbItem href="/bens/importacao">Importações</BreadcrumbItem>
  <BreadcrumbItem current>{importacao.arquivo_nome}</BreadcrumbItem>
</Breadcrumb>
```

## 🧪 TESTES E VALIDAÇÃO

### 📋 Casos de Teste
1. **Upload PDF válido** → Deve processar e extrair itens
2. **Upload arquivo inválido** → Deve mostrar erro claro
3. **PDF sem dados** → Deve mostrar mensagem apropriada
4. **Mapeamento de locais** → Deve atualizar itens corretamente
5. **Confirmação com erros** → Deve avisar sobre itens problemáticos
6. **Cancelamento** → Deve limpar dados temporários

### 🎯 Métricas de UX
- **Tempo de upload**: < 5s para PDFs de 50 páginas
- **Feedback visual**: Máximo 200ms delay
- **Responsividade**: Funcional em dispositivos 320px+
- **Acessibilidade**: WCAG 2.1 AA compliant

---

## 🎉 RESULTADO FINAL

O frontend criado deve permitir que administradores:

1. **📤 Façam upload** de relatórios PDF da UEG de forma intuitiva
2. **🔍 Visualizem** todos os dados extraídos em interface clara
3. **🎯 Normalizem** mapeamentos de categorias e locais facilmente  
4. **✅ Confirmem** importação após revisão completa
5. **📊 Monitorem** estatísticas e histórico de importações

**Resultado**: Bens importados ficam disponíveis na listagem geral junto com bens cadastrados manualmente, mantendo total integração do sistema!
