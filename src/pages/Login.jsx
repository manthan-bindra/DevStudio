import React, { useState } from 'react';
import { useStudio } from '../context/StudioContext';

export default function Login(){
  const { login, profile, setProfile } = useStudio();
  const [mode,setMode] = useState('login');
  const [name,setName] = useState('');
  const [email,setEmail] = useState('');
  const [password,setPassword] = useState('');
  const [error,setError] = useState('');
  const submit = (e) => {
    e.preventDefault(); setError('');
    if(!email.trim() || !password.trim()){ setError('Please enter your email and password.'); return; }
    if(password.length < 6){ setError('Password must contain at least 6 characters.'); return; }
    const emailValue = email.trim();
    if(mode === 'signup' && !name.trim()){ setError('Please enter your name.'); return; }
    const sameAccount = profile.email?.toLowerCase() === emailValue.toLowerCase();
    const displayName = (mode === 'signup' ? name.trim() : '') || (sameAccount ? profile.name : emailValue.split('@')[0]);
    const user = { name: displayName, email: emailValue };
    setProfile({...profile, name:displayName, email:emailValue, avatarUrl:sameAccount ? profile.avatarUrl : ''});
    login(user);
  };
  return <main className="auth-page">
    <div className="auth-glow auth-glow-one"/><div className="auth-glow auth-glow-two"/>
    <section className="auth-shell">
      <div className="auth-story">
        <a className="auth-brand" href="/login"><span className="brand-mark">D</span> devstudio<span>.</span></a>
        <div className="auth-story-copy">
          <span className="auth-kicker">YOUR WORK, YOUR IDENTITY</span>
          <h1>Make your work<br/> <em>speak for you.</em></h1>
          <p>One space to build your resume, showcase your portfolio and create forms that bring people closer to your work.</p>
          <div className="auth-feature-stack">
            <div><span>01</span><b>Build your professional story</b><small>Resume Studio</small></div>
            <div><span>02</span><b>Show the world what you create</b><small>Portfolio Studio</small></div>
            <div><span>03</span><b>Collect ideas and feedback</b><small>Form Studio</small></div>
          </div>
        </div>
        <div className="auth-footnote">DESIGNED FOR PEOPLE WHO MAKE THINGS HAPPEN.</div>
      </div>
      <div className="auth-form-side">
        <div className="auth-mobile-brand"><span className="brand-mark">D</span> devstudio<span>.</span></div>
        <div className="auth-form-wrap">
          <div className="auth-welcome"><span className="eyebrow">YOUR CREATIVE WORKSPACE</span><h2>{mode==='login'?'Welcome back':'Create your account'}<span>.</span></h2><p>{mode==='login'?'Sign in to continue building your identity.':'Start bringing your work together in one place.'}</p></div>
          <div className="auth-tabs"><button className={mode==='login'?'selected':''} onClick={()=>{setMode('login');setError('')}} type="button">Sign in</button><button className={mode==='signup'?'selected':''} onClick={()=>{setMode('signup');setError('')}} type="button">Create account</button></div>
          <form onSubmit={submit} className="auth-form">
            {mode==='signup'&&<label>Full name<input value={name} onChange={e=>setName(e.target.value)} placeholder="e.g. Vanshika Sharma" autoComplete="name"/></label>}
            <label>Email address<input type="email" value={email} onChange={e=>setEmail(e.target.value)} placeholder="you@example.com" autoComplete="email"/></label>
            <label>Password<input type="password" value={password} onChange={e=>setPassword(e.target.value)} placeholder="At least 6 characters" autoComplete={mode==='login'?'current-password':'new-password'}/></label>
            {error&&<p className="auth-error" role="alert">{error}</p>}
            <button className="button button-primary auth-submit" type="submit">{mode==='login'?'Enter workspace':'Create my workspace'} <span>→</span></button>
          </form>
          <div className="auth-note"><span>✦</span> Your workspace keeps your profile and drafts saved in this browser.</div>
          <p className="auth-demo-note">Demo authentication · No external account service is connected.</p>
        </div>
      </div>
    </section>
  </main>;
}
