export interface RiskRecord {
  userId: string;
  riskLevel: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';
  flags: string[];
  lastActivity: Date;
  totalRefundAmount: number;
  refundCount: number;
}

export const riskRegistry: Map<string, RiskRecord> = new Map([
  ['user-suspicious-001', {
    userId: 'user-suspicious-001',
    riskLevel: 'HIGH',
    flags: ['unusual_pattern', 'rapid_succession_refunds', 'velocity_threshold_exceeded'],
    lastActivity: new Date('2024-01-15'),
    totalRefundAmount: 5000,
    refundCount: 15
  }],
  ['user-banned-001', {
    userId: 'user-banned-001',
    riskLevel: 'CRITICAL',
    flags: ['account_suspended', 'fraud_history', 'chargeback_abuse'],
    lastActivity: new Date('2024-01-10'),
    totalRefundAmount: 15000,
    refundCount: 45
  }],
  ['user-normal-001', {
    userId: 'user-normal-001',
    riskLevel: 'LOW',
    flags: [],
    lastActivity: new Date('2024-01-20'),
    totalRefundAmount: 150,
    refundCount: 2
  }],
  ['user-medium-001', {
    userId: 'user-medium-001',
    riskLevel: 'MEDIUM',
    flags: ['high_value_transaction', 'new_account'],
    lastActivity: new Date('2024-01-18'),
    totalRefundAmount: 800,
    refundCount: 5
  }],
]);

export const getRiskContext = (userId: string): RiskRecord | null => {
  return riskRegistry.get(userId) || null;
};

export const isHighRiskUser = (userId: string): boolean => {
  const record = riskRegistry.get(userId);
  if (!record) return false;
  return record.riskLevel === 'HIGH' || record.riskLevel === 'CRITICAL';
};

export const getRiskFlags = (userId: string): string[] => {
  const record = riskRegistry.get(userId);
  return record?.flags || [];
};