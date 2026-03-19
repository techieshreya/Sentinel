import { useState } from 'react';
import { TrafficFirehose } from './TrafficFirehose';
import { ChaosButton } from './ChaosButton';

function App() {
  const [activeTab, setActiveTab] = useState<'firehose' | 'chaos'>('firehose');

  return (
    <div className="dashboard">
      <header className="dashboard-header">
        <h1>Sentinel 2.0 Dashboard</h1>
        <nav>
          <button
            className={`nav-btn ${activeTab === 'firehose' ? 'active' : ''}`}
            onClick={() => setActiveTab('firehose')}
          >
            Traffic Firehose
          </button>
          <button
            className={`nav-btn ${activeTab === 'chaos' ? 'active' : ''}`}
            onClick={() => setActiveTab('chaos')}
          >
            Chaos Button
          </button>
        </nav>
      </header>

      <main className="dashboard-content">
        {activeTab === 'firehose' ? <TrafficFirehose /> : <ChaosButton />}
      </main>

      <style>{`
        .dashboard {
          min-height: 100vh;
          background: #0f172a;
          color: #e2e8f0;
          font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
        }

        .dashboard-header {
          padding: 1.5rem 2rem;
          background: #1e293b;
          border-bottom: 1px solid #334155;
          display: flex;
          justify-content: space-between;
          align-items: center;
        }

        .dashboard-header h1 {
          margin: 0;
          font-size: 1.5rem;
          font-weight: 600;
          color: #f8fafc;
        }

        nav {
          display: flex;
          gap: 0.5rem;
        }

        .nav-btn {
          padding: 0.5rem 1rem;
          background: #334155;
          border: none;
          border-radius: 6px;
          color: #94a3b8;
          cursor: pointer;
          font-size: 0.875rem;
          transition: all 0.2s;
        }

        .nav-btn:hover {
          background: #475569;
        }

        .nav-btn.active {
          background: #3b82f6;
          color: white;
        }

        .dashboard-content {
          padding: 2rem;
        }

        .traffic-firehose {
          display: flex;
          flex-direction: column;
          gap: 1.5rem;
        }

        .connection-status {
          display: flex;
          align-items: center;
          gap: 0.5rem;
          font-size: 0.875rem;
          color: #94a3b8;
        }

        .status-indicator {
          width: 8px;
          height: 8px;
          border-radius: 50%;
        }

        .status-indicator.connected {
          background: #22c55e;
          box-shadow: 0 0 8px #22c55e;
        }

        .status-indicator.disconnected {
          background: #ef4444;
        }

        .stats-grid {
          display: grid;
          grid-template-columns: repeat(4, 1fr);
          gap: 1rem;
        }

        .stat-card {
          background: #1e293b;
          border-radius: 8px;
          padding: 1.5rem;
          text-align: center;
        }

        .stat-value {
          font-size: 2rem;
          font-weight: 700;
          margin-bottom: 0.25rem;
        }

        .stat-label {
          font-size: 0.875rem;
          color: #94a3b8;
        }

        .stat-card.received .stat-value { color: #3b82f6; }
        .stat-card.approved .stat-value { color: #22c55e; }
        .stat-card.denied .stat-value { color: #ef4444; }
        .stat-card.errors .stat-value { color: #f97316; }

        .events-container h3 {
          margin: 0 0 1rem 0;
          font-size: 1rem;
          color: #94a3b8;
        }

        .events-list {
          background: #1e293b;
          border-radius: 8px;
          max-height: 400px;
          overflow-y: auto;
        }

        .event-item {
          padding: 0.75rem 1rem;
          border-left: 3px solid;
          display: grid;
          grid-template-columns: 100px 180px 1fr;
          gap: 1rem;
          font-size: 0.875rem;
        }

        .event-time {
          color: #64748b;
        }

        .event-type {
          font-weight: 500;
        }

        .event-tx {
          color: #94a3b8;
          font-family: monospace;
          overflow: hidden;
          text-overflow: ellipsis;
        }

        .chaos-button-container {
          background: #1e293b;
          border-radius: 8px;
          padding: 2rem;
        }

        .chaos-button-container h3 {
          margin: 0 0 1.5rem 0;
        }

        .chaos-controls {
          display: flex;
          gap: 1rem;
          margin-bottom: 1.5rem;
        }

        .chaos-btn {
          padding: 0.75rem 1.5rem;
          background: #3b82f6;
          border: none;
          border-radius: 6px;
          color: white;
          font-size: 1rem;
          cursor: pointer;
          transition: all 0.2s;
        }

        .chaos-btn:hover:not(:disabled) {
          background: #2563eb;
        }

        .chaos-btn:disabled {
          opacity: 0.5;
          cursor: not-allowed;
        }

        .chaos-btn.large {
          background: #ef4444;
        }

        .chaos-btn.large:hover:not(:disabled) {
          background: #dc2626;
        }

        .reset-btn {
          padding: 0.75rem 1.5rem;
          background: #475569;
          border: none;
          border-radius: 6px;
          color: white;
          cursor: pointer;
        }

        .run-time {
          margin-bottom: 1rem;
          color: #22c55e;
          font-size: 0.875rem;
        }

        .results-summary {
          display: flex;
          gap: 2rem;
        }

        .result-item {
          display: flex;
          flex-direction: column;
          gap: 0.25rem;
        }

        .result-label {
          font-size: 0.875rem;
          color: #94a3b8;
        }

        .result-value {
          font-size: 1.5rem;
          font-weight: 600;
        }

        .result-item.success .result-value { color: #22c55e; }
        .result-item.failed .result-value { color: #ef4444; }
        .result-item.total .result-value { color: #f8fafc; }
      `}</style>
    </div>
  );
}

export default App;