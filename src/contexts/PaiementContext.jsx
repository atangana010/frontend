import React, { createContext, useContext, useReducer, useCallback } from 'react';

const PaiementContext = createContext(null);

const etatInitial = {
  candidat: null,
  transaction: null,
  verificationToken: null,
  etape: 'verification',
  chargement: false,
  erreur: null,
};

function paiementReducer(etat, action) {
  switch (action.type) {
    case 'DEBUT_CHARGEMENT':
      return { ...etat, chargement: true, erreur: null };
    case 'FIN_CHARGEMENT':
      return { ...etat, chargement: false };
    case 'DEFINIR_ERREUR':
      return { ...etat, erreur: action.payload, chargement: false };
    case 'EFFACER_ERREUR':
      return { ...etat, erreur: null };
    case 'DEFINIR_VERIFICATION_TOKEN':
      return { ...etat, verificationToken: action.payload };
    case 'DEFINIR_CANDIDAT':
      return {
        ...etat,
        candidat: action.payload.candidat,
        etape: action.payload.allerPaiement ? 'paiement' : etat.etape,
        chargement: false,
        erreur: null,
      };
    case 'PAIEMENT_INITIE':
      return {
        ...etat,
        transaction: action.payload,
        etape: 'suivi',
        chargement: false,
        erreur: null,
      };
    case 'PAIEMENT_COMPLETE':
      return {
        ...etat,
        transaction: { ...etat.transaction, ...action.payload },
        etape: 'confirmation',
        chargement: false,
      };
    case 'STATUT_MIS_A_JOUR':
      if (!etat.transaction) return etat;
      return { ...etat, transaction: { ...etat.transaction, ...action.payload } };
    case 'REINITIALISER':
      return etatInitial;
    case 'CHANGER_ETAPE':
      return { ...etat, etape: action.payload };
    default:
      return etat;
  }
}

export function PaiementProvider({ children }) {
  const [etat, dispatch] = useReducer(paiementReducer, etatInitial);

  const debutChargement = useCallback(() => dispatch({ type: 'DEBUT_CHARGEMENT' }), []);
  const finChargement = useCallback(() => dispatch({ type: 'FIN_CHARGEMENT' }), []);
  const effacerErreur = useCallback(() => dispatch({ type: 'EFFACER_ERREUR' }), []);
  const reinitialiser = useCallback(() => dispatch({ type: 'REINITIALISER' }), []);
  const definirErreur = useCallback(
    (message) => dispatch({ type: 'DEFINIR_ERREUR', payload: message }),
    []
  );
  const changerEtape = useCallback(
    (etape) => dispatch({ type: 'CHANGER_ETAPE', payload: etape }),
    []
  );
  const definirVerificationToken = useCallback(
    (token) => dispatch({ type: 'DEFINIR_VERIFICATION_TOKEN', payload: token }),
    []
  );
  const definirTransaction = useCallback(
    (transaction) => dispatch({ type: 'PAIEMENT_INITIE', payload: transaction }),
    []
  );

  // allerPaiement=false => rester sur la vérification (afficher les infos)
  // allerPaiement=true  => passer à l'étape paiement
  const definirCandidat = useCallback(
    (candidat, _ignore = null, allerPaiement = false) => {
      dispatch({ type: 'DEFINIR_CANDIDAT', payload: { candidat, allerPaiement } });
    },
    []
  );

  const mettreAJourStatut = useCallback((donnees) => {
    if (donnees.statut === 'complete') {
      dispatch({ type: 'PAIEMENT_COMPLETE', payload: donnees });
    } else {
      dispatch({ type: 'STATUT_MIS_A_JOUR', payload: donnees });
    }
  }, []);

  return (
    <PaiementContext.Provider
      value={{
        ...etat,
        debutChargement,
        finChargement,
        definirErreur,
        effacerErreur,
        reinitialiser,
        changerEtape,
        definirCandidat,
        definirVerificationToken,
        definirTransaction,
        mettreAJourStatut,
      }}
    >
      {children}
    </PaiementContext.Provider>
  );
}

export function usePaiement() {
  const ctx = useContext(PaiementContext);
  if (!ctx) throw new Error('usePaiement doit être dans <PaiementProvider>');
  return ctx;
}
