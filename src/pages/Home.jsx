import { useSelector } from "react-redux";
import { Link } from "react-router-dom";
import PageHeader from "../components/PageHeader";

const steps = [
  { to: "/resume", title: "Your resume", text: "Choose a template and see it update live." },
  { to: "/portfolio", title: "Your portfolio", text: "Add, search and sort your projects." },
  { to: "/forms", title: "Form Maker", text: "Build custom forms and preview them." },
  { to: "/github", title: "GitHub viewer", text: "Show your latest public work." },
];

export default function Home() {
  const user = useSelector((state) => state.auth.user);

  return (
    <>
      <PageHeader title={`Hello, ${user}`} subtitle="Your workspace for a clear online presence." />
      <section className="hero">
        <h2>Your resume. Your work. Your forms.</h2>
        <p>Everything you need to present yourself, in one place.</p>
        <Link to="/resume" className="btn btn-light">Start with your resume</Link>
      </section>
      <section className="grid grid-4">
        {steps.map((step) => (
          <Link key={step.to} to={step.to} className="card card-link">
            <h3>{step.title}</h3>
            <p className="muted">{step.text}</p>
          </Link>
        ))}
      </section>
    </>
  );
}
