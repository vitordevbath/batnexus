

USE batnexus_db;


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
