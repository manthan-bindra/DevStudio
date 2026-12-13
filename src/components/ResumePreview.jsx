export default function ResumePreview({ profile }) {
  const { name, role, email, summary, skills, template = "classic" } = profile;

  return (
    <article className={`resume resume-${template}`} data-template={template} aria-label={`${template} resume preview`}>
      <header>
        <h2>{name}</h2>
        <p className="resume-role">{role}</p>
        <p className="small">{email}</p>
      </header>
      <section>
        <h3>Summary</h3>
        <p>{summary}</p>
      </section>
      <section>
        <h3>Skills</h3>
        <ul className="tags">
          {skills.map((skill) => <li key={skill}>{skill}</li>)}
        </ul>
      </section>
    </article>
  );
}
