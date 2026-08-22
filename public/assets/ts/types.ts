/**
 * Shared API/domain types. PDO returns DECIMAL columns as numeric
 * strings (to preserve precision), so monetary/coordinate fields are
 * typed as `string` and converted with Number() at the point of use.
 */

export interface ApiResponse<T> {
    success: boolean;
    message: string;
    data?: T;
}

export type PedidoStatus = 'pendente' | 'em_preparo' | 'em_transito' | 'entregue' | 'cancelado';
export type EntregadorStatus = 'disponivel' | 'em_entrega' | 'offline';

export interface Cliente {
    id: number;
    nome: string;
    documento: string | null;
    email: string | null;
    telefone: string | null;
    endereco: string | null;
    cidade: string | null;
    estado: string | null;
    segmento: string | null;
    ativo: number;
    created_at: string;
    updated_at: string;
}

export interface Entregador {
    id: number;
    user_id: number | null;
    nome: string;
    cpf: string | null;
    telefone: string | null;
    veiculo: string | null;
    placa: string | null;
    status: EntregadorStatus;
    ativo: number;
    created_at: string;
    updated_at: string;
}

export interface Pedido {
    pedido_id: number;
    status: PedidoStatus;
    valor_total: string;
    endereco_entrega: string;
    destino_lat: string | null;
    destino_lng: string | null;
    data_pedido: string;
    data_saida: string | null;
    data_entrega: string | null;
    ativo: number;
    cliente_id: number;
    cliente_nome: string;
    cliente_email: string | null;
    cliente_telefone: string | null;
    entregador_id: number | null;
    entregador_nome: string | null;
    entregador_telefone: string | null;
    entregador_status: EntregadorStatus | null;
}

export interface PedidoItemInput {
    produto: string;
    quantidade: number;
    valor_unitario: number;
}

export type SecurityEventType =
    | 'login_success'
    | 'login_failed'
    | 'logout'
    | 'crud_create'
    | 'crud_update'
    | 'crud_delete'
    | 'access_denied'
    | 'honeypot_probe';

export interface SecurityLog {
    id: number;
    event_type: SecurityEventType;
    user_id: number | null;
    username_tentativa: string | null;
    ip_address: string;
    detail: string | null;
    created_at: string;
}

export interface SecurityLogsData {
    logs: SecurityLog[];
    hourly: Array<{ hour_bucket: string; total: number }>;
    ip_frequency: Array<{ ip_address: string; total: number }>;
    failed_login_alert: boolean;
    failed_login_count_last_hour: number;
}

export interface TrackingRoutePoint {
    lat: number;
    lng: number;
}

export interface TrackingData {
    distance_traveled: number;
    distance_remaining: number;
    avg_speed: number;
    eta_minutes: number;
    route_points: TrackingRoutePoint[];
    pedido_id: number;
    pedido_status: PedidoStatus;
    endereco_entrega: string;
    destino_lat: number;
    destino_lng: number;
    entregador_nome: string;
    is_self: boolean;
}

/**
 * Payload returned by dashboard.php's SPA branch (?spa=1): the
 * server-rendered HTML fragment for a module plus its page title,
 * wrapped in the same ApiResponse<T> envelope as every other endpoint.
 */
export interface SpaPagePayload {
    page: string;
    title: string;
    html: string;
}
