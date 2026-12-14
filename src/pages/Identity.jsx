import React, { useState } from 'react';
import { useStudio } from '../context/StudioContext';
import { readAvatarFile } from '../utils/readAvatarFile';
import { fetchJsonWithRetry } from '../utils/fetchWithRetry';

export default function Identity() {
  const { profile, setProfile, notify } = useStudio();
  const [skills, setSkills] = useState(profile.skills.join(', '));
  const [projects, setProjects] = useState(profile.projects);
  const [githubUsername, setGithubUsername] = useState('');
  const [repositories, setRepositories] = useState([]);
  const [githubUser, setGithubUser] = useState(null);
  const [loadingRepos, setLoadingRepos] = useState(false);
  const [githubError, setGithubError] = useState('');
  const [addedIds, setAddedIds] = useState(() => projects.map(project => project.githubId).filter(Boolean));

  const update = event => setProfile(current => ({ ...current, [event.target.name]: event.target.value }));
  const uploadAvatar = async event => {
    const file = event.target.files?.[0];
    if (!file) return;
    try {
      const avatarUrl = await readAvatarFile(file);
      setProfile(current => ({ ...current, avatarUrl }));
      notify('Profile photo updated');
    } catch (error) { notify(error.message); }
    event.target.value = '';
  };
  const save = () => {
    setProfile(current => ({ ...current, skills: skills.split(',').map(skill => skill.trim()).filter(Boolean), projects }));
    notify('Your identity has been updated');
  };

  const fetchRepositories = async () => {
    const username = githubUsername.trim();
    if (!username) { setGithubError('Enter your GitHub username first.'); return; }
    setLoadingRepos(true); setGithubError(''); setRepositories([]); setGithubUser(null);
    try {
      const [user, repos] = await Promise.all([
        fetchJsonWithRetry(`https://api.github.com/users/${encodeURIComponent(username)}`),
        fetchJsonWithRetry(`https://api.github.com/users/${encodeURIComponent(username)}/repos?sort=updated&per_page=100&type=owner`)
      ]);
      setGithubUser(user);
      setRepositories(repos.filter(repo => !repo.fork));
      if (!repos.length) setGithubError('No public repositories were found for this account.');
    } catch (error) { setGithubError(error.message || 'Could not connect to GitHub.'); }
    finally { setLoadingRepos(false); }
  };

  const addRepository = repo => {
    const project = { id: `github-${repo.id}`, githubId: repo.id, name: repo.name, description: repo.description || 'Add a project description in your identity.', tech: repo.language || 'Not specified', link: repo.html_url };
    setProjects(current => current.some(item => item.githubId === repo.id) ? current : [...current, project]);
    setProfile(current => ({ ...current, projects: current.projects.some(item => item.githubId === repo.id) ? current.projects : [...current.projects, project] }));
    setAddedIds(current => current.includes(repo.id) ? current : [...current, repo.id]);
    notify(`${repo.name} added to your project library`);
  };

  return <div className="page-stack narrow">
    <div className="intro-row"><div><span className="eyebrow">MASTER PROFILE</span><h1>Your identity, <em>your story.</em></h1><p className="muted">Keep your information in one place and reuse it throughout DevStudio.</p></div><button className="button button-primary" onClick={save}>Save changes ↗</button></div>
    <section className="panel"><div className="panel-heading"><div><h3>Personal details</h3><p>Tell people a little about yourself.</p></div><span className="panel-symbol">◉</span></div>
      <div className="identity-avatar-row"><div className="avatar identity-avatar">{profile.avatarUrl ? <img src={profile.avatarUrl} alt="Profile"/> : profile.name?.charAt(0) || 'A'}</div><div className="identity-avatar-copy"><strong>Profile photo</strong><small>Shown in the workspace navigation and header.</small></div><label className="button button-outline avatar-upload">Upload photo<input type="file" accept="image/*" onChange={uploadAvatar} aria-label="Upload profile photo"/></label>{profile.avatarUrl && <button type="button" className="text-button danger" onClick={() => setProfile(current => ({ ...current, avatarUrl: '' }))}>Remove</button>}</div>
      <div className="form-grid">
        <label>Full name<input name="name" value={profile.name} onChange={update}/></label>
        <label>Professional headline<input name="headline" value={profile.headline} onChange={update}/></label>
        <label>Email address<input name="email" type="email" value={profile.email} onChange={update}/></label>
        <label>Phone number<input name="phone" type="tel" value={profile.phone || ''} onChange={update} placeholder="Add contact number"/></label>
        <label>Location<input name="location" value={profile.location} onChange={update}/></label>
        <label>Education<input name="education" value={profile.education} onChange={update}/></label>
        <label className="full">About you<textarea name="bio" rows="4" value={profile.bio} onChange={update}/></label>
        <label className="full">Skills <small>(comma separated)</small><input value={skills} onChange={event => setSkills(event.target.value)}/></label>
        <label className="full">Experience <small>(role, organization, duration and key work)</small><textarea name="experience" rows="4" value={profile.experience || ''} onChange={update} placeholder="Frontend Intern — ABC Company | May–July 2026\nBuilt responsive React interfaces…"/></label>
      </div>
    </section>

    <section className="panel">
      <div className="panel-heading"><div><h3>Project library</h3><p>Import your public GitHub repositories. Selected projects appear in your portfolio and resume.</p></div><span className="panel-symbol">⌘</span></div>
      <div className="github-import-box">
        <div><strong>＋ Add projects from GitHub</strong><p className="muted">Enter your GitHub username to load public repositories, then choose which ones to add.</p></div>
        <div className="github-input"><span>github.com/</span><input aria-label="GitHub username for project library" placeholder="username" value={githubUsername} onChange={event => setGithubUsername(event.target.value)} onKeyDown={event => event.key === 'Enter' && fetchRepositories()}/><button className="button button-primary" onClick={fetchRepositories} disabled={loadingRepos}>{loadingRepos ? 'Loading…' : 'Fetch repositories ↗'}</button></div>
        {githubError && <p className="error-text" role="alert">{githubError}</p>}
        {githubUser && <div className="github-import-user"><img src={githubUser.avatar_url} alt=""/><span><strong>{githubUser.name || githubUser.login}</strong><small>{githubUser.public_repos} public repositories · {githubUser.login}</small></span></div>}
        {repositories.length > 0 && <div className="identity-repo-list">{repositories.map(repo => <article className="identity-repo" key={repo.id}><div><strong>{repo.name}</strong><p>{repo.description || 'No description provided.'}</p><small>{repo.language || 'Language not specified'} · ★ {repo.stargazers_count}</small></div><button className="button button-outline small-button" onClick={() => addRepository(repo)} disabled={addedIds.includes(repo.id)}>{addedIds.includes(repo.id) ? 'Added ✓' : '＋ Add project'}</button></article>)}</div>}
        <small className="muted">Only public repository details are fetched. No GitHub password or access token is requested.</small>
      </div>
      <div className="project-library-list">{projects.length === 0 ? <div className="empty-state"><h3>No projects added yet</h3><p>Fetch your public repositories above to start your project library.</p></div> : projects.map((project, index) => <div className="project-edit" key={project.id}><div className="project-index">{String(index + 1).padStart(2, '0')}</div><div className="project-fields"><input aria-label="Project name" value={project.name} onChange={event => setProjects(list => list.map(item => item.id === project.id ? { ...item, name: event.target.value } : item))}/><input aria-label="Project description" value={project.description} onChange={event => setProjects(list => list.map(item => item.id === project.id ? { ...item, description: event.target.value } : item))}/><small>{project.tech || 'Technology not specified'} {project.githubId ? '· Imported from GitHub' : ''}</small></div><div className="project-row-actions">{project.link && <a className="text-button" href={project.link} target="_blank" rel="noreferrer">GitHub ↗</a>}<button className="text-button danger" onClick={() => { setProjects(list => list.filter(item => item.id !== project.id)); setProfile(current => ({ ...current, projects: current.projects.filter(item => item.id !== project.id) })); if (project.githubId) setAddedIds(list => list.filter(id => id !== project.githubId)); }}>Remove</button></div></div>)}</div>
    </section>
  </div>;
}
