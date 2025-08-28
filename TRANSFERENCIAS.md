# 🔄 Sistema de Transferências de Bens - PatrimônioUEG

## 🎯 **VISÃO GERAL - NOVO FLUXO SIMPLIFICADO**

Sistema **simplificado** para transferência de bens entre locais no PatrimônioUEG:

- **👨‍💼 Administradores**: Executam transferências diretamente
- **👥 Usuários Locais**: Visualizam histórico de transferências

### **🔄 NOVO FLUXO SIMPLIFICADO**

```
1. Admin identifica necessidade de transferência
   ↓
2. Admin executa transferência diretamente
   ↓  
3. Sistema atualiza local do bem automaticamente
   ↓
4. Registro fica disponível para consulta por todos
```

**✅ Status único**: `executada` (todas as transferências são concluídas imediatamente)

---

## 🏗️ **ARQUITETURA**

### **📊 Entidade TransferenciaBem**
```typescript
{
  cod_transferencia: number;          // ID único
  cod_bem: number;                    // Bem transferido
  cod_local_origem: number;           // Local de origem
  cod_local_destino: number;          // Local de destino
  id_usuario_responsavel: number;     // Admin que executou
  status: 'executada';               // Status (sempre executada)
  motivo?: string;                   // Motivo da transferência
  observacoes?: string;              // Observações gerais
  estado_conservacao_origem?: string; // Estado no local origem
  estado_conservacao_destino?: string;// Estado no local destino
  data_transferencia: Date;          // Data/hora da execução
  data_criacao: Date;               // Data de criação do registro
  data_atualizacao: Date;           // Última atualização
}
```

---

## 🔐 **PERMISSÕES**

### **👨‍💼 Administrador (`admin`)**
- ✅ Executar transferências
- ✅ Visualizar todas as transferências
- ✅ Ver estatísticas e relatórios
- ✅ Consultar histórico completo

### **👥 Usuário Local (`local`)**  
- ❌ ~~Solicitar transferências~~ (removido)
- ❌ ~~Aprovar transferências~~ (removido)
- ✅ Visualizar transferências (todas)
- ✅ Consultar histórico por bem/local/setor

---

## 🌐 **API - Documentação Completa**

### **🔄 Execução de Transferências**

#### **POST** `/api/transferencias/executar` 
**Executar transferência diretamente (apenas admins)**

```json
// Requisição
{
  "cod_bem": 123,
  "cod_local_destino": 456,
  "motivo": "Reorganização do setor",
  "observacoes": "Bem em perfeito estado",
  "estado_conservacao_origem": "Bom",
  "estado_conservacao_destino": "Bom"
}

// Resposta
{
  "sucesso": true,
  "mensagem": "Transferência executada com sucesso",
  "transferencia": {
    "cod_transferencia": 1,
    "cod_bem": 123,
    "cod_local_origem": 100,
    "cod_local_destino": 456,
    "id_usuario_responsavel": 1,
    "status": "executada",
    "motivo": "Reorganização do setor",
    "observacoes": "Bem em perfeito estado",
    "estado_conservacao_origem": "Bom",
    "estado_conservacao_destino": "Bom",
    "data_transferencia": "2024-08-28T10:30:00Z",
    // ... relacionamentos com bem, locais, usuário
  }
}
```

**Validações:**
- ✅ Usuário deve ser admin
- ✅ Bem deve existir e estar ativo
- ✅ Local destino deve existir e estar ativo  
- ✅ Local destino deve ser diferente do atual
- ✅ Bem é transferido automaticamente

---

### **👀 Consultas (Admins e Usuários Locais)**

#### **GET** `/api/transferencias`
**Listar todas as transferências**

#### **GET** `/api/transferencias/:cod_transferencia`
**Obter transferência específica**

#### **GET** `/api/bens/:cod_bem/transferencias`
**Histórico de transferências de um bem**

#### **GET** `/api/locais/:cod_local/transferencias?tipo=origem|destino|ambos`
**Transferências por local**

#### **GET** `/api/setores/:cod_setor/transferencias?tipo=origem|destino|ambos`  
**Transferências por setor**

#### **GET** `/api/usuarios/:id_usuario/transferencias`
**Transferências por usuário responsável**

---

### **📊 Estatísticas (Apenas Admins)**

#### **GET** `/api/transferencias/estatisticas/geral`
**Estatísticas gerais**

```json
{
  "totalTransferencias": 150,
  "porStatus": [
    { "status": "executada", "count": 150 }
  ],
  "executadas": 150
}
```

#### **GET** `/api/transferencias/estatisticas/periodo?dataInicio=2024-01-01&dataFim=2024-12-31`
**Estatísticas por período**

#### **GET** `/api/transferencias/dashboard/recentes?limite=10`
**Transferências recentes (para dashboard)**

---

## 💻 **Exemplos de Uso**

### **🔧 Executar Transferência (Admin)**
```javascript
// Executar transferência
const response = await fetch('/api/transferencias/executar', {
  method: 'POST',
  headers: {
    'Content-Type': 'application/json',
    'Authorization': 'Bearer ' + token
  },
  body: JSON.stringify({
    cod_bem: 123,
    cod_local_destino: 456,
    motivo: 'Reorganização',
    observacoes: 'Transferência para otimizar uso'
  })
});

const resultado = await response.json();
if (resultado.sucesso) {
  console.log('Transferência executada:', resultado.transferencia);
}
```

### **👀 Consultar Histórico de um Bem**
```javascript
// Buscar histórico de transferências do bem
const response = await fetch(`/api/bens/${codBem}/transferencias`, {
  headers: { 'Authorization': 'Bearer ' + token }
});
const historico = await response.json();

console.log(`Bem teve ${historico.length} transferências:`);
historico.forEach(t => {
  console.log(`- ${t.data_transferencia}: ${t.localOrigem.nome} → ${t.localDestino.nome}`);
});
```

---

## 🎮 **Interface Sugerida**

### **👨‍💼 Para Administradores**

#### **Tela: Executar Transferência**
```
┌─────────────────────────────────────┐
│ 🔄 Executar Transferência           │
├─────────────────────────────────────┤
│ Bem: [Buscar bem por patrimônio ▼]  │
│ Local Atual: Sala 101 - TI         │
│ Novo Local: [Selecionar local  ▼]   │
│ Motivo: [____________________]      │
│ Observações: [_________________]    │
│ Estado Origem: [Bom        ▼]       │
│ Estado Destino: [Bom       ▼]       │
│                                     │
│        [🔄 Executar Transferência]   │
└─────────────────────────────────────┘
```

### **👥 Para Usuários Locais**

#### **Tela: Consulta de Transferências**
```
┌─────────────────────────────────────────────────────────┐
│ 👀 Consultar Transferências                              │
├─────────────────────────────────────────────────────────┤
│ 🔍 Pesquisar por patrimônio: [_____________] [Buscar]    │
├─────────────────────────────────────────────────────────┤
│ 📊 Transferências Recentes                               │
│                                                         │
│ • 28/08 - Notebook UEG-001: TI → Contabilidade         │
│ • 27/08 - Monitor UEG-002: RH → Diretoria              │
│ • 26/08 - Impressora UEG-003: Direção → Secretaria     │
│                                                         │
│           [📄 Ver Histórico Completo]                   │
└─────────────────────────────────────────────────────────┘
```

---

## 🚀 **Vantagens do Novo Fluxo**

### **🎯 Simplicidade**
- ❌ Sem aprovações desnecessárias
- ❌ Sem status intermediários
- ✅ Admin executa diretamente
- ✅ Processo instantâneo

### **⚡ Agilidade**
- ✅ Transferência imediata
- ✅ Bem já fica no local correto
- ✅ Registro criado automaticamente
- ✅ Menos cliques e telas

### **🔍 Transparência**
- ✅ Histórico completo sempre visível
- ✅ Usuários locais podem consultar
- ✅ Auditoria mantida
- ✅ Rastreabilidade preservada

### **🛡️ Segurança**
- ✅ Apenas admins executam
- ✅ Todas as validações mantidas
- ✅ Log completo de ações
- ✅ Integridade dos dados

---

## 🔧 **Implementação Técnica**

O sistema foi completamente reestruturado com:

- ✅ **Entity simplificada** - Campos essenciais apenas
- ✅ **Service otimizado** - Método único de execução
- ✅ **Controller limpo** - Endpoints focados
- ✅ **Rotas organizadas** - Separação clara de responsabilidades
- ✅ **Migração segura** - Atualização da estrutura sem perda de dados
- ✅ **Backward compatibility** - Dados existentes preservados

**Status**: ✅ **IMPLEMENTADO E PRONTO PARA USO**

---

## 📝 **Resumo das Mudanças**

### **❌ Removido (Fluxo Antigo)**
- Solicitação de transferências por usuários locais
- Aprovação/rejeição de transferências
- Status intermediários (pendente, aprovada, rejeitada, cancelada)
- Múltiplos campos de observações
- Datas de aprovação/execução separadas

### **✅ Adicionado (Novo Fluxo)**
- Execução direta por admins
- Status único (executada)
- Campo único de observações
- Data única de transferência
- Usuário responsável (admin que executou)
- Processo simplificado e instantâneo

### **🔄 Mantido (Compatibilidade)**
- Consultas e relatórios
- Histórico completo
- Auditoria de transferências
- Relacionamentos com bens/locais
- Permissões de acesso
- Estrutura da API básica
