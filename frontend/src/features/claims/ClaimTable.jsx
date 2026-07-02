import { StatusBadge } from "../../components/common/StatusBadge";
import { label, money } from "../../utils/format";

export function ClaimTable({ claims = [], mode = "finance", onApprove, onReject }) {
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
        {claims.map((claim) => (
          <tr key={claim.id}>
            <td>{claim.claimReference}</td>
            <td>{claim.employeeName}</td>
            <td>{claim.department}</td>
            <td>{label(claim.expenseCategory)}</td>
            <td>{money(claim.amount)}</td>
            <td>{claim.expenseDate}</td>
            <td>
              <StatusBadge status={claim.status} />
            </td>
            <td>{claim.reviewRemark || "-"}</td>
            {mode === "finance" && (
              <td>
                {claim.status === "PENDING" ? (
                  <>
                    <button onClick={() => onApprove(claim.id)}>Approve</button>
                    <button className="danger" onClick={() => onReject(claim.id)}>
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