import { label } from "../../utils/format";

export function Sidebar({ role, tabs, active, onRoleChange, onTabChange }) {
  return (
    <aside>
      <h2>Expense Approval</h2>
      <p>{role === "EMPLOYEE" ? "Employee Portal" : "Finance Manager Portal"}</p>
      <div className="role-switch">
        <button
          className={role === "EMPLOYEE" ? "active" : ""}
          onClick={() => onRoleChange("EMPLOYEE")}
        >
          Employee
        </button>
        <button
          className={role === "FINANCE_MANAGER" ? "active" : ""}
          onClick={() => onRoleChange("FINANCE_MANAGER")}
        >
          Finance Manager
        </button>
      </div>
      <hr />
      {tabs.map((tab) => (
        <button
          key={tab}
          className={active === tab ? "active" : ""}
          onClick={() => onTabChange(tab)}
        >
          {label(tab)}
        </button>
      ))}
    </aside>
  );
}