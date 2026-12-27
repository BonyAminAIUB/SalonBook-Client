"use client";

import { ReceiptText, ShieldCheck } from "lucide-react";
import {
  fetchAdminTransactions,
  type AdminTransaction,
  type TransactionStatus,
} from "@/lib/api/admin";
import { formatAppointmentDate, formatRequestedDate } from "@/lib/dashboard/format";
import { useAdminResource } from "./useAdminResource";
import { AdminEmptyState, AdminErrorState } from "./AdminStates";
import { AdminTableSkeleton } from "./AdminSkeletons";

const thClass =
  "whitespace-nowrap px-3 py-3 text-left font-body text-[11px] font-semibold uppercase leading-4 tracking-[0.4px] text-[#6E6561] first:pl-5 last:pr-5";
const tdClass = "px-3 py-3 align-middle";

function formatAmount(amount: number, currency: string): string {
  const value = Number(amount ?? 0);
  const code = (currency || "usd").toUpperCase();
  try {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: code,
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }).format(Number.isFinite(value) ? value : 0);
  } catch {
    return `${(Number.isFinite(value) ? value : 0).toFixed(2)} ${code}`;
  }
}

function TransactionStatusBadge({ status }: { status: TransactionStatus }) {
  const label = status.charAt(0).toUpperCase() + status.slice(1);

  if (status === "paid") {
    return (
      <span className="inline-flex items-center rounded-full border border-[#206B41]/25 bg-[#206B41]/10 px-3 py-1 font-body text-[12px] font-semibold leading-4 tracking-[0.4px] text-[#206B41]">
        {label}
      </span>
    );
  }
  if (status === "pending") {
    return (
      <span className="inline-flex items-center rounded-full bg-[#FFEEDB] px-3 py-1 font-body text-[12px] font-semibold leading-4 tracking-[0.4px] text-[#785928]">
        {label}
      </span>
    );
  }
  if (status === "failed") {
    return (
      <span className="inline-flex items-center rounded-full border border-[#BA1A1A]/25 bg-[#BA1A1A]/10 px-3 py-1 font-body text-[12px] font-semibold leading-4 tracking-[0.4px] text-[#BA1A1A]">
        {label}
      </span>
    );
  }
  return (
    <span className="inline-flex items-center rounded-full border border-[#EAE2D8] bg-[#F3ECE3] px-3 py-1 font-body text-[12px] font-semibold leading-4 tracking-[0.4px] text-[#6E6561]">
      {label}
    </span>
  );
}

function transactionDateTitle(iso: string | null): string | undefined {
  if (!iso) return undefined;
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return undefined;
  return date.toLocaleString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });
}

/**
 * Admin Dashboard → Transactions: read-only Stripe payment log.
 * There is no manual mark-paid action — only the verified Stripe webhook
 * updates payment status.
 */
export default function AdminTransactionsView() {
  const { data: transactions, loading, error, requiresSignIn, requiresAdmin, refresh } =
    useAdminResource(fetchAdminTransactions);

  return (
    <>
      {/* Top bar */}
      <div className="flex flex-col gap-1">
        <h1 className="font-heading text-[28px] font-semibold leading-9 text-balance text-[#231F1E] md:text-[36px] md:leading-[44px]">
          Transactions
        </h1>
        <p className="font-body text-base leading-6 text-[#6E6561]">
          A read-only log of Stripe Checkout payments linked to customer appointments.
        </p>
      </div>

      {/* Read-only notice */}
      <div className="flex items-start gap-2.5 rounded-[12px] border border-[#EAE2D8] bg-white px-4 py-3">
        <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-[#9D4E5A]" aria-hidden="true" />
        <p className="font-body text-xs leading-[18px] text-[#6E6561]">
          Payment status is updated automatically by the verified Stripe webhook. Transactions
          can&apos;t be marked paid or edited from this page.
        </p>
      </div>

      {loading ? (
        <AdminTableSkeleton rows={5} columns={8} />
      ) : error ? (
        <AdminErrorState
          message={error}
          onRetry={refresh}
          requiresSignIn={requiresSignIn}
          requiresAdmin={requiresAdmin}
          signInCallback="/admin/transactions"
        />
      ) : (
        <section
          aria-labelledby="admin-transactions-heading"
          className="overflow-hidden rounded-[16px] border border-[#EAE2D8] bg-white shadow-sm"
        >
          <div className="flex flex-col justify-between gap-2 border-b border-[#EAE2D8] p-6 sm:flex-row sm:items-center">
            <h2
              id="admin-transactions-heading"
              className="font-heading text-[22px] font-semibold leading-[30px] text-[#231F1E]"
            >
              Payment Log
            </h2>
            {transactions ? (
              <span className="font-body text-[13px] font-semibold leading-[18px] tracking-[0.2px] text-[#6E6561] tabular-nums">
                {transactions.length} {transactions.length === 1 ? "transaction" : "transactions"}
              </span>
            ) : null}
          </div>

          {!transactions || transactions.length === 0 ? (
            <AdminEmptyState
              title="No transactions yet"
              message="Pending payment attempts appear here when a customer starts Stripe Checkout. A transaction is marked paid only after Stripe's verified webhook confirms the payment."
              icon={<ReceiptText className="h-7 w-7" aria-hidden="true" />}
            />
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[980px] border-collapse text-left">
                <thead>
                  <tr className="border-b border-[#EAE2D8] bg-[#FAF7F2]/60">
                    <th scope="col" className={thClass}>
                      Customer
                    </th>
                    <th scope="col" className={thClass}>
                      Service
                    </th>
                    <th scope="col" className={thClass}>
                      Appointment Date
                    </th>
                    <th scope="col" className={thClass}>
                      Amount
                    </th>
                    <th scope="col" className={thClass}>
                      Currency
                    </th>
                    <th scope="col" className={thClass}>
                      Stripe Session ID
                    </th>
                    <th scope="col" className={thClass}>
                      Status
                    </th>
                    <th scope="col" className={`${thClass} last:pr-5`}>
                      Date
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#EAE2D8]">
                  {transactions.map((transaction: AdminTransaction) => {
                    const customerName = transaction.customerName || "Customer";
                    const createdAtTitle = transactionDateTitle(transaction.createdAt);
                    return (
                      <tr
                        key={transaction.id || transaction.stripeSessionId}
                        className="transition-colors duration-150 hover:bg-[#FAF7F2]/60"
                      >
                        <td className={`${tdClass} pl-5`}>
                          <div className="max-w-[180px]">
                            <p
                              className="truncate font-body text-[13px] font-semibold leading-[18px] tracking-[0.2px] text-[#231F1E]"
                              title={customerName}
                            >
                              {customerName}
                            </p>
                            <p
                              className="truncate font-body text-[11px] leading-4 text-[#6E6561]"
                              title={transaction.customerEmail}
                            >
                              {transaction.customerEmail || "—"}
                            </p>
                          </div>
                        </td>

                        <td className={tdClass}>
                          <div className="max-w-[170px]">
                            <p
                              className="truncate font-body text-[13px] leading-[18px] text-[#231F1E]"
                              title={transaction.serviceName}
                            >
                              {transaction.serviceName || "Salon appointment"}
                            </p>
                            {transaction.timeSlot ? (
                              <p className="truncate font-body text-[11px] leading-4 text-[#6E6561] tabular-nums">
                                {transaction.timeSlot}
                              </p>
                            ) : null}
                          </div>
                        </td>

                        <td className={`${tdClass} whitespace-nowrap`}>
                          <span className="font-body text-[13px] leading-[18px] text-[#231F1E] tabular-nums">
                            {transaction.appointmentDate
                              ? formatAppointmentDate(transaction.appointmentDate)
                              : "—"}
                          </span>
                        </td>

                        <td className={`${tdClass} whitespace-nowrap`}>
                          <span className="font-body text-[13px] font-semibold leading-[18px] text-[#231F1E] tabular-nums">
                            {formatAmount(transaction.amount, transaction.currency)}
                          </span>
                        </td>

                        <td className={`${tdClass} whitespace-nowrap`}>
                          <span className="font-body text-[12px] font-semibold uppercase leading-4 tracking-[0.4px] text-[#6E6561]">
                            {transaction.currency || "usd"}
                          </span>
                        </td>

                        <td className={tdClass}>
                          <span
                            className="inline-block max-w-[170px] truncate align-middle font-mono text-[11px] leading-4 text-[#6E6561]"
                            title={transaction.stripeSessionId || undefined}
                          >
                            {transaction.stripeSessionId || "—"}
                          </span>
                        </td>

                        <td className={`${tdClass} whitespace-nowrap`}>
                          <TransactionStatusBadge status={transaction.status} />
                        </td>

                        <td className={`${tdClass} whitespace-nowrap pr-5`}>
                          <span
                            className="font-body text-[13px] leading-[18px] text-[#6E6561] tabular-nums"
                            title={createdAtTitle}
                          >
                            {formatRequestedDate(transaction.createdAt)}
                          </span>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </section>
      )}
    </>
  );
}
