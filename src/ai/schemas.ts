import { z } from 'zod';

export const assessmentSchema = z.object({
  decision: z.enum(['APPROVED', 'DENIED']).describe('The strict binary decision to approve or deny the refund.'),
  reasoning: z.string().describe('The explanation for the decision, citing specific risk factors.')
});
