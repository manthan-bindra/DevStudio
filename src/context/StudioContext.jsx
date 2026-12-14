import React, { createContext, useContext, useCallback, useEffect, useMemo, useState } from 'react';

const StudioContext = createContext(null);
const initialProfile = { name: 'Alex Morgan', headline: 'Frontend Developer & Creative Builder', email: 'alex@example.com', phone: '', experience: '', location: 'Chandigarh, India', avatarUrl: '', bio: 'I turn thoughtful ideas into useful digital experiences. I enjoy building accessible interfaces, exploring new technologies and learning by shipping projects.', skills: ['React', 'JavaScript', 'CSS', 'UI Design'], education: 'B.Tech Computer Science', projects: [{ id: 1, name: 'TaskFlow', description: 'A focused task management experience with filters and progress views.', tech: 'React, CSS', link: 'https://github.com' }, { id: 2, name: 'Campus Connect', description: 'A student community concept for sharing events and resources.', tech: 'JavaScript, HTML, CSS', link: 'https://github.com' }] };
export function StudioProvider({ children }) {
  const [profile, setProfile] = useState(() => { try { return JSON.parse(localStorage.getItem('ds-profile')) || initialProfile; } catch { return initialProfile; } });
  const [forms, setForms] = useState(() => { try { return JSON.parse(localStorage.getItem('ds-forms')) || []; } catch { return []; } });
  const [responses, setResponses] = useState(() => { try { return JSON.parse(localStorage.getItem('ds-responses')) || []; } catch { return []; } });
  const [toast, setToast] = useState('');
  const [authUser, setAuthUser] = useState(() => { try { return JSON.parse(localStorage.getItem('ds-session')) || null; } catch { return null; } });
  const login = useCallback((user) => { setAuthUser(user); localStorage.setItem('ds-session', JSON.stringify(user)); }, []);
  const logout = useCallback(() => { setAuthUser(null); localStorage.removeItem('ds-session'); }, []);
  useEffect(() => { localStorage.setItem('ds-profile', JSON.stringify(profile)); }, [profile]);
  useEffect(() => { localStorage.setItem('ds-forms', JSON.stringify(forms)); }, [forms]);
  useEffect(() => { localStorage.setItem('ds-responses', JSON.stringify(responses)); }, [responses]);
  const notify = useCallback(message => { setToast(message); window.setTimeout(() => setToast(''), 2600); }, []);
  const value = useMemo(() => ({ profile, setProfile, forms, setForms, responses, setResponses, toast, notify, authUser, login, logout }), [profile, forms, responses, toast, authUser, login, logout, notify]);
  return <StudioContext.Provider value={value}>{children}</StudioContext.Provider>;
}
export const useStudio = () => { const context = useContext(StudioContext); if (!context) throw new Error('useStudio must be used inside StudioProvider'); return context; };
