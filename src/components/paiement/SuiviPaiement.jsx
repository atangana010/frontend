// components/paiement/SuiviPaiement.jsx
import React, { useEffect, useRef, useCallback } from 'react';
import { usePaiement } from '../../contexts/PaiementContext';
import { verifierStatutPaiement } from '../../services/paiementService';
import Notification from '../commun/Notification';

const INTERVALLE = 10000; // 10 s : respecte la limite Fapshi (6 req/min/transId)
const MAX_TENTATIVES = 30;

const STYLES_OP = { MTN: '#854d0e', Orange: '#9a3412' };

export default function SuiviPaiement() {
  const { transaction, candidat, mettreAJourStatut, reinitialiser } = usePaiement();
  const tentativesRef = useRef(0);
  const intervalRef = useRef(null);

  const verifierStatut = useCallback(async () => {
    if (!transaction?.transactionId) return;
    if (tentativesRef.current >= MAX_TENTATIVES) {
      clearInterval(intervalRef.current);
      return;
    }
    tentativesRef.current += 1;
    try {
      const statut = await verifierStatutPaiement(
        transaction.transactionId,
        transaction.suiviToken
      );
      mettreAJourStatut(statut);
      if (['complete', 'echoue', 'annule'].includes(statut.statut)) {
        clearInterval(intervalRef.current);
      }
    } catch {
      // Erreur réseau ponctuelle : nouvel essai au prochain tick.
    }
  }, [transaction?.transactionId, transaction?.suiviToken, mettreAJourStatut]);

  useEffect(() => {
    if (transaction?.statut === 'en_attente') {
      const timer = setTimeout(verifierStatut, 3000);
      intervalRef.current = setInterval(verifierStatut, INTERVALLE);
      return () => {
        clearTimeout(timer);
        clearInterval(intervalRef.current);
      };
    }
    return undefined;
  }, [verifierStatut, transaction?.statut]);

  if (!transaction) return null;

  const estEnAttente = transaction.statut === 'en_attente';
  const estEchoue = ['echoue', 'annule'].includes(transaction.statut);
  const progression = Math.min((tentativesRef.current / MAX_TENTATIVES) * 100, 95);
  const nomCandidat = transaction.nomCandidat || candidat?.nomComplet || '—';
  const montant = Number(transaction.montant || 100000).toLocaleString('fr-FR');
  const { operateur, codeUSSD } = transaction;

  return (
    <div className="animate-in max-w-lg mx-auto">
      <div className="carte p-5 sm:p-8 text-center">
        <div className="relative inline-flex mb-6">
          {estEnAttente && (
            <div className="absolute inset-0 rounded-full animate-ping"
              style={{ backgroundColor: 'rgba(34,120,56,0.15)' }} />
          )}
          <div className="w-20 h-20 rounded-full flex items-center justify-center relative z-10 border-2"
            style={
              estEnAttente
                ? { backgroundColor: '#dcfce7', borderColor: '#227838' }
                : estEchoue
                ? { backgroundColor: '#fee2e2', borderColor: '#ef4444' }
                : { backgroundColor: '#dcfce7', borderColor: '#22c55e' }
            }>
            {estEnAttente ? (
              <svg className="w-10 h-10 animate-spin" style={{ color: '#227838' }} fill="none" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="3" />
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
              </svg>
            ) : estEchoue ? (
              <svg className="w-10 h-10 text-red-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            ) : (
              <svg className="w-10 h-10" style={{ color: '#166534' }} fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
              </svg>
            )}
          </div>
        </div>

        <h2 className="text-lg sm:text-xl font-bold text-gray-800 mb-2">
          {estEnAttente ? 'En attente de validation' : estEchoue ? 'Paiement échoué' : 'Traitement…'}
        </h2>
        <p className="text-sm text-gray-500 mb-6">
          {estEnAttente
            ? 'Validez la demande sur votre téléphone Mobile Money.'
            : estEchoue
            ? "Le paiement n'a pas pu être effectué."
            : 'Votre paiement est en cours de traitement…'}
        </p>

        {estEnAttente && (
          <div className="mb-6">
            <div className="h-1.5 bg-gray-200 rounded-full overflow-hidden">
              <div className="h-full rounded-full transition-all duration-500"
                style={{ width: `${progression}%`, backgroundColor: '#227838' }} />
            </div>
            <p className="text-xs text-gray-400 mt-2">Vérification automatique</p>
          </div>
        )}

        <div className="rounded-xl p-4 text-left mb-6 space-y-2.5 border"
          style={{ backgroundColor: '#f8faf8', borderColor: '#e5e7eb' }}>
          <div className="flex justify-between gap-3 text-sm">
            <span className="flex-shrink-0 text-gray-500">Candidat</span>
            <span className="min-w-0 break-words text-right text-gray-800 font-medium">{nomCandidat}</span>
          </div>
          <div className="flex justify-between gap-3 text-sm">
            <span className="flex-shrink-0 text-gray-500">Dossier</span>
            <span className="min-w-0 break-all text-right text-gray-700 font-mono">{transaction.numeroDossier}</span>
          </div>
          <div className="flex justify-between gap-3 text-sm">
            <span className="flex-shrink-0 text-gray-500">Téléphone</span>
            <span className="min-w-0 text-right text-gray-700 font-mono">+237 {transaction.telephone}</span>
          </div>
          {operateur && (
            <div className="flex justify-between gap-3 text-sm">
              <span className="flex-shrink-0 text-gray-500">Opérateur</span>
              <span className="font-semibold" style={{ color: STYLES_OP[operateur] || '#227838' }}>
                {operateur}
              </span>
            </div>
          )}
          <div className="flex justify-between gap-3 text-sm">
            <span className="flex-shrink-0 text-gray-500">Montant</span>
            <span className="font-bold font-mono" style={{ color: '#227838' }}>{montant} FCFA</span>
          </div>
          {codeUSSD && (
            <div className="flex justify-between gap-3 text-sm">
              <span className="flex-shrink-0 text-gray-500">Code USSD</span>
              <span className="font-mono font-bold" style={{ color: '#eab308' }}>{codeUSSD}</span>
            </div>
          )}
          <div className="flex justify-between gap-3 text-sm pt-1 border-t border-gray-100">
            <span className="flex-shrink-0 text-gray-500">Référence</span>
            <span className="min-w-0 max-w-[55%] truncate text-right font-mono text-xs text-gray-400">
              {transaction.referenceExterne || '—'}
            </span>
          </div>
        </div>

        {estEnAttente && (
          <Notification
            type="attente"
            message={
              codeUSSD
                ? `Composez ${codeUSSD} ou validez la notification sur votre téléphone.`
                : 'Une notification a été envoyée sur votre téléphone. Saisissez votre code PIN pour valider.'
            }
          />
        )}

        {estEchoue && (
          <div className="space-y-3">
            <Notification
              type="erreur"
              message="Paiement rejeté. Vérifiez votre solde et réessayez."
              duree={5000}
            />
            <button onClick={reinitialiser} className="btn-secondaire w-full">
              Recommencer
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
