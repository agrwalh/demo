import { MonthSelect } from "../../components/common/MonthSelect";
import { Select } from "../../components/common/Select";
import { money } from "../../utils/format";

export function SummaryView({ summary, summaryFilter, meta, onChange, onLoadSummary }) {
  return (
    <section>
      <h2>Finance Manager - Monthly Finance Summary</h2>
      <div className="filters">
        <Select
          value={summaryFilter.department}
          onChange={(event) => onChange("department", event.target.value)}
          options={meta.departments}
        />
        <MonthSelect
          value={summaryFilter.month}
          onChange={(event) => onChange("month", event.target.value)}
          placeholder="Select summary month"
        />
        <input
          type="number"
          value={summaryFilter.year}
          onChange={(event) => onChange("year", event.target.value)}
          min="2000"
          max="2100"
        />
        <button onClick={onLoadSummary}>View Summary</button>
      </div>
      {summary && (
        <div className="summary">
          <div className="cards">
            <div className="card">
              <b>{money(summary.monthlyBudget)}</b>
              <span>Monthly Budget</span>
            </div>
            <div className="card approved">
              <b>{money(summary.totalApprovedExpense)}</b>
              <span>Approved Expense</span>
            </div>
            <div className="card pending">
              <b>{money(summary.totalPendingExpense)}</b>
              <span>Pending Expense</span>
            </div>
            <div className="card">
              <b>{money(summary.remainingBudget)}</b>
              <span>Remaining</span>
            </div>
          </div>
          <div className="progress">
            <span style={{ width: `${Math.min(summary.utilizationPercentage, 100)}%` }}></span>
          </div>
          <p>
            {summary.utilizationPercentage}% budget used | Pending: {summary.pendingClaims}, Approved:{" "}
            {summary.approvedClaims}, Rejected: {summary.rejectedClaims}
          </p>
        </div>
      )}
    </section>
  );
}