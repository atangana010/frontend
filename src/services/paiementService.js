// services/paiementService.js — appels vers le backend paiement
import api from './api';

/**
 * Opérateurs Mobile Money + montant configuré côté serveur.
 */
export async function getOperateurs() {
  const { data } = await api.get('/paiements/operateurs');
  return {
    operateurs: data.donnees || [],
    montant: Number(data.montant) || 100000,
    devise: data.devise || 'XAF',
  };
}

/**
 * Initier un paiement. Le backend dérive le nom et la filière depuis la base ;
 * le frontend n'envoie que le numéro de dossier et le téléphone.
 * `verificationToken` atteste que l'identité a été vérifiée (obligatoire).
 */
export async function initierPaiement({ numeroDossier, telephone, verificationToken }) {
  const { data } = await api.post(
    '/paiements/initier',
    { numeroDossier, telephone },
    {
      headers: verificationToken
        ? { 'x-verification-token': verificationToken }
        : undefined,
    }
  );
  return data.donnees;
}

/**
 * Vérifier le statut (polling). Le jeton de suivi protège l'accès à la transaction.
 */
export async function verifierStatutPaiement(transactionId, suiviToken) {
  const { data } = await api.get(`/paiements/statut/${transactionId}`, {
    headers: suiviToken ? { 'x-suivi-token': suiviToken } : undefined,
  });
  return data.donnees;
}

/**
 * Détails complets d'une transaction (reçu).
 */
export async function getTransaction(transactionId, suiviToken) {
  const { data } = await api.get(`/paiements/${transactionId}`, {
    headers: suiviToken ? { 'x-suivi-token': suiviToken } : undefined,
  });
  return data.donnees;
}
