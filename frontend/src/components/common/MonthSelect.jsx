import { MONTHS } from "../../constants/date";

export function MonthSelect({ value, onChange, placeholder = "Select month" }) {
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