// hooks/useVerification.js
import { useCallback, useEffect, useRef } from 'react';
import { usePaiement } from '../contexts/PaiementContext';
import {
  rechercherCandidat,
  rechercherParIdentite as rechercherParIdentiteService,
  rechercherRecu as rechercherRecuService,
  recupererPhotoCandidat,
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

  // ── Photo d'identité (Cloudinary, servie par le backend) ────────────────────
  // L'image est exposée via une URL `blob:` : on la révoque dès qu'elle n'est
  // plus affichée pour ne pas conserver la photo en mémoire.
  const photoUrlRef = useRef(null);
  // Incrémenté à chaque recherche : une photo arrivée en retard (recherche
  // précédente) est ignorée au lieu d'écraser la fiche affichée.
  const generationRef = useRef(0);

  const libererPhoto = useCallback(() => {
    if (photoUrlRef.current) {
      URL.revokeObjectURL(photoUrlRef.current);
      photoUrlRef.current = null;
    }
  }, []);

  useEffect(() => libererPhoto, [libererPhoto]);

  const chargerPhoto = useCallback(
    (candidatTrouve, verificationToken, generation) => {
      libererPhoto();

      if (
        !candidatTrouve?.photoDisponible ||
        !candidatTrouve?.numeroDossier ||
        !verificationToken
      ) {
        return;
      }

      // Chargement en arrière-plan : la fiche s'affiche tout de suite avec les
      // initiales, puis la photo remplace le placeholder dès réception.
      recupererPhotoCandidat(candidatTrouve.numeroDossier, verificationToken)
        .then((url) => {
          if (generation !== generationRef.current) {
            // Une autre recherche a démarré entre-temps : on jette l'image.
            URL.revokeObjectURL(url);
            return;
          }
          photoUrlRef.current = url;
          definirCandidat({ ...candidatTrouve, photo: url }, null, false);
        })
        .catch(() => {
          // Photo indisponible (délai, Cloudinary, jeton expiré) : la fiche
          // garde les initiales du candidat.
        });
    },
    [definirCandidat, libererPhoto]
  );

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
        // POST /paiements/initier (anti-usurpation de dossier) et par la
        // récupération de la photo d'identité.
        const verificationToken = donnees.verificationToken || null;
        definirVerificationToken(verificationToken);

        // Photo d'identité (Cloudinary) : chargée après vérification de
        // l'identité, sans bloquer l'affichage de la fiche.
        definirCandidat(donnees.candidat, null, false);

        const generation = (generationRef.current += 1);
        chargerPhoto(donnees.candidat, verificationToken, generation);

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
      chargerPhoto,
    ]
  );

  const rechercherRecu = useCallback(
    async (numeroDossier) => {
      effacerErreur();
      debutChargement();

      try {
        // Le reçu public n'expose pas la photo : on libère celle du parcours
        // précédent si besoin.
        libererPhoto();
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
    [debutChargement, finChargement, definirErreur, definirCandidat, effacerErreur, libererPhoto]
  );

  const passerAuPaiement = useCallback(() => {
    changerEtape('paiement');
  }, [changerEtape]);

  const reinitialiserRecherche = useCallback(() => {
    libererPhoto();
    reinitialiser();
  }, [libererPhoto, reinitialiser]);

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
