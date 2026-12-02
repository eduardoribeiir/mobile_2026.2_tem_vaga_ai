## Identificação da Equipe

**Disciplina:** Programação para Dispositivos Móveis<br>
**Período:** 2026.2<br>
**Projeto:** Tem Vaga Aí?<br>
**Equipe:** [PREENCHER]<br>
**Professor:** Nator Junior Carvalho da Costa<br>
**Instituição:** UFC – Campus Quixadá

| Nome completo | Matrícula | Turma | Turno | GitHub |
|---|---|---|---|---|
| Luiz Eduardo Paiva Ribeiro | [PREENCHER] | [PREENCHER] | [PREENCHER] | [eduardoribeiir](https://github.com/eduardoribeiir) |
| Integrante 2 (se houver) | [PREENCHER] | [PREENCHER] | [PREENCHER] | [PREENCHER] |

## Descrição do projeto

### Problema
Quem chega a uma cidade universitária para estudar costuma procurar moradia por indicações, grupos de mensagens e anúncios dispersos, sem padronização de preço, localização ou tipo de imóvel. Do outro lado, quem tem um quarto, kitnet, casa ou apartamento disponível não tem um canal específico para divulgá-lo ao público estudantil.

### Público-alvo
Estudantes universitários e demais pessoas que buscam moradia para aluguel (quartos, repúblicas, kitnets, casas e apartamentos), além de proprietários e moradores que desejam anunciar vagas.

### Contexto de utilização
Uso diário em dispositivo móvel, principalmente no período de ingresso na universidade ou de mudança de moradia, com foco em opções próximas ao campus.

### Objetivo principal
Conectar quem procura moradia a quem a oferece por meio de anúncios estruturados (título, preço, tipo, localização, quartos, banheiros, status) e de uma navegação simples.

### Caso concreto
Maria passa no vestibular e se muda para **Quixadá** para estudar na UFC. Ela precisa de um quarto próximo ao campus por até R$ 500 por mês. No aplicativo, ela busca por bairro (ex.: "Centro"), aplica filtros de preço máximo, tipo de moradia e número mínimo de quartos, compara os anúncios em cartões (preço, localização, quartos e banheiros), abre os detalhes de cada vaga e salva as favoritas para decidir depois. Já o proprietário de uma kitnet publica o anúncio pelo próprio app e, quando a vaga é ocupada, altera o status para "reservado" ou "concluído".

### Funcionalidades
| Funcionalidade | Situação |
|---|---|
| Listar, consultar, criar, editar, excluir anúncios | **Implementada e integrada à API** |
| Alterar status do anúncio (published, reserved, completed, cancelled) | **Implementada e integrada à API** |
| Filtrar por categoria (tipo de moradia) | **Implementada e integrada à API** (`?categoriaId=`) |
| Busca por bairro/título, preço máximo, mínimo de quartos | Implementada **no app** (filtragem local sobre a lista retornada pela API) |
| Listar categorias nos filtros e formulários | **Implementada e integrada à API** |
| Favoritos | **Integrados à API**, salvos por conta |
| Cadastro, login e sessão | **Integrados à API**; senhas armazenadas com hash e sessão autenticada |
| Perfil e alteração de senha | **Integrados à API**; alteração exige a senha atual |
| Meus anúncios | **Integrado à API**; permite editar e excluir anúncios próprios no menu ou nos detalhes |
| Recuperação de senha | Interface pronta; **pendente** (necessita serviço de envio de e-mail) |
| Fotos dos anúncios | **Integradas à API**, até 3 imagens por anúncio |
| Regras da casa | **Integradas à API**, com seleção múltipla e texto adicional |
| Contato por WhatsApp | **Integrado**; usa o telefone informado pelo anunciante |
| Comodidades e número de moradores atuais | **Integrados à API** |
| Endereço estruturado (CEP, rua, número) | **Planejado** (campos inexistentes na API) |

### Benefícios
- **Estudantes:** busca centralizada, comparação rápida, informações essenciais visíveis nos cartões e lista de favoritos.
- **Anunciantes:** formulário padronizado, controle do status da vaga e atualização imediata da lista.

## API REST

Código-fonte em [`backend/src/`](./backend/src). A API foi alinhada ao app mobile e oferece cadastro, autenticação e anúncios por proprietário.

- **Linguagem:** JavaScript (ES Modules)
- **Framework:** Node.js + Express
- **Persistência:** arquivo local JSON (`backend/src/data/db.json`), lido e gravado com `fs/promises`; os dados permanecem após reiniciar o servidor. Ele não é versionado; na primeira execução é criado a partir de `db.example.json`, sem usuários ou anúncios.
- **Pré-requisito:** Node.js instalado

### Instalação e execução
```bash
cd backend
npm install
npm test         # testes da autenticação e do ciclo de anúncios
npm start        # servidor em http://localhost:3001 (porta padrão em src/app.js)
npm run dev      # modo de desenvolvimento
```
> **Atenção:** o README original do backend mencionava a porta 3000; o código e o arquivo `testes.http` usam 3001. O backend permite sobrescrever a porta pela variável `PORT`.

**Variáveis de ambiente do backend:** `PORT` (opcional; padrão `3001`) e `DB_FILE` (opcional; caminho do arquivo JSON, padrão `backend/src/data/db.json`). Se usar outro `DB_FILE`, contas e anúncios são os daquela outra base.

### Estrutura
```
backend/src/
├── data/ (database.js, db.json)
├── middleware/ (autenticar.js)
├── routes/ (authRoutes.js, anuncioRoutes.js, categoriaRoutes.js)
├── services/ (AuthService.js, AnuncioService.js, CategoriaService.js)
└── app.js
```

### Entidades
**Categoria** — `id`, `nome` (obrigatório, não vazio, sem duplicidade ignorando maiúsculas/minúsculas).<br>
**Usuário** — `id`, `nome`, `email`, hash de senha e telefone com DDD. O backend nunca retorna o hash de senha; a senha é derivada com `scrypt`.<br>
**Anúncio** — `id`, `titulo`, `descricao`, `preco`, `localizacao`, `quartos`, `banheiros`, `moradores`, `comodidades`, `status`, `categoriaId`, `fotos`, `regras`, `outrasRegras` e proprietário interno. Cada anúncio autenticado pertence ao usuário que o criou; o telefone público acompanha o telefone atual do proprietário.

### Endpoints
| Método | Rota | Finalidade |
|---|---|---|
| GET | `/` | Verifica se a API está funcionando |
| POST | `/auth/register` | Cria conta e inicia sessão |
| POST | `/auth/login` | Valida credenciais e inicia sessão |
| GET | `/auth/me` | Consulta o usuário autenticado |
| PATCH | `/auth/me` | Atualiza nome, e-mail e telefone |
| PATCH | `/auth/password` | Altera senha após validar a senha atual |
| POST | `/auth/logout` | Revoga a sessão atual |
| GET | `/categorias` | Lista categorias |
| GET | `/categorias/:id` | Busca categoria por ID |
| POST | `/categorias` | Cria categoria |
| PUT | `/categorias/:id` | Atualiza categoria |
| DELETE | `/categorias/:id` | Remove categoria (bloqueado se houver anúncios associados) |
| GET | `/anuncios` | Lista anúncios; aceita `?categoriaId=` |
| GET | `/anuncios/mine` | Lista anúncios do usuário autenticado |
| GET | `/anuncios/:id` | Busca anúncio por ID |
| POST | `/anuncios` | Cria anúncio para o usuário autenticado |
| PUT | `/anuncios/:id` | Atualiza anúncio próprio |
| PATCH | `/anuncios/:id/status` | Atualiza o status de anúncio próprio |
| DELETE | `/anuncios/:id` | Remove anúncio próprio |
| GET | `/favoritos` | Lista anúncios salvos da conta autenticada |
| PUT | `/favoritos/:id` | Salva um anúncio para a conta autenticada |
| DELETE | `/favoritos/:id` | Remove um anúncio dos salvos |

As rotas autenticadas recebem `Authorization: Bearer <token>`. O token tem validade de 30 dias; somente seu hash é persistido. Senhas exigem 8 caracteres, uma letra maiúscula e um número.
O cadastro também exige telefone brasileiro com DDD (10 ou 11 dígitos), que será divulgado nos anúncios. Contas antigas sem telefone podem atualizá-lo em Informações pessoais.
Favoritos são gravados por usuário no `db.json`; as operações PUT e DELETE são idempotentes e não exigem corpo. A exclusão de um anúncio remove suas referências dos favoritos.
Fotos são opcionais, armazenadas no JSON como data URLs JPEG, PNG ou WebP: até 3 fotos de 1 MB cada. O app reduz as imagens antes do envio; a persistência em JSON é destinada a testes, não a produção.
`regras` é um array opcional, sem duplicatas, com as opções exibidas no formulário; `outrasRegras` é um texto opcional de até 1000 caracteres. Ambos podem ser usados separadamente. Ao editar pela API, omitir esses campos preserva seus valores; enviar `[]` ou `""` os limpa. Anúncios antigos sem esses campos continuam disponíveis.
`comodidades` é um array opcional, sem duplicatas, com `Mobiliado`, `Wi-Fi`, `Lavanderia` e `Garagem`. `moradores` é a quantidade atual de moradores, um inteiro não negativo ou `null` quando não informado. No `PUT`, omitir esses campos preserva seus valores; `[]` e `null` os limpam. Anúncios antigos retornam lista vazia e moradores não informados.

### Exemplos de requisição (de `testes.http`)
```http
POST /anuncios
Authorization: Bearer <token>
Content-Type: application/json

{
  "titulo": "Quarto próximo à UFC",
  "descricao": "Quarto mobiliado próximo ao campus.",
  "preco": 450,
  "localizacao": "Centro, Quixadá",
  "quartos": 1,
  "banheiros": 1,
  "categoriaId": 4,
  "moradores": 3,
  "comodidades": ["Mobiliado", "Wi-Fi"],
  "regras": ["Não fumar", "Manter áreas comuns limpas"],
  "outrasRegras": "Organizar a cozinha depois do uso."
}
```
```http
PATCH /anuncios/1/status
Authorization: Bearer <token>
Content-Type: application/json

{ "status": "reserved" }
```
Na criação, a API responde HTTP `201` com o anúncio criado, incluindo `id`, `status`, `fotos` e o telefone do anunciante. A listagem retorna um array; uma lista sem anúncios é `[]`.

### Validações e regras de negócio
- Nome de categoria obrigatório, não vazio e único (sem diferenciar maiúsculas/minúsculas).
- `status` aceito: `published`, `reserved`, `completed`, `cancelled`; se omitido na criação, usa `published`.
- Categoria com anúncios associados não pode ser excluída. O app permite listar e selecionar categorias; a administração de categorias está disponível apenas na API.

**Segurança:** a API é para desenvolvimento: as rotas de alteração de categorias ainda não têm controle de administrador, não há limitação de tentativas de login e o acesso LAN padrão usa HTTP. O token do app é guardado em AsyncStorage. Não exponha esta configuração à internet ou a redes não confiáveis; uma implantação real precisa de HTTPS, armazenamento seguro e autorização administrativa.

### Códigos HTTP
`200` sucesso · `201` criado · `204` exclusão sem conteúdo · `400` dados inválidos · `404` não encontrado · `409` conflito de regra de negócio · `500` erro interno.

## Aplicação mobile

Código em [`frontend/`](./frontend).

### Tecnologias
React Native, Expo (SDK 54), TypeScript, React Navigation (stack + abas), Axios, AsyncStorage, `@expo/vector-icons`.

### Organização
```
frontend/
├── App.tsx · index.ts · app.json · .env.example
├── assets/            logomarca, foto de Quixadá, ícones
└── src/
    ├── screens/       telas (auth/ = autenticação)
    ├── components/    Button, Input, Chip, AnuncioCard, Header, ActionSheet, StateView, Notice
    ├── navigation/    pilha + abas inferiores
    ├── services/      Axios central (api.ts), anuncios.ts, categorias.ts
    ├── contexts/      Auth (API), Favoritos (local), App (categorias e filtros)
    ├── hooks/         useAnuncios
    ├── theme/ types/ utils/
```

### Instalação e execução
```bash
cd frontend
npm install
npx expo install --fix      # alinha versões de dependências ao SDK instalado
cp .env.example .env        # EXPO_PUBLIC_API_URL é opcional
npm start -- --lan          # abra no Expo Go (QR code) ou emulador
```
Suba a API antes (seção anterior). Por padrão, o app usa o host LAN informado pelo Expo/Metro e a porta `3001`, permitindo acesso pelo Expo Go no celular na mesma rede Wi-Fi. Se necessário, defina `EXPO_PUBLIC_API_URL`: no emulador Android `http://10.0.2.2:3001`; no aparelho físico `http://IP-DA-SUA-MAQUINA:3001`; no iOS Simulator `http://localhost:3001`.
Use o backend atualizado desta pasta, não uma cópia antiga. Reinicie o Expo com cache limpo (`npx expo start --lan --clear`) após instalar as dependências. A Home mostra somente o que a API retorna. Os anúncios de demonstração identificados foram removidos; novos anúncios permanecem na base após reiniciar.

### Telas implementadas (15)
Login · Cadastro · Recuperação de senha (e-mail, código, nova senha) · Buscar · Filtros · Detalhes · Favoritos · Perfil · Informações pessoais · Alterar senha · Meus anúncios · Criar/Editar anúncio (formulário completo).

### Integrado ao backend
Cadastro/login, sessão autenticada, perfil, alteração de senha; listagem, detalhe, criação, edição, exclusão e mudança de status de anúncios próprios; listagem de categorias; filtro `categoriaId`; tratamento de erros de conexão/HTTP e estados de carregamento/vazio.

### Pendente (sem suporte na API)
Recuperação de senha por e-mail, endereço estruturado e filtros por comodidades.

### Protótipo
As telas de referência estão em [`docs/prototipo/`](./docs/prototipo):
[Login](./docs/prototipo/1.%20Login.png) ·
[Cadastro](./docs/prototipo/2.%20Cadastro.png) ·
[Recuperar senha – e-mail](./docs/prototipo/3.%20Esqueci%20a%20senha.png) ·
[Recuperar senha – código](./docs/prototipo/3.1%20Esqueci%20a%20senha-1.png) ·
[Recuperar senha – nova senha](./docs/prototipo/3.2%20Esqueci%20a%20senha-2.png) ·
[Buscar](./docs/prototipo/4.%20Home.png) ·
[Filtros](./docs/prototipo/5.%20Filtro%20home.png) ·
[Detalhes](./docs/prototipo/6.%20Anuncio.png) ·
[Favoritos](./docs/prototipo/7.%20Anuncios%20salvos.png) ·
[Meus anúncios](./docs/prototipo/8.%20Meus%20anuncios.png) ·
[Criar anúncio](./docs/prototipo/9.%20Criar%20Anuncio.png) ·
[Perfil](./docs/prototipo/10.%20Perfil.png)

## Organização Git

| Branch | Finalidade |
|---|---|
| `main` | Versão estável/entregável |
| `develop` | Integração das funcionalidades em desenvolvimento |
| `feature/*` | Uma branch por funcionalidade (ex.: `feature/frontend-mobile`, `feature/login`, `feature/cadastro`, `feature/integracao-api`) |

**Fluxo:** criar `feature/*` a partir de `develop` → commits pequenos → Pull Request para `develop` → revisão/validação → merge em `main` apenas para entregas estáveis. Nenhuma alteração direta na `main`.

O repositório reúne `backend`, `frontend` e as telas de referência. Na verificação anterior à publicação, o GitHub possuía `main` e `master`, sem `develop` ou `feature/*`; é necessário estabelecer esse fluxo de branches para a equipe.

| Integrante | Funcionalidade | Branch | Commits / Pull Requests |
|---|---|---|---|
| Luiz Eduardo Paiva Ribeiro | API REST e documentação | `main` | [Histórico verificado no GitHub](https://github.com/eduardoribeiir/mobile_2026.2_tem_vaga_ai/commits/main/) |
| Luiz Eduardo Paiva Ribeiro | Frontend mobile e integração com a API | [PREENCHER] | [PREENCHER] |
