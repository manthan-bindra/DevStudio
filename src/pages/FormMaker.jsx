import { useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import Field from "../components/Field";
import FormPreview from "../components/FormPreview";
import PageHeader from "../components/PageHeader";
import QuestionEditor from "../components/QuestionEditor";
import ResponseList from "../components/ResponseList";
import Tabs from "../components/Tabs";
import { useToast } from "../context/ToastContext";
import { createForm, newQuestion, removeForm, updateForm } from "../store/formsSlice";
import { formStarters } from "../utils/form-starters";

export default function FormMaker() {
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
    update({ fields: selected.fields.map((q) => (q.id === id ? { ...q, ...changes } : q)) });

  const moveQuestion = (index, step) => {
    const fields = [...selected.fields];
    [fields[index], fields[index + step]] = [fields[index + step], fields[index]];
    update({ fields });
  };
  const count = responses.filter((r) => r.formId === selected?.id).length;

  return (
    <>
      <PageHeader title="Form Maker" subtitle="Changes are saved automatically in this browser.">
        <div className="actions">
          <select aria-label="Start from" value={starter} onChange={(e) => setStarter(e.target.value)}>
            {formStarters.map((s) => <option key={s.id} value={s.id}>{s.id === "blank" ? "Blank form" : s.title}</option>)}
          </select>
          <button className="btn" onClick={onCreate}>New form</button>
        </div>
      </PageHeader>

      {!selected ? (
        <p className="empty">No forms yet. Select “New form” to create one.</p>
      ) : (
        <>
          <div className="toolbar">
            <select aria-label="Choose a form" value={selected.id} onChange={(e) => setSelectedId(e.target.value)}>
              {forms.map((f) => <option key={f.id} value={f.id}>{f.title || "Untitled form"}</option>)}
            </select>
            <button className="btn btn-outline" onClick={onDuplicate}>Duplicate</button>
            <button className="btn btn-danger" onClick={onDelete}>Delete form</button>
          </div>
          <Tabs
            active={tab}
            onChange={setTab}
            tabs={[{ id: "edit", label: "Edit" }, { id: "fill", label: "Fill form" }, { id: "responses", label: `Responses (${count})` }]}
          />
          {tab === "fill" && <FormPreview key={selected.id} form={selected} />}
          {tab === "responses" && <ResponseList key={selected.id} formId={selected.id} />}
          {tab === "edit" && (
            <section className="card stack" aria-label="Form editor">
              <Field label="Form title" name="title" value={selected.title} onChange={(e) => update({ title: e.target.value })} />
              <Field as="textarea" rows={2} label="Description" name="description" value={selected.description} onChange={(e) => update({ description: e.target.value })} />
              {selected.fields.map((question, index) => (
                <QuestionEditor
                  key={question.id}
                  question={question}
                  number={index + 1}
                  isFirst={index === 0}
                  isLast={index === selected.fields.length - 1}
                  onMove={(step) => moveQuestion(index, step)}
                  onChange={(changes) => updateQuestion(question.id, changes)}
                  onDelete={() => update({ fields: selected.fields.filter((q) => q.id !== question.id) })}
                />
              ))}
              <button className="btn btn-outline" onClick={() => update({ fields: [...selected.fields, newQuestion()] })}>Add question</button>
            </section>
          )}
        </>
      )}
    </>
  );
}
