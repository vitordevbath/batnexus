-- ============================================================
-- BatNexus — Full Database Schema
-- Database: batnexus_db
-- Engine: InnoDB | Charset: utf8mb4
-- ============================================================

CREATE DATABASE IF NOT EXISTS batnexus_db
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE batnexus_db;

SET FOREIGN_KEY_CHECKS = 0;

-- ------------------------------------------------------------
-- users — admin/operator accounts (bcrypt passwords)
-- ------------------------------------------------------------
DROP TABLE IF EXISTS users;
CREATE TABLE users (
  id            INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  username      VARCHAR(50)  NOT NULL,
  password_hash VARCHAR(255) NOT NULL,
  nome          VARCHAR(120) NOT NULL,
  email         VARCHAR(150) NOT NULL,
  cargo         VARCHAR(80)  DEFAULT 'operador',
  ativo         TINYINT(1)   NOT NULL DEFAULT 1,
  created_at    DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at    DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  UNIQUE KEY uq_users_username (username),
  UNIQUE KEY uq_users_email (email)
) ENGINE=InnoDB;

-- ------------------------------------------------------------
-- clientes — client companies
-- ------------------------------------------------------------
DROP TABLE IF EXISTS clientes;
CREATE TABLE clientes (
  id            INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  nome          VARCHAR(150) NOT NULL,
  documento     VARCHAR(20)  DEFAULT NULL COMMENT 'CNPJ ou CPF',
  email         VARCHAR(150) DEFAULT NULL,
  telefone      VARCHAR(20)  DEFAULT NULL,
  endereco      VARCHAR(255) DEFAULT NULL,
  cidade        VARCHAR(100) DEFAULT NULL,
  estado        CHAR(2)      DEFAULT NULL,
  segmento      VARCHAR(60)  DEFAULT NULL COMMENT 'ex: varejo, industria, servicos',
  ativo         TINYINT(1)   NOT NULL DEFAULT 1,
  created_at    DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at    DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  KEY idx_clientes_ativo (ativo)
) ENGINE=InnoDB;

-- ------------------------------------------------------------
-- entregadores — delivery drivers (optionally linked to a user)
-- ------------------------------------------------------------
DROP TABLE IF EXISTS entregadores;
CREATE TABLE entregadores (
  id            INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  user_id       INT UNSIGNED DEFAULT NULL,
  nome          VARCHAR(120) NOT NULL,
  cpf           VARCHAR(14)  DEFAULT NULL,
  telefone      VARCHAR(20)  DEFAULT NULL,
  veiculo       VARCHAR(60)  DEFAULT NULL COMMENT 'ex: moto, carro, bike',
  placa         VARCHAR(10)  DEFAULT NULL,
  status        ENUM('disponivel','em_entrega','offline') NOT NULL DEFAULT 'offline',
  ativo         TINYINT(1)   NOT NULL DEFAULT 1,
  created_at    DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at    DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  KEY idx_entregadores_status (status),
  KEY idx_entregadores_ativo (ativo),
  CONSTRAINT fk_entregadores_user
    FOREIGN KEY (user_id) REFERENCES users(id)
    ON DELETE SET NULL ON UPDATE CASCADE
) ENGINE=InnoDB;

-- ------------------------------------------------------------
-- pedidos — orders (links cliente + entregador)
-- ------------------------------------------------------------
DROP TABLE IF EXISTS pedidos;
CREATE TABLE pedidos (
  id              INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  cliente_id      INT UNSIGNED NOT NULL,
  entregador_id   INT UNSIGNED DEFAULT NULL,
  status          ENUM('pendente','em_preparo','em_transito','entregue','cancelado') NOT NULL DEFAULT 'pendente',
  valor_total     DECIMAL(10,2) NOT NULL DEFAULT 0.00,
  endereco_entrega VARCHAR(255) NOT NULL,
  destino_lat     DECIMAL(10,7) DEFAULT NULL,
  destino_lng     DECIMAL(10,7) DEFAULT NULL,
  origem_lat      DECIMAL(10,7) DEFAULT NULL,
  origem_lng      DECIMAL(10,7) DEFAULT NULL,
  data_pedido     DATETIME      NOT NULL DEFAULT CURRENT_TIMESTAMP,
  data_saida      DATETIME      DEFAULT NULL,
  data_entrega    DATETIME      DEFAULT NULL,
  observacoes     VARCHAR(255)  DEFAULT NULL,
  ativo           TINYINT(1)    NOT NULL DEFAULT 1,
  created_at      DATETIME      NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at      DATETIME      NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  KEY idx_pedidos_status (status),
  KEY idx_pedidos_cliente (cliente_id),
  KEY idx_pedidos_entregador (entregador_id),
  KEY idx_pedidos_ativo (ativo),
  CONSTRAINT fk_pedidos_cliente
    FOREIGN KEY (cliente_id) REFERENCES clientes(id)
    ON DELETE RESTRICT ON UPDATE CASCADE,
  CONSTRAINT fk_pedidos_entregador
    FOREIGN KEY (entregador_id) REFERENCES entregadores(id)
    ON DELETE SET NULL ON UPDATE CASCADE,
  CONSTRAINT chk_pedidos_valor_positivo CHECK (valor_total >= 0)
) ENGINE=InnoDB;

-- ------------------------------------------------------------
-- pedido_items — order line items
-- ------------------------------------------------------------
DROP TABLE IF EXISTS pedido_items;
CREATE TABLE pedido_items (
  id              INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  pedido_id       INT UNSIGNED NOT NULL,
  produto         VARCHAR(150)  NOT NULL,
  quantidade      INT UNSIGNED  NOT NULL DEFAULT 1,
  valor_unitario  DECIMAL(10,2) NOT NULL DEFAULT 0.00,
  valor_total     DECIMAL(10,2) GENERATED ALWAYS AS (quantidade * valor_unitario) STORED,
  created_at      DATETIME      NOT NULL DEFAULT CURRENT_TIMESTAMP,
  KEY idx_pedido_items_pedido (pedido_id),
  CONSTRAINT fk_pedido_items_pedido
    FOREIGN KEY (pedido_id) REFERENCES pedidos(id)
    ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB;

-- ------------------------------------------------------------
-- rastreamento_gps — GPS pings per driver
-- ------------------------------------------------------------
DROP TABLE IF EXISTS rastreamento_gps;
CREATE TABLE rastreamento_gps (
  id              BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  entregador_id   INT UNSIGNED NOT NULL,
  pedido_id       INT UNSIGNED DEFAULT NULL,
  latitude        DECIMAL(10,7) NOT NULL,
  longitude       DECIMAL(10,7) NOT NULL,
  accuracy        FLOAT         DEFAULT NULL,
  timestamp_gps   DATETIME      NOT NULL DEFAULT CURRENT_TIMESTAMP,
  created_at      DATETIME      NOT NULL DEFAULT CURRENT_TIMESTAMP,
  KEY idx_gps_entregador_time (entregador_id, timestamp_gps),
  KEY idx_gps_pedido (pedido_id),
  CONSTRAINT fk_gps_entregador
    FOREIGN KEY (entregador_id) REFERENCES entregadores(id)
    ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT fk_gps_pedido
    FOREIGN KEY (pedido_id) REFERENCES pedidos(id)
    ON DELETE SET NULL ON UPDATE CASCADE
) ENGINE=InnoDB;

-- ------------------------------------------------------------
-- security_logs — system event logs
-- ------------------------------------------------------------
DROP TABLE IF EXISTS security_logs;
CREATE TABLE security_logs (
  id            BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  event_type    ENUM(
                  'login_success',
                  'login_failed',
                  'logout',
                  'crud_create',
                  'crud_update',
                  'crud_delete',
                  'access_denied',
                  'honeypot_probe'
                ) NOT NULL,
  user_id       INT UNSIGNED DEFAULT NULL,
  username_tentativa VARCHAR(50) DEFAULT NULL COMMENT 'username usado na tentativa (login_failed)',
  ip_address    VARCHAR(45)  NOT NULL,
  detail        VARCHAR(255) DEFAULT NULL,
  created_at    DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP,
  KEY idx_security_logs_type (event_type),
  KEY idx_security_logs_created (created_at),
  KEY idx_security_logs_ip (ip_address),
  CONSTRAINT fk_security_logs_user
    FOREIGN KEY (user_id) REFERENCES users(id)
    ON DELETE SET NULL ON UPDATE CASCADE
) ENGINE=InnoDB;

SET FOREIGN_KEY_CHECKS = 1;
