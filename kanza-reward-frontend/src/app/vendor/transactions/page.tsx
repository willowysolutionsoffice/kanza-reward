"use client";

import React, { useEffect, useMemo, useState } from "react";
import { TransactionTable } from "@/components/vendor-dashboard/transactions/transaction-table";
import { columns } from "@/components/vendor-dashboard/transactions/transaction-columns";
import { Transaction } from "@/app/types/transactions";

// Dummy data for development (kept here so this file is copy-paste ready)
const dummyTransactions: Transaction[] = [
  {
    txn_id: "550e8400-e29b-41d4-a716-446655440001",
    user_id: "550e8400-e29b-41d4-a716-446655440010",
    product_id: "550e8400-e29b-41d4-a716-446655440020",
    amount: 500.0,
    mode: "upi",
    status: "completed",
    reward_points_earned: 50.0,
    timestamp: "2024-01-15T10:30:00Z",
    station: {
      name: "Green Energy Station",
      upi_id: "vendor@paytm",
    },
  },
  {
    txn_id: "550e8400-e29b-41d4-a716-446655440002",
    user_id: "550e8400-e29b-41d4-a716-446655440011",
    product_id: "550e8400-e29b-41d4-a716-446655440021",
    amount: 750.5,
    mode: "wallet",
    status: "completed",
    reward_points_earned: 75.05,
    timestamp: "2024-01-15T11:45:00Z",
    station: {
      name: "Solar Power Hub",
      upi_id: "solar@paytm",
    },
  },
  {
    txn_id: "550e8400-e29b-41d4-a716-446655440003",
    user_id: "550e8400-e29b-41d4-a716-446655440012",
    product_id: "550e8400-e29b-41d4-a716-446655440020",
    amount: 300.0,
    mode: "upi",
    status: "failed",
    reward_points_earned: null,
    timestamp: "2024-01-15T12:20:00Z",
    station: {
      name: "Green Energy Station",
      upi_id: "vendor@paytm",
    },
  },
];

export default function TransactionsPage() {
  const [transactions, setTransactions] = useState<Transaction[]>(dummyTransactions);
  const [query, setQuery] = useState("");
  const [useDummy, setUseDummy] = useState(true);

  // Example: when you later hook this up to a real API, replace this effect
  // with a fetch to your /api/transactions endpoint and set useDummy to false.
  useEffect(() => {
    if (!useDummy) {
      // placeholder for real fetch
      // (keep dummy data until backend is ready)
      // fetch('/api/transactions').then(...)
    }
  }, [useDummy]);

  // simple client-side filter (search by txn id, station name, status or user id)
  const filtered = useMemo(() => {
    if (!query) return transactions;
    const q = query.trim().toLowerCase();
    return transactions.filter((t) => {
      return (
        t.txn_id.toLowerCase().includes(q) ||
        t.user_id.toLowerCase().includes(q) ||
        (t.station?.name || "").toLowerCase().includes(q) ||
        (t.status || "").toLowerCase().includes(q) ||
        String(t.amount).includes(q)
      );
    });
  }, [query, transactions]);

  return (
    <div className="p-6">
      <header className="mb-6 flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold">Transactions</h1>
          <p className="text-sm text-muted-foreground">View and manage transactions</p>
        </div>

        <div className="flex gap-3 items-center">
          <div className="flex items-center border rounded-md px-2 py-1">
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search by txn id, station, user or status"
              className="outline-none bg-transparent text-sm"
            />
          </div>

          <button
            className="px-3 py-1 rounded-md border text-sm"
            onClick={() => {
              // toggle between dummy data and (future) real data
              setUseDummy((s) => !s);
              if (!useDummy) setTransactions(dummyTransactions);
            }}
          >
            {useDummy ? "Using dummy data" : "Using real API (placeholder)"}
          </button>
        </div>
      </header>

      <main>
        {/* TransactionTable is expected to accept `data` and `columns` props. */}
        <TransactionTable data={filtered} columns={columns} />

        {/* If you want to display a helpful message when there are no rows: */}
        {filtered.length === 0 && (
          <div className="mt-4 text-center text-sm text-muted-foreground">
            No transactions found. Try clearing the search or add some transactions.
          </div>
        )}
      </main>
    </div>
  );
}
