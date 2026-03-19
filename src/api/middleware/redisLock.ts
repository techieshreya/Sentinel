import type { Request, Response, NextFunction } from 'express';
import { redis } from '../../lib/redis';

export const redisLock = async (req: Request, res: Response, next: NextFunction) => {
  const transactionId = req.body.transactionId || 'anonymous';
  // Use a combination of transaction ID and amount to create a predictable lock key
  const lockKey = `lock:refund:${transactionId}:${req.body.amount || 0}`;

  // Try to acquire lock. NX: Set if not exists. EX: expire in 30 seconds
  const acquired = await redis.set(lockKey, 'locked', 'EX', 30, 'NX');

  if (!acquired) {
    res.status(429).json({
      error: 'Too Many Requests',
      message: 'Concurrent identical transaction currently being processed. Double-spending blocked.'
    });
    return;
  }

  next();
};
