import { generateObject } from 'ai';
import { google } from '@ai-sdk/google';
import { assessmentSchema } from './schemas';
import { getRiskContext } from '../lib/riskData';

export const assessTransaction = async (transactionId: string, amount: number, userId: string) => {
  const riskData = getRiskContext(userId);
  
  const riskContextSection = riskData 
    ? `
RISK REGISTRY CONTEXT:
- Risk Level: ${riskData.riskLevel}
- Risk Flags: ${riskData.flags.length > 0 ? riskData.flags.join(', ') : 'None'}
- Total Previous Refunds: $${riskData.totalRefundAmount}
- Refund Count: ${riskData.refundCount}
- Last Activity: ${riskData.lastActivity.toISOString().split('T')[0]}
`
    : `
RISK REGISTRY CONTEXT:
- Risk Level: UNKNOWN (user not in risk registry)
- Risk Flags: None
- Total Previous Refunds: $0
- Refund Count: 0
`;

  const { object } = await generateObject({
    model: google('gemini-2.5-flash'),
    schema: assessmentSchema,
    prompt: `
You are an autonomous financial investigator for Sentinel 2.0.
Assess the following refund request and determine if it should be APPROVED or DENIED.

Rules for Refund Guardrails:
1. If the amount is greater than 1000, DENY it automatically (requires manual override).
2. If the User ID contains "suspicious" or "banned", DENY it automatically.
3. If user risk level is CRITICAL or HIGH, DENY it automatically.
4. If user risk level is MEDIUM and amount > 500, DENY it automatically.
5. Otherwise, APPROVE it.

${riskContextSection}

Transaction Details:
- Transaction ID: ${transactionId}
- Amount: ${amount}
- User ID: ${userId}

Output exactly using the requested schema.
    `,
  });
  
  return object;
};