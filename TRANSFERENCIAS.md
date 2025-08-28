# 🔄 Sistema de Transferência de Bens - PatrimônioUEG

## 📋 Visão Geral

O sistema de transferência de bens permite o controle completo da movimentação de patrimônio entre diferentes locais da instituição, mantendo um histórico detalhado de todas as operações.

## 🔧 Funcionalidades

### **Fluxo de Transferência**
1. **Solicitação** - Qualquer usuário pode solicitar transferência
2. **Aprovação** - Apenas administradores podem aprovar/rejeitar
3. **Execução** - Administradores executam a transferência física
4. **Histórico** - Todas as operações ficam registradas

### **Status Possíveis**
- `pendente` - Aguardando aprovação
- `aprovada` - Aprovada, aguardando execução
- `executada` - Transferência concluída
- `rejeitada` - Negada pelo administrador
- `cancelada` - Cancelada pelo solicitante ou admin

## 🛠️ Endpoints da API

### **Solicitação de Transferência**
```http
POST /api/transferencias
Authorization: Bearer <token>
Content-Type: application/json

{
  "cod_bem": 123,
  "cod_local_destino": 45,
  "motivo": "Necessidade do setor de TI",
  "observacoes_origem": "Bem em perfeito estado",
  "estado_conservacao_origem": "bom"
}
```

### **Aprovar Transferência** (Admin apenas)
```http
PUT /api/transferencias/{cod_transferencia}/aprovar
Authorization: Bearer <token>
Content-Type: application/json

{
  "observacoes_aprovacao": "Transferência aprovada",
  "observacoes_destino": "Destino adequado para o bem",
  "estado_conservacao_destino": "bom"
}
```

### **Executar Transferência** (Admin apenas)
```http
PUT /api/transferencias/{cod_transferencia}/executar
Authorization: Bearer <token>
```

### **Rejeitar Transferência** (Admin apenas)
```http
PUT /api/transferencias/{cod_transferencia}/rejeitar
Authorization: Bearer <token>
Content-Type: application/json

{
  "observacoes_aprovacao": "Motivo da rejeição"
}
```

### **Cancelar Transferência**
```http
PUT /api/transferencias/{cod_transferencia}/cancelar
Authorization: Bearer <token>
Content-Type: application/json

{
  "motivo": "Motivo do cancelamento"
}
```

### **Consultas e Relatórios**

#### Listar todas as transferências (Admin)
```http
GET /api/transferencias
Authorization: Bearer <token>
```

#### Listar minhas transferências
```http
GET /api/transferencias/minhas?tipo=solicitante
Authorization: Bearer <token>
```

#### Transferências pendentes (Admin)
```http
GET /api/transferencias/pendentes
Authorization: Bearer <token>
```

#### Histórico de um bem
```http
GET /api/bens/{cod_bem}/transferencias
Authorization: Bearer <token>
```

#### Transferências por local
```http
GET /api/locais/{cod_local}/transferencias?tipo=origem
Authorization: Bearer <token>
```

#### Transferências por setor
```http
GET /api/setores/{cod_setor}/transferencias?tipo=destino
Authorization: Bearer <token>
```

#### Estatísticas (Admin)
```http
GET /api/transferencias/estatisticas
Authorization: Bearer <token>
```

#### Estatísticas por período (Admin)
```http
GET /api/transferencias/estatisticas/periodo?data_inicio=2025-01-01&data_fim=2025-12-31
Authorization: Bearer <token>
```

## 📊 Estrutura dos Dados

### **Entidade TransferenciaBem**
```typescript
{
  cod_transferencia: number;
  cod_bem: number;
  cod_local_origem: number;
  cod_local_destino: number;
  id_usuario_solicitante: number;
  id_usuario_aprovador?: number;
  status: 'pendente' | 'aprovada' | 'executada' | 'cancelada' | 'rejeitada';
  motivo?: string;
  observacoes_origem?: string;
  observacoes_destino?: string;
  observacoes_aprovacao?: string;
  estado_conservacao_origem?: string;
  estado_conservacao_destino?: string;
  data_solicitacao: Date;
  data_aprovacao?: Date;
  data_execucao?: Date;
  data_cancelamento?: Date;
  data_criacao: Date;
  data_atualizacao: Date;
  
  // Relacionamentos
  bem: Bem;
  localOrigem: Local;
  localDestino: Local;
  usuarioSolicitante: Usuario;
  usuarioAprovador?: Usuario;
}
```

## 🔐 Permissões

### **Usuário Local (perfil: 'local')**
- ✅ Solicitar transferências
- ✅ Cancelar próprias transferências pendentes/aprovadas
- ✅ Visualizar próprias transferências
- ✅ Visualizar histórico de bens
- ❌ Aprovar/rejeitar transferências
- ❌ Executar transferências

### **Administrador (perfil: 'admin')**
- ✅ Todas as permissões do usuário local
- ✅ Aprovar/rejeitar transferências
- ✅ Executar transferências
- ✅ Visualizar todas as transferências
- ✅ Cancelar qualquer transferência
- ✅ Acessar estatísticas e relatórios

## 📋 Validações de Negócio

### **Solicitação**
- Bem deve existir e estar ativo
- Local de destino deve existir e estar ativo
- Não pode transferir para o mesmo local atual
- Não pode haver transferência pendente/aprovada para o mesmo bem

### **Aprovação**
- Apenas transferências pendentes podem ser aprovadas
- Usuário aprovador deve existir

### **Execução**
- Apenas transferências aprovadas podem ser executadas
- Bem deve ainda estar no local de origem
- Atualiza automaticamente o local do bem

### **Cancelamento**
- Apenas transferências pendentes/aprovadas podem ser canceladas
- Solicitante ou admin podem cancelar

## 🚀 Exemplo de Uso Completo

```javascript
// 1. Solicitar transferência
const transferencia = await fetch('/api/transferencias', {
  method: 'POST',
  headers: {
    'Authorization': 'Bearer ' + token,
    'Content-Type': 'application/json'
  },
  body: JSON.stringify({
    cod_bem: 123,
    cod_local_destino: 45,
    motivo: 'Relocação para laboratório',
    observacoes_origem: 'Equipamento funcionando perfeitamente'
  })
});

// 2. Admin aprova a transferência
await fetch(`/api/transferencias/${cod_transferencia}/aprovar`, {
  method: 'PUT',
  headers: {
    'Authorization': 'Bearer ' + adminToken,
    'Content-Type': 'application/json'
  },
  body: JSON.stringify({
    observacoes_aprovacao: 'Aprovado para melhoria do laboratório'
  })
});

// 3. Admin executa a transferência
await fetch(`/api/transferencias/${cod_transferencia}/executar`, {
  method: 'PUT',
  headers: {
    'Authorization': 'Bearer ' + adminToken
  }
});

// 4. Consultar histórico
const historico = await fetch(`/api/bens/${cod_bem}/transferencias`, {
  headers: {
    'Authorization': 'Bearer ' + token
  }
});
```

## 📈 Relatórios Disponíveis

1. **Estatísticas Gerais**: Contadores por status
2. **Transferências por Período**: Filtro por datas
3. **Histórico por Bem**: Rastreabilidade completa
4. **Movimentação por Local**: Entradas e saídas
5. **Atividade por Setor**: Análise setorial
6. **Performance por Usuário**: Solicitações e aprovações

## 🔄 Integração com Sistema Existente

O sistema de transferências está completamente integrado com:
- ✅ Sistema de autenticação
- ✅ Gestão de bens
- ✅ Controle de locais
- ✅ Gestão de usuários
- ✅ Auditoria e logs

Todas as transferências executadas atualizam automaticamente a localização dos bens no sistema principal.
