import React, { useMemo, useState } from 'react';
import { useStudio } from '../context/StudioContext';

const templates = [
  { id: 'Editorial', name: 'Editorial', description: 'Elegant typography with a refined accent.', className: 'resume-editorial' },
  { id: 'Classic', name: 'Classic', description: 'Traditional, clean and recruiter-friendly.', className: 'resume-classic' },
  { id: 'Modern', name: 'Modern', description: 'Bold headings and a contemporary layout.', className: 'resume-modern' },
  { id: 'Minimal', name: 'Minimal', description: 'Simple spacing with a focus on content.', className: 'resume-minimal' },
  { id: 'Elegant', name: 'Elegant', description: 'Serif-inspired styling with fine rules.', className: 'resume-elegant' },
  { id: 'Sidebar', name: 'Sidebar', description: 'A compact two-column information style.', className: 'resume-sidebar' },
  { id: 'Bold', name: 'Bold', description: 'Strong headings and a confident accent.', className: 'resume-bold' },
];

export default function Resume() {
  const { profile, setProfile, notify } = useStudio();
  const [template, setTemplate] = useState('Editorial');
  const [role, setRole] = useState(profile.headline || 'Frontend Developer');
  const [summary, setSummary] = useState(profile.bio || '');
  const [skills, setSkills] = useState(profile.skills.join(', '));
  const [experience, setExperience] = useState(profile.experience || '');
  const [showProjects, setShowProjects] = useState(true);
  const [showEducation, setShowEducation] = useState(true);
  const selected = useMemo(() => templates.find(item => item.id === template) || templates[0], [template]);
  const save = () => {
    setProfile(current => ({ ...current, headline: role, bio: summary, experience, skills: skills.split(',').map(s => s.trim()).filter(Boolean) }));
    notify('Resume details saved to your identity');
  };
  return <div className="page-stack">
    <div className="intro-row"><div><span className="eyebrow">RESUME STUDIO</span><h1>A resume that <em>sounds like you.</em></h1><p className="muted">Choose a template, edit your details and preview changes instantly.</p></div><button className="button button-primary" onClick={() => window.print()}>Download / Print PDF ↗</button></div>
    <section className="template-gallery panel"><div className="panel-heading"><div><h3>Choose your resume template</h3><p>All templates use your saved identity details.</p></div><span className="panel-symbol">▤</span></div><div className="resume-template-grid">{templates.map(item => <button type="button" key={item.id} onClick={() => setTemplate(item.id)} className={`resume-template-card ${template === item.id ? 'selected' : ''}`} aria-pressed={template === item.id}><span className={`template-mini ${item.className}`}><i/><i/><i/><b/><b/><b/></span><strong>{item.name}</strong><small>{item.description}</small>{template === item.id && <em>✓ Selected</em>}</button>)}</div></section>
    <div className="resume-layout"><section className="panel editor-panel"><div className="panel-heading"><div><h3>Customize your resume</h3><p>Changes update the preview instantly.</p></div><span className="panel-symbol">✎</span></div>
      <label>Target role<input value={role} onChange={e => setRole(e.target.value)} placeholder="e.g. Frontend Developer"/></label>
      <label>Professional summary<textarea rows="5" value={summary} onChange={e => setSummary(e.target.value)}/></label>
      <label>Skills <small>(separate with commas)</small><input value={skills} onChange={e => setSkills(e.target.value)}/></label>
      <label>Experience <small>(role, organization, duration and achievements)</small><textarea rows="5" value={experience} onChange={e => setExperience(e.target.value)} placeholder="Frontend Intern — ABC Company | May–July 2026\nBuilt responsive React interfaces…"/></label>
      <label className="resume-check"><input type="checkbox" checked={showProjects} onChange={e => setShowProjects(e.target.checked)}/> Include selected projects</label>
      <label className="resume-check"><input type="checkbox" checked={showEducation} onChange={e => setShowEducation(e.target.checked)}/> Include education</label>
      <div className="tip-box">✦ &nbsp; Keep your summary focused on the work you want to do next.</div><button className="button button-primary full-button" onClick={save}>Save resume details</button>
    </section><section className={`resume-paper ${selected.className}`} aria-label={`${template} resume preview`}><div className="resume-topline">DEVSTUDIO <span>CURRICULUM VITAE · {template.toUpperCase()}</span></div><h1>{profile.name}</h1><h3>{role}</h3><p className="resume-contact">{profile.email}{profile.phone ? ` · ${profile.phone}` : ''} &nbsp;·&nbsp; {profile.location}</p><div className="resume-rule"/><h4>PROFILE</h4><p>{summary}</p>{experience.trim() && <><h4>EXPERIENCE</h4><p className="resume-experience">{experience}</p></>}{showProjects && <><h4>SELECTED PROJECTS</h4>{profile.projects.map(project => <div className="resume-project" key={project.id}><strong>{project.name}</strong><p>{project.description}</p><small>{project.tech}</small>{project.link && <p><a href={project.link} target="_blank" rel="noreferrer">View project ↗</a></p>}</div>)}</> }<h4>SKILLS</h4><ul className="resume-skill-list">{skills.split(',').map(s => s.trim()).filter(Boolean).map(skill => <li key={skill}>{skill}</li>)}</ul>{showEducation && <><h4>EDUCATION</h4><p>{profile.education}</p></>}</section></div>
  </div>;
}
