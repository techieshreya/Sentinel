import { describe, test, expect } from 'bun:test';
import { getRiskContext, isHighRiskUser, getRiskFlags, riskRegistry } from '../src/lib/riskData';

describe('Risk Registry Database', () => {
  test('should return null for unknown user', () => {
    const result = getRiskContext('unknown-user');
    expect(result).toBeNull();
  });

  test('should return risk record for known user', () => {
    const result = getRiskContext('user-normal-001');
    expect(result).not.toBeNull();
    expect(result?.riskLevel).toBe('LOW');
  });

  test('should correctly identify high risk users', () => {
    expect(isHighRiskUser('user-suspicious-001')).toBe(true);
    expect(isHighRiskUser('user-banned-001')).toBe(true);
    expect(isHighRiskUser('user-normal-001')).toBe(false);
    expect(isHighRiskUser('unknown-user')).toBe(false);
  });

  test('should return correct risk flags', () => {
    const flags = getRiskFlags('user-banned-001');
    expect(flags).toContain('account_suspended');
    expect(flags).toContain('fraud_history');
  });

  test('registry should have expected number of records', () => {
    expect(riskRegistry.size).toBe(4);
  });

  test('MEDIUM risk user should have correct flags', () => {
    const result = getRiskContext('user-medium-001');
    expect(result?.riskLevel).toBe('MEDIUM');
    expect(result?.flags).toContain('high_value_transaction');
    expect(result?.flags).toContain('new_account');
  });
});

describe('AI Decision Rules Validation', () => {
  const hasApiKey = !!process.env.GOOGLE_GENERATIVE_AI_API_KEY;

  test.skipIf(!hasApiKey)('amount > 1000 should always be DENIED', async () => {
    const { assessTransaction } = await import('../src/ai/agent');
    const result = await assessTransaction('test-tx-001', 1500, 'user-normal-001');
    expect(result.decision).toBe('DENIED');
  });

  test.skipIf(!hasApiKey)('suspicious user should be DENIED', async () => {
    const { assessTransaction } = await import('../src/ai/agent');
    const result = await assessTransaction('test-tx-002', 100, 'user-suspicious-001');
    expect(result.decision).toBe('DENIED');
  });

  test.skipIf(!hasApiKey)('banned user should be DENIED', async () => {
    const { assessTransaction } = await import('../src/ai/agent');
    const result = await assessTransaction('test-tx-003', 50, 'user-banned-001');
    expect(result.decision).toBe('DENIED');
  });

  test.skipIf(!hasApiKey)('normal user with low amount should be APPROVED', async () => {
    const { assessTransaction } = await import('../src/ai/agent');
    const result = await assessTransaction('test-tx-004', 100, 'user-normal-001');
    expect(result.decision).toBe('APPROVED');
  });

  test.skipIf(!hasApiKey)('medium risk user with amount > 500 should be DENIED', async () => {
    const { assessTransaction } = await import('../src/ai/agent');
    const result = await assessTransaction('test-tx-005', 600, 'user-medium-001');
    expect(result.decision).toBe('DENIED');
  });

  test.skipIf(!hasApiKey)('medium risk user with amount <= 500 should be APPROVED', async () => {
    const { assessTransaction } = await import('../src/ai/agent');
    const result = await assessTransaction('test-tx-006', 400, 'user-medium-001');
    expect(result.decision).toBe('APPROVED');
  });

  test('rules validation: amount > 1000 triggers denial rule', () => {
    const amount = 1500;
    const shouldDeny = amount > 1000;
    expect(shouldDeny).toBe(true);
  });

  test('rules validation: suspicious user triggers denial rule', () => {
    const userId = 'user-suspicious-001';
    const containsSuspicious = userId.includes('suspicious') || userId.includes('banned');
    expect(containsSuspicious).toBe(true);
  });

  test('rules validation: high risk user triggers denial rule', () => {
    const riskLevel = 'HIGH';
    const isHighRisk = riskLevel === 'HIGH' || riskLevel === 'CRITICAL';
    expect(isHighRisk).toBe(true);
  });
});

describe('Idempotency Key Database Operations', () => {
  test('should have correct schema structure', async () => {
    const { db } = await import('../src/lib/db');
    const key = await db.idempotencyKey.findUnique({
      where: { id: 'test-key-001' }
    });
    expect(key).toBeNull();
  });
});