// hooks/useVerification.js
import { useCallback } from 'react';
import { usePaiement } from '../contexts/PaiementContext';
import {
  rechercherCandidat,
  rechercherParIdentite as rechercherParIdentiteService,
  rechercherRecu as rechercherRecuService,
} from '../services/candidatService';

export function useVerification() {
  const {
    chargement,
    erreur,
    candidat,
    debutChargement,
    finChargement,
    definirErreur,
    definirCandidat,
    definirVerificationToken,
    effacerErreur,
    reinitialiser,
    changerEtape,
  } = usePaiement();

  const rechercherParNumero = useCallback(
    async (numeroDossier) => {
      effacerErreur();
      debutChargement();

      try {
        const trouve = await rechercherCandidat(numeroDossier);

        if (!trouve) {
          definirErreur(
            `Aucun candidat trouvé avec le numéro de dossier « ${numeroDossier} ».`
          );
          return false;
        }

        // false = rester sur la page de vérification pour afficher les infos
        definirCandidat(trouve, null, false);
        return true;
      } catch (err) {
        definirErreur(err.message || 'Erreur lors de la vérification du numéro de dossier');
        return false;
      } finally {
        finChargement();
      }
    },
    [debutChargement, finChargement, definirErreur, definirCandidat, effacerErreur]
  );

  const rechercherParIdentite = useCallback(
    async (identite) => {
      effacerErreur();
      debutChargement();

      try {
        const donnees = await rechercherParIdentiteService(identite);
        // Jeton court délivré après vérification d'identité : il est exigé par
        // POST /paiements/initier (anti-usurpation de dossier).
        definirVerificationToken(donnees.verificationToken || null);
        definirCandidat(donnees.candidat, null, false);
        return donnees;
      } catch (err) {
        definirErreur(err.message || 'Erreur lors de la recherche par identité');
        return null;
      } finally {
        finChargement();
      }
    },
    [
      debutChargement,
      finChargement,
      definirErreur,
      definirCandidat,
      definirVerificationToken,
      effacerErreur,
    ]
  );

  const rechercherRecu = useCallback(
    async (numeroDossier) => {
      effacerErreur();
      debutChargement();

      try {
        const donnees = await rechercherRecuService(numeroDossier);
        definirCandidat(donnees.candidat, null, false);
        return { ok: true, donnees };
      } catch (err) {
        const message = err.message || 'Erreur lors de la recherche du reçu';
        definirErreur(message);
        return { ok: false, message };
      } finally {
        finChargement();
      }
    },
    [debutChargement, finChargement, definirErreur, definirCandidat, effacerErreur]
  );

  const passerAuPaiement = useCallback(() => {
    changerEtape('paiement');
  }, [changerEtape]);

  const reinitialiserRecherche = useCallback(() => {
    reinitialiser();
  }, [reinitialiser]);

  return {
    chargement,
    erreur,
    candidat,
    rechercherParNumero,
    rechercherParIdentite,
    rechercherRecu,
    passerAuPaiement,
    reinitialiserRecherche,
  };
}
