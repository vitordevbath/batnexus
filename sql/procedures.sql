

USE batnexus_db;


DROP PROCEDURE IF EXISTS sp_get_pedidos_paginados;

DELIMITER $$

CREATE PROCEDURE sp_get_pedidos_paginados(
  IN p_status   VARCHAR(20),
  IN p_limit    INT,
  IN p_offset   INT
)
BEGIN
  IF p_status IS NULL OR p_status = '' THEN
    SELECT *
      FROM vw_pedidos_completo
     ORDER BY data_pedido DESC
     LIMIT p_limit OFFSET p_offset;
  ELSE
    SELECT *
      FROM vw_pedidos_completo
     WHERE status = p_status
     ORDER BY data_pedido DESC
     LIMIT p_limit OFFSET p_offset;
  END IF;
END$$

DELIMITER ;


DROP PROCEDURE IF EXISTS sp_dashboard_metrics;

DELIMITER $$

CREATE PROCEDURE sp_dashboard_metrics()
BEGIN
  SELECT
    (SELECT COUNT(*) FROM pedidos WHERE ativo = 1)                                  AS total_pedidos,
    (SELECT COALESCE(SUM(valor_total), 0) FROM pedidos WHERE ativo = 1)             AS faturamento_total,
    (SELECT COALESCE(AVG(valor_total), 0) FROM pedidos WHERE ativo = 1)             AS ticket_medio,
    (SELECT COUNT(*) FROM entregadores WHERE ativo = 1 AND status <> 'offline')     AS entregadores_ativos,
    (SELECT COUNT(*) FROM clientes WHERE ativo = 1)                                 AS total_clientes,
    (SELECT tempo_medio_entrega_min FROM vw_dashboard_summary LIMIT 1)              AS tempo_medio_entrega_min;
END$$

DELIMITER ;


DROP PROCEDURE IF EXISTS sp_atualizar_total_pedido;

DELIMITER $$

CREATE PROCEDURE sp_atualizar_total_pedido(
  IN p_pedido_id INT UNSIGNED
)
BEGIN
  DECLARE v_total DECIMAL(10,2);

  SELECT COALESCE(SUM(valor_total), 0.00)
    INTO v_total
    FROM pedido_items
   WHERE pedido_id = p_pedido_id;

  UPDATE pedidos
     SET valor_total = v_total
   WHERE id = p_pedido_id;
END$$

DELIMITER ;
