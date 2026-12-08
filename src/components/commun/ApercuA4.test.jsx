// components/commun/ApercuA4.test.jsx
// L'aperçu A4 rend le document deux fois : la version réduite affichée et une
// copie hors écran à l'échelle 1, utilisée pour générer le PDF (html2canvas
// capturerait sinon la réduction → PDF flou).
import React, { createRef } from 'react';
import { render, screen, fireEvent, act } from '@testing-library/react';
import ApercuA4 from './ApercuA4';

beforeAll(() => {
  // jsdom n'implémente pas ResizeObserver
  global.ResizeObserver = class ResizeObserver {
    observe() {}
    unobserve() {}
    disconnect() {}
  };
});

test('affiche l’aperçu et une copie de capture hors écran', () => {
  const ref = createRef();
  render(
    <ApercuA4 ref={ref} titre="Fiche d'étudiant">
      Contenu du document
    </ApercuA4>
  );

  // Une copie visible + une copie hors écran (capture PDF)
  const occurrences = screen.getAllByText('Contenu du document');
  expect(occurrences).toHaveLength(2);
  expect(occurrences[1].closest('.a4-capture')).not.toBeNull();
});

test('expose les méthodes capturer() et agrandir()', () => {
  const ref = createRef();
  render(<ApercuA4 ref={ref}>Contenu</ApercuA4>);

  expect(typeof ref.current.capturer).toBe('function');
  expect(typeof ref.current.agrandir).toBe('function');
});

test('agrandir ouvre le document en plein écran puis « Fermer » le referme', async () => {
  const ref = createRef();
  render(<ApercuA4 ref={ref} titre="Attestation">Contenu</ApercuA4>);

  await act(async () => {
    ref.current.agrandir();
  });

  const dialogue = screen.getByRole('dialog');
  expect(dialogue).toHaveAttribute('aria-modal', 'true');
  expect(screen.getByText('Attestation')).toBeInTheDocument();

  fireEvent.click(screen.getByText('Fermer'));

  expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
});
