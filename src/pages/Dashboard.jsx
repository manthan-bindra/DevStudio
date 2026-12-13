import { useSelector } from "react-redux";
import PageHeader from "../components/PageHeader";

export default function Dashboard() {
  const user = useSelector((state) => state.auth.user);
  const projects = useSelector((state) => state.projects);
  const forms = useSelector((state) => state.forms);
  const responses = useSelector((state) => state.responses);
  const { skills, template } = useSelector((state) => state.profile);

  const stats = [
    { label: "Projects", value: projects.length },
    { label: "Favourite projects", value: projects.filter((p) => p.favourite).length },
    { label: "Custom forms", value: forms.length },
    { label: "Form responses", value: responses.length },
    { label: "Skills", value: skills.length },
    { label: "Resume template", value: template },
  ];

  return (
    <>
      <PageHeader title="Dashboard" subtitle={`Signed in as ${user}`} />
      <dl className="grid grid-4">
        {stats.map(({ label, value }) => (
          <div key={label} className="card">
            <dt className="muted">{label}</dt>
            <dd className="stat">{value}</dd>
          </div>
        ))}
      </dl>
    </>
  );
}
