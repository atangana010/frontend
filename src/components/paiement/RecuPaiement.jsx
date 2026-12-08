// components/paiement/RecuPaiement.jsx
// Page de confirmation : affiche l'attestation de paiement et permet de la
// télécharger en PDF.
import React, { useRef } from 'react';
import { usePaiement } from '../../contexts/PaiementContext';
import ApercuA4 from '../commun/ApercuA4';
import AttestationPaiement from './AttestationPaiement';

export default function RecuPaiement() {
  const { candidat, transaction, reinitialiser } = usePaiement();
  const apercuRef = useRef(null);

  if (!transaction || !candidat) return null;

  const handleTelecharger = async () => {
    if (!apercuRef.current) return;
    await apercuRef.current.capturer(
      `attestation-${candidat.numeroDossier || 'paiement'}.pdf`
    );
  };

  return (
    <div className="animate-in max-w-full">
      <ApercuA4 ref={apercuRef} titre="Attestation de paiement" className="mb-4">
        <AttestationPaiement candidat={candidat} transaction={transaction} />
      </ApercuA4>

      <div className="no-print flex flex-col sm:flex-row gap-3 justify-center mt-5 max-w-3xl mx-auto">
        <button onClick={handleTelecharger} className="btn-primaire flex-1">
          Télécharger le reçu
        </button>
        <button onClick={reinitialiser} className="btn-secondaire flex-1">
          Retour à l'accueil
        </button>
      </div>
    </div>
  );
}
