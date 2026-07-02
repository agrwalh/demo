import { label } from "../../utils/format";

export function PageHeader({ role }) {
  return (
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
  );
}