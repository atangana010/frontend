// components/paiement/RecuPaiement.jsx
// Page de confirmation : affiche l'attestation de paiement et permet de la
// télécharger en PDF.
import React, { useRef } from 'react';
import { usePaiement } from '../../contexts/PaiementContext';
import AttestationPaiement from './AttestationPaiement';
import { telechargerElementEnPdf } from '../../services/pdfService';

export default function RecuPaiement() {
  const { candidat, transaction, reinitialiser } = usePaiement();
  const attestationRef = useRef(null);

  if (!transaction || !candidat) return null;

  const handleTelecharger = () => {
    telechargerElementEnPdf(
      attestationRef.current,
      `attestation-${candidat.numeroDossier || 'paiement'}.pdf`
    );
  };

  return (
    <div className="animate-in max-w-full">
      <div className="a4-wrapper overflow-x-auto pb-4">
        <AttestationPaiement
          ref={attestationRef}
          candidat={candidat}
          transaction={transaction}
        />
      </div>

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
