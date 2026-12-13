import { useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useToast } from "../context/ToastContext";
import { useDebounce } from "../hooks/use-debounce";
import { useGithub } from "../hooks/useGithub";
import { addProject } from "../store/projectsSlice";

/** Turns a public GitHub repository into a portfolio project. */
export default function GithubImport() {
  const projects = useSelector((state) => state.projects);
  const dispatch = useDispatch();
  const showToast = useToast();
  const [username, setUsername] = useState("");
  const query = useDebounce(username.trim(), 500);
  const { status, repos, error, retry } = useGithub(query, 1);

  const importRepo = (repo) => {
    dispatch(
      addProject({
        title: repo.name,
        description: repo.description || "Imported from a GitHub repository.",
        tech: [repo.language || "GitHub"],
        year: new Date(repo.updated_at || Date.now()).getFullYear(),
        repoUrl: repo.html_url,
      }),
    );
    showToast(`${repo.name} imported`);
  };

  return (
    <div className="stack">
      <input aria-label="GitHub username to import from" placeholder="Your GitHub username" value={username} onChange={(e) => setUsername(e.target.value)} />
      {status === "loading" && <p role="status">Loading repositories…</p>}
      {status === "error" && (
        <div role="alert">
          <p className="error">{error}</p>
          <button className="btn btn-outline" onClick={retry}>Retry</button>
        </div>
      )}
      {status === "success" && repos.length === 0 && <p>No public repositories.</p>}
      <ul className="stack">
        {repos.map((repo) => {
          const added = projects.some((p) => p.repoUrl === repo.html_url);
          return (
            <li key={repo.id} className="row-between">
              <span>{repo.name}</span>
              <button className="btn btn-outline" disabled={added} onClick={() => importRepo(repo)}>
                {added ? "Added" : "Import"}
              </button>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
