import React from 'react';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { StudioProvider } from '../context/StudioContext';
import { AvatarControl } from '../components/Layout';

test('uploading a profile photo updates every shared avatar', async () => {
  localStorage.clear();
  render(<StudioProvider><><AvatarControl/><AvatarControl className="small"/></></StudioProvider>);
  const photo = new File(['small image data'], 'profile.png', { type: 'image/png' });
  fireEvent.change(screen.getAllByLabelText('Upload profile photo')[0], { target: { files: [photo] } });
  const images = await screen.findAllByAltText('Profile');
  expect(images).toHaveLength(2);
  await waitFor(() => expect(JSON.parse(localStorage.getItem('ds-profile')).avatarUrl).toMatch(/^data:image\/png;base64,/));
});
