import { useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import Field from "../components/Field";
import PageHeader from "../components/PageHeader";
import ResumePreview from "../components/ResumePreview";
import { useToast } from "../context/ToastContext";
import { setProfile } from "../store/profileSlice";
import { resumeTemplates } from "../utils/resume-templates";
import { profileSchema } from "../utils/validation";

const toList = (text) => text.split(",").map((s) => s.trim()).filter(Boolean);

export default function Resume() {
  const profile = useSelector((state) => state.profile);
  const dispatch = useDispatch();
  const showToast = useToast();
  const [form, setForm] = useState(() => ({ ...profile, skills: profile.skills.join(", ") }));
  const [errors, setErrors] = useState({});

  const onChange = ({ target: { name, value } }) => setForm((f) => ({ ...f, [name]: value }));

  const onSubmit = (event) => {
    event.preventDefault();
    const result = profileSchema.safeParse(form);
    if (!result.success) {
      setErrors(Object.fromEntries(result.error.issues.map((i) => [i.path[0], i.message])));
      return;
    }
    setErrors({});
    dispatch(setProfile({ ...result.data, skills: toList(result.data.skills) }));
    showToast("Resume saved");
  };

  return (
    <>
      <PageHeader title="Resume builder" subtitle="Pick a template and watch your resume update live." />
      <div className="grid grid-2">
        <form className="stack" onSubmit={onSubmit} noValidate>
          <fieldset className="template-picker">
            <legend>Template</legend>
            {resumeTemplates.map((t) => (
              <label key={t.id} className={form.template === t.id ? "template-option active" : "template-option"}>
                <span className="check">
                  <input type="radio" name="template" value={t.id} checked={form.template === t.id} onChange={onChange} />
                  {t.name}
                </span>
                <span className="muted small">{t.description}</span>
              </label>
            ))}
          </fieldset>
          <Field label="Full name" name="name" value={form.name} onChange={onChange} error={errors.name} />
          <Field label="Role" name="role" value={form.role} onChange={onChange} error={errors.role} />
          <Field label="Email" name="email" type="email" value={form.email} onChange={onChange} error={errors.email} />
          <Field as="textarea" rows={4} label="Summary" name="summary" value={form.summary} onChange={onChange} error={errors.summary} />
          <Field label="Skills (comma separated)" name="skills" value={form.skills} onChange={onChange} />
          <button className="btn" type="submit">Save resume</button>
        </form>
        <ResumePreview profile={{ ...form, skills: toList(form.skills) }} />
      </div>
    </>
  );
}
