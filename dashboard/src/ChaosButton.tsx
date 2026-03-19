import { useState } from 'react';
import { v4 as uuidv4 } from 'uuid';

interface ChaosButtonProps {
  apiBaseUrl?: string;
}

export function ChaosButton({ apiBaseUrl = '' }: ChaosButtonProps) {
  const [loading, setLoading] = useState(false);
  const [results, setResults] = useState<{ success: number; failed: number; total: number }>({
    success: 0,
    failed: 0,
    total: 0,
  });
  const [lastRunTime, setLastRunTime] = useState<number | null>(null);

  const runChaosTest = async (concurrency: number = 50) => {
    setLoading(true);
    const startTime = Date.now();

    const promises = Array.from({ length: concurrency }, async () => {
      const transactionId = uuidv4();
      const amount = Math.floor(Math.random() * 500) + 10;
      const userIds = ['user-normal-001', 'user-medium-001', 'user-suspicious-001', 'unknown-user'];
      const userId = userIds[Math.floor(Math.random() * userIds.length)];

      try {
        const response = await fetch(`${apiBaseUrl}/refund`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Idempotency-Key': `chaos-${transactionId}-${Date.now()}`,
          },
          body: JSON.stringify({
            transactionId,
            amount,
            userId,
          }),
        });

        return { success: response.ok, status: response.status };
      } catch (error) {
        return { success: false, status: 0 };
      }
    });

    const outcomes = await Promise.all(promises);
    const successCount = outcomes.filter(o => o.success).length;
    const failedCount = outcomes.filter(o => !o.success).length;

    setResults(prev => ({
      success: prev.success + successCount,
      failed: prev.failed + failedCount,
      total: prev.total + concurrency,
    }));

    setLastRunTime(Date.now() - startTime);
    setLoading(false);
  };

  const resetStats = () => {
    setResults({ success: 0, failed: 0, total: 0 });
    setLastRunTime(null);
  };

  return (
    <div className="chaos-button-container">
      <h3>Chaos Button - Load Tester</h3>
      <div className="chaos-controls">
        <button
          className="chaos-btn"
          onClick={() => runChaosTest(50)}
          disabled={loading}
        >
          {loading ? 'Testing...' : 'Fire 50 Requests'}
        </button>
        <button
          className="chaos-btn large"
          onClick={() => runChaosTest(100)}
          disabled={loading}
        >
          {loading ? 'Testing...' : 'Fire 100 Requests'}
        </button>
        <button
          className="reset-btn"
          onClick={resetStats}
          disabled={loading}
        >
          Reset Stats
        </button>
      </div>

      {lastRunTime && (
        <div className="run-time">
          Last run completed in {lastRunTime}ms
        </div>
      )}

      {results.total > 0 && (
        <div className="results-summary">
          <div className="result-item success">
            <span className="result-label">Success:</span>
            <span className="result-value">{results.success}</span>
          </div>
          <div className="result-item failed">
            <span className="result-label">Failed:</span>
            <span className="result-value">{results.failed}</span>
          </div>
          <div className="result-item total">
            <span className="result-label">Total:</span>
            <span className="result-value">{results.total}</span>
          </div>
        </div>
      )}
    </div>
  );
}