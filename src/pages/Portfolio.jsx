import { useCallback, useMemo, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useSearchParams } from "react-router-dom";
import GithubImport from "../components/GithubImport";
import Modal from "../components/Modal";
import PageHeader from "../components/PageHeader";
import ProjectCard from "../components/ProjectCard";
import ProjectForm from "../components/ProjectForm";
import Tabs from "../components/Tabs";
import { useDebounce } from "../hooks/use-debounce";
import { toggleFavourite } from "../store/projectsSlice";
import { filterProjects, paginate } from "../utils/validation";

export default function Portfolio() {
  const projects = useSelector((state) => state.projects);
  // Search, sort and page live in the URL, so a filtered view can be shared.
  const [searchParams, setSearchParams] = useSearchParams();
  const query = searchParams.get("q") ?? "";
  const sort = searchParams.get("sort") ?? "newest";
  const page = Number(searchParams.get("page") ?? 1);
  const tab = searchParams.get("tab") ?? "all";
  const tech = searchParams.get("tech") ?? "";
  const [modal, setModal] = useState(""); // "", "add" or "import"
  const dispatch = useDispatch();

  const search = useDebounce(query, 300);
  const technologies = useMemo(() => [...new Set(projects.flatMap((p) => p.tech))].sort(), [projects]);
  const filtered = useMemo(
    () =>
      filterProjects(projects, search, sort)
        .filter((p) => tab === "all" || p.favourite)
        .filter((p) => !tech || p.tech.includes(tech)),
    [projects, search, sort, tab, tech],
  );
  const { items, totalPages, current } = paginate(filtered, page, 4);

  const setParam = useCallback(
    (key, value) =>
      setSearchParams((previous) => {
        const next = new URLSearchParams(previous);
        next.set(key, value);
        if (key !== "page") next.delete("page");
        return next;
      }),
    [setSearchParams],
  );
  const closeModal = useCallback(() => setModal(""), []);
  const onToggle = useCallback((id) => dispatch(toggleFavourite(id)), [dispatch]);

  return (
    <>
      <PageHeader title="Portfolio" subtitle={`${filtered.length} of ${projects.length} projects`}>
        <div className="actions">
          <button className="btn btn-outline" onClick={() => setModal("import")}>Import from GitHub</button>
          <button className="btn" onClick={() => setModal("add")}>Add project</button>
        </div>
      </PageHeader>
      <Tabs
        active={tab}
        onChange={(id) => setParam("tab", id)}
        tabs={[{ id: "all", label: "All projects" }, { id: "favourites", label: "Favourites" }]}
      />
      <div className="toolbar">
        <input aria-label="Search projects" placeholder="Search by title or tech" value={query} onChange={(e) => setParam("q", e.target.value)} />
        <select aria-label="Filter by technology" value={tech} onChange={(e) => setParam("tech", e.target.value)}>
          <option value="">All technologies</option>
          {technologies.map((t) => <option key={t}>{t}</option>)}
        </select>
        <select aria-label="Sort projects" value={sort} onChange={(e) => setParam("sort", e.target.value)}>
          <option value="newest">Newest</option>
          <option value="oldest">Oldest</option>
          <option value="title">Title A–Z</option>
        </select>
      </div>
      {items.length === 0 ? (
        <p className="empty">No projects found.</p>
      ) : (
        <ul className="grid grid-2">
          {items.map((project) => (
            <li key={project.id}><ProjectCard {...project} onToggle={onToggle} /></li>
          ))}
        </ul>
      )}
      <nav className="pagination" aria-label="Pagination">
        <button className="btn btn-outline" disabled={current <= 1} onClick={() => setParam("page", current - 1)}>Previous</button>
        <span>Page {current} of {totalPages}</span>
        <button className="btn btn-outline" disabled={current >= totalPages} onClick={() => setParam("page", current + 1)}>Next</button>
      </nav>
      {modal === "add" && (
        <Modal title="New project" onClose={closeModal}>
          <ProjectForm onDone={closeModal} />
        </Modal>
      )}
      {modal === "import" && (
        <Modal title="Import from GitHub" onClose={closeModal}>
          <GithubImport />
        </Modal>
      )}
    </>
  );
}
