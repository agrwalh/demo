import { MonthSelect } from "../../components/common/MonthSelect";
import { Select } from "../../components/common/Select";
import { money, monthName } from "../../utils/format";

export function BudgetManagement({
  budgetForm,
  budgets,
  editingBudgetId,
  meta,
  onCancelEdit,
  onChange,
  onDelete,
  onEdit,
  onSubmit,
}) {
  return (
    <section>
      <h2>Finance Manager - Department Budget Management</h2>
      <form className="form compact" onSubmit={onSubmit}>
        <Select
          value={budgetForm.department}
          onChange={(event) => onChange("department", event.target.value)}
          options={meta.departments}
        />
        <MonthSelect
          value={budgetForm.month}
          onChange={(event) => onChange("month", event.target.value)}
          placeholder="Select budget month"
        />
        <input
          type="number"
          min="2000"
          max="2100"
          value={budgetForm.year}
          onChange={(event) => onChange("year", event.target.value)}
          required
        />
        <input
          type="number"
          min="0.01"
          step="0.01"
          placeholder="Budget amount"
          value={budgetForm.budgetAmount}
          onChange={(event) => onChange("budgetAmount", event.target.value)}
          required
        />
        <button>{editingBudgetId ? "Update Budget" : "Add Budget"}</button>
        {editingBudgetId && (
          <button type="button" className="danger" onClick={onCancelEdit}>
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
          {budgets.map((budget) => (
            <tr key={budget.id}>
              <td>{budget.department}</td>
              <td>{monthName(budget.month)}</td>
              <td>{budget.year}</td>
              <td>{money(budget.budgetAmount)}</td>
              <td>
                <button onClick={() => onEdit(budget)}>Edit</button>
                <button className="danger" onClick={() => onDelete(budget)}>
                  Delete
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </section>
  );
}