# Tem Vaga Aí? - API Mobile

## Sobre o projeto

O **Tem Vaga Aí?** é uma aplicação voltada para estudantes que procuram moradias, quartos, kitnets, casas e apartamentos disponíveis para aluguel. Esta **API REST em Node.js + Express** atende o aplicativo mobile com autenticação, contas e anúncios.

## Disciplina

**Programação para Dispositivos Móveis**<br>
Professor: Nator Junior Carvalho da Costa<br>
Aluno: Luiz Eduardo Paiva Ribeiro<br>
UFC - Campus Quixadá<br>
Semestre 2026.2

## Público-alvo

Estudantes universitários e outras pessoas que procuram moradias para aluguel, principalmente quartos, kitnets, casas e apartamentos próximos à universidade.

## Principais funcionalidades

- listar, consultar, cadastrar, atualizar e remover categorias;
- listar, consultar, cadastrar, atualizar e remover anúncios;
- cadastrar e autenticar usuários;
- proteger sessões e alterações de anúncios por proprietário;
- atualizar perfil e trocar senha autenticadamente;
- alterar o status de um anúncio;
- filtrar anúncios por categoria;
- salvar e listar anúncios favoritos por usuário;
- relacionar cada anúncio a uma categoria;
- impedir a exclusão de categorias que possuem anúncios associados;
- manter os dados salvos mesmo após reiniciar o servidor.

As senhas são armazenadas com `scrypt`; o cliente recebe um token de sessão aleatório, enquanto somente o hash do token fica persistido. Sessões expiram após 30 dias.

## Tecnologias

- Node.js
- Express
- JavaScript
- ES Modules
- JSON
- `fs/promises`

## Entidades

### Categoria

A categoria representa o tipo de imóvel.

Campos:
- `id`
- `nome`

Regras:
- nome obrigatório;
- nome não pode ser vazio;
- não pode existir outra categoria com o mesmo nome, ignorando diferenças entre maiúsculas e minúsculas.

### Usuário

Campos: `id`, `nome`, `email`, `passwordHash`, `telefone` com DDD e `favoritos` (lista interna opcional de IDs de anúncios). O hash, os favoritos e as sessões nunca são incluídos nas respostas públicas do usuário.

### Anuncio

O anúncio representa uma moradia disponível para aluguel.

Campos:
- `id`
- `titulo`
- `descricao`
- `preco`
- `localizacao`
- `quartos`
- `banheiros`
- `status`
- `categoriaId`
- `fotos` (opcional; até 3 data URLs JPEG, PNG ou WebP de até 1 MB cada)
- `regras` (opcional; array das opções de regras da casa, sem duplicatas)
- `outrasRegras` (opcional; texto com até 1000 caracteres)
- `comodidades` (opcional; array sem duplicatas)
- `moradores` (opcional; quantidade atual, inteiro não negativo ou `null`)
- `ownerId` (interno; preenchido a partir da sessão autenticada)

Relacionamento:
- uma categoria pode possuir vários anúncios;
- cada anúncio pertence a uma categoria por meio de `categoriaId`.

## Requisitos do sistema

O arquivo de requisitos detalhados não está presente no repositório atual.

## Estrutura do projeto

```text
mobile_2026.2_tem_vaga_ai/
├── src/
│   ├── data/
│   │   ├── database.js
│   │   └── db.json
│   ├── middleware/autenticar.js
│   ├── routes/
│   │   ├── authRoutes.js
│   │   ├── anuncioRoutes.js
│   │   └── categoriaRoutes.js
│   ├── services/
│   │   ├── AuthService.js
│   │   ├── AnuncioService.js
│   │   └── CategoriaService.js
│   ├── utils/
│   │   └── gerarId.js
│   └── app.js
├── requisitos/
│   └── requisitos-do-sistema.md
├── testes/
│   └── testes-api-google-chrome.md
├── .gitignore
├── package.json
├── package-lock.json
└── README.md
```

## Como executar

É necessário ter o Node.js instalado.

Na raiz do projeto, execute:

```bash
npm install
npm test
npm start
```

O servidor ficará disponível em:

```text
http://localhost:3001
```

`PORT` pode sobrescrever a porta. `DB_FILE` pode selecionar outro arquivo JSON; contas e anúncios dessa base não são compartilhados automaticamente com a base padrão. Para acessar no Expo Go de um celular, use o IP LAN do computador, por exemplo `http://192.168.0.10:3001`.

Para executar em modo de desenvolvimento:

```bash
npm run dev
```

## Endpoints

| Método | Rota | Descrição |
| --- | --- | --- |
| GET | `/` | Verifica se a API está funcionando |
| POST | `/auth/register` | Cria conta e retorna sessão |
| POST | `/auth/login` | Valida credenciais e retorna sessão |
| GET | `/auth/me` | Consulta o usuário autenticado |
| PATCH | `/auth/me` | Atualiza nome, e-mail e telefone |
| PATCH | `/auth/password` | Altera senha após validar a senha atual |
| POST | `/auth/logout` | Revoga a sessão atual |
| GET | `/categorias` | Lista categorias |
| GET | `/categorias/:id` | Busca categoria por ID |
| POST | `/categorias` | Cria categoria |
| PUT | `/categorias/:id` | Atualiza categoria |
| DELETE | `/categorias/:id` | Remove categoria |
| GET | `/anuncios` | Lista anúncios |
| GET | `/anuncios?categoriaId=3` | Filtra anúncios por categoria |
| GET | `/anuncios/mine` | Lista anúncios do usuário autenticado |
| GET | `/anuncios/:id` | Busca anúncio por ID |
| POST | `/anuncios` | Cria anúncio para o usuário autenticado |
| PUT | `/anuncios/:id` | Atualiza anúncio próprio |
| PATCH | `/anuncios/:id/status` | Atualiza status de anúncio próprio |
| DELETE | `/anuncios/:id` | Remove anúncio próprio |
| GET | `/favoritos` | Lista os anúncios salvos da conta autenticada |
| PUT | `/favoritos/:id` | Salva o anúncio para a conta autenticada |
| DELETE | `/favoritos/:id` | Remove o anúncio dos salvos |

As rotas autenticadas exigem `Authorization: Bearer <token>`. O cadastro exige nome, e-mail válido, telefone brasileiro com DDD (10 ou 11 dígitos) e senha com ao menos 8 caracteres, uma letra maiúscula e um número. O telefone atual do proprietário é retornado publicamente nos anúncios. Recuperação de senha por e-mail não está implementada.

As três rotas de favoritos são autenticadas. `PUT` e `DELETE` não exigem corpo e são idempotentes; `PUT` retorna o anúncio e rejeita IDs inexistentes. Usuários antigos sem a lista começam com favoritos vazios. Excluir um anúncio remove suas referências dos favoritos de todas as contas.

As alterações de categorias ainda não exigem autenticação ou autorização administrativa. Não exponha esta API à internet: antes de uma implantação real, adicione controle de acesso, limitação de tentativas de login e HTTPS.

## Exemplos de dados

### Criar categoria

```json
{
  "nome": "República"
}
```

### Criar anúncio

```json
{
  "titulo": "Kitnet próxima à UFC",
  "descricao": "Kitnet mobiliada próxima ao campus.",
  "preco": 650,
  "localizacao": "Centro, Quixadá",
  "quartos": 1,
  "banheiros": 1,
  "categoriaId": 3,
  "status": "published"
}
```

Caso `status` não seja informado no cadastro, a API utiliza `published`.
As regras aceitas são `Não fumar`, `Proibido som após as 21h`, `Proibido festas`, `Não são permitidos animais`, `Manter áreas comuns limpas`, `Respeitar os horários de silêncio`, `Não receber visitas sem autorização` e `Outras regras`. O texto livre é independente da seleção. As comodidades aceitas são `Mobiliado`, `Wi-Fi`, `Lavanderia` e `Garagem`. No `PUT`, os campos obrigatórios devem ser enviados; `status`, `fotos`, `regras`, `outrasRegras`, `comodidades` e `moradores` são preservados quando omitidos. `regras: []`, `outrasRegras: ""`, `comodidades: []` e `moradores: null` limpam os respectivos valores. Anúncios antigos retornam comodidades vazias e moradores não informados (`null`).

## Status dos anúncios

Os valores aceitos são:

- `published`
- `reserved`
- `completed`
- `cancelled`

## Códigos HTTP

- `200 OK`: requisição bem-sucedida;
- `201 Created`: recurso criado com sucesso;
- `204 No Content`: exclusão realizada com sucesso;
- `400 Bad Request`: dados inválidos;
- `404 Not Found`: recurso não encontrado;
- `409 Conflict`: conflito de regra de negócio;
- `500 Internal Server Error`: erro interno inesperado.

## Persistência

Os dados ficam armazenados em `categorias`, `anuncios`, `usuarios` e `sessoes` no arquivo:

```text
src/data/db.json
```

A leitura e a gravação são feitas com `fs/promises` do Node.js. O arquivo local `db.json` não é versionado; quando não existe, é criado a partir de `db.example.json`, com categorias e sem contas ou anúncios. As escritas são serializadas no processo e usam substituição atômica do arquivo. Por isso, categorias, anúncios, fotos, usuários e sessões continuam salvos após o servidor ser encerrado e iniciado novamente. Execute apenas uma instância da API por arquivo JSON; armazenamento de imagens e dados em produção exige uma solução apropriada.

O campo interno `sequencias` guarda os últimos IDs atribuídos por coleção para evitar reutilizá-los após exclusões. Bases antigas sem esse campo continuam funcionando: a sequência começa a partir do maior ID existente. IDs excluídos antes desta atualização não podem ser identificados retroativamente. Campos de coleção presentes em formato inválido são rejeitados, em vez de substituídos por listas vazias.

## Organização com Git

O fluxo previsto para o trabalho utiliza:

- `main`: versão estável;
- `develop`: integração das funcionalidades;
- `feature/*`: desenvolvimento de funcionalidades e ajustes.
