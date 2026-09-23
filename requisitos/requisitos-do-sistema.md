# Requisitos do sistema

## 1. Nome do projeto
Tem Vaga Aí?

## 2. Objetivo
Desenvolver uma API REST para gerenciar anúncios de moradias, com foco inicial em duas entidades: Categoria e Anuncio.

## 3. Escopo da primeira etapa
A entrega inicial deve incluir apenas:
- Categoria
- Anuncio
- relacionamento entre as duas entidades

Não deve incluir:
- frontend
- React Native
- autenticação
- usuário
- login
- JWT
- comentários
- favoritos
- upload de imagens
- banco externo
- ORM
- arquitetura complexa

## 4. Tecnologias obrigatórias
- Node.js
- Express
- JavaScript
- ES Modules
- JSON
- fs/promises

## 5. Entidade Categoria
Campos:
- id: number
- nome: string

Regras:
- id gerado pela aplicação
- nome obrigatório
- nome não pode ser vazio
- não pode existir categoria duplicada ignorando maiúsculas e minúsculas

## 6. Entidade Anuncio
Campos:
- id: number
- titulo: string
- descricao: string
- preco: number
- localizacao: string
- quartos: number
- banheiros: number
- status: string
- categoriaId: number

Regras:
- titulo obrigatório
- descricao obrigatória
- preco obrigatório e maior que zero
- localizacao obrigatória
- quartos inteiro e maior ou igual a zero
- banheiros inteiro e maior ou igual a zero
- categoriaId obrigatório e deve existir
- status aceita apenas: published, reserved, completed, cancelled
- se status não for informado, usar published

## 7. Persistência
- os dados devem ser salvos em arquivo JSON
- a API deve manter os dados após reiniciar o servidor

## 8. Endpoints obrigatórios
### Categorias
- GET /categorias
- GET /categorias/:id
- POST /categorias
- PUT /categorias/:id
- DELETE /categorias/:id

### Anuncios
- GET /anuncios
- GET /anuncios/:id
- POST /anuncios
- PUT /anuncios/:id
- PATCH /anuncios/:id/status
- DELETE /anuncios/:id

## 9. Regras de relacionamento
- uma categoria pode ter vários anúncios
- um anúncio pertence a uma categoria
- ao tentar excluir uma categoria com anúncios vinculados, a exclusão deve ser bloqueada

## 10. Status HTTP esperados
- 200 OK
- 201 Created
- 204 No Content
- 400 Bad Request
- 404 Not Found
- 409 Conflict
- 500 Internal Server Error

## 11. Formato de resposta
- respostas de sucesso em JSON
- respostas de erro no formato:

```json
{
  "erro": "Mensagem explicando o problema."
}
```

## 12. Organização esperada
- src/app.js
- src/data/database.js
- src/data/db.json
- src/services/CategoriaService.js
- src/services/AnuncioService.js
- src/routes/categoriaRoutes.js
- src/routes/anuncioRoutes.js
- src/utils/gerarId.js

## 13. Observações
O projeto deve manter simplicidade, organização e foco no conteúdo ensinado em aula. A arquitetura da referência antiga deve ser usada apenas como base de domínio, não copiada integralmente.
