import { useEffect, useMemo, useState } from "react";
import { api } from "./api";
import { Alert } from "./components/common/Alert";
import { PageHeader } from "./components/layout/PageHeader";
import { Sidebar } from "./components/layout/Sidebar";
import { defaultMonth, defaultYear, todayIso } from "./constants/date";
import { BudgetManagement } from "./features/budgets/BudgetManagement";
import { ClaimsReview } from "./features/claims/ClaimsReview";
import { SubmitClaimForm } from "./features/claims/SubmitClaimForm";
import { Dashboard } from "./features/dashboard/Dashboard";
import { SummaryView } from "./features/summary/SummaryView";
import { monthName } from "./utils/format";

const defaultClaimForm = {
  employeeName: "",
  department: "IT",
  expenseCategory: "TRAVEL",
  amount: "",
  expenseDate: todayIso,
  description: "",
};

const defaultBudgetForm = {
  department: "IT",
  month: defaultMonth,
  year: defaultYear,
  budgetAmount: "",
};

export function App() {
  const [meta, setMeta] = useState({ departments: [], categories: [], statuses: [] });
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
  const [claimForm, setClaimForm] = useState(defaultClaimForm);
  const [budgetForm, setBudgetForm] = useState(defaultBudgetForm);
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
      .then((claimData) => setClaims(claimData || []))
      .catch((e) => setError(e.message));
  }, [filters]);

  const dashboard = useMemo(() => {
    const total = claims.length;
    const pending = claims.filter((claim) => claim.status === "PENDING").length;
    const approved = claims.filter((claim) => claim.status === "APPROVED").length;
    const rejected = claims.filter((claim) => claim.status === "REJECTED").length;
    const approvedAmount = claims
      .filter((claim) => claim.status === "APPROVED")
      .reduce((sum, claim) => sum + Number(claim.amount), 0);

    return { total, pending, approved, rejected, approvedAmount };
  }, [claims]);

  const tabs = role === "EMPLOYEE" ? ["submit", "claims"] : ["dashboard", "claims", "budgets", "summary"];

  function updateState(setter, field, value) {
    setter((prev) => ({ ...prev, [field]: value }));
  }

  function switchRole(nextRole) {
    setRole(nextRole);
    setActive(nextRole === "EMPLOYEE" ? "submit" : "dashboard");
    setMessage("");
    setError("");
  }

  function resetBudgetForm() {
    setEditingBudgetId(null);
    setBudgetForm(defaultBudgetForm);
  }

  function rejectPrompt(id) {
    const remark = prompt("Rejection remark is required");
    if (!remark) return;
    safe(() => api.rejectClaim(id, remark), "Claim rejected");
  }

  function approveClaim(id, reviewRemark = "") {
    safe(() => api.approveClaim(id, reviewRemark), "Claim approved");
  }

  function approveClaimWithPrompt(id) {
    safe(() => api.approveClaim(id, prompt("Approval remark optional") || ""), "Claim approved");
  }

  async function loadSummary() {
    await safe(async () => setSummary(await api.summary(summaryFilter)));
  }

  function submitClaim(event) {
    event.preventDefault();
    safe(async () => {
      await api.createClaim(claimForm);
      setClaimForm({ ...claimForm, employeeName: "", amount: "", description: "" });
    }, "Expense claim submitted with Pending status");
  }

  function submitBudget(event) {
    event.preventDefault();
    safe(
      () => (editingBudgetId ? api.updateBudget(editingBudgetId, budgetForm) : api.createBudget(budgetForm)),
      editingBudgetId ? "Budget updated" : "Budget saved",
    );
    resetBudgetForm();
  }

  function editBudget(budget) {
    setEditingBudgetId(budget.id);
    setBudgetForm({
      department: budget.department,
      month: budget.month,
      year: budget.year,
      budgetAmount: budget.budgetAmount,
    });
  }

  function deleteBudget(budget) {
    if (confirm(`Delete ${budget.department} budget for ${monthName(budget.month)} ${budget.year}?`)) {
      safe(() => api.deleteBudget(budget.id), "Budget deleted");
    }
  }

  return (
    <div className="app">
      <Sidebar role={role} tabs={tabs} active={active} onRoleChange={switchRole} onTabChange={setActive} />
      <main>
        <PageHeader role={role} />
        <Alert message={message} />
        <Alert message={error} type="error" />

        {active === "dashboard" && (
          <Dashboard
            dashboard={dashboard}
            claims={claims}
            onApprove={(id) => approveClaim(id, "Approved from dashboard")}
            onReject={rejectPrompt}
          />
        )}
        {active === "submit" && (
          <SubmitClaimForm
            claimForm={claimForm}
            meta={meta}
            todayIso={todayIso}
            onChange={(field, value) => updateState(setClaimForm, field, value)}
            onSubmit={submitClaim}
          />
        )}
        {active === "claims" && (
          <ClaimsReview
            role={role}
            claims={claims}
            filters={filters}
            meta={meta}
            onFilterChange={(field, value) => updateState(setFilters, field, value)}
            onApprove={approveClaimWithPrompt}
            onReject={rejectPrompt}
          />
        )}
        {active === "budgets" && (
          <BudgetManagement
            budgetForm={budgetForm}
            budgets={budgets}
            editingBudgetId={editingBudgetId}
            meta={meta}
            onCancelEdit={resetBudgetForm}
            onChange={(field, value) => updateState(setBudgetForm, field, value)}
            onDelete={deleteBudget}
            onEdit={editBudget}
            onSubmit={submitBudget}
          />
        )}
        {active === "summary" && (
          <SummaryView
            summary={summary}
            summaryFilter={summaryFilter}
            meta={meta}
            onChange={(field, value) => updateState(setSummaryFilter, field, value)}
            onLoadSummary={loadSummary}
          />
        )}
      </main>
    </div>
  );
}