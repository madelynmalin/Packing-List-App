export default function ChecklistItem({ item, checked, onChange }) {
  return (
    <label className={`checklist-item ${checked ? 'checked' : ''}`}>
      <input
        type="checkbox"
        checked={checked}
        onChange={() => onChange(item.id, !checked)}
      />
      <span className="item-label">{item.label}</span>
    </label>
  )
}
