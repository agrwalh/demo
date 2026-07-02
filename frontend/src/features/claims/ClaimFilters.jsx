import { MonthSelect } from "../../components/common/MonthSelect";
import { Select } from "../../components/common/Select";

export function ClaimFilters({ filters, meta, onChange }) {
  return (
    <div className="filters">
      <input
        placeholder="Search employee/ref"
        value={filters.search}
        onChange={(event) => onChange("search", event.target.value)}
      />
      <Select
        value={filters.department}
        onChange={(event) => onChange("department", event.target.value)}
        options={meta.departments}
        placeholder="All departments"
      />
      <Select
        value={filters.status}
        onChange={(event) => onChange("status", event.target.value)}
        options={meta.statuses}
        placeholder="All statuses"
      />
      <Select
        value={filters.category}
        onChange={(event) => onChange("category", event.target.value)}
        options={meta.categories}
        placeholder="All categories"
      />
      <MonthSelect
        value={filters.month}
        onChange={(event) => onChange("month", event.target.value)}
        placeholder="All months"
      />
      <input
        type="number"
        placeholder="Year"
        value={filters.year}
        onChange={(event) => onChange("year", event.target.value)}
        min="2000"
        max="2100"
      />
    </div>
  );
}