import { memo } from "react";
import { Link } from "react-router-dom";

function ProjectCard({ id, title, description, tech, year, favourite, onToggle }) {
  return (
    <article className="card project-card">
      <div className="row-between">
        <p className="muted small">{year}</p>
        <button className="star" aria-label={`Favourite ${title}`} aria-pressed={Boolean(favourite)} onClick={() => onToggle(id)}>
          {favourite ? "★" : "☆"}
        </button>
      </div>
      <h2><Link to={`/portfolio/${id}`}>{title}</Link></h2>
      <p className="muted">{description}</p>
      <p className="accent small">{tech.join(" · ")}</p>
    </article>
  );
}

// memo + useCallback in the parent: a card re-renders only when its props change.
export default memo(ProjectCard);
