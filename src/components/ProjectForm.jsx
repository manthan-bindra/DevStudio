import { useState } from "react";
import { useDispatch } from "react-redux";
import Field from "./Field";
import { useToast } from "../context/ToastContext";
import { addProject, updateProject } from "../store/projectsSlice";
import { projectSchema } from "../utils/validation";

const emptyForm = { title: "", description: "", tech: "", year: String(new Date().getFullYear()) };

/** Adds a new project, or edits one when `project` is passed. */
export default function ProjectForm({ project, onDone }) {
  const dispatch = useDispatch();
  const showToast = useToast();
  const [form, setForm] = useState(() =>
    project ? { ...project, tech: project.tech.join(", "), year: String(project.year) } : emptyForm,
  );
  const [errors, setErrors] = useState({});

  const onChange = ({ target: { name, value } }) => setForm((f) => ({ ...f, [name]: value }));

  const onSubmit = (event) => {
    event.preventDefault();
    const result = projectSchema.safeParse(form);
    if (!result.success) {
      setErrors(Object.fromEntries(result.error.issues.map((i) => [i.path[0], i.message])));
      return;
    }
    const tech = result.data.tech.split(",").map((t) => t.trim()).filter(Boolean);
    const data = { ...result.data, tech };
    dispatch(project ? updateProject({ ...data, id: project.id }) : addProject(data));
    showToast(project ? "Project updated" : "Project added");
    onDone();
  };

  return (
    <form className="stack" onSubmit={onSubmit} noValidate>
      <Field label="Title" name="title" value={form.title} onChange={onChange} error={errors.title} />
      <Field label="Description" name="description" value={form.description} onChange={onChange} error={errors.description} />
      <Field label="Tech (comma separated)" name="tech" value={form.tech} onChange={onChange} error={errors.tech} />
      <Field label="Year" name="year" type="number" value={form.year} onChange={onChange} error={errors.year} />
      <button className="btn" type="submit">Save project</button>
    </form>
  );
}
