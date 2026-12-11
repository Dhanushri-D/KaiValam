import React from 'react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import i18n from '../i18n';
import { ExhibitionsPage } from '../pages/ExhibitionsPage';

vi.mock('../context/ErpContext', () => ({
  useErp: () => ({
    state: { exhibitions: [], stallApplications: [] },
    sellers: [],
    openStorefront: vi.fn(),
    createExhibition: vi.fn(),
    setArtisanNav: vi.fn(),
  }),
}));

function LanguageControls() {
  return (
    <div>
      <button type="button" onClick={() => i18n.changeLanguage('en')}>English</button>
      <button type="button" onClick={() => i18n.changeLanguage('ta')}>தமிழ்</button>
    </div>
  );
}

describe('Exhibitions page localization', () => {
  afterEach(async () => {
    await i18n.changeLanguage('en');
  });

  it('updates exhibition page text when the selected language changes', async () => {
    await i18n.changeLanguage('en');
    render(
      <MemoryRouter>
        <LanguageControls />
        <ExhibitionsPage />
      </MemoryRouter>
    );

    expect(screen.getByText('Upcoming Craft Exhibitions (0)')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'தமிழ்' }));

    await waitFor(() => {
      expect(screen.getByText('வரவிருக்கும் கைவினைக் கண்காட்சிகள் (0)')).toBeInTheDocument();
    });
  });
});
