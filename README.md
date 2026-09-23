# Tem Vaga Aí? - API Mobile

## Sobre o projeto

O projeto Tem Vaga Aí é uma aplicação voltada para estudantes que procuram moradia, quartos, kitnets, casas e apartamentos disponíveis para aluguel. Esta etapa foca na criação da API REST em Node.js + Express, que será consumida futuramente por uma aplicação mobile.

## Disciplina

Programação para Dispositivos Móveis  
UFC Campus Quixadá  
2026.2

## Objetivo desta etapa

Implementar a primeira versão do backend para o sistema, com foco em duas entidades principais: Categoria e Anuncio. A API deve ser simples, funcional, organizada e compatível com os conteúdos ensinados em aula.

## Tecnologias

- Node.js
- Express
- JavaScript
- ES Modules
- JSON
- fs/promises

## Entidades

### Categoria

A categoria representa o tipo de imóvel.

Campos:
- id
- nome

Regras:
- nome obrigatório
- não pode ser vazio
- não pode repetir com diferença de maiúsculas/minúsculas

### Anuncio

O anúncio representa uma moradia disponível para aluguel.

Campos:
- id
- titulo
- descricao
- preco
- localizacao
- quartos
- banheiros
- status
- categoriaId

Relacionamento:
- uma categoria pode ter vários anúncios
- cada anúncio pertence a uma categoria

## Requisitos do sistema

Os requisitos detalhados do projeto estão na pasta:

- [requisitos/requisitos-do-sistema.md](requisitos/requisitos-do-sistema.md)

## Estrutura do projeto

```text
projeto novo/
├── src/
│   ├── data/
│   │   ├── database.js
│   │   └── db.json
│   ├── routes/
│   │   ├── anuncioRoutes.js
│   │   └── categoriaRoutes.js
│   ├── services/
│   │   ├── AnuncioService.js
│   │   └── CategoriaService.js
│   ├── utils/
│   │   └── gerarId.js
│   └── app.js
├── requisitos/
│   └── requisitos-do-sistema.md
├── .gitignore
├── package.json
├── README.md
└── node_modules/
```

## Como executar

```bash
npm install
npm start
```

Modo de desenvolvimento:

```bash
npm run dev
```

## Endpoints

| Método | Rota | Descrição |
| --- | --- | --- |
| GET | / | Rota inicial |
| GET | /categorias | Lista categorias |
| GET | /categorias/:id | Busca categoria por ID |
| POST | /categorias | Cria categoria |
| PUT | /categorias/:id | Atualiza categoria |
| DELETE | /categorias/:id | Remove categoria |
| GET | /anuncios | Lista anúncios |
| GET | /anuncios/:id | Busca anúncio por ID |
| POST | /anuncios | Cria anúncio |
| PUT | /anuncios/:id | Atualiza anúncio |
| PATCH | /anuncios/:id/status | Atualiza status |
| DELETE | /anuncios/:id | Remove anúncio |

## Exemplos

### Categoria

```json
{
  "nome": "República"
}
```

### Anuncio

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

## Códigos HTTP

A API utiliza os principais códigos HTTP:

- 200 OK: requisição bem-sucedida
- 201 Created: recurso criado com sucesso
- 204 No Content: exclusão com sucesso
- 400 Bad Request: dados inválidos
- 404 Not Found: recurso não encontrado
- 409 Conflict: conflito de regra de negócio
- 500 Internal Server Error: erro interno inesperado

## Persistência

Os dados ficam salvos no arquivo JSON abaixo:

```text
src/data/db.json
```

A leitura e a gravação são feitas com `fs/promises` do Node.js.

## Projeto utilizado como referência

O domínio do projeto anterior foi usado como referência para regras de negócio, entidades e comportamento esperado. A API foi reimplementada em Node.js + Express para atender ao escopo da disciplina e evitar a arquitetura mais complexa do backend antigo.

- Backend antigo: https://github.com/eduardoribeiir/web-2025-2-tem-vaga-ai-ribeiro-backend
- Frontend antigo: https://github.com/eduardoribeiir/web-2025-2-tem-vaga-ai-ribeiro-frontend
