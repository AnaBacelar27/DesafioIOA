# Documentação técnica — Protótipo IOA | ITC São Luís

Este documento descreve as linguagens, tecnologias e a arquitetura do protótipo, com diagramas para apoiar a equipe e a avaliação do desafio. Os diagramas usam [Mermaid](https://mermaid.js.org/) e aparecem renderizados direto no GitHub.

**Sumário**

1. [Visão geral](#1-visão-geral)
2. [Linguagens e tecnologias](#2-linguagens-e-tecnologias)
3. [Arquitetura em camadas](#3-arquitetura-em-camadas)
4. [Módulos e dependências](#4-módulos-e-dependências)
5. [Modelo de dados](#5-modelo-de-dados)
6. [Fluxos principais](#6-fluxos-principais)
7. [Estados de lotação e de inscrição](#7-estados-de-lotação-e-de-inscrição)
8. [Mapa de navegação](#8-mapa-de-navegação)
9. [Implantação com Docker](#9-implantação-com-docker)
10. [Caminho para produção](#10-caminho-para-produção)

---

## 1. Visão geral

O protótipo tem três partes:

| Parte | Endereço | Para quem | O que faz |
|---|---|---|---|
| Landing page | `/` | Dentistas e público | Apresenta ensino, espaço premium, networking e cursos em destaque |
| Cursos | `/pages/cursos.html` e `/pages/curso-detalhes.html?id=…` | Dentistas e público | Catálogo com filtros, página de cada curso e reserva de vaga em 3 etapas |
| Painel administrativo | `/admin` | Equipe IOA | Gerencia cursos/eventos, docentes, textos e fotos da página inicial, inscrições e backup |

É um **site estático**: não há servidor de aplicação nem banco de dados. Todo o comportamento roda no navegador, e as edições feitas no painel ficam no `localStorage` do navegador. O código foi organizado para que essa camada de dados seja trocada por uma API real sem reescrever as telas (seção 10).

```mermaid
flowchart LR
    V["Visitante<br/>(dentista)"] -->|navega e reserva vaga| S["Site público<br/>landing + cursos"]
    A["Equipe IOA<br/>(administrador)"] -->|edita conteúdo| P["Painel /admin"]
    P -->|grava| LS[("localStorage<br/>do navegador")]
    S -->|lê edições| LS
    S -->|registra inscrição| LS
    S -.->|links externos| EXT["WhatsApp · Google Maps<br/>Redes sociais · redeioa.com.br"]
```

---

## 2. Linguagens e tecnologias

### 2.1 Linguagens

| Linguagem | Onde | Por quê |
|---|---|---|
| **HTML5** | `index.html`, `pages/*.html`, `admin/index.html` | Estrutura semântica (`header`, `main`, `nav`, `section`, `article`, `dialog` via ARIA), boa para acessibilidade e SEO |
| **CSS3** | `css/*.css` | Visual completo da marca sem frameworks: variáveis (*custom properties*), Grid, Flexbox, `clamp()`, `:has()`, `@media`, animações |
| **JavaScript (ES2017+, sem build)** | `js/*.js` | Interatividade, renderização de componentes, filtros, validação, painel admin. Roda direto no navegador, sem transpilar |
| **JSON** | Backup do painel | Formato de exportação/importação dos dados |
| **Dockerfile / YAML** | `Dockerfile`, `docker-compose.yml` | Empacotamento e execução padronizada |
| **Nginx config** | `docker/nginx.conf` | Servidor web dentro do contêiner |

### 2.2 Tecnologias e recursos

| Tecnologia | Uso no projeto |
|---|---|
| **Nginx 1.27 (Alpine)** | Serve os arquivos estáticos; gzip; cache de imagens; cabeçalho `nosniff`; bloqueia arquivos ocultos; redireciona `/admin` → `/admin/` |
| **Docker + Docker Compose** | Serviço `site` (porta 8080, imagem com os arquivos copiados) e serviço `dev` (porta 8081, pasta montada para editar sem rebuild) |
| **Google Fonts — Quicksand** | Tipografia da identidade visual |
| **Ícones Lucide (licença ISC)** | Traçados SVG embutidos em `main.js` e `admin.js` — sem biblioteca externa |
| **Web Storage API** | `localStorage` guarda edições e inscrições; `sessionStorage` guarda a sessão do painel |
| **IntersectionObserver** | Animações de entrada (*reveal*) e preenchimento das barras de lotação ao rolar |
| **Intl.NumberFormat / toLocaleDateString** | Moeda em reais e datas em português |
| **FileReader + Canvas** | Redimensiona e comprime fotos enviadas no painel antes de salvar |
| **Blob + URL.createObjectURL** | Download do backup (JSON) e das inscrições (CSV) |
| **MutationObserver** | Detecta o fechamento das caixas de confirmação do painel |
| **Apple Vision (fora do site)** | Usado uma vez para recortar as fotos dos docentes (PNG com fundo transparente) |
| **Git + GitHub** | Versionamento em `AnaBacelar27/DesafioIOA` |

### 2.3 O que **não** foi usado (e por quê)

- **Sem frameworks (React, Vue, Bootstrap…)**: requisito do desafio; mantém o protótipo leve, sem etapa de build e fácil de abrir em qualquer máquina.
- **Sem back-end/banco**: o foco é validar experiência e fluxo. A API simulada (`IOA.api`) e a camada `IOA_STORE` já isolam o acesso a dados.
- **Sem bibliotecas de terceiros em JS**: tudo é código próprio, sem dependências a atualizar.

---

## 3. Arquitetura em camadas

```mermaid
flowchart TB
    subgraph Apresentacao["Apresentação — HTML + CSS"]
        H1["index.html"]
        H2["pages/cursos.html"]
        H3["pages/curso-detalhes.html"]
        H4["admin/index.html"]
        CSS["global.css · components.css · pages.css<br/>responsive.css · admin.css"]
    end

    subgraph Logica["Lógica de interface — JavaScript"]
        MAIN["main.js<br/>núcleo: ícones, header/footer, cards,<br/>modal, lightbox, toast, conteúdo editável"]
        FORMS["forms.js<br/>validação e máscaras"]
        CURSOS["cursos.js<br/>catálogo, filtros, página do curso,<br/>reserva em 3 etapas"]
        ADMIN["admin.js<br/>painel: cursos, docentes, página,<br/>inscrições, backup"]
    end

    subgraph Dados["Dados — js/data.js"]
        DATA["IOA_DATA<br/>dados padrão: config, cursos,<br/>docentes, imagens, conteúdo"]
        API["IOA.api<br/>acesso por Promises"]
        STORE["IOA_STORE<br/>salvar · inscrições · backup · restaurar"]
    end

    LS[("localStorage")]

    H1 & H2 & H3 & H4 --> CSS
    H1 & H2 & H3 --> MAIN
    H4 --> MAIN
    CURSOS --> MAIN
    CURSOS --> FORMS
    ADMIN --> MAIN
    ADMIN --> FORMS
    MAIN --> API --> DATA
    ADMIN --> STORE
    CURSOS --> STORE
    STORE <--> LS
    STORE --> DATA
```

**Responsabilidades**

- **Apresentação:** marcação semântica e estilos. As páginas contêm apenas a estrutura; cabeçalho e rodapé são injetados por `main.js` (`data-component="header"` / `"footer"`).
- **Lógica de interface:** cada página carrega só os scripts de que precisa. Os módulos se comunicam por objetos globais (`window.IOA`, `window.IOA_FORMS`).
- **Dados:** `data.js` define os dados padrão e, ao carregar, aplica por cima as edições salvas no navegador. Telas públicas leem via `IOA.api`; o painel e a reserva gravam via `IOA_STORE`.

---

## 4. Módulos e dependências

Ordem de carregamento dos scripts em cada página:

```mermaid
flowchart LR
    subgraph Landing["index.html"]
        direction LR
        L1["data.js"] --> L2["main.js"]
    end
    subgraph Cursos["cursos.html / curso-detalhes.html"]
        direction LR
        C1["data.js"] --> C2["main.js"] --> C3["forms.js"] --> C4["cursos.js"]
    end
    subgraph Admin["admin/index.html"]
        direction LR
        A1["data.js"] --> A2["main.js"] --> A3["forms.js"] --> A4["admin.js"]
    end
```

Principais funções expostas por cada módulo:

```mermaid
classDiagram
    class IOA_DATA {
        +config
        +professores[]
        +cursos[]
        +imagens
        +conteudo
        +padrao
    }
    class IOA_STORE {
        +save()
        +inscricoes()
        +addInscricao(rec)
        +setInscricoes(list)
        +exportar()
        +importar(obj)
        +reset()
    }
    class IOA {
        +api.getCursos()
        +api.getCurso(id)
        +api.getProfessor(id)
        +courseCard(curso)
        +courseStatus(curso)
        +occupancy(curso)
        +profCutout(prof, size)
        +applyContent()
        +modal
        +lightbox
        +toast(msg)
        +routes
    }
    class IOA_FORMS {
        +validate(form, extra)
        +liveValidation(form)
        +serialize(form)
        +summaryHTML(rows)
        +protocol(prefix)
    }
    class cursos_js {
        initCatalog()
        initDetail()
        openEnrollment(curso)
    }
    class admin_js {
        route()
        viewPainel()
        viewCursos()
        viewCurso(id)
        viewDocentes()
        viewPagina()
        viewInscricoes()
        viewDados()
    }
    IOA_STORE --> IOA_DATA : sobrepõe edições
    IOA --> IOA_DATA : lê
    cursos_js --> IOA
    cursos_js --> IOA_FORMS
    cursos_js --> IOA_STORE : registra inscrição
    admin_js --> IOA
    admin_js --> IOA_FORMS
    admin_js --> IOA_STORE : salva edições
```

---

## 5. Modelo de dados

Estrutura dos registros em `js/data.js` (e no arquivo de backup do painel):

```mermaid
erDiagram
    PROFESSOR ||--o{ CURSO : "conduz"
    CURSO ||--o{ MODULO : "ementa"
    CURSO ||--o{ MATERIAL : "materiais"
    CURSO ||--|| VAGAS : "vagas"
    CURSO ||--|| CERTIFICACAO : "certificacao"
    CURSO }o--o| IMAGEM : "imagem de capa"
    CURSO ||--o{ INSCRICAO : "recebe"

    PROFESSOR {
        string id PK
        string nome
        string iniciais
        string titulo
        string formacao
        string experiencia
        string[] especializacoes
        string bio
        string linkedin
        string foto "PNG recortado ou data URL"
        bool curriculoPendente
    }
    CURSO {
        string id PK "slug, usado na URL"
        string titulo
        string categoria
        string modalidade
        int cargaHoraria
        date dataInicio
        date dataFim
        string horario
        string local
        number preco
        int parcelas
        string status "abertas, em-breve, encerradas"
        bool publicado "false = rascunho"
        bool destaque "aparece na landing"
        string icone
        string resumo
        string sobre
        string professorId FK
        bool demo
    }
    VAGAS {
        int capacidade
        int preenchidas
    }
    MODULO {
        string titulo
        int horas
        string descricao
        string[] conteudos
    }
    MATERIAL {
        string nome
        string icone
    }
    CERTIFICACAO {
        bool oferece
        string criterios
        string emissor
    }
    IMAGEM {
        string src
        string alt
        bool oficial
    }
    INSCRICAO {
        string protocolo PK
        datetime criadoEm
        string cursoId FK
        string nome
        string email
        string telefone
        string formacao
        string cidade
        string pagamento "avista ou parcelado"
        number valor
    }
```

**Conteúdo da página inicial** (`IOA_DATA.conteudo`) é um mapa chave → valor ligado ao HTML por atributos:

| Chave | Elemento na landing |
|---|---|
| `hero.titulo`, `hero.texto`, `hero.imagem` | Topo da página |
| `ensino.titulo`, `ensino.texto`, `ensino.imagem` | Seção Ensino |
| `espaco.titulo`, `espaco.texto`, `galeria.N.imagem`, `galeria.N.legenda` | Seção Espaço premium (N = 1 a 3) |
| `networking.titulo`, `networking.texto` | Seção Networking |
| `cursos.titulo`, `cursos.texto`, `cta.titulo` | Cursos em destaque e chamada final |

No HTML: `data-cms="chave"` recebe o texto (trecho entre `*asteriscos*` vira destaque dourado) e `data-cms-src="chave"` recebe a imagem.

**Chaves no navegador**

| Chave | Armazenamento | Conteúdo |
|---|---|---|
| `ioa-admin:dados` | localStorage | Cursos, docentes e conteúdo editados no painel |
| `ioa-admin:inscricoes` | localStorage | Lista de inscrições feitas no site |
| `ioa-admin:sessao` | sessionStorage | Sessão de demonstração do painel (some ao fechar a aba) |

---

## 6. Fluxos principais

### 6.1 Carregamento de uma página pública

```mermaid
sequenceDiagram
    autonumber
    actor U as Visitante
    participant B as Navegador
    participant N as Nginx
    participant D as data.js
    participant LS as localStorage
    participant M as main.js
    participant C as cursos.js

    U->>B: abre /pages/cursos.html
    B->>N: GET HTML, CSS, JS, imagens
    N-->>B: arquivos estáticos
    B->>D: executa data.js
    D->>LS: lê "ioa-admin:dados"
    LS-->>D: edições do painel (se houver)
    D->>D: sobrepõe edições aos dados padrão
    B->>M: executa main.js
    M->>M: injeta header e footer, aplica conteúdo editável
    B->>C: executa cursos.js
    C->>M: IOA.api.getCursos()
    M-->>C: cursos publicados (sem rascunhos)
    C->>B: renderiza filtros e cards com lotação
    B-->>U: catálogo pronto
```

### 6.2 Reserva de vaga (simulada)

```mermaid
sequenceDiagram
    autonumber
    actor U as Visitante
    participant P as Página do curso
    participant F as forms.js
    participant S as IOA_STORE
    participant LS as localStorage

    U->>P: clica "Garantir minha vaga"
    P->>P: verifica courseStatus (pode inscrever?)
    P-->>U: modal etapa 1 — Dados
    U->>P: preenche nome, e-mail, telefone, formação
    P->>F: validate(form)
    alt dados inválidos
        F-->>U: campos destacados com mensagem
    else dados válidos
        P-->>U: etapa 2 — Pagamento (à vista ou parcelado)
        U->>P: escolhe pagamento e aceita condições
        P->>F: protocol("INS")
        P->>S: addInscricao(registro)
        S->>LS: grava em "ioa-admin:inscricoes"
        S->>LS: ocupa 1 vaga do curso em "ioa-admin:dados"
        P-->>U: etapa 3 — Confirmação com protocolo
    end
    Note over U,LS: Nenhum pagamento é processado. Em produção,<br/>a etapa 2 direciona ao gateway de pagamento.
```

### 6.3 Edição de curso no painel

```mermaid
sequenceDiagram
    autonumber
    actor A as Administrador
    participant R as Roteador (hash)
    participant E as Editor de curso
    participant S as IOA_STORE
    participant LS as localStorage
    participant Site as Site público

    A->>R: abre /admin#/cursos/<id>
    R->>R: sessão válida? senão, tela de login
    R->>E: viewCurso(id) com cópia do curso
    loop a cada alteração
        A->>E: edita campos, capa, módulos
        E->>E: atualiza pré-visualização do card
        E->>E: marca "alterações não salvas"
    end
    A->>E: Salvar alterações
    E->>E: valida datas, vagas e campos obrigatórios
    E->>S: save()
    S->>LS: grava "ioa-admin:dados"
    alt sem espaço no navegador
        S-->>A: aviso para usar imagens menores
    else gravado
        S-->>A: "Alterações salvas"
    end
    Site->>LS: próxima visita lê os dados atualizados
```

### 6.4 Backup entre computadores

```mermaid
flowchart LR
    subgraph PC1["Computador A"]
        P1["Painel /admin"] -->|Exportar| J["backup-ioa-itc-AAAA-MM-DD.json"]
    end
    J -->|envia o arquivo| P2
    subgraph PC2["Computador B"]
        P2["Painel /admin"] -->|Importar| LS2[("localStorage")]
        LS2 --> S2["Site com as mesmas edições"]
    end
```

---

## 7. Estados de lotação e de inscrição

A situação exibida em cada curso é calculada por `IOA.courseStatus()` a partir do status cadastrado, da data de início e da ocupação. As faixas de ocupação são configuráveis em `config.lotacao.faixas`.

```mermaid
stateDiagram-v2
    [*] --> Rascunho: publicado = false
    Rascunho --> Verificacao: publicar
    Verificacao --> Encerradas: status "encerradas" ou data de início já passou
    Verificacao --> EmBreve: status "em-breve"
    Verificacao --> Esgotado: vagas preenchidas = capacidade
    Verificacao --> Abertas: há vagas

    state Abertas {
        [*] --> Andamento
        Andamento --> Preenchendo: acima de 30%
        Preenchendo --> UltimasVagas: acima de 70%
        UltimasVagas --> QuaseEsgotado: acima de 90%
    }
    Abertas --> Esgotado: última vaga ocupada

    Encerradas --> [*]
    Esgotado --> [*]
```

| Estado | Rótulo no site | Pode reservar? |
|---|---|---|
| Andamento (até 30%) | Inscrições em andamento | Sim |
| Preenchendo (31–70%) | Vagas sendo preenchidas | Sim |
| Últimas vagas (71–90%) | Últimas vagas | Sim |
| Quase esgotado (91–99%) | Quase esgotado | Sim |
| Esgotado (100%) | Esgotado | Não |
| Em breve | Inscrições em breve | Não |
| Encerradas | Inscrições encerradas | Não |
| Rascunho | — (não aparece no site) | Não |

---

## 8. Mapa de navegação

```mermaid
flowchart TB
    subgraph Publico["Site público"]
        HOME["Landing /"]
        HOME --> ENS["#ensino"]
        HOME --> ESP["#espaco<br/>galeria com lightbox"]
        HOME --> NET["#networking"]
        HOME --> DEST["Cursos em destaque"]
        HOME --> CAT["Catálogo<br/>/pages/cursos.html"]
        DEST --> DET
        CAT -->|"?categoria= · busca · filtros"| CAT
        CAT --> DET["Página do curso<br/>curso-detalhes.html?id="]
        DET --> MOD["Modal de reserva<br/>Dados → Pagamento → Confirmação"]
        HOME -.-> WPP["WhatsApp da unidade"]
    end

    subgraph Painel["Painel /admin"]
        LOGIN["Login de demonstração"] --> VG["#/painel<br/>Visão geral"]
        VG --> LC["#/cursos<br/>Lista"]
        LC --> ED["#/cursos/&lt;id&gt;<br/>Editor"]
        LC --> NV["#/cursos/novo"]
        VG --> DOC["#/docentes"]
        VG --> PAG["#/pagina<br/>Página inicial"]
        VG --> INS["#/inscricoes"]
        VG --> BKP["#/dados<br/>Backup e dados"]
    end

    MOD -.->|registra| INS
    PAG -.->|altera textos e fotos| HOME
    ED -.->|altera| DET
```

---

## 9. Implantação com Docker

```mermaid
flowchart LR
    subgraph Host["Computador da equipe"]
        BR["Navegador"]
        SRC["Pasta do projeto<br/>(clone do GitHub)"]
        subgraph Docker["Docker"]
            subgraph Site["Serviço site · porta 8080"]
                NG1["Nginx 1.27 Alpine<br/>arquivos copiados na imagem"]
            end
            subgraph Dev["Serviço dev · porta 8081 · perfil dev"]
                NG2["Nginx 1.27 Alpine<br/>pasta montada somente leitura"]
            end
        end
    end
    GH["GitHub<br/>AnaBacelar27/DesafioIOA"] -->|git clone / pull| SRC
    SRC -->|docker compose up --build| NG1
    SRC -.->|volume ./ : ro| NG2
    BR -->|localhost:8080| NG1
    BR -->|localhost:8081| NG2
```

| Comando | Efeito |
|---|---|
| `docker compose up -d --build` | Cria a imagem e sobe o site em `localhost:8080` |
| `docker compose --profile dev up -d dev` | Sobe a versão de desenvolvimento em `localhost:8081` (edições aparecem ao recarregar) |
| `docker compose down` | Para os contêineres |
| `python3 -m http.server 8080` | Alternativa sem Docker |

**Configuração do Nginx** (`docker/nginx.conf`): `try_files` para arquivos estáticos, `absolute_redirect off` (mantém a porta 8080 no redirecionamento de `/admin`), bloqueio de arquivos ocultos, gzip para CSS/JS/SVG, `no-cache` em HTML/CSS/JS e cache de 7 dias para imagens.

---

## 10. Caminho para produção

O protótipo foi desenhado para evoluir sem reescrever as telas:

```mermaid
flowchart LR
    subgraph Hoje["Protótipo atual"]
        T1["Telas HTML/CSS/JS"] --> A1["IOA.api / IOA_STORE"] --> L1[("localStorage")]
    end
    subgraph Futuro["Produção"]
        T2["Mesmas telas"] --> A2["IOA.api / IOA_STORE<br/>trocados por fetch()"] --> B2["API / back-end"]
        B2 --> DB[("Banco de dados")]
        B2 --> PG["Gateway de pagamento"]
        B2 --> AUTH["Autenticação real<br/>do painel"]
        B2 --> MAIL["E-mail / WhatsApp<br/>de confirmação"]
    end
    Hoje ==>|substituir só a camada de dados| Futuro
```

| Item | Hoje | Produção |
|---|---|---|
| Dados | `js/data.js` + `localStorage` | API REST/GraphQL + banco |
| Login do painel | Usuário/senha de demonstração no código | Autenticação no servidor, perfis de acesso |
| Fotos enviadas | Comprimidas e guardadas no navegador | Upload para armazenamento de arquivos |
| Pagamento | Simulado | Gateway (`config.pagamento.gateway`) |
| Inscrições | Só no navegador | Banco + notificação à unidade |
| Dados dos cursos | Demonstrativos (`demo: true`) | Validados pela unidade |
