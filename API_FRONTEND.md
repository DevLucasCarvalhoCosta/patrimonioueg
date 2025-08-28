# Guia de Integração do Frontend com o Backend (PatrimônioUEG)

Este documento orienta o frontend a consumir a API atual, incluindo autenticação, rotas públicas e protegidas, upload de imagens e formatos de resposta/erro.

## Visão geral

- Base HTTP: use o prefixo de ambiente, por exemplo, em desenvolvimento: `http://localhost:3000`
- Prefixos de rotas:
  - Autenticação: `/api/auth`
  - Públicas: `/api/public`
  - Protegidas: `/api`
- Autenticação: JWT (Bearer Token) no header `Authorization` para rotas protegidas.
- Uploads: arquivos salvos no servidor em `uploads/bens` e servidos em `/uploads`.

## Variáveis de ambiente relevantes (backend)
- `PORT` (padrão 3000)
- `JWT_SECRET` (obrigatório em produção)
- `DB_HOST`, `DB_PORT`, `DB_USERNAME`, `DB_PASSWORD`, `DB_DATABASE`
- `NODE_ENV` (`development`/`production`)
- `DB_DROP_SCHEMA` (apenas development; se `true` derruba o schema ao iniciar)
- `UPLOAD_DIR` (opcional; diretório raiz para uploads, padrão `./uploads`)

## Autenticação

- Login: `POST /api/auth/login`
  - body JSON: `{ "email": string, "senha": string }`
  - resposta 200:
    ```json
    {
      "token": "<jwt>",
      "perfil": "admin" | "local",
      "usuario": { "id": number, "nome": string, "email": string, "perfil": "admin" | "local" }
    }
    ```
- Registro: `POST /api/auth/register`
  - body JSON: `{ nome, cargo, email, senha, telefone, cod_setor, perfil? }`
  - resposta 201: `{ mensagem, usuario: { id, nome, email, perfil } }`
- Como usar: salvar o `token` e enviar nas rotas protegidas:
  - Header: `Authorization: Bearer <token>`

## Convenções de respostas e erros
- Sucesso: geralmente retorna o objeto/array diretamente. Exceções:
  - `GET /api/admin/usuarios` retorna `{ usuarios: Usuario[] }`
  - `GET /api/perfil` retorna `{ usuario: Usuario }`
- Erros: formato `{ "erro": string }`
  - 400 (Bad Request), 401 (Sem token), 403 (Sem permissão/token inválido), 404 (Não encontrado), 500 (Erro interno)

## Entidades (shape resumido)

- Bem:
  ```json
  {
    "cod_bem": 1,
    "numero_patrimonio": "ABC-123",
    "nome_bem": "Notebook",
    "status": "ativo",
    "estado_conservacao": "bom",
    "imagem1": "/uploads/bens/bem-1-<ts>.jpg",
    "imagem2": null,
    "imagem3": null,
    "cod_local": 10,
    "cod_categoria": 5,
    "local": { ... },
    "categoria": { ... }
  }
  ```
- Categoria:
  ```json
  { "cod_categoria": 5, "nome_categoria": "Informática", "ativo": true, "bens": [ ... ] }
  ```
- Local:
  ```json
  { "cod_local": 10, "nome_local": "Lab 1", "cod_setor": 2, "setor": { ... }, "bens": [ ... ] }
  ```
- Setor:
  ```json
  { "cod_setor": 2, "nome_setor": "TI", "usuarios": [ ... ], "locais": [ ... ], "responsavel": { ... } }
  ```
- Usuario (exibição):
  ```json
  { "id_usuario": 1, "nome": "Ana", "email": "ana@...", "perfil": "admin", "cod_setor": 2 }
  ```

## Rotas Públicas (`/api/public`)

- Bens
  - `GET /bens` — lista bens ativos
  - `GET /bens/:cod_bem` — obtém um bem específico
- Categorias
  - `GET /categorias` — lista categorias
  - `GET /categorias/:cod_categoria` — obtém categoria (inclui `bens`)
- Locais
  - `GET /locais` — lista locais
  - `GET /locais/:cod_local` — obtém local (pode incluir `bens`)

Headers:
- Nenhum especial (rotas abertas). Para consumir imagens, basta usar as URLs de `imagem1..3` (ex.: `/uploads/bens/...`).

## Rotas Protegidas (`/api`) — requer `Authorization: Bearer <token>`

- Perfil/Usuários
  - `GET /perfil` — retorna `{ usuario }` logado (qualquer perfil)
  - `GET /admin/usuarios` — lista usuários ativos (somente `admin`). Resposta `{ usuarios: Usuario[] }`

- Setores (somente `admin` para mutações)
  - `GET /setores`
  - `GET /setores/:cod_setor`
  - `POST /setores` — body `{ nome_setor, descricao?, sigla?, id_responsavel? }`
  - `PUT /setores/:cod_setor`
  - `DELETE /setores/:cod_setor`

- Bens
  - Consulta específica (qualquer autenticado):
    - `GET /bens/tangiveis`
    - `GET /bens/intangiveis`
    - `GET /bens-estatisticas` — (somente `admin`) resumo por status
      - Filtros opcionais por query string: `?cod_setor=ID`, `?cod_local=ID`
      - Ex.: `/bens-estatisticas?cod_setor=2`
      - Resposta exemplo:
        ```json
        { "ativo": 42, "baixado": 3, "manutenção": 2 }
        ```
    - `GET /bens-estatisticas/painel` — (somente `admin`) estatísticas completas para dashboard
      - Filtros opcionais: `?cod_setor=ID`, `?cod_local=ID`
      - Resposta (shape):
        ```json
        {
          "porStatus": { "ativo": 42, "baixado": 3 },
          "porTipo": [ { "tipo": "tangivel", "count": 30 }, { "tipo": "intangivel", "count": 15 } ],
          "porEstado": [ { "estado": "bom", "count": 35 } ],
          "porCategoria": [ { "cod_categoria": 5, "nome_categoria": "Informática", "count": 20 } ],
          "porLocal": [ { "cod_local": 10, "nome_local": "Lab 1", "count": 12 } ],
          "porSetor": [ { "cod_setor": 2, "nome_setor": "TI", "count": 25 } ],
          "porAnoAquisicao": [ { "ano": 2022, "count": 12 } ],
          "totalValorAquisicao": 123456.78,
          "totalValorPorCategoria": [ { "cod_categoria": 5, "nome_categoria": "Informática", "total": 98765.43 } ]
        }
        ```
  - CRUD de bens (somente `admin`):
    - `POST /bens/tangivel` — body típico:
      ```json
      {
        "numero_patrimonio": "ABC-123",
        "nome_bem": "Notebook",
        "marca": "Dell",
        "modelo": "XPS",
        "valor_aquisicao": 6800,
        "cod_local": 10,
        "cod_categoria": 5,
        "peso": 2.1,
        "cor": "preto",
        "movimentavel": true
      }
      ```
    - `POST /bens/intangivel` — body típico:
      ```json
      {
        "numero_patrimonio": "LIC-2024-001",
        "nome_bem": "Licença Office",
        "cod_local": 10,
        "cod_categoria": 7,
        "tipo_licenca": "subscription",
        "numero_usuarios_licenciados": 10
      }
      ```
    - `PUT /bens/:cod_bem` — atualiza campos genéricos do bem
    - `DELETE /bens/:cod_bem` — baixa o bem (status)

- Upload de Imagens de Bem (somente `admin`)
  - `POST /bens/:cod_bem/imagens`
    - Enviar `multipart/form-data`
    - Campo de arquivos: `imagens` (pode incluir 1 a 3 arquivos)
    - Tipos aceitos: `image/jpeg`, `image/png`, `image/webp`; até 5MB por arquivo
    - Resposta: bem atualizado com `imagem1`, `imagem2`, `imagem3` preenchidos com caminhos tipo `/uploads/bens/<arquivo>`
  - `DELETE /bens/:cod_bem/imagens/:index`
    - Remove a referência da imagem `1`, `2` ou `3` (não remove o arquivo físico ainda)

- Categorias (somente `admin` para mutações)
  - `POST /categorias` — `{ nome_categoria, descricao?, codigo_categoria? }`
  - `PUT /categorias/:cod_categoria`
  - `DELETE /categorias/:cod_categoria`
  - Info adicionais (qualquer autenticado):
    - `GET /categorias/:cod_categoria/bens`
    - `GET /categorias/:cod_categoria/contar-bens` — `{ quantidade: number }`

- Locais (somente `admin` para mutações)
  - `POST /locais` — `{ nome_local, tipo_local?, descricao?, andar?, bloco?, cod_setor }`
  - `PUT /locais/:cod_local`
  - `DELETE /locais/:cod_local`
  - Info adicionais (qualquer autenticado):
    - `GET /locais/:cod_local/bens`    - `GET /locais/:cod_local/contar-bens` — `{ quantidade: number }`

## 🔄 Sistema de Transferências de Bens

### Rotas de Transferências (todas protegidas)

- **Solicitação de Transferência** (qualquer usuário autenticado)
  - `POST /transferencias`
    ```json
    {
      "cod_bem": 123,
      "cod_local_destino": 45,
      "motivo": "Relocação necessária",
      "observacoes_origem": "Bem em bom estado",
      "estado_conservacao_origem": "bom"
    }
    ```

- **Gestão de Transferências** (apenas admin)
  - `PUT /transferencias/:cod_transferencia/aprovar`
    ```json
    {
      "observacoes_aprovacao": "Aprovado",
      "observacoes_destino": "Local adequado",
      "estado_conservacao_destino": "bom"
    }
    ```
  - `PUT /transferencias/:cod_transferencia/executar`
  - `PUT /transferencias/:cod_transferencia/rejeitar`
    ```json
    {
      "observacoes_aprovacao": "Motivo da rejeição"
    }
    ```

- **Cancelamento** (solicitante ou admin)
  - `PUT /transferencias/:cod_transferencia/cancelar`
    ```json
    {
      "motivo": "Motivo do cancelamento"
    }
    ```

- **Consultas**
  - `GET /transferencias` — lista todas (apenas admin)
  - `GET /transferencias/minhas?tipo=solicitante` — minhas transferências
  - `GET /transferencias/pendentes` — pendentes (apenas admin)
  - `GET /transferencias/:cod_transferencia` — transferência específica
  - `GET /bens/:cod_bem/transferencias` — histórico do bem
  - `GET /locais/:cod_local/transferencias?tipo=origem` — por local
  - `GET /setores/:cod_setor/transferencias?tipo=destino` — por setor

- **Estatísticas** (apenas admin)
  - `GET /transferencias/estatisticas`
  - `GET /transferencias/estatisticas/periodo?data_inicio=2025-01-01&data_fim=2025-12-31`

### Formato de Resposta TransferenciaBem
```json
{
  "cod_transferencia": 1,
  "cod_bem": 123,
  "cod_local_origem": 10,
  "cod_local_destino": 45,
  "status": "pendente",
  "motivo": "Relocação",
  "data_solicitacao": "2025-08-27T10:00:00Z",
  "bem": { "numero_patrimonio": "ABC-123", "nome_bem": "Notebook" },
  "localOrigem": { "nome_local": "Lab 1", "setor": { "nome_setor": "TI" } },
  "localDestino": { "nome_local": "Lab 2", "setor": { "nome_setor": "Física" } },
  "usuarioSolicitante": { "nome": "João Silva" }
}
```

## Acesso a Imagens
- As URLs retornadas em `imagem1..3` começam com `/uploads/bens/...`.
- Para exibir no frontend: `const url = BASE_URL + imagem1` (ex.: `http://localhost:3000/uploads/bens/arquivo.jpg`).

## Fluxo típico no frontend
1) Login em `/api/auth/login` → guardar `token` e `perfil`.
2) Para rotas protegidas, enviar `Authorization: Bearer <token>`.
3) Listagens públicas (home/catálogos): usar `/api/public/*`.
4) Gestão (admin): usar rotas de `/api` para criar/editar/deletar e fazer upload de imagens.
5) Exibir imagens: usar o caminho retornado concatenado à base do backend.

## Considerações
- Página de erro: usar `erro` do JSON para mensagens ao usuário.
- Os endpoints de listagem retornam todos os registros (sem paginação ainda).
- Em produção, configure `UPLOAD_DIR` para volume persistente.

## Roadmap breve (para alinhar frontend futuramente)
- Paginação e filtros nas listagens (query params `page`, `limit`, `sort`, `q`).
- Remoção física do arquivo ao remover a imagem (hoje só apaga referência no banco).
- Documentação Swagger `/api/docs`.
- Padronização completa de envelopes de resposta.

---

Dúvidas ou ajustes desejados no contrato? Abra uma issue ou solicite aqui para sincronizarmos antes de continuar o frontend.
