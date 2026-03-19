import type { Request, Response } from 'express';
import { z } from 'zod';
import { inngest } from '../../inngest/client';
import { db } from '../../lib/db';
import { v4 as uuidv4 } from 'uuid';

const refundSchema = z.object({
  transactionId: z.string().uuid(),
  amount: z.number().positive(),
  userId: z.string()
});

export const handleRefund = async (req: Request, res: Response): Promise<void> => {
  try {
    const data = refundSchema.parse(req.body);
    
    const idempotencyKey = req.headers['idempotency-key'] as string || `${data.transactionId}-${data.amount}`;
    
    const existingKey = await db.idempotencyKey.findUnique({
      where: { id: idempotencyKey }
    });
    
    if (existingKey) {
      if (existingKey.status === 'PROCESSED') {
        res.status(200).json({
          message: 'Duplicate request already processed.',
          transactionId: data.transactionId,
          idempotencyKey: idempotencyKey
        });
        return;
      }
      
      if (existingKey.status === 'LOCKED') {
        res.status(409).json({
          error: 'Conflict',
          message: 'Request is currently being processed.',
          idempotencyKey: idempotencyKey
        });
        return;
      }
    }
    
    await db.idempotencyKey.upsert({
      where: { id: idempotencyKey },
      create: { id: idempotencyKey, status: 'LOCKED' },
      update: { status: 'LOCKED' }
    });

    await inngest.send({
      name: 'transaction/refund.requested',
      data: data
    });

    res.status(202).json({
      message: 'Refund request accepted and is being processed.',
      transactionId: data.transactionId,
      idempotencyKey: idempotencyKey
    });
  } catch (error: unknown) {
    if (error instanceof z.ZodError) {
      res.status(400).json({ error: 'Invalid input', details: error.issues });
    } else {
      console.error('Refund Handler Error:', error);
      res.status(500).json({ error: 'Internal Server Error' });
    }
  }
};