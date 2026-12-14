import React from 'react';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
const userEvent = { setup: () => ({ click: element => fireEvent.click(element), type: (element, value) => fireEvent.change(element, { target: { value } }) }) };
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { StudioProvider } from '../context/StudioContext';
import Forms from '../pages/Forms';
import PublicForm from '../pages/PublicForm';

const sampleForm = {
  id: 42,
  title: 'Portfolio feedback',
  type: 'Feedback',
  created: 'Today',
  published: true,
  questions: [
    { id: 'name', label: 'Your name', type: 'short', required: true },
    { id: 'email', label: 'Email address', type: 'email', required: true },
    { id: 'feedback', label: 'What should I improve?', type: 'paragraph', required: true },
  ],
};

beforeEach(() => localStorage.clear());

test('form builder creates a form with preview and respondent links', async () => {
  const user = userEvent.setup();
  render(<MemoryRouter><StudioProvider><Forms/></StudioProvider></MemoryRouter>);
  await user.click(screen.getByRole('button', { name: /create form/i }));
  expect(await screen.findByText('Portfolio feedback')).toBeInTheDocument();
  expect(screen.getByRole('link', { name: 'Preview' })).toHaveAttribute('href', expect.stringMatching(/\/form\/\d+\?preview=1/));
  expect(screen.getByRole('link', { name: 'Open to respond' })).toHaveAttribute('href', expect.stringMatching(/\/form\/\d+/));
});

test('public form renders questions and stores a real response', async () => {
  localStorage.setItem('ds-forms', JSON.stringify([sampleForm]));
  const user = userEvent.setup();
  render(<MemoryRouter initialEntries={['/form/42']}><Routes><Route path="/form/:formId" element={<StudioProvider><PublicForm/></StudioProvider>}/></Routes></MemoryRouter>);
  expect(screen.getByRole('heading', { name: 'Portfolio feedback' })).toBeInTheDocument();
  await user.type(screen.getByLabelText('Your name *'), 'Jamie');
  await user.type(screen.getByLabelText('Email address *'), 'jamie@example.com');
  await user.type(screen.getByLabelText('What should I improve? *'), 'Add more project details.');
  await user.click(screen.getByRole('button', { name: 'Submit response' }));
  await waitFor(() => expect(JSON.parse(localStorage.getItem('ds-responses'))[0].answers).toEqual({ name: 'Jamie', email: 'jamie@example.com', feedback: 'Add more project details.' }));
});

test('form preview route is clearly marked as a preview', () => {
  localStorage.setItem('ds-forms', JSON.stringify([sampleForm]));
  render(<MemoryRouter initialEntries={['/form/42?preview=1']}><Routes><Route path="/form/:formId" element={<StudioProvider><PublicForm/></StudioProvider>}/></Routes></MemoryRouter>);
  expect(screen.getByText(/Preview mode/i)).toBeInTheDocument();
  expect(screen.getByRole('button', { name: '← Back' })).toBeInTheDocument();
  expect(screen.getByRole('button', { name: 'Submit response' })).toBeInTheDocument();
});


test('form delete action removes the form and associated responses', async () => {
  localStorage.setItem('ds-forms', JSON.stringify([sampleForm]));
  localStorage.setItem('ds-responses', JSON.stringify([{ id: 9, formId: 42, formTitle: sampleForm.title, answers: { feedback: 'Nice' } }]));
  window.confirm = jest.fn(() => true);
  render(<MemoryRouter><StudioProvider><Forms/></StudioProvider></MemoryRouter>);
  fireEvent.click(screen.getByRole('button', { name: 'Delete' }));
  // The app intentionally asks for confirmation before deleting a form.
  expect(screen.getByRole('dialog')).toBeInTheDocument();
  fireEvent.click(screen.getByRole('button', { name: 'Delete form' }));
  expect(await screen.findByText('Your forms will live here.')).toBeInTheDocument();
  expect(JSON.parse(localStorage.getItem('ds-forms'))).toEqual([]);
  expect(JSON.parse(localStorage.getItem('ds-responses'))).toEqual([]);
});
