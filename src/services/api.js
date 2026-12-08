// services/api.js — Client HTTP vers le backend
import axios from 'axios';

const HOTES_LOCAUX = /^(localhost|127(\.\d+){3}|0\.0\.0\.0|\[::1\])$/i;

function estUrlLocale(url) {
  try {
    return HOTES_LOCAUX.test(new URL(url, 'http://localhost').hostname);
  } catch {
    return false;
  }
}

function pageServieEnLocal() {
  if (typeof window === 'undefined') return true;
  return HOTES_LOCAUX.test(window.location.hostname);
}

/**
 * Résout l'URL de l'API.
 *
 * Piège corrigé : une variable définie dans `.env` s'applique à TOUS les builds.
 * Un build de production qui héritait de `http://localhost:3001/api` appelait
 * le poste du développeur → « Impossible de contacter le serveur » chez tous
 * les utilisateurs. Les URL locales ne sont donc acceptées que si la page est
 * elle-même servie en local.
 */
function resoudreApiUrl() {
  const valeur = String(process.env.REACT_APP_API_URL || '')
    .trim()
    .replace(/\/+$/, '');

  // 1) URL explicite et distante : on la garde telle quelle.
  if (valeur && !estUrlLocale(valeur)) return valeur;

  // 2) URL locale ET page servie en local (`npm start`) : cas normal en dev.
  if (valeur && pageServieEnLocal()) return valeur;

  // 3) Sinon : API exposée en `/api` sur la même origine (reverse proxy Nginx).
  if (valeur) {
    // eslint-disable-next-line no-console
    console.warn(
      `[api] REACT_APP_API_URL="${valeur}" est une adresse locale : elle ne peut ` +
        'pas fonctionner en production. Repli sur « /api » (même origine). ' +
        'Définissez la vraie URL du backend dans .env.production.'
    );
  }
  return '/api';
}

const apiUrl = resoudreApiUrl();

/**
 * URL absolue de la racine du backend (sans le suffixe `/api`).
 * Sert au « réveil » du serveur (`GET /health`), qui n'est pas sous `/api`.
 */
export function urlRacineBackend() {
  const base = String(apiUrl).replace(/\/+$/, '');
  let absolue;
  if (/^https?:\/\//i.test(base)) {
    absolue = base;
  } else if (typeof window !== 'undefined') {
    absolue = `${window.location.origin}${base.startsWith('/') ? '' : '/'}${base}`;
  } else {
    absolue = base;
  }
  return absolue.replace(/\/api$/i, '');
}

const api = axios.create({
  baseURL: apiUrl,
  timeout: 35000, // 35s — légèrement supérieur au timeout backend (30s)
  headers: { 'Content-Type': 'application/json' },
});

// Intercepteur réponse — normalise les erreurs
api.interceptors.response.use(
  (reponse) => reponse,
  (erreur) => {
    // Erreur réseau (backend éteint, CORS, timeout, URL d'API invalide)
    if (!erreur.response) {
      // eslint-disable-next-line no-console
      console.error('[api] Requête échouée vers', apiUrl, '—', erreur.message);
      const msg = erreur.code === 'ECONNABORTED'
        ? 'Le serveur met trop de temps à répondre. Réessayez.'
        : 'Impossible de contacter le serveur. Vérifiez votre connexion.';
      return Promise.reject(new Error(msg));
    }

    // Erreur HTTP avec message du backend
    const message =
      erreur.response.data?.message ||
      erreur.response.data?.erreur ||
      `Erreur serveur (${erreur.response.status})`;

    return Promise.reject(new Error(message));
  }
);

export default api;