import { inngest } from '../inngest/client';
import { db } from '../lib/db';
import { assessTransaction } from '../ai/agent';

interface RefundEvent {
  data: {
    transactionId: string;
    amount: number;
    userId: string;
  };
}

export const processRefund = inngest.createFunction(
  { 
    id: 'process-refund',
    triggers: [{ event: 'transaction/refund.requested' }]
  },
  async ({ event, step }: { event: RefundEvent; step: any }) => {
    const transactionId = event.data.transactionId;
    
    await step.run('create-pending-transaction', async () => {
      return await db.transaction.create({
        data: {
          id: transactionId,
          amount: event.data.amount,
          currency: 'USD',
          userId: event.data.userId,
          status: 'PENDING'
        }
      });
    });

    const assessment = await step.run('assess-transaction-ai', async () => {
      const result = await assessTransaction(transactionId, event.data.amount, event.data.userId);
      return { decision: result.decision, logs: result.reasoning };
    });

    await step.run('complete-transaction', async () => {
      await db.transaction.update({
        where: { id: transactionId },
        data: {
          status: assessment.decision,
          aiDecisionLogs: assessment.logs
        }
      });
    });

    await step.run('mark-idempotency-key-processed', async () => {
      const idempotencyKey = `${transactionId}-${event.data.amount}`;
      await db.idempotencyKey.upsert({
        where: { id: idempotencyKey },
        create: { id: idempotencyKey, status: 'PROCESSED' },
        update: { status: 'PROCESSED' }
      });
    });

    return { status: 'COMPLETED', decision: assessment.decision };
  }
);