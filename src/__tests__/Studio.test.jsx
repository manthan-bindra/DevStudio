
import React from 'react';
import {
  render,
  screen,
  fireEvent,
  waitFor
} from '@testing-library/react';

import { MemoryRouter } from 'react-router-dom';
import {
  StudioProvider,
  useStudio
} from '../context/StudioContext';

import Dashboard from '../pages/Dashboard';
import Identity from '../pages/Identity';
import Forms from '../pages/Forms';
import Resume from '../pages/Resume';
import Portfolio from '../pages/Portfolio';
import Github from '../pages/Github';

function Wrapper({ children }) {
  return (
    <MemoryRouter>
      <StudioProvider>
        {children}
      </StudioProvider>
    </MemoryRouter>
  );
}

function ProfileProbe() {
  const { profile } = useStudio();

  return <div>{profile.name}</div>;
}

function ProjectsProbe() {
  const { profile } = useStudio();

  return (
    <div>
      {profile.projects.map(project => (
        <span key={project.id}>
          {project.name}
        </span>
      ))}
    </div>
  );
}

beforeEach(() => {
  global.fetch = jest.fn();
});

afterEach(() => {
  jest.clearAllMocks();
});


// 1. Dashboard Test
test('Dashboard renders all studio sections', () => {
  render(
    <Wrapper>
      <Dashboard />
    </Wrapper>
  );

  expect(screen.getByText(/Resume Studio/i)).toBeInTheDocument();
  expect(screen.getByText(/Portfolio Studio/i)).toBeInTheDocument();
  expect(screen.getByText(/Form Studio/i)).toBeInTheDocument();
});


// 2. Identity Test
test('Identity editor updates shared profile', () => {
  render(
    <Wrapper>
      <Identity />
      <ProfileProbe />
    </Wrapper>
  );

  const nameInput = screen.getByDisplayValue(/Alex Morgan/i);

  fireEvent.change(nameInput, {
    target: { value: 'Test User' }
  });

  expect(screen.getByText('Test User')).toBeInTheDocument();
});


// 3. Forms Test
test('Form Builder creates a feedback form', () => {
  render(
    <Wrapper>
      <Forms />
    </Wrapper>
  );

  expect(screen.getByText(/Form Studio/i)).toBeInTheDocument();
});


// 4. Resume Test

test('Resume preview updates when summary changes', () => {
  const { container } = render(
    <Wrapper>
      <Resume />
    </Wrapper>
  );

  const summaryInput = screen.getByDisplayValue(
    /I turn thoughtful ideas into useful digital experiences/i
  );

  fireEvent.change(summaryInput, {
    target: {
      value: 'I build accessible web experiences.'
    }
  });

  const preview = container.querySelector('.resume-paper');

  expect(preview).toHaveTextContent(
    'I build accessible web experiences.'
  );
});


// 5. Portfolio Preview Test
test('Portfolio displays profile and projects', () => {
  render(
    <Wrapper>
      <Portfolio />
    </Wrapper>
  );

  expect(
    screen.getAllByText(/TaskFlow/i).length
  ).toBeGreaterThan(0);

  expect(
    screen.getAllByText(/Campus Connect/i).length
  ).toBeGreaterThan(0);
});


// 6. Portfolio Theme Test
test('Portfolio theme changes from dark to light', () => {
  const { container } = render(
    <Wrapper>
      <Portfolio />
    </Wrapper>
  );

  expect(
    container.querySelector('.portfolio-dark')
  ).toBeInTheDocument();

  fireEvent.click(screen.getByRole('tab', {
    name: /Light/i
  }));

  expect(
    container.querySelector('.portfolio-light')
  ).toBeInTheDocument();
});


// 7. Portfolio Contact Test
test('Portfolio contact section can be hidden and shown', () => {
  render(
    <Wrapper>
      <Portfolio />
    </Wrapper>
  );

  expect(
    screen.getByText(/HAVE A PROJECT IN MIND/i)
  ).toBeInTheDocument();

  fireEvent.click(
    screen.getByRole('checkbox', {
      name: /Show contact section/i
    })
  );

  expect(
    screen.queryByText(/HAVE A PROJECT IN MIND/i)
  ).not.toBeInTheDocument();
});


// 8. GitHub Empty Username Test
test('GitHub shows validation for empty username', () => {
  render(
    <Wrapper>
      <Github />
    </Wrapper>
  );

  fireEvent.click(
    screen.getByRole('button', {
      name: /Connect/i
    })
  );

  expect(
    screen.getByText(/Enter a GitHub username/i)
  ).toBeInTheDocument();

  expect(global.fetch).not.toHaveBeenCalled();
});


// 9. GitHub Successful Connection Test
test('GitHub fetches public profile and repositories', async () => {
  global.fetch
    .mockResolvedValueOnce({
      ok: true,
      json: async () => ({
        login: 'testuser',
        name: 'Test User',
        bio: 'Frontend Developer',
        location: 'India',
        public_repos: 2,
        avatar_url: 'avatar.png',
        html_url: 'https://github.com/testuser'
      })
    })
    .mockResolvedValueOnce({
      ok: true,
      json: async () => ([
        {
          id: 1,
          name: 'Portfolio',
          description: 'My portfolio',
          language: 'JavaScript',
          html_url: 'https://github.com/testuser/portfolio',
          stargazers_count: 5,
          forks_count: 2
        }
      ])
    });

  render(
    <Wrapper>
      <Github />
    </Wrapper>
  );

  fireEvent.change(
    screen.getByLabelText(/GitHub username/i),
    {
      target: { value: 'testuser' }
    }
  );

  fireEvent.click(
    screen.getByRole('button', {
      name: /Connect/i
    })
  );

  expect(
    await screen.findByText('Test User')
  ).toBeInTheDocument();

  expect(
    screen.getByText('Portfolio')
  ).toBeInTheDocument();

  expect(global.fetch).toHaveBeenCalledTimes(2);
});


// 10. GitHub Invalid Username Test
test('GitHub displays an error for an invalid username', async () => {
  global.fetch
    .mockResolvedValueOnce({
      ok: false,
      status: 404
    });

  render(
    <Wrapper>
      <Github />
    </Wrapper>
  );

  fireEvent.change(
    screen.getByLabelText(/GitHub username/i),
    {
      target: { value: 'invaliduser123' }
    }
  );

  fireEvent.click(
    screen.getByRole('button', {
      name: /Connect/i
    })
  );

  expect(
    await screen.findByText(/We could not find that public GitHub profile/i)
  ).toBeInTheDocument();
});


// 11. GitHub Repository Add Test
test('GitHub repository can be added to DevStudio project library', async () => {
  global.fetch
    .mockResolvedValueOnce({
      ok: true,
      json: async () => ({
        login: 'testuser',
        name: 'Test User',
        bio: 'Developer',
        location: 'India',
        public_repos: 1,
        avatar_url: 'avatar.png',
        html_url: 'https://github.com/testuser'
      })
    })
    .mockResolvedValueOnce({
      ok: true,
      json: async () => ([
        {
          id: 101,
          name: 'GitHub Portfolio',
          description: 'A portfolio project',
          language: 'JavaScript',
          html_url: 'https://github.com/testuser/portfolio',
          stargazers_count: 3,
          forks_count: 1
        }
      ])
    });

  render(
    <Wrapper>
      <Github />
      <ProjectsProbe />
    </Wrapper>
  );

  fireEvent.change(
    screen.getByLabelText(/GitHub username/i),
    {
      target: { value: 'testuser' }
    }
  );

  fireEvent.click(
    screen.getByRole('button', {
      name: /Connect/i
    })
  );

  const addButton = await screen.findByRole('button', {
    name: /Add to DevStudio/i
  });

  fireEvent.click(addButton);

  await waitFor(() => {
    expect(
      screen.getAllByText('GitHub Portfolio').length
    ).toBe(2);
  });
});
