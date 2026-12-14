
import React from 'react';
import { render, screen, fireEvent, act } from '@testing-library/react';
import { StudioProvider, useStudio } from '../context/StudioContext';

function ContextProbe() {
  const {
    profile,
    setProfile,
    forms,
    setForms,
    responses,
    setResponses,
    toast,
    notify,
    authUser,
    login,
    logout
  } = useStudio();

  return (
    <div>
      <p>Profile: {profile.name}</p>
      <p>Forms: {forms.length}</p>
      <p>Responses: {responses.length}</p>
      <p>Toast: {toast}</p>
      <p>User: {authUser ? authUser.name : 'No user'}</p>

      <button onClick={() => setProfile({ ...profile, name: 'Test User' })}>
        Update Profile
      </button>

      <button onClick={() => setForms([{ id: 1, title: 'Feedback' }])}>
        Add Form
      </button>

      <button onClick={() => setResponses([{ id: 1, answer: 'Good' }])}>
        Add Response
      </button>

      <button onClick={() => login({ name: 'Test User', email: 'test@example.com' })}>
        Login
      </button>

      <button onClick={logout}>Logout</button>

      <button onClick={() => notify('Test notification')}>
        Notify
      </button>
    </div>
  );
}

function renderProvider() {
  return render(
    <StudioProvider>
      <ContextProbe />
    </StudioProvider>
  );
}

beforeEach(() => {
  localStorage.clear();
});

afterEach(() => {
  jest.useRealTimers();
  localStorage.clear();
});

// 1. Initial profile
test('Context loads default profile', () => {
  renderProvider();

  expect(screen.getByText('Profile: Alex Morgan')).toBeInTheDocument();
});

// 2. Update profile
test('Context updates profile successfully', () => {
  renderProvider();

  fireEvent.click(screen.getByText('Update Profile'));

  expect(screen.getByText('Profile: Test User')).toBeInTheDocument();
  expect(JSON.parse(localStorage.getItem('ds-profile')).name).toBe('Test User');
});

// 3. Add form
test('Context saves forms', () => {
  renderProvider();

  fireEvent.click(screen.getByText('Add Form'));

  expect(screen.getByText('Forms: 1')).toBeInTheDocument();
  expect(JSON.parse(localStorage.getItem('ds-forms'))).toHaveLength(1);
});

// 4. Add response
test('Context saves responses', () => {
  renderProvider();

  fireEvent.click(screen.getByText('Add Response'));

  expect(screen.getByText('Responses: 1')).toBeInTheDocument();
  expect(JSON.parse(localStorage.getItem('ds-responses'))).toHaveLength(1);
});

// 5. Login
test('Context logs in user and saves session', () => {
  renderProvider();

  fireEvent.click(screen.getByText('Login'));

  expect(screen.getByText('User: Test User')).toBeInTheDocument();
  expect(JSON.parse(localStorage.getItem('ds-session')).email)
    .toBe('test@example.com');
});

// 6. Logout
test('Context logs out user and removes session', () => {
  localStorage.setItem(
    'ds-session',
    JSON.stringify({ name: 'Test User', email: 'test@example.com' })
  );

  renderProvider();

  expect(screen.getByText('User: Test User')).toBeInTheDocument();

  fireEvent.click(screen.getByText('Logout'));

  expect(screen.getByText('User: No user')).toBeInTheDocument();
  expect(localStorage.getItem('ds-session')).toBeNull();
});

// 7. Notification
test('Context displays notification and clears it after timeout', () => {
  jest.useFakeTimers();

  renderProvider();

  fireEvent.click(screen.getByText('Notify'));

  expect(screen.getByText('Toast: Test notification')).toBeInTheDocument();

  act(() => {
    jest.advanceTimersByTime(2600);
  });

  expect(screen.getByText('Toast:')).toBeInTheDocument();
});

// 8. Loads saved profile
test('Context loads existing profile from localStorage', () => {
  localStorage.setItem(
    'ds-profile',
    JSON.stringify({ name: 'Saved User' })
  );

  renderProvider();

  expect(screen.getByText('Profile: Saved User')).toBeInTheDocument();
});

// 9. Handles invalid localStorage JSON
test('Context handles invalid saved JSON safely', () => {
  localStorage.setItem('ds-profile', '{invalid json');
  localStorage.setItem('ds-forms', '{invalid json');
  localStorage.setItem('ds-responses', '{invalid json');
  localStorage.setItem('ds-session', '{invalid json');

  renderProvider();

  expect(screen.getByText('Profile: Alex Morgan')).toBeInTheDocument();
  expect(screen.getByText('Forms: 0')).toBeInTheDocument();
  expect(screen.getByText('Responses: 0')).toBeInTheDocument();
  expect(screen.getByText('User: No user')).toBeInTheDocument();
});

// 10. useStudio outside provider
test('useStudio throws error outside StudioProvider', () => {
  function OutsideComponent() {
    useStudio();
    return <div>Outside</div>;
  }

  expect(() => render(<OutsideComponent />)).toThrow(
    'useStudio must be used inside StudioProvider'
  );
});
