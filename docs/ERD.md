# BatNexus — Entity-Relationship Diagram

```mermaid
erDiagram
    USERS ||--o{ ENTREGADORES : "optionally linked to"
    USERS ||--o{ SECURITY_LOGS : "generates"
    CLIENTES ||--o{ PEDIDOS : "places"
    ENTREGADORES ||--o{ PEDIDOS : "delivers"
    PEDIDOS ||--o{ PEDIDO_ITEMS : "contains"
    ENTREGADORES ||--o{ RASTREAMENTO_GPS : "reports"
    PEDIDOS ||--o{ RASTREAMENTO_GPS : "associated with"

    USERS {
        int id PK
        varchar username UK
        varchar password_hash
        varchar nome
        varchar email UK
        varchar cargo
        tinyint ativo
        datetime created_at
        datetime updated_at
    }

    CLIENTES {
        int id PK
        varchar nome
        varchar documento
        varchar email
        varchar telefone
        varchar endereco
        varchar cidade
        char estado
        varchar segmento
        tinyint ativo
        datetime created_at
        datetime updated_at
    }

    ENTREGADORES {
        int id PK
        int user_id FK
        varchar nome
        varchar cpf
        varchar telefone
        varchar veiculo
        varchar placa
        enum status
        tinyint ativo
        datetime created_at
        datetime updated_at
    }

    PEDIDOS {
        int id PK
        int cliente_id FK
        int entregador_id FK
        enum status
        decimal valor_total
        varchar endereco_entrega
        decimal destino_lat
        decimal destino_lng
        datetime data_pedido
        datetime data_saida
        datetime data_entrega
        varchar observacoes
        tinyint ativo
        datetime created_at
        datetime updated_at
    }

    PEDIDO_ITEMS {
        int id PK
        int pedido_id FK
        varchar produto
        int quantidade
        decimal valor_unitario
        decimal valor_total
        datetime created_at
    }

    RASTREAMENTO_GPS {
        bigint id PK
        int entregador_id FK
        int pedido_id FK
        decimal latitude
        decimal longitude
        float accuracy
        datetime timestamp_gps
        datetime created_at
    }

    SECURITY_LOGS {
        bigint id PK
        enum event_type
        int user_id FK
        varchar username_tentativa
        varchar ip_address
        varchar detail
        datetime created_at
    }
```

## Notes

- `entregadores.user_id` is nullable — a driver may or may not have an
  associated login account (drivers only need the `tracker-mobile.php`
  link, not a full dashboard login).
- `pedidos.entregador_id` is nullable — orders start unassigned
  (`pendente`) until a driver is allocated.
- Soft delete via `ativo` on `users`, `clientes`, `entregadores` and
  `pedidos` — business data is never hard-deleted (see
  `CLAUDE.md` behavioral rules).
- `pedido_items.valor_total` is a generated column
  (`quantidade * valor_unitario`), always in sync with its row.
- See `sql/schema.sql` for the authoritative DDL and
  `sql/views.sql` / `sql/procedures.sql` / `sql/functions.sql` /
  `sql/triggers.sql` for derived objects built on top of this model.
