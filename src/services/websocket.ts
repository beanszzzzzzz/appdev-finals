import { WS_BASE } from '../app/api/config';

type WSMessageHandler = (event: { type: string; payload: any }) => void;
type WSStatusHandler = (connected: boolean, error?: string) => void;

const RECONNECT_DELAY_MS = 3000;
const MAX_RECONNECT_ATTEMPTS = 5;

class WebSocketService {
    private ws: WebSocket | null = null;
    private token: string | null = null;
    private customerId: number | null = null;
    private messageHandler: WSMessageHandler | null = null;
    private statusHandler: WSStatusHandler | null = null;
    private reconnectAttempts = 0;
    private reconnectTimer: ReturnType<typeof setTimeout> | null = null;
    private shouldReconnect = true;

    connect(token: string, customerId: number): void {
        this.token = token;
        this.customerId = customerId;
        this.shouldReconnect = true;
        this.reconnectAttempts = 0;
        this._open();
    }

    private _open(): void {
        if (this.ws) {
            this.ws.close();
            this.ws = null;
        }

        try {
            const url = `${WS_BASE}?token=${encodeURIComponent(this.token ?? '')}&customer_id=${this.customerId}`;
            this.ws = new WebSocket(url);

            this.ws.onopen = () => {
                this.reconnectAttempts = 0;
                this.statusHandler?.(true);
                // Send subscribe message after connection
                this._send({
                    type: 'subscribe',
                    customer_id: this.customerId,
                    token: this.token,
                });
            };

            this.ws.onmessage = (event: WebSocketMessageEvent) => {
                try {
                    const parsed = JSON.parse(event.data);
                    if (parsed?.type) {
                        this.messageHandler?.(parsed);
                    }
                } catch {
                    // ignore malformed messages
                }
            };

            this.ws.onerror = () => {
                this.statusHandler?.(false, 'WebSocket connection error');
            };

            this.ws.onclose = () => {
                this.statusHandler?.(false);
                if (this.shouldReconnect && this.reconnectAttempts < MAX_RECONNECT_ATTEMPTS) {
                    this.reconnectAttempts++;
                    this.reconnectTimer = setTimeout(() => this._open(), RECONNECT_DELAY_MS);
                }
            };
        } catch (err: any) {
            this.statusHandler?.(false, err?.message ?? 'Failed to open WebSocket');
        }
    }

    private _send(data: object): void {
        if (this.ws?.readyState === WebSocket.OPEN) {
            this.ws.send(JSON.stringify(data));
        }
    }

    disconnect(): void {
        this.shouldReconnect = false;
        if (this.reconnectTimer) {
            clearTimeout(this.reconnectTimer);
            this.reconnectTimer = null;
        }
        if (this.ws) {
            this.ws.close();
            this.ws = null;
        }
    }

    onMessage(handler: WSMessageHandler): void {
        this.messageHandler = handler;
    }

    onStatusChange(handler: WSStatusHandler): void {
        this.statusHandler = handler;
    }

    get isConnected(): boolean {
        return this.ws?.readyState === WebSocket.OPEN;
    }
}

// Singleton instance
export const wsService = new WebSocketService();
export default wsService;
