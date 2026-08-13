-- ============================================================
-- BatNexus — Functions
-- ============================================================
USE batnexus_db;

-- ------------------------------------------------------------
-- fn_duracao_entrega(pedido_id)
-- Retorna a duração da entrega em minutos (data_entrega - data_pedido).
-- Retorna NULL se o pedido não existir ou ainda não tiver sido entregue.
-- ------------------------------------------------------------
DROP FUNCTION IF EXISTS fn_duracao_entrega;

DELIMITER $$

CREATE FUNCTION fn_duracao_entrega(p_pedido_id INT UNSIGNED)
RETURNS INT
DETERMINISTIC
READS SQL DATA
BEGIN
  DECLARE v_data_pedido  DATETIME;
  DECLARE v_data_entrega DATETIME;
  DECLARE v_duracao      INT;

  SELECT data_pedido, data_entrega
    INTO v_data_pedido, v_data_entrega
    FROM pedidos
   WHERE id = p_pedido_id
   LIMIT 1;

  IF v_data_pedido IS NULL OR v_data_entrega IS NULL THEN
    RETURN NULL;
  END IF;

  SET v_duracao = TIMESTAMPDIFF(MINUTE, v_data_pedido, v_data_entrega);

  RETURN v_duracao;
END$$

DELIMITER ;

-- ------------------------------------------------------------
-- fn_status_label
-- Traduz o status técnico do pedido para um rótulo amigável em PT-BR,
-- usado nas listagens e no white-label preview.
-- ------------------------------------------------------------
DROP FUNCTION IF EXISTS fn_status_label;

DELIMITER $$

CREATE FUNCTION fn_status_label(p_status VARCHAR(20))
RETURNS VARCHAR(30)
DETERMINISTIC
NO SQL
BEGIN
  RETURN CASE p_status
    WHEN 'pendente'     THEN 'Pendente'
    WHEN 'em_preparo'   THEN 'Em Preparo'
    WHEN 'em_transito'  THEN 'Em Trânsito'
    WHEN 'entregue'     THEN 'Entregue'
    WHEN 'cancelado'    THEN 'Cancelado'
    ELSE 'Desconhecido'
  END;
END$$

DELIMITER ;
