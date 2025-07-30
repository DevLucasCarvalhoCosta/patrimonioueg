# Estrutura de Entidades - PatrimônioUEG

## 📋 Visão Geral

O sistema PatrimônioUEG foi estruturado com base em entidades fundamentais para o controle patrimonial, utilizando TypeORM para o mapeamento objeto-relacional e PostgreSQL como banco de dados.

## 🏗️ Entidades Criadas

### 1. **Setor** (`setor`)
Representa os setores/departamentos da instituição.

**Campos:**
- `cod_setor` (PK): Código único do setor
- `nome_setor`: Nome do setor
- `descricao`: Descrição opcional
- `sigla`: Sigla do setor
- `id_responsavel` (FK): Referência ao usuário responsável pelo setor
- `ativo`: Status de ativação
- `data_criacao` / `data_atualizacao`: Timestamps

**Relacionamentos:**
- 1:N com `Usuario` (usuários do setor)
- 1:N com `Local`
- N:1 com `Usuario` (responsável do setor)

### 2. **Local** (`local`)
Representa os locais físicos (salas, laboratórios, etc.) dentro dos setores.

**Campos:**
- `cod_local` (PK): Código único do local
- `nome_local`: Nome do local
- `tipo_local`: Tipo (sala, laboratório, auditório, etc.)
- `descricao`: Descrição opcional
- `andar` / `bloco`: Localização física
- `cod_setor` (FK): Referência ao setor
- `ativo`: Status de ativação
- `data_criacao` / `data_atualizacao`: Timestamps

**Relacionamentos:**
- N:1 com `Setor`
- 1:N com `Bem`

### 3. **Categoria** (`categoria`)
Categorização dos bens patrimoniais.

**Campos:**
- `cod_categoria` (PK): Código único da categoria
- `nome_categoria`: Nome da categoria
- `descricao`: Descrição opcional
- `codigo_categoria`: Código interno
- `ativo`: Status de ativação
- `data_criacao` / `data_atualizacao`: Timestamps

**Relacionamentos:**
- 1:N com `Bem`

### 4. **Bem** (`bem`)
Entidade base para todos os bens patrimoniais (tangíveis e intangíveis).

**Campos Comuns:**
- `cod_bem` (PK): Código único do bem
- `numero_patrimonio`: Número de patrimônio único
- `nome_bem`: Nome/descrição do bem
- `descricao`: Descrição detalhada
- `marca` / `modelo` / `numero_serie`: Identificação
- `valor_aquisicao` / `data_aquisicao`: Dados de aquisição
- `status`: Status (ativo, inativo, baixado, manutenção)
- `estado_conservacao`: Estado (novo, bom, regular, ruim)
- `observacoes`: Observações gerais
- `tipo_bem`: Discriminador para herança (tangível/intangível)
- `cod_local` (FK) / `cod_categoria` (FK): Referências
- `data_criacao` / `data_atualizacao`: Timestamps

**Relacionamentos:**
- N:1 com `Local`
- N:1 com `Categoria`

### 5. **BemTangivel** (herda de `Bem`)
Bens físicos/tangíveis.

**Campos Específicos:**
- `peso`: Peso do bem
- `cor`: Cor principal
- `material`: Material de fabricação
- `dimensoes`: Dimensões (C x L x A)
- `movimentavel`: Se pode ser movimentado
- `fornecedor`: Fornecedor
- `numero_nota_fiscal`: Número da NF
- `data_garantia`: Data de vencimento da garantia
- `taxa_depreciacao`: Taxa anual de depreciação

### 6. **BemIntangivel** (herda de `Bem`)
Licenças de software e bens intangíveis.

**Campos Específicos:**
- `tipo_licenca`: Tipo (perpétua, temporária, subscription)
- `data_vencimento_licenca`: Data de vencimento
- `versao`: Versão do software
- `desenvolvedor`: Empresa desenvolvedora
- `chave_licenca`: Chave de ativação
- `numero_usuarios_licenciados`: Número de usuários
- `plataforma`: Plataforma (Windows, Linux, Web, etc.)
- `requisitos_sistema`: Requisitos mínimos
- `renovacao_automatica`: Se renova automaticamente
- `valor_renovacao`: Valor da renovação

### 7. **Usuario** (atualizada)
Usuários do sistema com relacionamento ao setor.

**Novos Campos:**
- `ativo`: Status de ativação
- `data_criacao` / `data_atualizacao`: Timestamps
- `cod_setor` (FK): Referência ao setor (com foreign key)

**Relacionamentos:**
- N:1 com `Setor`

## 🗄️ Repositórios

Cada entidade possui seu repositório com métodos específicos:

- **SetorRepository**: CRUD completo + busca por nome/sigla + relacionamentos
- **LocalRepository**: CRUD + busca por setor + contagem de bens
- **CategoriaRepository**: CRUD + busca por código + contagem de bens
- **BemRepository**: CRUD para bens + métodos específicos para tangíveis/intangíveis + consultas por local/setor/categoria
- **UsuarioService**: Atualizado para incluir validação de setor

## 🔧 Serviços

Camada de negócio com validações e regras:

- **SetorService**: Validações de unicidade, verificação de dependências
- **LocalService**: Validação de setor existente, verificação de bens vinculados
- **CategoriaService**: Validação de unicidade por nome e código
- **BemService**: Validações complexas, métodos para tangíveis/intangíveis
- **UsuarioService**: Validação de setor, soft delete

## 📊 Migrações

Sistema de migrações implementado:

1. **1672531200000-CreateSetorTable**: Criação da tabela setor
2. **1672531300000-CreateLocalTable**: Criação da tabela local + FK para setor
3. **1672531400000-CreateCategoriaTable**: Criação da tabela categoria
4. **1672531500000-CreateBemTable**: Criação da tabela bem (com herança)
5. **1672531600000-UpdateUsuarioTable**: Atualização da tabela usuario
6. **1672531700000-AddResponsavelToSetor**: Adiciona responsável aos setores

## 🎯 Scripts Disponíveis

```bash
# Executar migrações
npm run migration:run

# Reverter última migração
npm run migration:revert

# Mostrar status das migrações
npm run migration:show

# Popular dados iniciais
npm run seed

# Setup completo (build + migrations + seed)
npm run setup
```

## 🔗 Relacionamentos

```
Setor (1) --> (N) Usuario (usuários do setor)
Setor (N) --> (1) Usuario (responsável do setor)
Setor (1) --> (N) Local
Local (1) --> (N) Bem
Categoria (1) --> (N) Bem

Bem
├── BemTangivel (herança)
└── BemIntangivel (herança)
```

## 📈 Dados Iniciais

O script de seed (`seedData.ts`) cria:

- **3 Setores**: TI, Administração, Manutenção
- **8 Locais**: Salas de Aula, Laboratórios, Biblioteca, Sala dos Professores, Secretaria, Administrativo, Sala Coordenador, Sala Reitor
- **8 Categorias**: Cadeiras, Mesas, Hardware, Software, Ar Condicionado, Ventilador, Quadro, Equipamentos de Rede
- **1 Usuário Admin**: admin@patrimonioueg.com.br / admin123

## 🚀 Próximos Passos

1. **Implementar Controllers** para as novas entidades
2. **Criar Rotas** específicas para cada entidade
3. **Implementar Validações** de entrada (DTOs)
4. **Criar Testes** unitários e de integração
5. **Documentar APIs** com Swagger
6. **Implementar Logs** de auditoria
7. **Criar Dashboard** com estatísticas
