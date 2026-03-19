import { inngest } from './src/inngest/client.ts';
inngest.send({ name: 'transaction/refund.requested', data: { transactionId: '123e4567-e89b-12d3-a456-426614174000', amount: 50, userId: 'user_123' } })
  .then(() => console.log('sent'))
  .catch(console.error);
