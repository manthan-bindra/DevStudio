import { useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { removeResponse } from "../store/responsesSlice";

export default function ResponseList({ formId }) {
  const all = useSelector((state) => state.responses);
  const dispatch = useDispatch();
  const [query, setQuery] = useState("");

  const responses = all.filter((r) => r.formId === formId);
  const shown = responses.filter((r) => r.answers.some((a) => a.value.toLowerCase().includes(query.trim().toLowerCase())));

  if (responses.length === 0) return <p className="empty">No responses yet. Fill the form to add one.</p>;

  return (
    <div className="stack">
      <input aria-label="Search responses" placeholder="Search responses" value={query} onChange={(e) => setQuery(e.target.value)} />
      {shown.length === 0 && <p className="empty">No matching responses.</p>}
      <ul className="grid grid-2">
        {shown.map((response) => (
          <li key={response.id} className="card stack">
            <p className="muted small">{new Date(response.date).toLocaleString()}</p>
            <dl>
              {response.answers.map((answer, index) => (
                <div key={index}>
                  <dt className="muted small">{answer.label}</dt>
                  <dd>{answer.value || "—"}</dd>
                </div>
              ))}
            </dl>
            <button className="btn btn-outline" onClick={() => dispatch(removeResponse(response.id))}>Delete response</button>
          </li>
        ))}
      </ul>
    </div>
  );
}
