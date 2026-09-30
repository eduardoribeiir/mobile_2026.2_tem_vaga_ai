# Testando a API pelo Google Chrome

A barra de endereços do Chrome consegue testar diretamente apenas requisições **GET**.
Para `POST`, `PUT`, `PATCH` e `DELETE`, use o Console do DevTools com `fetch()`.

## 1. Iniciar a API

No terminal, na raiz do projeto:

```bash
npm install
npm start
```

A API ficará disponível em:

```text
http://localhost:3000
```

## 2. Testar GET pela barra de endereços

Abra no Chrome:

```text
http://localhost:3000/
http://localhost:3000/categorias
http://localhost:3000/categorias/1
http://localhost:3000/anuncios
http://localhost:3000/anuncios/1
http://localhost:3000/anuncios?categoriaId=3
```

## 3. Abrir o Console do Chrome

1. Abra `http://localhost:3000`.
2. Pressione `F12` ou `Ctrl + Shift + J`.
3. Clique na aba **Console**.
4. Cole os comandos abaixo e pressione Enter.

## 4. POST - criar categoria

```javascript
fetch('/categorias', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({ nome: 'República' })
}).then(async (res) => ({ status: res.status, body: await res.json() }))
  .then(console.log);
```

## 5. POST - criar anúncio

```javascript
fetch('/anuncios', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({
    titulo: 'Quarto próximo à UFC',
    descricao: 'Quarto mobiliado e próximo ao campus.',
    preco: 450,
    localizacao: 'Centro, Quixadá',
    quartos: 1,
    banheiros: 1,
    categoriaId: 4
  })
}).then(async (res) => ({ status: res.status, body: await res.json() }))
  .then(console.log);
```

## 6. PUT - atualizar categoria

Troque o `6` pelo ID criado no seu teste:

```javascript
fetch('/categorias/6', {
  method: 'PUT',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({ nome: 'República Estudantil' })
}).then(async (res) => ({ status: res.status, body: await res.json() }))
  .then(console.log);
```

## 7. PUT - atualizar anúncio

Troque o `2` pelo ID desejado:

```javascript
fetch('/anuncios/2', {
  method: 'PUT',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({
    titulo: 'Quarto próximo à UFC - atualizado',
    descricao: 'Quarto mobiliado com internet.',
    preco: 500,
    localizacao: 'Centro, Quixadá',
    quartos: 1,
    banheiros: 1,
    categoriaId: 4,
    status: 'published'
  })
}).then(async (res) => ({ status: res.status, body: await res.json() }))
  .then(console.log);
```

## 8. PATCH - alterar status

```javascript
fetch('/anuncios/1/status', {
  method: 'PATCH',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({ status: 'reserved' })
}).then(async (res) => ({ status: res.status, body: await res.json() }))
  .then(console.log);
```

## 9. DELETE - remover anúncio

Troque o `2` pelo ID que deseja remover:

```javascript
fetch('/anuncios/2', {
  method: 'DELETE'
}).then((res) => console.log('Status:', res.status));
```

O sucesso da exclusão retorna `204`.

## 10. DELETE - remover categoria

Troque o `6` pelo ID desejado:

```javascript
fetch('/categorias/6', {
  method: 'DELETE'
}).then(async (res) => {
  if (res.status === 204) {
    return { status: res.status, body: 'Categoria removida.' };
  }

  return { status: res.status, body: await res.json() };
}).then(console.log);
```

Se a categoria possuir anúncios associados, a API deverá responder `409 Conflict`.

## Observação

Se o Chrome bloquear a colagem no Console e mostrar um aviso de segurança, leia o aviso exibido pelo próprio navegador. Em algumas versões, o Chrome pede que você digite manualmente `allow pasting` antes de permitir a colagem.
