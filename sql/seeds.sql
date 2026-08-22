-- ============================================================
-- BatNexus — Seed Data (realistic demo dataset)
-- Run after schema.sql. Assumes a fresh, empty database
-- (AUTO_INCREMENT starts at 1).
--
-- IMPORTANT: after importing this file, run `php sql/seed_admin.php`
-- once to set a real bcrypt hash for the admin user (admin/admin123).
-- The placeholder below is NOT a valid hash on purpose.
-- ============================================================
USE batnexus_db;

-- ------------------------------------------------------------
-- users
-- ------------------------------------------------------------
INSERT INTO users (username, password_hash, nome, email, cargo, ativo) VALUES
('admin',        '$2y$10$placeholderplaceholderplaceholderplaceholderplaceholde', 'Vitor Costa',      'admin@batnexus.com',   'administrador', 1),
('joao.silva',   '$2y$10$placeholderplaceholderplaceholderplaceholderplaceholde', 'João Silva',        'joao.silva@batnexus.com', 'entregador', 1),
('maria.souza',  '$2y$10$placeholderplaceholderplaceholderplaceholderplaceholde', 'Maria Souza',       'maria.souza@batnexus.com', 'entregador', 1);

-- ------------------------------------------------------------
-- clientes
-- ------------------------------------------------------------
INSERT INTO clientes (nome, documento, email, telefone, endereco, cidade, estado, segmento, ativo) VALUES
('Mercado Bom Preço Ltda',      '12.345.678/0001-90', 'contato@bompreco.com',   '(11) 4002-8922', 'Av. Paulista, 1000',        'São Paulo',   'SP', 'varejo',    1),
('TechForte Indústria S.A.',    '23.456.789/0001-01', 'compras@techforte.com',  '(11) 3555-1010', 'Rua das Indústrias, 500',   'Guarulhos',   'SP', 'industria', 1),
('Padaria Estrela Dourada',     '34.567.890/0001-12', 'estrela@padaria.com',    '(11) 4111-2020', 'Rua Augusta, 220',          'São Paulo',   'SP', 'varejo',    1),
('Construtora Horizonte',       '45.678.901/0001-23', 'obras@horizonte.com',    '(11) 3222-3030', 'Av. Faria Lima, 1500',      'São Paulo',   'SP', 'servicos',  1),
('Farmácia Vida Plena',         '56.789.012/0001-34', 'contato@vidaplena.com',  '(11) 4333-4040', 'Rua Vergueiro, 800',        'São Paulo',   'SP', 'varejo',    1),
('Distribuidora Nova Era',      '67.890.123/0001-45', 'vendas@novaera.com',     '(11) 3444-5050', 'Av. Marginal, 3000',        'Osasco',      'SP', 'industria', 1);

-- ------------------------------------------------------------
-- entregadores
-- ------------------------------------------------------------
INSERT INTO entregadores (user_id, nome, cpf, telefone, veiculo, placa, status, ativo) VALUES
(2, 'João Silva',      '111.222.333-44', '(11) 98888-1111', 'moto',  'ABC1D23', 'em_entrega', 1),
(3, 'Maria Souza',     '222.333.444-55', '(11) 98888-2222', 'carro', 'DEF4E56', 'disponivel', 1),
(NULL, 'Carlos Pereira','333.444.555-66', '(11) 98888-3333', 'moto',  'GHI7F89', 'offline',    1),
(NULL, 'Ana Ribeiro',   '444.555.666-77', '(11) 98888-4444', 'bike',  NULL,      'disponivel', 1),
(NULL, 'Pedro Alves',   '555.666.777-88', '(11) 98888-5555', 'moto',  'JKL0G12', 'em_entrega', 1);

-- ------------------------------------------------------------
-- pedidos  (coordenadas em torno da região central de São Paulo)
-- ------------------------------------------------------------
INSERT INTO pedidos (cliente_id, entregador_id, status, valor_total, endereco_entrega, destino_lat, destino_lng, data_pedido, data_saida, data_entrega, observacoes, ativo) VALUES
(1, 1, 'em_transito', 245.90, 'Av. Paulista, 1578 - São Paulo/SP',      -23.5613, -46.6560, '2026-08-12 09:15:00', '2026-08-12 09:40:00', NULL,                  'Entregar na portaria',        1),
(2, 2, 'entregue',    1899.00,'Rua das Indústrias, 480 - Guarulhos/SP', -23.4543, -46.5339, '2026-08-11 14:00:00', '2026-08-11 14:20:00', '2026-08-11 15:05:00', NULL,                          1),
(3, NULL, 'pendente', 89.50,  'Rua Augusta, 300 - São Paulo/SP',        -23.5530, -46.6620, '2026-08-13 07:50:00', NULL,                  NULL,                  'Aguardando entregador',       1),
(4, 5, 'em_transito', 5200.00,'Av. Faria Lima, 1200 - São Paulo/SP',    -23.5730, -46.6890, '2026-08-13 08:05:00', '2026-08-13 08:30:00', NULL,                  'Material de construção',      1),
(5, NULL,'em_preparo',132.40, 'Rua Vergueiro, 900 - São Paulo/SP',      -23.5710, -46.6390, '2026-08-13 08:20:00', NULL,                  NULL,                  NULL,                          1),
(6, 2, 'entregue',    780.00, 'Av. Marginal, 2900 - Osasco/SP',         -23.5320, -46.7920, '2026-08-10 10:00:00', '2026-08-10 10:25:00', '2026-08-10 11:10:00', NULL,                          1),
(1, NULL, 'cancelado',150.00, 'Av. Paulista, 900 - São Paulo/SP',       -23.5640, -46.6520, '2026-08-09 16:00:00', NULL,                  NULL,                  'Cliente cancelou o pedido',   1),
(3, 1, 'entregue',    64.90,  'Rua Augusta, 150 - São Paulo/SP',        -23.5490, -46.6610, '2026-08-08 12:00:00', '2026-08-08 12:15:00', '2026-08-08 12:50:00', NULL,                          1),
(4, NULL,'pendente',  3400.00,'Av. Faria Lima, 2000 - São Paulo/SP',    -23.5770, -46.6930, '2026-08-13 09:00:00', NULL,                  NULL,                  'Confirmar recebimento com o síndico', 1),
(2, 5, 'em_transito', 990.00, 'Rua das Indústrias, 700 - Guarulhos/SP', -23.4580, -46.5300, '2026-08-13 08:45:00', '2026-08-13 09:00:00', NULL,                  NULL,                          1),
(5, 2, 'entregue',    58.00,  'Rua Vergueiro, 700 - São Paulo/SP',      -23.5695, -46.6370, '2026-08-07 15:30:00', '2026-08-07 15:45:00', '2026-08-07 16:10:00', NULL,                          1),
(6, NULL,'pendente',  2200.00,'Av. Marginal, 3100 - Osasco/SP',         -23.5310, -46.7940, '2026-08-13 09:30:00', NULL,                  NULL,                  NULL,                          1);

-- ------------------------------------------------------------
-- pedido demo — rota real Casa -> Faculdade (Campo Mourão/PR)
-- ------------------------------------------------------------
INSERT INTO pedidos (
  cliente_id, entregador_id, status,
  endereco_entrega, destino_lat, destino_lng,
  origem_lat, origem_lng, valor_total, observacoes
) VALUES (
  1, 1, 'em_transito',
  'Centro Universitário Integrado — Av. Irmãos Pereira, 670',
  -24.0481654, -52.3807724,
  -24.044977, -52.365266,
  89.90,
  'Rota demo: Casa → Faculdade — Campo Mourão'
);

-- ------------------------------------------------------------
-- pedido_items
-- ------------------------------------------------------------
INSERT INTO pedido_items (pedido_id, produto, quantidade, valor_unitario) VALUES
(1, 'Cesta básica premium', 5, 45.00),
(1, 'Água mineral (fardo)', 2, 10.45),
(2, 'Placa-mãe industrial X200', 3, 633.00),
(3, 'Pão francês (kg)', 10, 8.95),
(4, 'Saco de cimento 50kg', 40, 32.00),
(4, 'Vergalhão 10mm (barra)', 60, 78.00),
(5, 'Medicamento genérico A', 4, 33.10),
(6, 'Kit ferramentas industriais', 6, 130.00),
(7, 'Cesta básica premium', 3, 50.00),
(8, 'Pão francês (kg)', 6, 8.95),
(8, 'Bolo confeitado', 1, 15.00),
(9, 'Vergalhão 10mm (barra)', 40, 78.00),
(10, 'Placa-mãe industrial X200', 1, 633.00),
(10, 'Fonte industrial 750W', 5, 71.40),
(11, 'Medicamento genérico A', 1, 33.10),
(11, 'Máscara cirúrgica (caixa)', 2, 12.45),
(12, 'Kit ferramentas industriais', 12, 130.00);

-- ------------------------------------------------------------
-- rastreamento_gps  (pings simulados para pedidos em trânsito)
-- ------------------------------------------------------------
INSERT INTO rastreamento_gps (entregador_id, pedido_id, latitude, longitude, accuracy, timestamp_gps) VALUES
(1, 1, -23.5505, -46.6333, 8.0, '2026-08-13 09:41:00'),
(1, 1, -23.5540, -46.6410, 6.5, '2026-08-13 09:44:00'),
(1, 1, -23.5575, -46.6485, 7.2, '2026-08-13 09:47:00'),
(5, 4, -23.5613, -46.6560, 9.1, '2026-08-13 08:31:00'),
(5, 4, -23.5665, -46.6710, 5.8, '2026-08-13 08:35:00'),
(5, 4, -23.5700, -46.6820, 6.0, '2026-08-13 08:39:00'),
(5, 10,-23.4600, -46.5400, 10.0,'2026-08-13 09:01:00'),
(5, 10,-23.4590, -46.5360, 7.4, '2026-08-13 09:04:00');

-- ------------------------------------------------------------
-- security_logs
-- ------------------------------------------------------------
INSERT INTO security_logs (event_type, user_id, username_tentativa, ip_address, detail, created_at) VALUES
('login_success', 1, NULL,      '192.168.0.10', 'Login bem-sucedido via painel',        '2026-08-13 07:30:00'),
('login_failed',  NULL, 'admin','203.0.113.55', 'Senha incorreta (3ª tentativa)',        '2026-08-13 07:28:10'),
('login_failed',  NULL, 'root', '203.0.113.55', 'Usuário inexistente',                   '2026-08-13 07:27:40'),
('crud_create',   1, NULL,      '192.168.0.10', 'Criou pedido #9',                       '2026-08-13 09:00:05'),
('crud_update',   1, NULL,      '192.168.0.10', 'Atualizou status do pedido #1 para em_transito', '2026-08-13 09:40:02'),
('crud_delete',   1, NULL,      '192.168.0.10', 'Removeu (soft delete) cliente inativo',  '2026-08-12 18:20:00'),
('access_denied', NULL, NULL,   '198.51.100.23','Tentativa de acesso a /api/security-logs.php sem sessão', '2026-08-12 22:14:00'),
('logout',        1, NULL,      '192.168.0.10', 'Sessão encerrada pelo usuário',          '2026-08-12 19:00:00');
