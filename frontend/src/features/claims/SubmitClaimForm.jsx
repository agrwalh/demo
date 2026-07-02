import { Select } from "../../components/common/Select";

export function SubmitClaimForm({ claimForm, meta, todayIso, onChange, onSubmit }) {
  return (
    <section>
      <h2>Employee - Submit Expense Claim</h2>
      <p className="hint">
        Employee can raise claims here. Approval/rejection is only available in the Finance Manager portal.
      </p>
      <form className="form" onSubmit={onSubmit}>
        <input
          placeholder="Employee name"
          value={claimForm.employeeName}
          onChange={(event) => onChange("employeeName", event.target.value)}
          minLength="2"
          maxLength="100"
          pattern="[A-Za-z]+( [A-Za-z]+)*"
          title="Employee name can contain only alphabets and single spaces"
          required
        />
        <Select
          value={claimForm.department}
          onChange={(event) => onChange("department", event.target.value)}
          options={meta.departments}
        />
        <Select
          value={claimForm.expenseCategory}
          onChange={(event) => onChange("expenseCategory", event.target.value)}
          options={meta.categories}
        />
        <input
          type="number"
          min="0.01"
          step="0.01"
          placeholder="Amount"
          value={claimForm.amount}
          onChange={(event) => onChange("amount", event.target.value)}
          required
        />
        <input
          type="date"
          value={claimForm.expenseDate}
          onChange={(event) => onChange("expenseDate", event.target.value)}
          max={todayIso}
          required
        />
        <textarea
          placeholder="Description"
          value={claimForm.description}
          onChange={(event) => onChange("description", event.target.value)}
          minLength="10"
          maxLength="500"
          required
        />
        <button>Submit Claim</button>
      </form>
    </section>
  );
}