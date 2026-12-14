import React, { useCallback, useEffect, useRef, useState } from 'react';
import { useStudio } from '../context/StudioContext';
import { fetchJsonWithRetry } from '../utils/fetchWithRetry';

const API = 'https://api.github.com';
const PAGE_SIZE = 9;

export default function Github() {
  const { profile, setProfile, notify } = useStudio();
  const [username, setUsername] = useState('');
  const [data, setData] = useState(null);
  const [repos, setRepos] = useState([]);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(false);
  const [loading, setLoading] = useState(false);
  const [loadingMore, setLoadingMore] = useState(false);
  const [error, setError] = useState('');
  const sentinelRef = useRef(null);

  const loadPage = useCallback(async (targetPage, append = false) => {
    if (!data?.login) return;
    append ? setLoadingMore(true) : setLoading(true);
    setError('');
    try {
      const next = await fetchJsonWithRetry(`${API}/users/${encodeURIComponent(data.login)}/repos?sort=updated&per_page=${PAGE_SIZE}&page=${targetPage}&type=owner`);
      const owned = next.filter(repo => !repo.fork);
      setRepos(current => append ? [...current, ...owned] : owned);
      setPage(targetPage);
      setHasMore(next.length === PAGE_SIZE);
    } catch (err) {
      setError(`${err.message} Please retry in a moment.`);
    } finally {
      setLoading(false);
      setLoadingMore(false);
    }
  }, [data?.login]);

  const connect = async () => {
    const clean = username.trim();
    if (!clean) { setError('Enter a GitHub username to continue.'); return; }
    setLoading(true); setError(''); setData(null); setRepos([]); setPage(1); setHasMore(false);
    try {
      const user = await fetchJsonWithRetry(`${API}/users/${encodeURIComponent(clean)}`);
      setData(user);
      setProfile(current => ({ ...current, avatarUrl: user.avatar_url || current.avatarUrl, name: current.name === 'Alex Morgan' ? (user.name || user.login) : current.name }));
      const firstPage = await fetchJsonWithRetry(`${API}/users/${encodeURIComponent(clean)}/repos?sort=updated&per_page=${PAGE_SIZE}&page=1&type=owner`);
      const owned = firstPage.filter(repo => !repo.fork);
      setRepos(owned); setHasMore(firstPage.length === PAGE_SIZE); setPage(1);
    } catch (err) {
      setError(err.message === 'The requested GitHub resource was not found.' ? 'We could not find that public GitHub profile. Check the username.' : `${err.message} GitHub may be rate-limiting requests; please retry.`);
      setData(null);
    } finally { setLoading(false); }
  };

  const addRepo = repo => {
    setProfile(current => ({ ...current, projects: [...current.projects.filter(item => item.githubId !== repo.id), { id: `github-${repo.id}`, githubId: repo.id, name: repo.name, description: repo.description || 'A project from GitHub. Add your own project story in My Identity.', tech: repo.language || 'Not specified', link: repo.html_url }] }));
    notify(`${repo.name} added to your project library`);
  };

  useEffect(() => {
    if (!sentinelRef.current || !hasMore || loadingMore || loading) return undefined;
    const observer = new IntersectionObserver(entries => {
      if (entries[0].isIntersecting) loadPage(page + 1, true);
    }, { rootMargin: '180px' });
    observer.observe(sentinelRef.current);
    return () => observer.disconnect();
  }, [hasMore, loadingMore, loading, page, loadPage]);

  return <div className="page-stack">
    <div className="intro-row"><div><span className="eyebrow">GITHUB INTEGRATION</span><h1>Let your code <em>tell a story.</em></h1><p className="muted">Bring your public repositories into your DevStudio project library.</p></div><div className="github-mark">⌘</div></div>
    <section className="github-connect panel"><div className="github-copy"><span className="eyebrow">PUBLIC PROFILE IMPORT</span><h2>Connect your GitHub.</h2><p>Enter a username to fetch public profile information and repositories using the GitHub REST API.</p><div className="github-input"><span>github.com/</span><input aria-label="GitHub username" placeholder="username" value={username} onChange={event => setUsername(event.target.value)} onKeyDown={event => event.key === 'Enter' && connect()} /><button className="button button-primary" onClick={connect} disabled={loading}>{loading ? 'Connecting…' : 'Connect ↗'}</button></div>{error && <div className="error-text" role="alert">{error} <button className="text-button" onClick={connect}>Retry</button></div>}<small className="muted">Only public profile and repository data is requested. No access token is stored. Requests retry automatically for temporary server/network errors.</small></div><div className="github-visual"><div className="github-circle">⌘</div><div className="github-mini-card"><span>PUBLIC REPOSITORIES</span><strong>↗</strong><small>Import selected work</small></div></div></section>
    {data && <><section className="github-profile panel"><img src={data.avatar_url} alt={`${data.login} avatar`} /><div><h3>{data.name || data.login}</h3><p>{data.bio || 'No public bio added.'}</p><small>{data.location || 'Location not specified'} · {data.public_repos} public repositories</small></div><a href={data.html_url} target="_blank" rel="noreferrer">View GitHub ↗</a></section>
      <section className="repo-section"><div className="section-heading"><div><span className="eyebrow">YOUR PUBLIC WORK</span><h2>Select repositories to showcase.</h2></div><span className="muted">{repos.length} loaded</span></div><div className="repo-grid">{repos.map(repo => <article className="repo-card" key={repo.id}><div className="repo-card-top"><span>⌘</span><small>{repo.language || 'Repository'}</small></div><h3>{repo.name}</h3><p>{repo.description || 'No description provided.'}</p><div className="repo-meta"><span>☆ {repo.stargazers_count}</span><span>⑂ {repo.forks_count}</span><button onClick={() => addRepo(repo)}>＋ Add to DevStudio</button></div></article>)}</div>
        {hasMore && <div ref={sentinelRef} className="load-more-area"><button className="button button-outline" onClick={() => loadPage(page + 1, true)} disabled={loadingMore}>{loadingMore ? 'Loading more…' : 'Load more repositories'}</button><small className="muted">Scroll to load more automatically.</small></div>}{loadingMore && <p className="muted" role="status">Loading more repositories…</p>}{!hasMore && repos.length > 0 && <p className="muted">You’re all caught up.</p>}</section></>}
  </div>;
}
