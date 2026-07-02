import { ClaimTable } from "../claims/ClaimTable";
import { money } from "../../utils/format";

export function Dashboard({ dashboard, claims, onApprove, onReject }) {
  return (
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
      <ClaimTable claims={claims.slice(0, 8)} mode="finance" onApprove={onApprove} onReject={onReject} />
    </section>
  );
}