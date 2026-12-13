import { useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import Field from "../components/Field";
import PageHeader from "../components/PageHeader";
import Tabs from "../components/Tabs";
import { useToast } from "../context/ToastContext";
import {
  addResponse,
  createForm,
  newQuestion,
  removeForm,
  removeResponse,
  updateForm,
} from "../store/formsSlice";
import { customFormSchema, fieldTypes, validateAnswers } from "../utils/validation";

// Starter templates used by the form dropdown.
const makeQuestion = (label, type = "text", required = true, options = []) => ({
  label,
  type,
  required,
  options,
  placeholder: "",
});

const formStarters = [
  {
    id: "blank",
    title: "Untitled form",
    description: "",
    fields: [makeQuestion("Your name")],
  },
  {
    id: "feedback",
    title: "Feedback form",
    description: "Tell us what you think.",
    fields: [
      makeQuestion("Your name"),
      makeQuestion("Rating", "select", true, ["Excellent", "Good", "Average", "Poor"]),
      makeQuestion("Comments", "textarea", false),
    ],
  },
  {
    id: "event",
    title: "Event registration",
    description: "Register for the event.",
    fields: [
      makeQuestion("Full name"),
      makeQuestion("Email", "email"),
      makeQuestion("Year of study", "select", true, ["1st", "2nd", "3rd", "4th"]),
      makeQuestion("I agree to the rules", "checkbox"),
    ],
  },
  {
    id: "contact",
    title: "Contact form",
    description: "Send us a message.",
    fields: [
      makeQuestion("Name"),
      makeQuestion("Email", "email"),
      makeQuestion("Phone", "number", false),
      makeQuestion("Message", "textarea"),
    ],
  },
];

const typeLabels = {
  text: "Short text",
  email: "Email",
  number: "Number",
  textarea: "Long answer",
  select: "Dropdown",
  checkbox: "Checkbox",
};

export default function Form() {
  const forms = useSelector((state) => state.forms);
  const dispatch = useDispatch();
  const showToast = useToast();
  const responses = useSelector((state) => state.responses);
  const [selectedId, setSelectedId] = useState("");
  const [tab, setTab] = useState("edit");
  const [starter, setStarter] = useState("blank");
  const selected = forms.find((f) => f.id === selectedId) ?? forms[0];

  const create = (source, message) => {
    const action = dispatch(createForm(source));
    setSelectedId(action.payload.id);
    setTab("edit");
    showToast(message);
  };
  const onCreate = () => create(formStarters.find((s) => s.id === starter), "Form created");
  const onDuplicate = () => create({ ...selected, title: `${selected.title} (copy)` }, "Form duplicated");
  const onDelete = () => {
    dispatch(removeForm(selected.id));
    showToast("Form deleted");
  };
  const update = (changes) => dispatch(updateForm({ id: selected.id, changes }));
  const updateQuestion = (id, changes) =>
    update({
      fields: selected.fields.map((question) =>
        question.id === id ? { ...question, ...changes } : question,
      ),
    });

  const moveQuestion = (index, step) => {
    const fields = [...selected.fields];
    [fields[index], fields[index + step]] = [
      fields[index + step],
      fields[index],
    ];
    update({ fields });
  };
  const count = responses.filter((r) => r.formId === selected?.id).length;

  return (
    <>
      <PageHeader title="Form Maker" subtitle="Changes are saved automatically in this browser.">
        <div className="actions">
          <select
            aria-label="Start from"
            value={starter}
            onChange={(event) => setStarter(event.target.value)}
          >
            {formStarters.map((formStarter) => (
              <option key={formStarter.id} value={formStarter.id}>
                {formStarter.id === "blank" ? "Blank form" : formStarter.title}
              </option>
            ))}
          </select>
          <button className="btn" onClick={onCreate}>
            New form
          </button>
        </div>
      </PageHeader>

      {!selected ? (
        <p className="empty">No forms yet. Select “New form” to create one.</p>
      ) : (
        <>
          <div className="toolbar">
            <select
              aria-label="Choose a form"
              value={selected.id}
              onChange={(event) => setSelectedId(event.target.value)}
            >
              {forms.map((form) => (
                <option key={form.id} value={form.id}>
                  {form.title || "Untitled form"}
                </option>
              ))}
            </select>
            <button className="btn btn-outline" onClick={onDuplicate}>Duplicate</button>
            <button className="btn btn-danger" onClick={onDelete}>Delete form</button>
          </div>
          <Tabs
            active={tab}
            onChange={setTab}
            tabs={[
              { id: "edit", label: "Edit" },
              { id: "fill", label: "Fill form" },
              { id: "responses", label: `Responses (${count})` },
            ]}
          />
          {tab === "fill" && <FormPreview key={selected.id} form={selected} />}
          {tab === "responses" && <ResponseList key={selected.id} formId={selected.id} />}
          {tab === "edit" && (
            <section className="card stack" aria-label="Form editor">
              <Field
                label="Form title"
                name="title"
                value={selected.title}
                onChange={(event) => update({ title: event.target.value })}
              />
              <Field
                as="textarea"
                rows={2}
                label="Description"
                name="description"
                value={selected.description}
                onChange={(event) => update({ description: event.target.value })}
              />
              {selected.fields.map((question, index) => (
                <QuestionEditor
                  key={question.id}
                  question={question}
                  number={index + 1}
                  isFirst={index === 0}
                  isLast={index === selected.fields.length - 1}
                  onMove={(step) => moveQuestion(index, step)}
                  onChange={(changes) => updateQuestion(question.id, changes)}
                  onDelete={() =>
                    update({
                      fields: selected.fields.filter((item) => item.id !== question.id),
                    })
                  }
                />
              ))}
              <button
                className="btn btn-outline"
                onClick={() => update({ fields: [...selected.fields, newQuestion()] })}
              >
                Add question
              </button>
            </section>
          )}
        </>
      )}
    </>
  );
}

// Edit one question in the form.
function QuestionEditor({ question, number, onChange, onDelete, onMove, isFirst, isLast }) {
  const { id, label, type, placeholder, options, required } = question;

  return (
    <fieldset className="stack question">
      <legend>Question {number}</legend>
      <Field
        label="Question label"
        name={`label-${id}`}
        value={label}
        onChange={(event) => onChange({ label: event.target.value })}
      />

      <div className="field">
        <label htmlFor={`type-${id}`}>Answer type</label>
        <select
          id={`type-${id}`}
          value={type}
          onChange={(event) => onChange({ type: event.target.value })}
        >
          {fieldTypes.map((fieldType) => (
            <option key={fieldType} value={fieldType}>
              {typeLabels[fieldType]}
            </option>
          ))}
        </select>
      </div>

      {type === "select" && (
        <Field
          label="Options (comma separated)"
          name={`options-${id}`}
          value={options.join(",")}
          onChange={(event) => onChange({ options: event.target.value.split(",") })}
        />
      )}

      {type !== "select" && type !== "checkbox" && (
        <Field
          label="Placeholder"
          name={`placeholder-${id}`}
          value={placeholder}
          onChange={(event) => onChange({ placeholder: event.target.value })}
        />
      )}

      <label className="check">
        <input
          type="checkbox"
          checked={required}
          onChange={(event) => onChange({ required: event.target.checked })}
        />
        Required question
      </label>

      <div className="actions">
        <button type="button" className="btn btn-outline" disabled={isFirst} onClick={() => onMove(-1)}>
          Move up
        </button>
        <button type="button" className="btn btn-outline" disabled={isLast} onClick={() => onMove(1)}>
          Move down
        </button>
        <button type="button" className="btn btn-danger" onClick={onDelete}>
          Delete question {number}
        </button>
      </div>
    </fieldset>
  );
}

// Show the form, check its answers, and save a valid response.
function FormPreview({ form }) {
  const dispatch = useDispatch();
  const showToast = useToast();
  const [answers, setAnswers] = useState({});
  const [errors, setErrors] = useState({});

  const setAnswer = (id, value) => {
    setAnswers((currentAnswers) => ({ ...currentAnswers, [id]: value }));
  };

  const onSubmit = (event) => {
    event.preventDefault();

    const formCheck = customFormSchema.safeParse(form);
    if (!formCheck.success) {
      showToast(formCheck.error.issues[0].message, "error");
      return;
    }

    const answerErrors = validateAnswers(form.fields, answers);
    setErrors(answerErrors);
    if (Object.keys(answerErrors).length > 0) return;

    const savedAnswers = form.fields.map((question) => {
      const answer = answers[question.id];
      const value = question.type === "checkbox"
        ? (answer ? "Yes" : "No")
        : (answer ?? "");

      return { label: question.label, value };
    });

    dispatch(addResponse(form.id, savedAnswers));
    setAnswers({});
    showToast("Response saved");
  };

  const renderField = (question) => {
    const { id, label, type, required, placeholder, options } = question;
    const displayLabel = `${label || "Untitled question"}${required ? " *" : ""}`;

    if (type === "checkbox") {
      return (
        <div key={id}>
          <label className="check">
            <input
              type="checkbox"
              checked={Boolean(answers[id])}
              onChange={(event) => setAnswer(id, event.target.checked)}
            />
            {displayLabel}
          </label>
          {errors[id] && <p className="error" role="alert">{errors[id]}</p>}
        </div>
      );
    }

    const sharedProps = {
      name: `answer-${id}`,
      label: displayLabel,
      error: errors[id],
      value: answers[id] ?? "",
      onChange: (event) => setAnswer(id, event.target.value),
    };

    if (type === "select") {
      return (
        <Field key={id} {...sharedProps} as="select">
          <option value="">Choose an option</option>
          {options
            .map((option) => option.trim())
            .filter(Boolean)
            .map((option) => <option key={option}>{option}</option>)}
        </Field>
      );
    }

    if (type === "textarea") {
      return <Field key={id} {...sharedProps} as="textarea" rows={3} placeholder={placeholder} />;
    }

    return <Field key={id} {...sharedProps} type={type} placeholder={placeholder} />;
  };

  return (
    <section className="card" aria-label="Fill the form">
      <form className="stack" onSubmit={onSubmit} noValidate>
        <h2>{form.title || "Untitled form"}</h2>
        {form.description && <p className="muted">{form.description}</p>}
        {form.fields.map(renderField)}
        <button className="btn" type="submit" disabled={form.fields.length === 0}>
          Submit
        </button>
      </form>
    </section>
  );
}

// Find and display responses saved for the selected form.
function ResponseList({ formId }) {
  const allResponses = useSelector((state) => state.responses);
  const dispatch = useDispatch();
  const [query, setQuery] = useState("");

  const responses = allResponses.filter((response) => response.formId === formId);
  const searchText = query.trim().toLowerCase();
  const visibleResponses = responses.filter((response) =>
    response.answers.some((answer) => answer.value.toLowerCase().includes(searchText)),
  );

  if (responses.length === 0) {
    return <p className="empty">No responses yet. Fill the form to add one.</p>;
  }

  return (
    <div className="stack">
      <input
        aria-label="Search responses"
        placeholder="Search responses"
        value={query}
        onChange={(event) => setQuery(event.target.value)}
      />
      {visibleResponses.length === 0 && <p className="empty">No matching responses.</p>}
      <ul className="grid grid-2">
        {visibleResponses.map((response) => (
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
            <button
              className="btn btn-outline"
              onClick={() => dispatch(removeResponse(response.id))}
            >
              Delete response
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}
