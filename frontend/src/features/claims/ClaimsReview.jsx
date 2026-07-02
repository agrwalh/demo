import { ClaimFilters } from "./ClaimFilters";
import { ClaimTable } from "./ClaimTable";

export function ClaimsReview({ role, claims, filters, meta, onFilterChange, onApprove, onReject }) {
  return (
    <section>
      <h2>{role === "EMPLOYEE" ? "Employee - My Claims Status" : "Finance Manager - Claims Review"}</h2>
      <p className="hint">
        {role === "EMPLOYEE"
          ? "Employee can only track claim status and review remarks. Approval/rejection is disabled here."
          : "Finance Manager can approve or reject pending claims after budget validation."}
      </p>
      <ClaimFilters filters={filters} meta={meta} onChange={onFilterChange} />
      <ClaimTable
        claims={claims}
        mode={role === "EMPLOYEE" ? "employee" : "finance"}
        onApprove={onApprove}
        onReject={onReject}
      />
    </section>
  );
}