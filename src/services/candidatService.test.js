// services/candidatService.test.js — récupération de la photo d'identité
//
// La photo est une donnée personnelle servie par le backend (Cloudinary
// authentifié). Le client l'obtient en `blob:` avec le jeton d'identité vérifiée.
jest.mock('./api', () => ({ __esModule: true, default: { get: jest.fn() } }));

import api from './api';
import { recupererPhotoCandidat } from './candidatService';

beforeEach(() => {
  api.get.mockReset();
  global.URL.createObjectURL = jest.fn(() => 'blob:photo-identite');
});

test('récupère la photo avec le jeton et renvoie une URL blob', async () => {
  api.get.mockResolvedValue({ data: new Blob(['image'], { type: 'image/jpeg' }) });

  const url = await recupererPhotoCandidat('ESG202610619', 'jeton-verifie');

  expect(api.get).toHaveBeenCalledWith('/candidats/ESG202610619/photo', {
    responseType: 'blob',
    headers: { 'x-verification-token': 'jeton-verifie' },
  });
  expect(url).toBe('blob:photo-identite');
});

test("encode le numéro de dossier dans l'URL", async () => {
  api.get.mockResolvedValue({ data: new Blob(['image'], { type: 'image/jpeg' }) });

  await recupererPhotoCandidat('ESG 2026/10619', 'jeton');

  expect(api.get).toHaveBeenCalledWith(
    '/candidats/ESG%202026%2F10619/photo',
    expect.anything()
  );
});
