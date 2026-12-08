// components/commun/SelecteurDate.test.jsx
// Vérifie le sélecteur de date (jour / mois / année) qui remplace l'input natif
// `type="date"` : largeur maîtrisée sur mobile et valeur ISO pour l'API.
import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import SelecteurDate, { composerDate, joursDansLeMois } from './SelecteurDate';

test('affiche les trois listes avec leur libellé par défaut', () => {
  render(<SelecteurDate value="" onChange={() => {}} />);

  expect(screen.getByLabelText('Jour')).toBeInTheDocument();
  expect(screen.getByLabelText('Mois')).toBeInTheDocument();
  expect(screen.getByLabelText('Année')).toBeInTheDocument();
  expect(screen.getByLabelText('Jour').value).toBe('');
  expect(screen.getByLabelText('Mois').value).toBe('');
  expect(screen.getByLabelText('Année').value).toBe('');
});

test('pré-remplit les listes à partir d’une date ISO', () => {
  render(<SelecteurDate value="1999-12-31" onChange={() => {}} />);

  expect(screen.getByLabelText('Jour').value).toBe('31');
  expect(screen.getByLabelText('Mois').value).toBe('12');
  expect(screen.getByLabelText('Année').value).toBe('1999');
});

test('émet une date ISO quand les trois parties sont renseignées', () => {
  const onChange = jest.fn();
  render(<SelecteurDate value="" onChange={onChange} />);

  fireEvent.change(screen.getByLabelText('Jour'), { target: { value: '12' } });
  fireEvent.change(screen.getByLabelText('Mois'), { target: { value: '3' } });
  fireEvent.change(screen.getByLabelText('Année'), { target: { value: '2001' } });

  expect(onChange).toHaveBeenLastCalledWith('2001-03-12');
});

test('n’émet rien tant que la date est incomplète', () => {
  const onChange = jest.fn();
  render(<SelecteurDate value="" onChange={onChange} />);

  fireEvent.change(screen.getByLabelText('Jour'), { target: { value: '5' } });

  expect(onChange).toHaveBeenLastCalledWith('');
});

test('le nombre de jours suit le mois et l’année choisis', () => {
  const { rerender } = render(<SelecteurDate value="2001-02-28" onChange={() => {}} />);
  // Février 2001 : 28 jours (+ l'option « Jour »)
  expect(screen.getByLabelText('Jour').options.length).toBe(28 + 1);

  rerender(<SelecteurDate value="2004-02-29" onChange={() => {}} />);
  // Février 2004 (bissextile) : 29 jours
  expect(screen.getByLabelText('Jour').options.length).toBe(29 + 1);
});

test('ramène le jour au dernier jour du mois sélectionné', () => {
  const onChange = jest.fn();
  render(<SelecteurDate value="2001-01-31" onChange={onChange} />);

  fireEvent.change(screen.getByLabelText('Mois'), { target: { value: '2' } });

  expect(screen.getByLabelText('Jour').value).toBe('28');
  expect(onChange).toHaveBeenLastCalledWith('2001-02-28');
});

test('utilitaires de date', () => {
  expect(joursDansLeMois(2, 2024)).toBe(29);
  expect(joursDansLeMois(2, 2023)).toBe(28);
  expect(joursDansLeMois(4, 2024)).toBe(30);
  expect(joursDansLeMois(1, 2024)).toBe(31);
  expect(composerDate('5', '3', '2001')).toBe('2001-03-05');
  expect(composerDate('5', '', '2001')).toBe('');
});
