# Alterações no menu-backend para o CMS

O CMS (`menu-cms`) precisava de rotas e campos que ainda não existiam ou não funcionavam. Esta cópia do backend tem as mudanças abaixo. Como o `app.module.ts` usa `synchronize: true`, as colunas novas são criadas sozinhas no banco ao subir a API.

## Correções (bugs)

| Arquivo | Problema | Correção |
| --- | --- | --- |
| `categories/category.controller.ts` | `create(dto)` estava sem `@Body()`, então o dto chegava `undefined` e o POST quebrava | Adicionado `@Body()` |
| `products/product.controller.ts` | Mesmo problema no `create` | Adicionado `@Body()` |
| `categories/category.service.ts` | O `order: { name: 'ASC' }` estava fora do `find()` e era ignorado. O `icon` não era gravado no create nem no update | Ordenação corrigida. `icon`, `displayOrder` e `active` agora são gravados |
| `spots/spot.service.ts` | Mesmo problema de ordenação. A mensagem dizia "Categoria não encontrada" | Corrigido |
| `orders/order.service.ts` | `findAll`, `findOne` e `updateStatus` só faziam `throw new Error("Method not implemented.")` | Implementados |
| `orders/order.service.ts` | O `price` do item (coluna obrigatória) não era preenchido, e o INSERT do pedido falhava | `price` = preço do produto no momento do pedido |
| Vários `*.entity.ts` e `order.service.ts` | Imports de `typeorm/browser/...` e de `@nestjs/typeorm/dist/...` (import automático errado) | Trocados por `typeorm` e `@nestjs/typeorm` |
| `main.ts` | As validações dos DTOs (class-validator) não rodavam | `app.useGlobalPipes(new ValidationPipe({ transform: true }))` |

## Campos novos (pedidos no enunciado do CMS)

| Entidade | Campo | Coluna | Padrão |
| --- | --- | --- | --- |
| Category | `displayOrder` (ordem de exibição) | `display_order` | `0` |
| Product | `vegetarian` | `vegetarian` | `false` |
| Product | `isNew` (novidade) | `is_new` | `false` |

Os DTOs de create e update aceitam esses campos. O `Product.category` agora usa `onDelete: 'SET NULL'`: ao excluir uma categoria, os produtos dela ficam sem categoria em vez de dar erro de chave estrangeira.

## Enum OrderStatus

`DELIVERY` foi renomeado para **`DELIVERED`**, como pede o enunciado (`NEW`, `PREPARING`, `READY`, `DELIVERED`).

## Rotas novas

| Método | Rota | Descrição |
| --- | --- | --- |
| GET | `/guest-checks?status=open` | Lista comandas (filtro opcional por status), com `spot` e `total` (soma dos pedidos) |
| GET | `/guest-checks/:id` | Agora devolve também `spot` e `total` |
| GET | `/orders` | Lista pedidos com `guestCheck.spot` e `items.product` |
| GET | `/orders?guestCheckId=<uuid>` | Pedidos de uma comanda |
| GET | `/orders?guestCheckStatus=open` | Pedidos das comandas abertas (usado no Kanban) |
| GET | `/orders/:id` | Um pedido |
| PATCH | `/orders/:id/status` | Body `{ "status": "PREPARING" }`. Transições livres |
