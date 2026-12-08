import React from 'react';
import { render, screen } from '@testing-library/react';
import App from './App';

test('affiche les actions principales', () => {
  render(<App />);

  expect(screen.getByRole('heading', { name: /portail de paiement/i })).toBeInTheDocument();
  expect(
    screen.getByRole('button', { name: /payer maintenant/i })
  ).toBeInTheDocument();
  expect(
    screen.getByRole('button', { name: /vérifier mes informations/i })
  ).toBeInTheDocument();
  expect(
    screen.getByRole('button', { name: /vérifier mon reçu/i })
  ).toBeInTheDocument();
});

