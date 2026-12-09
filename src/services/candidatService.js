// services/candidatService.js — appels backend (aucun accès direct Supabase)
import api from './api';

/**
 * Rechercher un candidat par son numéro de dossier.
 * @returns {Object|null} DTO candidat
 */
export async function rechercherCandidat(numeroDossier) {
  const { data } = await api.get(`/candidats/${encodeURIComponent(numeroDossier)}`);
  return data.donnees;
}

/**
 * Vérifier l'état de paiement d'un candidat.
 * @returns {Object} { dejaPaye, paiementEnCours, ... }
 */
export async function getStatutCandidat(numeroDossier) {
  const { data } = await api.get(`/candidats/${encodeURIComponent(numeroDossier)}/paiement`);
  return data.donnees;
}

/**
 * Recherche par identité (parcours « Payer maintenant »).
 * @returns {{ candidat: Object, paiement: Object }}
 */
export async function rechercherParIdentite({ nom, prenom, dateNaissance, nationalite }) {
  const { data } = await api.post('/candidats/rechercher-identite', {
    nom,
    prenom,
    dateNaissance,
    nationalite,
  });
  return data.donnees;
}

/**
 * Photo d'identité du candidat (servie par le backend depuis Cloudinary).
 *
 * La photo est une donnée personnelle : le backend exige le jeton d'identité
 * vérifiée délivré par `rechercherParIdentite`. On récupère les octets avec ce
 * jeton puis on les expose via une URL `blob:` locale — utilisable dans une
 * balise <img> et capturable par html2canvas (même origine).
 *
 * @returns {Promise<string>} URL `blob:` à révoquer avec URL.revokeObjectURL
 */
export async function recupererPhotoCandidat(numeroDossier, verificationToken) {
  const { data } = await api.get(
    `/candidats/${encodeURIComponent(numeroDossier)}/photo`,
    {
      responseType: 'blob',
      headers: { 'x-verification-token': verificationToken },
    }
  );
  return URL.createObjectURL(data);
}

/**
 * Recherche d'un reçu de paiement (parcours « Rechercher un reçu »).
 * @returns {{ candidat: Object, transaction: Object }}
 */
export async function rechercherRecu(numeroDossier) {
  const { data } = await api.get(`/candidats/${encodeURIComponent(numeroDossier)}/recu`);
  return data.donnees;
}
