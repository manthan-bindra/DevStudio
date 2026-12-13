import { useState } from "react";
import { useDispatch } from "react-redux";
import Field from "./Field";
import { useToast } from "../context/ToastContext";
import { addResponse } from "../store/responsesSlice";
import { customFormSchema, validateAnswers } from "../utils/validation";

/** Controlled form built from the questions; valid answers are saved. */
export default function FormPreview({ form }) {
  const dispatch = useDispatch();
  const showToast = useToast();
  const [answers, setAnswers] = useState({});
  const [errors, setErrors] = useState({});

  const setAnswer = (id, value) => setAnswers((a) => ({ ...a, [id]: value }));

  const onSubmit = (event) => {
    event.preventDefault();
    const check = customFormSchema.safeParse(form);
    if (!check.success) {
      showToast(check.error.issues[0].message, "error");
      return;
    }
    const found = validateAnswers(form.fields, answers);
    setErrors(found);
    if (Object.keys(found).length > 0) return;

    const saved = form.fields.map(({ id, label, type }) => ({
      label,
      value: type === "checkbox" ? (answers[id] ? "Yes" : "No") : (answers[id] ?? ""),
    }));
    dispatch(addResponse(form.id, saved));
    setAnswers({});
    showToast("Response saved");
  };

  const renderField = ({ id, label, type, required, placeholder, options }) => {
    const text = `${label || "Untitled question"}${required ? " *" : ""}`;

    if (type === "checkbox") {
      return (
        <div key={id}>
          <label className="check">
            <input type="checkbox" checked={Boolean(answers[id])} onChange={(e) => setAnswer(id, e.target.checked)} />
            {text}
          </label>
          {errors[id] && <p className="error" role="alert">{errors[id]}</p>}
        </div>
      );
    }

    const shared = { name: `answer-${id}`, label: text, error: errors[id], value: answers[id] ?? "", onChange: (e) => setAnswer(id, e.target.value) };

    if (type === "select") {
      return (
        <Field key={id} {...shared} as="select">
          <option value="">Choose an option</option>
          {options.map((o) => o.trim()).filter(Boolean).map((o) => <option key={o}>{o}</option>)}
        </Field>
      );
    }
    if (type === "textarea") return <Field key={id} {...shared} as="textarea" rows={3} placeholder={placeholder} />;
    return <Field key={id} {...shared} type={type} placeholder={placeholder} />;
  };

  return (
    <section className="card" aria-label="Fill the form">
      <form className="stack" onSubmit={onSubmit} noValidate>
        <h2>{form.title || "Untitled form"}</h2>
        {form.description && <p className="muted">{form.description}</p>}
        {form.fields.map(renderField)}
        <button className="btn" type="submit" disabled={form.fields.length === 0}>Submit</button>
      </form>
    </section>
  );
}
