import { useState, useEffect, useRef } from 'react';

interface TelemetryEvent {
  type: string;
  transactionId?: string;
  timestamp: number;
  data: Record<string, unknown>;
}

interface TrafficData {
  received: number;
  approved: number;
  denied: number;
  errors: number;
}

export function TrafficFirehose() {
  const [events, setEvents] = useState<TelemetryEvent[]>([]);
  const [stats, setStats] = useState<TrafficData>({ received: 0, approved: 0, denied: 0, errors: 0 });
  const [connected, setConnected] = useState(false);
  const eventContainerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const eventSource = new EventSource('/telemetry');

    eventSource.onopen = () => {
      setConnected(true);
    };

    eventSource.onmessage = (event) => {
      const data: TelemetryEvent = JSON.parse(event.data);
      setEvents(prev => [...prev.slice(-99), data]);

      setStats(prev => {
        switch (data.type) {
          case 'transaction_received':
            return { ...prev, received: prev.received + 1 };
          case 'transaction_approved':
            return { ...prev, approved: prev.approved + 1 };
          case 'transaction_denied':
            return { ...prev, denied: prev.denied + 1 };
          case 'error':
            return { ...prev, errors: prev.errors + 1 };
          default:
            return prev;
        }
      });
    };

    eventSource.onerror = () => {
      setConnected(false);
      eventSource.close();
    };

    return () => {
      eventSource.close();
    };
  }, []);

  const getEventColor = (type: string) => {
    switch (type) {
      case 'transaction_received': return '#3b82f6';
      case 'transaction_approved': return '#22c55e';
      case 'transaction_denied': return '#ef4444';
      case 'error': return '#f97316';
      case 'health_check': return '#8b5cf6';
      default: return '#6b7280';
    }
  };

  const formatTime = (timestamp: number) => {
    return new Date(timestamp).toLocaleTimeString();
  };

  return (
    <div className="traffic-firehose">
      <div className="connection-status">
        <span className={`status-indicator ${connected ? 'connected' : 'disconnected'}`}></span>
        {connected ? 'Connected' : 'Disconnected'}
      </div>

      <div className="stats-grid">
        <div className="stat-card received">
          <div className="stat-value">{stats.received}</div>
          <div className="stat-label">Received</div>
        </div>
        <div className="stat-card approved">
          <div className="stat-value">{stats.approved}</div>
          <div className="stat-label">Approved</div>
        </div>
        <div className="stat-card denied">
          <div className="stat-value">{stats.denied}</div>
          <div className="stat-label">Denied</div>
        </div>
        <div className="stat-card errors">
          <div className="stat-value">{stats.errors}</div>
          <div className="stat-label">Errors</div>
        </div>
      </div>

      <div className="events-container" ref={eventContainerRef}>
        <h3>Live Events</h3>
        <div className="events-list">
          {events.slice().reverse().map((event, index) => (
            <div key={index} className="event-item" style={{ borderLeftColor: getEventColor(event.type) }}>
              <span className="event-time">{formatTime(event.timestamp)}</span>
              <span className="event-type" style={{ color: getEventColor(event.type) }}>{event.type}</span>
              <span className="event-tx">{event.transactionId || '-'}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}