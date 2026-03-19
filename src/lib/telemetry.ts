export interface TelemetryEvent {
  type: 'transaction_received' | 'transaction_processed' | 'transaction_approved' | 'transaction_denied' | 'error' | 'health_check';
  transactionId?: string;
  timestamp: number;
  data: Record<string, unknown>;
}

class TelemetryService {
  private listeners: Set<(event: TelemetryEvent) => void> = new Set();

  subscribe(callback: (event: TelemetryEvent) => void): () => void {
    this.listeners.add(callback);
    return () => this.listeners.delete(callback);
  }

  emit(event: TelemetryEvent): void {
    this.listeners.forEach(callback => {
      try {
        callback(event);
      } catch (err) {
        console.error('Telemetry listener error:', err);
      }
    });
  }

  emitTransactionReceived(transactionId: string, data: Record<string, unknown> = {}): void {
    this.emit({
      type: 'transaction_received',
      transactionId,
      timestamp: Date.now(),
      data,
    });
  }

  emitTransactionProcessed(transactionId: string, status: string, data: Record<string, unknown> = {}): void {
    const type = status === 'APPROVED' ? 'transaction_approved' : 'transaction_denied';
    this.emit({
      type,
      transactionId,
      timestamp: Date.now(),
      data: { ...data, status },
    });
  }

  emitError(transactionId: string, error: string): void {
    this.emit({
      type: 'error',
      transactionId,
      timestamp: Date.now(),
      data: { error },
    });
  }

  emitHealthCheck(): void {
    this.emit({
      type: 'health_check',
      timestamp: Date.now(),
      data: { status: 'healthy', uptime: process.uptime() },
    });
  }
}

export const telemetry = new TelemetryService();