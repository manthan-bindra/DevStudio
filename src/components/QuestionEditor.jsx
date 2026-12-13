import Field from "./Field";
import { fieldTypes } from "../utils/validation";

const typeLabels = { text: "Short text", email: "Email", number: "Number", textarea: "Long answer", select: "Dropdown", checkbox: "Checkbox" };

export default function QuestionEditor({ question, number, onChange, onDelete, onMove, isFirst, isLast }) {
  const { id, label, type, placeholder, options, required } = question;

  return (
    <fieldset className="stack question">
      <legend>Question {number}</legend>
      <Field label="Question label" name={`label-${id}`} value={label} onChange={(e) => onChange({ label: e.target.value })} />
      <div className="field">
        <label htmlFor={`type-${id}`}>Answer type</label>
        <select id={`type-${id}`} value={type} onChange={(e) => onChange({ type: e.target.value })}>
          {fieldTypes.map((value) => <option key={value} value={value}>{typeLabels[value]}</option>)}
        </select>
      </div>
      {type === "select" && (
        <Field label="Options (comma separated)" name={`options-${id}`} value={options.join(",")} onChange={(e) => onChange({ options: e.target.value.split(",") })} />
      )}
      {type !== "select" && type !== "checkbox" && (
        <Field label="Placeholder" name={`placeholder-${id}`} value={placeholder} onChange={(e) => onChange({ placeholder: e.target.value })} />
      )}
      <label className="check">
        <input type="checkbox" checked={required} onChange={(e) => onChange({ required: e.target.checked })} />
        Required question
      </label>
      <div className="actions">
        <button type="button" className="btn btn-outline" disabled={isFirst} onClick={() => onMove(-1)}>Move up</button>
        <button type="button" className="btn btn-outline" disabled={isLast} onClick={() => onMove(1)}>Move down</button>
        <button type="button" className="btn btn-danger" onClick={onDelete}>Delete question {number}</button>
      </div>
    </fieldset>
  );
}
