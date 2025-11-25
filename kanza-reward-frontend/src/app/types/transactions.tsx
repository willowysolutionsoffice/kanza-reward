
// ============================================
// FILE: types/transaction.ts
// ============================================
export type PaymentMode = 'upi' | 'wallet';
export type TxnStatus = 'pending' | 'completed' | 'failed';

export interface Transaction {
  txn_id: string;
  user_id: string;
  product_id: string;
  amount: number;
  mode: PaymentMode;
  status: TxnStatus;
  reward_points_earned: number | null;
  timestamp: string;
  station: {
    name: string;
    upi_id: string;
  };
}