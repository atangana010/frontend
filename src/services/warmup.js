// services/warmup.js — réveil et maintien en éveil du backend
//
// Le backend peut être hébergé sur une plateforme qui met l'instance en veille
// après quelques minutes sans trafic (offre gratuite Render/Railway…). Sans
// cela, le premier utilisateur paie 30 à 60 s de démarrage à froid.
//
// Stratégie :
//   1. au premier chargement de l'application → `GET /health` avec quelques
//      nouvelles tentatives (le temps que l'instance démarre) ;
//   2. tant que l'onglet est ouvert et visible → un ping toutes les 10 minutes
//      pour que l'instance ne se rendorme pas pendant l'affichage du site.

import axios from 'axios';
import { urlRacineBackend } from './api';

const INTERVALLE_MAINTIEN_MS = 10 * 60 * 1000; // 10 minutes
const DELAIS_AVANT_RETENTATIVE_MS = [4000, 8000, 15000];
const TIMEOUT_PING_MS = 30000;

let reveilInitialEffectue = false;
let timerMaintien = null;

function ping() {
  return axios
    .get(`${urlRacineBackend()}/health`, {
      timeout: TIMEOUT_PING_MS,
      headers: { 'Cache-Control': 'no-cache' },
    })
    .then((reponse) => reponse.status === 200)
    .catch(() => false);
}

/**
 * Répète `GET /health` jusqu'à obtenir une réponse (ou épuisement des essais).
 * @returns {Promise<boolean>} true dès que le backend répond
 */
export async function reveillerBackend() {
  for (let essai = 0; essai <= DELAIS_AVANT_RETENTATIVE_MS.length; essai += 1) {
    // eslint-disable-next-line no-await-in-loop
    if (await ping()) return true;
    if (essai < DELAIS_AVANT_RETENTATIVE_MS.length) {
      // eslint-disable-next-line no-await-in-loop
      await new Promise((resolve) => setTimeout(resolve, DELAIS_AVANT_RETENTATIVE_MS[essai]));
    }
  }
  return false;
}

/**
 * Démarre le réveil initial puis le maintien en éveil.
 * @returns {() => void} fonction d'arrêt (nettoyage du minuteur)
 */
export function demarrerMaintienEveil() {
  // Rien à faire dans les tests (Jest) ni côté serveur.
  if (process.env.NODE_ENV === 'test' || typeof window === 'undefined') {
    return () => {};
  }

  if (!reveilInitialEffectue) {
    reveilInitialEffectue = true;
    reveillerBackend();
  }

  if (!timerMaintien) {
    timerMaintien = window.setInterval(() => {
      // On ne « réveille » pas un serveur dont personne ne se sert.
      if (document.visibilityState === 'hidden') return;
      ping();
    }, INTERVALLE_MAINTIEN_MS);
  }

  const surChangementVisibilite = () => {
    if (document.visibilityState === 'visible') ping();
  };
  document.addEventListener('visibilitychange', surChangementVisibilite);

  return () => {
    document.removeEventListener('visibilitychange', surChangementVisibilite);
    if (timerMaintien) {
      window.clearInterval(timerMaintien);
      timerMaintien = null;
    }
  };
}
