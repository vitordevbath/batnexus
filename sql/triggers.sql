-- ============================================================
-- BatNexus — Triggers
-- ============================================================
USE batnexus_db;

-- ------------------------------------------------------------
-- trg_positive_values
-- Garante que valor_total de pedidos nunca fique negativo em UPDATE.
-- Se o app tentar gravar um valor negativo, o trigger corrige para 0
-- e a alteração é registrada como anômala (SIGNAL não é usado aqui
-- para não quebrar operações em lote; preferimos saneamento silencioso
-- + o log de auditoria fica a cargo da camada PHP).
-- ------------------------------------------------------------
DROP TRIGGER IF EXISTS trg_positive_values;

DELIMITER $$

CREATE TRIGGER trg_positive_values
BEFORE UPDATE ON pedidos
FOR EACH ROW
BEGIN
  IF NEW.valor_total < 0 THEN
    SET NEW.valor_total = 0.00;
  END IF;

  IF NEW.destino_lat IS NOT NULL AND (NEW.destino_lat < -90 OR NEW.destino_lat > 90) THEN
    SET NEW.destino_lat = OLD.destino_lat;
  END IF;

  IF NEW.destino_lng IS NOT NULL AND (NEW.destino_lng < -180 OR NEW.destino_lng > 180) THEN
    SET NEW.destino_lng = OLD.destino_lng;
  END IF;
END$$

DELIMITER ;

-- ------------------------------------------------------------
-- trg_pedido_items_positive
-- Mesmo princípio para itens de pedido (quantidade/valor_unitario).
-- ------------------------------------------------------------
DROP TRIGGER IF EXISTS trg_pedido_items_positive;

DELIMITER $$

CREATE TRIGGER trg_pedido_items_positive
BEFORE UPDATE ON pedido_items
FOR EACH ROW
BEGIN
  IF NEW.quantidade < 1 THEN
    SET NEW.quantidade = 1;
  END IF;

  IF NEW.valor_unitario < 0 THEN
    SET NEW.valor_unitario = 0.00;
  END IF;
END$$

DELIMITER ;
