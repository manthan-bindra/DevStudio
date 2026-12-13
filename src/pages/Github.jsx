import { useState } from "react";
import PageHeader from "../components/PageHeader";
import { useDebounce } from "../hooks/use-debounce";
import { useGithub } from "../hooks/useGithub";

export default function Github() {
  const [username, setUsername] = useState("octocat");
  const [page, setPage] = useState(1);
  const query = useDebounce(username.trim(), 500);
  const { status, user, repos, error, retry } = useGithub(query, page);

  const onSearch = (event) => {
    setUsername(event.target.value);
    setPage(1);
  };

  return (
    <>
      <PageHeader title="GitHub profile viewer" subtitle="Live data from the GitHub REST API." />
      <div className="toolbar">
        <input aria-label="GitHub username" placeholder="Type a username" value={username} onChange={onSearch} />
      </div>

      {status === "idle" && <p className="empty">Type a username to start.</p>}
      {status === "loading" && <p className="empty" role="status">Loading profile…</p>}
      {status === "error" && (
        <div className="empty" role="alert">
          <p className="error">{error}</p>
          <button className="btn btn-outline" onClick={retry}>Retry</button>
        </div>
      )}
      {status === "success" && (
        <>
          <section className="card profile">
            <img src={user.avatar_url} alt={user.login} width="80" height="80" />
            <div>
              <h2>{user.name ?? user.login}</h2>
              <p className="muted">{user.bio ?? "No bio"}</p>
              <p className="small">{user.public_repos} repos · {user.followers} followers</p>
            </div>
          </section>
          {repos.length === 0 ? (
            <p className="empty">No repositories on this page.</p>
          ) : (
            <ul className="grid grid-2">
              {repos.map(({ id, name, html_url, description, stargazers_count, language }) => (
                <li key={id} className="card">
                  <a href={html_url} target="_blank" rel="noreferrer">{name}</a>
                  <p className="muted">{description ?? "No description"}</p>
                  <p className="small">★ {stargazers_count} · {language ?? "Not specified"}</p>
                </li>
              ))}
            </ul>
          )}
          <nav className="pagination" aria-label="Repository pages">
            <button className="btn btn-outline" disabled={page === 1} onClick={() => setPage((p) => p - 1)}>Previous</button>
            <span>Page {page}</span>
            <button className="btn btn-outline" disabled={repos.length < 6} onClick={() => setPage((p) => p + 1)}>Next</button>
          </nav>
        </>
      )}
    </>
  );
}
