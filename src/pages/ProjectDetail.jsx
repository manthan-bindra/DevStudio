import { useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { Link, useNavigate, useParams } from "react-router-dom";
import Modal from "../components/Modal";
import ProjectForm from "../components/ProjectForm";
import { useToast } from "../context/ToastContext";
import { removeProject } from "../store/projectsSlice";

export default function ProjectDetail() {
  const { projectId } = useParams();
  const project = useSelector((state) => state.projects.find((p) => p.id === projectId));
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const showToast = useToast();
  const [modal, setModal] = useState(""); // "", "edit" or "delete"

  if (!project) {
    return (
      <div className="center">
        <h1>Project not found</h1>
        <Link to="/portfolio">Back to portfolio</Link>
      </div>
    );
  }

  const { title, description, tech, year, repoUrl } = project;
  const onDelete = () => {
    navigate("/portfolio");
    dispatch(removeProject(projectId));
    showToast("Project deleted");
  };

  return (
    <article className="stack">
      <Link to="/portfolio">← All projects</Link>
      <h1>{title}</h1>
      <p className="muted">{year}</p>
      <p>{description}</p>
      <ul className="tags">{tech.map((t) => <li key={t}>{t}</li>)}</ul>
      {repoUrl && <a href={repoUrl} target="_blank" rel="noreferrer">View code on GitHub</a>}
      <div className="actions">
        <button className="btn" onClick={() => setModal("edit")}>Edit project</button>
        <button className="btn btn-danger" onClick={() => setModal("delete")}>Delete project</button>
      </div>
      {modal === "edit" && (
        <Modal title="Edit project" onClose={() => setModal("")}>
          <ProjectForm project={project} onDone={() => setModal("")} />
        </Modal>
      )}
      {modal === "delete" && (
        <Modal title="Delete this project?" onClose={() => setModal("")}>
          <div className="actions">
            <button className="btn btn-danger" onClick={onDelete}>Yes, delete</button>
            <button className="btn btn-outline" onClick={() => setModal("")}>Cancel</button>
          </div>
        </Modal>
      )}
    </article>
  );
}
