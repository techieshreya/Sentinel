import express from 'express';
import { serve } from 'inngest/express';
import { inngest } from './inngest/client';
import { processRefund } from './workflows/refund';
import { handleRefund } from './api/handlers/refund';
import { redisLock } from './api/middleware/redisLock';
import { telemetry } from './lib/telemetry';

const app = express();
app.use(express.json());

app.use('/api/inngest', serve({ client: inngest, functions: [processRefund] }));

app.post('/refund', redisLock, (req, res, next) => {
  const transactionId = req.body.transactionId;
  if (transactionId) {
    telemetry.emitTransactionReceived(transactionId, req.body);
  }
  next();
}, handleRefund);

app.get('/telemetry', (req, res) => {
  res.setHeader('Content-Type', 'text/event-stream');
  res.setHeader('Cache-Control', 'no-cache');
  res.setHeader('Connection', 'keep-alive');
  res.setHeader('Access-Control-Allow-Origin', '*');

  const unsubscribe = telemetry.subscribe((event) => {
    res.write(`data: ${JSON.stringify(event)}\n\n`);
  });

  req.on('close', () => {
    unsubscribe();
    res.end();
  });
});

app.get('/health', (req, res) => {
  telemetry.emitHealthCheck();
  res.json({ status: 'ok', timestamp: Date.now() });
});

const PORT = process.env.PORT || 3002;
app.listen(PORT, () => {
  console.log(`Sentinel 2.0 API listening on port ${PORT}`);
});