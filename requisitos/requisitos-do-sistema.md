# Requisitos do sistema

## 1. Nome do projeto

Tem Vaga Aí?

## 2. Problema e objetivo

O projeto busca apoiar principalmente estudantes que precisam encontrar opções de moradia para aluguel, como quartos, kitnets, casas e apartamentos.

Nesta primeira etapa, o objetivo é desenvolver uma API REST em Node.js + Express para cadastrar, consultar, atualizar e remover categorias e anúncios de moradia.

## 3. Público-alvo

- estudantes universitários;
- pessoas que procuram moradias para aluguel próximas à universidade.

## 4. Principais funcionalidades

- gerenciar categorias de imóveis;
- gerenciar anúncios de moradias;
- relacionar anúncios às suas categorias;
- alterar o status dos anúncios;
- filtrar anúncios por categoria;
- manter os dados persistidos em arquivo JSON.

## 5. Escopo da primeira etapa

A entrega inicial inclui apenas:

- Categoria;
- Anuncio;
- relacionamento entre as duas entidades;
- API REST;
- persistência em JSON.

Não inclui:

- frontend;
- React Native;
- autenticação;
- usuário;
- login;
- JWT;
- comentários;
- favoritos;
- upload de imagens;
- banco externo;
- ORM;
- arquitetura complexa.

## 6. Tecnologias

- Node.js;
- Express;
- JavaScript;
- ES Modules;
- JSON;
- `fs/promises`.

## 7. Entidade Categoria

Campos:

- `id`: number;
- `nome`: string.

Regras:

- id gerado pela aplicação;
- nome obrigatório;
- nome não pode ser vazio;
- não pode existir categoria duplicada ignorando maiúsculas e minúsculas.

## 8. Entidade Anuncio

Campos:

- `id`: number;
- `titulo`: string;
- `descricao`: string;
- `preco`: number;
- `localizacao`: string;
- `quartos`: number;
- `banheiros`: number;
- `status`: string;
- `categoriaId`: number.

Regras:

- titulo obrigatório;
- descricao obrigatória;
- preco obrigatório e maior que zero;
- localizacao obrigatória;
- quartos inteiro e maior ou igual a zero;
- banheiros inteiro e maior ou igual a zero;
- categoriaId obrigatório e deve existir;
- status aceita apenas: `published`, `reserved`, `completed`, `cancelled`;
- se status não for informado no cadastro, utilizar `published`.

## 9. Relacionamento entre as entidades

- uma Categoria pode possuir vários Anuncios;
- um Anuncio pertence a uma Categoria;
- o relacionamento é representado por `anuncio.categoriaId`;
- uma categoria com anúncios associados não pode ser excluída.

## 10. Persistência

- os dados são salvos em `src/data/db.json`;
- a API deve manter os dados após reiniciar o servidor;
- leitura e gravação são realizadas com `fs/promises`.

## 11. Endpoints

### Categorias

- `GET /categorias`
- `GET /categorias/:id`
- `POST /categorias`
- `PUT /categorias/:id`
- `DELETE /categorias/:id`

### Anuncios

- `GET /anuncios`
- `GET /anuncios?categoriaId=:id`
- `GET /anuncios/:id`
- `POST /anuncios`
- `PUT /anuncios/:id`
- `PATCH /anuncios/:id/status`
- `DELETE /anuncios/:id`

## 12. Status HTTP utilizados

- `200 OK`
- `201 Created`
- `204 No Content`
- `400 Bad Request`
- `404 Not Found`
- `409 Conflict`
- `500 Internal Server Error`

## 13. Formato de resposta

As respostas utilizam JSON.

Exemplo de erro:

```json
{
  "erro": "Mensagem explicando o problema."
}
```

## 14. Organização do código

```text
src/app.js
src/data/database.js
src/data/db.json
src/services/CategoriaService.js
src/services/AnuncioService.js
src/routes/categoriaRoutes.js
src/routes/anuncioRoutes.js
src/utils/gerarId.js
```

A organização segue a separação de responsabilidades apresentada nas aulas: dados e persistência, serviços com as operações, rotas HTTP, utilitários e arquivo principal da aplicação.

## 15. Observações

O projeto deve manter simplicidade, organização e foco no conteúdo ensinado em aula. O projeto Web anterior é utilizado apenas como referência de domínio e regras de negócio, sem copiar sua arquitetura mais complexa.
