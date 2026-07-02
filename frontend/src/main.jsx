import React, { useEffect, useMemo, useState } from "react";
import { createRoot } from "react-dom/client";
import { api } from "./api";
import "./styles.css";

const currentDate = new Date();
const defaultMonth = currentDate.getMonth() + 1;
const defaultYear = currentDate.getFullYear();
const todayIso = currentDate.toISOString().slice(0, 10);
const MONTHS = [
  { value: 1, name: "January" },
  { value: 2, name: "February" },
  { value: 3, name: "March" },
  { value: 4, name: "April" },
  { value: 5, name: "May" },
  { value: 6, name: "June" },
  { value: 7, name: "July" },
  { value: 8, name: "August" },
  { value: 9, name: "September" },
  { value: 10, name: "October" },
  { value: 11, name: "November" },
  { value: 12, name: "December" },
];

function money(value) {
  return `₹${Number(value || 0).toLocaleString("en-IN", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
}

function label(value) {
  return String(value || "").replaceAll("_", " ");
}

function monthName(value) {
  return MONTHS.find((month) => Number(month.value) === Number(value))?.name || "-";
}

function Alert({ message, type = "success" }) {
  if (!message) return null;
  return <div className={`alert ${type}`}>{message}</div>;
}

function StatusBadge({ status }) {
  return (
    <span className={`badge ${String(status).toLowerCase()}`}>{status}</span>
  );
}

function App() {
  const [meta, setMeta] = useState({
    departments: [],
    categories: [],
    statuses: [],
  });
  const [claims, setClaims] = useState([]);
  const [budgets, setBudgets] = useState([]);
  const [summary, setSummary] = useState(null);
  const [role, setRole] = useState("EMPLOYEE");
  const [active, setActive] = useState("submit");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [filters, setFilters] = useState({
    department: "",
    month: "",
    year: "",
    status: "",
    category: "",
    search: "",
  });
  const [summaryFilter, setSummaryFilter] = useState({
    department: "IT",
    month: defaultMonth,
    year: defaultYear,
  });

  const [claimForm, setClaimForm] = useState({
    employeeName: "",
    department: "IT",
    expenseCategory: "TRAVEL",
    amount: "",
    expenseDate: todayIso,
    description: "",
  });
  const [budgetForm, setBudgetForm] = useState({
    department: "IT",
    month: defaultMonth,
    year: defaultYear,
    budgetAmount: "",
  });
  const [editingBudgetId, setEditingBudgetId] = useState(null);
  async function loadAll() {
    const [metaData, claimData, budgetData] = await Promise.all([
      api.meta(),
      api.claims(filters),
      api.budgets(),
    ]);
    setMeta(metaData);
    setClaims(claimData || []);
    setBudgets(budgetData || []);
  }

  async function safe(action, success) {
    setError("");
    setMessage("");
    try {
      await action();
      if (success) setMessage(success);
      await loadAll();
    } catch (e) {
      setError(e.message);
    }
  }

  useEffect(() => {
    safe(loadAll);
  }, []);
  useEffect(() => {
    api
      .claims(filters)
      .then(setClaims)
      .catch((e) => setError(e.message));
  }, [filters]);

  async function loadSummary() {
    await safe(async () => setSummary(await api.summary(summaryFilter)));
  }

  const dashboard = useMemo(() => {
    const total = claims.length;
    const pending = claims.filter((c) => c.status === "PENDING").length;
    const approved = claims.filter((c) => c.status === "APPROVED").length;
    const rejected = claims.filter((c) => c.status === "REJECTED").length;
    const approvedAmount = claims
      .filter((c) => c.status === "APPROVED")
      .reduce((sum, c) => sum + Number(c.amount), 0);
    return { total, pending, approved, rejected, approvedAmount };
  }, [claims]);

  function input(setter, field) {
    return (e) => setter((prev) => ({ ...prev, [field]: e.target.value }));
  }

  function Select({ value, onChange, options, placeholder }) {
    return (
      <select value={value} onChange={onChange}>
        {placeholder && <option value="">{placeholder}</option>}
        {options.map((o) => (
          <option key={o} value={o}>
            {label(o)}
          </option>
        ))}
      </select>
    );
  }

  function MonthSelect({ value, onChange, placeholder = "Select month" }) {
    return (
      <select value={value} onChange={onChange}>
        {placeholder && <option value="">{placeholder}</option>}
        {MONTHS.map((month) => (
          <option key={month.value} value={month.value}>
            {month.name}
          </option>
        ))}
      </select>
    );
  }

  const tabs =
    role === "EMPLOYEE"
      ? ["submit", "claims"]
      : ["dashboard", "claims", "budgets", "summary"];

  function switchRole(nextRole) {
    setRole(nextRole);
    setActive(nextRole === "EMPLOYEE" ? "submit" : "dashboard");
    setMessage("");
    setError("");
  }

  return (
    <div className="app">
      <aside>
        <h2>Expense Approval</h2>
        <p>
          {role === "EMPLOYEE" ? "Employee Portal" : "Finance Manager Portal"}
        </p>
        <div className="role-switch">
          <button
            className={role === "EMPLOYEE" ? "active" : ""}
            onClick={() => switchRole("EMPLOYEE")}
          >
            Employee
          </button>
          <button
            className={role === "FINANCE_MANAGER" ? "active" : ""}
            onClick={() => switchRole("FINANCE_MANAGER")}
          >
            Finance Manager
          </button>
        </div>
        <hr />
        {tabs.map((tab) => (
          <button
            key={tab}
            className={active === tab ? "active" : ""}
            onClick={() => setActive(tab)}
          >
            {label(tab)}
          </button>
        ))}
      </aside>

      <main>
        <header>
          <div>
            <h1>Department Expense Approval System</h1>
            <span>
              {role === "EMPLOYEE"
                ? "Employee can submit and track claims only"
                : "Finance Manager can review claims, manage budgets and view summary"}
            </span>
          </div>
          <strong className="role-pill">Current Role: {label(role)}</strong>
        </header>
        <Alert message={message} />
        <Alert message={error} type="error" />

        {active === "dashboard" && (
          <section>
            <h2>Finance Manager - Dashboard</h2>
            <div className="cards">
              <div className="card">
                <b>{dashboard.total}</b>
                <span>Total Claims</span>
              </div>
              <div className="card pending">
                <b>{dashboard.pending}</b>
                <span>Pending</span>
              </div>
              <div className="card approved">
                <b>{dashboard.approved}</b>
                <span>Approved</span>
              </div>
              <div className="card rejected">
                <b>{dashboard.rejected}</b>
                <span>Rejected</span>
              </div>
              <div className="card">
                <b>{money(dashboard.approvedAmount)}</b>
                <span>Approved Amount</span>
              </div>
            </div>
            <ClaimTable
              claims={claims.slice(0, 8)}
              mode="finance"
              onApprove={(id) =>
                safe(
                  () => api.approveClaim(id, "Approved from dashboard"),
                  "Claim approved",
                )
              }
              onReject={(id) => rejectPrompt(id, safe)}
            />
          </section>
        )}

        {active === "submit" && (
          <section>
            <h2>Employee - Submit Expense Claim</h2>
            <p className="hint">
              Employee can raise claims here. Approval/rejection is only
              available in the Finance Manager portal.
            </p>
            <form
              className="form"
              onSubmit={(e) => {
                e.preventDefault();
                safe(async () => {
                  await api.createClaim(claimForm);
                  setClaimForm({
                    ...claimForm,
                    employeeName: "",
                    amount: "",
                    description: "",
                  });
                }, "Expense claim submitted with Pending status");
              }}
            >
              <input
                placeholder="Employee name"
                value={claimForm.employeeName}
                onChange={input(setClaimForm, "employeeName")}
                minLength="2"
                maxLength="100"
                pattern="[A-Za-z]+( [A-Za-z]+)*"
                title="Employee name can contain only alphabets and single spaces"
                required
              />
              <Select
                value={claimForm.department}
                onChange={input(setClaimForm, "department")}
                options={meta.departments}
              />
              <Select
                value={claimForm.expenseCategory}
                onChange={input(setClaimForm, "expenseCategory")}
                options={meta.categories}
              />
              <input
                type="number"
                min="0.01"
                step="0.01"
                placeholder="Amount"
                value={claimForm.amount}
                onChange={input(setClaimForm, "amount")}
                required
              />
              <input
                type="date"
                value={claimForm.expenseDate}
                onChange={input(setClaimForm, "expenseDate")}
                max={todayIso}
                required
              />
              <textarea
                placeholder="Description"
                value={claimForm.description}
                onChange={input(setClaimForm, "description")}
                minLength="10"
                maxLength="500"
                required
              />
              <button>Submit Claim</button>
            </form>
          </section>
        )}

        {active === "claims" && (
          <section>
            <h2>
              {role === "EMPLOYEE"
                ? "Employee - My Claims Status"
                : "Finance Manager - Claims Review"}
            </h2>
            <p className="hint">
              {role === "EMPLOYEE"
                ? "Employee can only track claim status and review remarks. Approval/rejection is disabled here."
                : "Finance Manager can approve or reject pending claims after budget validation."}
            </p>
            <div className="filters">
              <input
                placeholder="Search employee/ref"
                value={filters.search}
                onChange={input(setFilters, "search")}
              />
              <Select
                value={filters.department}
                onChange={input(setFilters, "department")}
                options={meta.departments}
                placeholder="All departments"
              />
              <Select
                value={filters.status}
                onChange={input(setFilters, "status")}
                options={meta.statuses}
                placeholder="All statuses"
              />
              <Select
                value={filters.category}
                onChange={input(setFilters, "category")}
                options={meta.categories}
                placeholder="All categories"
              />
              <MonthSelect
                value={filters.month}
                onChange={input(setFilters, "month")}
                placeholder="All months"
              />
              <input
                type="number"
                placeholder="Year"
                value={filters.year}
                onChange={input(setFilters, "year")}
                min="2000"
                max="2100"
              />
            </div>
            <ClaimTable
              claims={claims}
              mode={role === "EMPLOYEE" ? "employee" : "finance"}
              onApprove={(id) =>
                safe(
                  () =>
                    api.approveClaim(
                      id,
                      prompt("Approval remark optional") || "",
                    ),
                  "Claim approved",
                )
              }
              onReject={(id) => rejectPrompt(id, safe)}
            />
          </section>
        )}

        {active === "budgets" && (
          <section>
            <h2>Finance Manager - Department Budget Management</h2>
            <form
              className="form compact"
              onSubmit={(e) => {
                e.preventDefault();

                safe(
                  () =>
                    editingBudgetId
                      ? api.updateBudget(editingBudgetId, budgetForm)
                      : api.createBudget(budgetForm),
                  editingBudgetId ? "Budget updated" : "Budget saved",
                );

                setEditingBudgetId(null);

                setBudgetForm({
                  department: "IT",
                  month: defaultMonth,
                  year: defaultYear,
                  budgetAmount: "",
                });
              }}
            >
              <Select
                value={budgetForm.department}
                onChange={input(setBudgetForm, "department")}
                options={meta.departments}
              />

              <MonthSelect
                value={budgetForm.month}
                onChange={input(setBudgetForm, "month")}
                placeholder="Select budget month"
              />

              <input
                type="number"
                min="2000"
                max="2100"
                value={budgetForm.year}
                onChange={input(setBudgetForm, "year")}
                required
              />

              <input
                type="number"
                min="0.01"
                step="0.01"
                placeholder="Budget amount"
                value={budgetForm.budgetAmount}
                onChange={input(setBudgetForm, "budgetAmount")}
                required
              />

              <button>
                {editingBudgetId ? "Update Budget" : "Add Budget"}
              </button>

              {editingBudgetId && (
                <button
                  type="button"
                  className="danger"
                  onClick={() => {
                    setEditingBudgetId(null);
                    setBudgetForm({
                      department: "IT",
                      month: defaultMonth,
                      year: defaultYear,
                      budgetAmount: "",
                    });
                  }}
                >
                  Cancel
                </button>
              )}
            </form>
            <table>
              <thead>
                <tr>
                  <th>Department</th>
                  <th>Month</th>
                  <th>Year</th>
                  <th>Budget</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {budgets.length === 0 && (
                  <tr>
                    <td colSpan="5" className="empty-state">
                      No department budgets configured yet.
                    </td>
                  </tr>
                )}
                {budgets.map((b) => (
                  <tr key={b.id}>
                    <td>{b.department}</td>
                    <td>{monthName(b.month)}</td>
                    <td>{b.year}</td>
                    <td>{money(b.budgetAmount)}</td>
                    <td>
                      <button
                        onClick={() => {
                          setEditingBudgetId(b.id);

                          setBudgetForm({
                            department: b.department,
                            month: b.month,
                            year: b.year,
                            budgetAmount: b.budgetAmount,
                          });
                        }}
                      >
                        Edit
                      </button>

                      <button
                        className="danger"
                        onClick={() => {
                          if (confirm(`Delete ${b.department} budget for ${monthName(b.month)} ${b.year}?`)) {
                            safe(() => api.deleteBudget(b.id), "Budget deleted");
                          }
                        }}
                      >
                        Delete
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </section>
        )}

        {active === "summary" && (
          <section>
            <h2>Finance Manager - Monthly Finance Summary</h2>
            <div className="filters">
              <Select
                value={summaryFilter.department}
                onChange={input(setSummaryFilter, "department")}
                options={meta.departments}
              />
              <MonthSelect
                value={summaryFilter.month}
                onChange={input(setSummaryFilter, "month")}
                placeholder="Select summary month"
              />
              <input
                type="number"
                value={summaryFilter.year}
                onChange={input(setSummaryFilter, "year")}
                min="2000"
                max="2100"
              />
              <button onClick={loadSummary}>View Summary</button>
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
                  <span
                    style={{
                      width: `${Math.min(summary.utilizationPercentage, 100)}%`,
                    }}
                  ></span>
                </div>
                <p>
                  {summary.utilizationPercentage}% budget used | Pending:{" "}
                  {summary.pendingClaims}, Approved: {summary.approvedClaims},
                  Rejected: {summary.rejectedClaims}
                </p>
              </div>
            )}
          </section>
        )}
      </main>
    </div>
  );
}

function rejectPrompt(id, safe) {
  const remark = prompt("Rejection remark is required");
  if (!remark) return;
  safe(() => api.rejectClaim(id, remark), "Claim rejected");
}

function ClaimTable({ claims, mode = "finance", onApprove, onReject }) {
  return (
    <table>
      <thead>
        <tr>
          <th>Ref</th>
          <th>Employee</th>
          <th>Dept</th>
          <th>Category</th>
          <th>Amount</th>
          <th>Date</th>
          <th>Status</th>
          <th>Remark</th>
          {mode === "finance" && <th>Action</th>}
        </tr>
      </thead>
      <tbody>
        {claims.length === 0 && (
          <tr>
            <td colSpan={mode === "finance" ? 9 : 8} className="empty-state">
              No claims found for selected filters.
            </td>
          </tr>
        )}
        {claims.map((c) => (
          <tr key={c.id}>
            <td>{c.claimReference}</td>
            <td>{c.employeeName}</td>
            <td>{c.department}</td>
            <td>{label(c.expenseCategory)}</td>
            <td>{money(c.amount)}</td>
            <td>{c.expenseDate}</td>
            <td>
              <StatusBadge status={c.status} />
            </td>
            <td>{c.reviewRemark || "-"}</td>
            {mode === "finance" && (
              <td>
                {c.status === "PENDING" ? (
                  <>
                    <button onClick={() => onApprove(c.id)}>Approve</button>
                    <button className="danger" onClick={() => onReject(c.id)}>
                      Reject
                    </button>
                  </>
                ) : (
                  "Final"
                )}
              </td>
            )}
          </tr>
        ))}
      </tbody>
    </table>
  );
}

createRoot(document.getElementById("root")).render(<App />);
