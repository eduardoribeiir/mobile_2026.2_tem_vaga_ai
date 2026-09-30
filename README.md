# Tem Vaga Aí? - API Mobile

## Sobre o projeto

O **Tem Vaga Aí?** é uma aplicação voltada para estudantes que procuram moradias, quartos, kitnets, casas e apartamentos disponíveis para aluguel. Nesta primeira etapa da disciplina, o foco é a construção de uma **API REST em Node.js + Express**, que poderá ser consumida futuramente por uma aplicação mobile.

## Disciplina

**Programação para Dispositivos Móveis**  
Professor: Nator Junior Carvalho da Costa  
Aluno: Luiz Eduardo Paiva Ribeiro  
UFC - Campus Quixadá  
Semestre 2026.2

## Objetivo desta etapa

Implementar a primeira versão do backend do sistema, com foco nas entidades **Categoria** e **Anuncio**, mantendo o projeto simples, organizado, persistente e compatível com os conteúdos apresentados em aula.

Nesta etapa não são implementados frontend, React Native, autenticação, usuários, favoritos, comentários ou upload de imagens.

## Público-alvo

Estudantes universitários e outras pessoas que procuram moradias para aluguel, principalmente quartos, kitnets, casas e apartamentos próximos à universidade.

## Principais funcionalidades

- listar, consultar, cadastrar, atualizar e remover categorias;
- listar, consultar, cadastrar, atualizar e remover anúncios;
- alterar o status de um anúncio;
- filtrar anúncios por categoria;
- relacionar cada anúncio a uma categoria;
- impedir a exclusão de categorias que possuem anúncios associados;
- manter os dados salvos mesmo após reiniciar o servidor.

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

Relacionamento:
- uma categoria pode possuir vários anúncios;
- cada anúncio pertence a uma categoria por meio de `categoriaId`.

## Requisitos do sistema

Os requisitos detalhados estão em:

- [requisitos/requisitos-do-sistema.md](requisitos/requisitos-do-sistema.md)

## Estrutura do projeto

```text
mobile_2026.2_tem_vaga_ai/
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
npm start
```

O servidor ficará disponível em:

```text
http://localhost:3000
```

Para executar em modo de desenvolvimento:

```bash
npm run dev
```

## Endpoints

| Método | Rota | Descrição |
| --- | --- | --- |
| GET | `/` | Verifica se a API está funcionando |
| GET | `/categorias` | Lista categorias |
| GET | `/categorias/:id` | Busca categoria por ID |
| POST | `/categorias` | Cria categoria |
| PUT | `/categorias/:id` | Atualiza categoria |
| DELETE | `/categorias/:id` | Remove categoria |
| GET | `/anuncios` | Lista anúncios |
| GET | `/anuncios?categoriaId=3` | Filtra anúncios por categoria |
| GET | `/anuncios/:id` | Busca anúncio por ID |
| POST | `/anuncios` | Cria anúncio |
| PUT | `/anuncios/:id` | Atualiza anúncio |
| PATCH | `/anuncios/:id/status` | Atualiza o status do anúncio |
| DELETE | `/anuncios/:id` | Remove anúncio |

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

Os dados ficam armazenados em:

```text
src/data/db.json
```

A leitura e a gravação são feitas com `fs/promises` do Node.js. Por isso, categorias e anúncios continuam salvos após o servidor ser encerrado e iniciado novamente.

## Testando no Google Chrome

Requisições `GET` podem ser abertas diretamente pela barra de endereços do Chrome, por exemplo:

```text
http://localhost:3000/categorias
http://localhost:3000/anuncios
```

Para testar `POST`, `PUT`, `PATCH` e `DELETE`, utilize o Console do Chrome com `fetch()`.

O passo a passo e os comandos completos estão em:

- [testes/testes-api-google-chrome.md](testes/testes-api-google-chrome.md)

## Organização com Git

O fluxo previsto para o trabalho utiliza:

- `main`: versão estável;
- `develop`: integração das funcionalidades;
- `feature/*`: desenvolvimento de funcionalidades e ajustes.

## Projeto utilizado como referência

O domínio do projeto Web anterior foi utilizado como referência para entidades, regras de negócio e comportamento esperado. A API desta disciplina foi reimplementada em Node.js + Express, de forma mais simples e compatível com o conteúdo apresentado em aula.

- Backend anterior: https://github.com/eduardoribeiir/web-2025-2-tem-vaga-ai-ribeiro-backend
- Frontend anterior: https://github.com/eduardoribeiir/web-2025-2-tem-vaga-ai-ribeiro-frontend
