

USE batnexus_db;


DROP VIEW IF EXISTS vw_pedidos_completo;

CREATE VIEW vw_pedidos_completo AS
SELECT
  p.id                AS pedido_id,
  p.status            AS status,
  p.valor_total       AS valor_total,
  p.endereco_entrega  AS endereco_entrega,
  p.destino_lat       AS destino_lat,
  p.destino_lng       AS destino_lng,
  p.data_pedido       AS data_pedido,
  p.data_saida        AS data_saida,
  p.data_entrega      AS data_entrega,
  p.ativo             AS ativo,
  c.id                AS cliente_id,
  c.nome              AS cliente_nome,
  c.email             AS cliente_email,
  c.telefone          AS cliente_telefone,
  e.id                AS entregador_id,
  e.nome              AS entregador_nome,
  e.telefone          AS entregador_telefone,
  e.status            AS entregador_status
FROM pedidos p
INNER JOIN clientes c      ON c.id = p.cliente_id
LEFT JOIN entregadores e   ON e.id = p.entregador_id
WHERE p.ativo = 1;


DROP VIEW IF EXISTS vw_dashboard_summary;

CREATE VIEW vw_dashboard_summary AS
WITH pedidos_validos AS (
  
  SELECT
    id,
    status,
    COALESCE(valor_total, 0.00) AS valor_total,
    cliente_id,
    entregador_id,
    data_pedido,
    data_entrega
  FROM pedidos
  WHERE ativo = 1
),
por_status AS (
  
  SELECT
    status,
    COUNT(*)            AS total_pedidos,
    SUM(valor_total)     AS total_faturado
  FROM pedidos_validos
  GROUP BY status
),
entregas_concluidas AS (
  
  SELECT
    AVG(TIMESTAMPDIFF(MINUTE, data_pedido, data_entrega)) AS tempo_medio_entrega_min
  FROM pedidos_validos
  WHERE status = 'entregue' AND data_entrega IS NOT NULL
)
SELECT
  ps.status,
  ps.total_pedidos,
  ps.total_faturado,
  ec.tempo_medio_entrega_min
FROM por_status ps
CROSS JOIN entregas_concluidas ec;


DROP VIEW IF EXISTS vw_entregadores_ativos;

CREATE VIEW vw_entregadores_ativos AS
SELECT
  e.id,
  e.nome,
  e.status,
  e.veiculo,
  g.latitude  AS ultima_lat,
  g.longitude AS ultima_lng,
  g.timestamp_gps AS ultimo_ping
FROM entregadores e
LEFT JOIN rastreamento_gps g
  ON g.id = (
    SELECT g2.id
    FROM rastreamento_gps g2
    WHERE g2.entregador_id = e.id
    ORDER BY g2.timestamp_gps DESC
    LIMIT 1
  )
WHERE e.ativo = 1;
