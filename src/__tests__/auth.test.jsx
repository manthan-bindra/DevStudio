
import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import Login from '../pages/Login';
import { useStudio } from '../context/StudioContext';

jest.mock('../context/StudioContext', () => ({
  useStudio: jest.fn()
}));

describe('Login and Signup Tests', () => {
  const login = jest.fn();
  const setProfile = jest.fn();

  const profile = {
    name: 'Old Name',
    email: 'old@example.com',
    bio: 'My profile',
    projects: [],
    skills: []
  };

  beforeEach(() => {
    jest.clearAllMocks();

    useStudio.mockReturnValue({
      login,
      profile,
      setProfile
    });
  });

  test('Login page renders correctly', () => {
    render(<Login />);

    expect(
      screen.getByText('Welcome back')
    ).toBeInTheDocument();

    expect(
      screen.getByLabelText('Email address')
    ).toBeInTheDocument();

    expect(
      screen.getByLabelText('Password')
    ).toBeInTheDocument();
  });

  test('Shows error when email and password are empty', () => {
    render(<Login />);

    fireEvent.click(
      screen.getByRole('button', { name: /enter workspace/i })
    );

    expect(
      screen.getByRole('alert')
    ).toHaveTextContent('Please enter your email and password.');

    expect(login).not.toHaveBeenCalled();
  });

  test('Shows error for short password', () => {
    render(<Login />);

    fireEvent.change(screen.getByLabelText('Email address'), {
      target: { value: 'test@example.com' }
    });

    fireEvent.change(screen.getByLabelText('Password'), {
      target: { value: '123' }
    });

    fireEvent.click(
      screen.getByRole('button', { name: /enter workspace/i })
    );

    expect(screen.getByRole('alert')).toHaveTextContent(
      'Password must contain at least 6 characters.'
    );
  });

  test('Successfully logs in using email username', () => {
    render(<Login />);

    fireEvent.change(screen.getByLabelText('Email address'), {
      target: { value: 'test@example.com' }
    });

    fireEvent.change(screen.getByLabelText('Password'), {
      target: { value: '123456' }
    });

    fireEvent.click(
      screen.getByRole('button', { name: /enter workspace/i })
    );

    expect(login).toHaveBeenCalledWith({
      name: 'test',
      email: 'test@example.com'
    });

    expect(setProfile).toHaveBeenCalledWith({ ...profile, name: 'test', email: 'test@example.com', avatarUrl: '' });
  });

  test('Switches to create account mode', () => {
    render(<Login />);

    fireEvent.click(
      screen.getByRole('button', { name: /create account/i })
    );

    expect(
      screen.getByText('Create your account')
    ).toBeInTheDocument();

    expect(
      screen.getByLabelText('Full name')
    ).toBeInTheDocument();
  });

  test('Shows error when signup name is missing', () => {
    render(<Login />);

    fireEvent.click(
      screen.getByRole('button', { name: /create account/i })
    );

    fireEvent.change(screen.getByLabelText('Email address'), {
      target: { value: 'new@example.com' }
    });

    fireEvent.change(screen.getByLabelText('Password'), {
      target: { value: '123456' }
    });

    fireEvent.click(
      screen.getByRole('button', { name: /create my workspace/i })
    );

    expect(screen.getByRole('alert')).toHaveTextContent(
      'Please enter your name.'
    );

    expect(login).not.toHaveBeenCalled();
  });

  test('Successfully creates account and updates profile', () => {
    render(<Login />);

    fireEvent.click(
      screen.getByRole('button', { name: /create account/i })
    );

    fireEvent.change(screen.getByLabelText('Full name'), {
      target: { value: 'Vanshika Sharma' }
    });

    fireEvent.change(screen.getByLabelText('Email address'), {
      target: { value: 'vanshika@example.com' }
    });

    fireEvent.change(screen.getByLabelText('Password'), {
      target: { value: '123456' }
    });

    fireEvent.click(
      screen.getByRole('button', { name: /create my workspace/i })
    );

    expect(setProfile).toHaveBeenCalledWith({
      ...profile,
      name: 'Vanshika Sharma',
      email: 'vanshika@example.com',
      avatarUrl: ''
    });

    expect(login).toHaveBeenCalledWith({
      name: 'Vanshika Sharma',
      email: 'vanshika@example.com'
    });
  });

  test('Switching modes clears the error message', () => {
    render(<Login />);

    fireEvent.click(
      screen.getByRole('button', { name: /enter workspace/i })
    );

    expect(screen.getByRole('alert')).toBeInTheDocument();

    fireEvent.click(
      screen.getByRole('button', { name: /create account/i })
    );

    expect(screen.queryByRole('alert')).not.toBeInTheDocument();
  });
});
