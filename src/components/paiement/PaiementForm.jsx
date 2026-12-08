import React, { useState, useEffect } from 'react';
import { usePaiement } from '../../contexts/PaiementContext';
import { initierPaiement, getOperateurs } from '../../services/paiementService';
import Notification from '../commun/Notification';

const PREFIXES_MTN = ['67', '68', '650', '651', '652', '653', '654'];
const PREFIXES_ORANGE = ['69', '655', '656', '657', '658', '659', '640'];

/**
 * Formate un montant avec séparateur de milliers.
 * `toLocaleString('fr-FR')` utilise une espace fine insécable (U+202F) absente
 * de la police Outfit : le montant s'affiche « 100000 » au lieu de « 100 000 ».
 * On la remplace par une espace insécable standard, toujours rendue.
 */
function formaterMontant(valeur) {
  return Number(valeur || 0)
    .toLocaleString('fr-FR')
    .replace(/\u202f|\u00a0/g, '\u00a0');
}

function detecterOperateur(tel) {
  if (PREFIXES_MTN.some((prefixe) => tel.startsWith(prefixe))) return 'MTN';
  if (PREFIXES_ORANGE.some((prefixe) => tel.startsWith(prefixe))) return 'Orange';
  return null;
}

/* ── Composant réutilisable pour les logos en cercle parfait ── */
function LogoOperateurCirculaire({ code, className = "w-10 h-10" }) {
  const isMTN = code === 'MTN';
  const src = isMTN 
    ? `${process.env.PUBLIC_URL}/operateurs/mtn-mobile-money.webp`
    : `${process.env.PUBLIC_URL}/operateurs/orange-money.png`;
  const alt = isMTN ? 'MTN Mobile Money' : 'Orange Money';
  const hoverColor = isMTN ? 'hover:border-yellow-200' : 'hover:border-orange-200';

  return (
    <div className={`group flex items-center justify-center ${className} rounded-full bg-white border border-gray-100 shadow-sm ${hoverColor} transition-all duration-300 overflow-hidden flex-shrink-0`}>
      <img 
        src={src} 
        alt={alt} 
        className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-300" 
      />
    </div>
  );
}

export default function PaiementForm() {
  const [telephone, setTelephone] = useState('');
  const [erreurLocale, setErreurLocale] = useState(null);
  const [operateurs, setOperateurs] = useState([]);
  const [montant, setMontant] = useState(100000);
  const [devise, setDevise] = useState('XAF');

  const {
    candidat,
    chargement,
    debutChargement,
    finChargement,
    definirTransaction,
    verificationToken,
  } = usePaiement();

  const operateurDetecte = telephone.length >= 2 ? detecterOperateur(telephone) : null;

  useEffect(() => {
    getOperateurs()
      .then(({ operateurs: liste, montant: montantServeur, devise: deviseServeur }) => {
        setOperateurs(liste);
        setMontant(montantServeur);
        setDevise(deviseServeur);
      })
      .catch(() => {
        setOperateurs([
          { code: 'MTN', nom: 'MTN Mobile Money' },
          { code: 'ORANGE', nom: 'Orange Money' },
        ]);
      });
  }, []);

  const handleSoumettre = async (e) => {
    e.preventDefault();
    setErreurLocale(null);

    if (!candidat?.numeroDossier) {
      setErreurLocale("Veuillez d'abord vérifier votre numéro de dossier.");
      return;
    }

    if (!verificationToken) {
      setErreurLocale(
        "Veuillez d'abord vérifier votre identité (nom, prénom, date de naissance) avant de payer."
      );
      return;
    }

    const telNet = telephone.replace(/\s/g, '');
    if (!/^[26][0-9]{8}$/.test(telNet)) {
      setErreurLocale('Numéro invalide — format attendu : 6XXXXXXXX (9 chiffres)');
      return;
    }

    debutChargement();
    try {
      const transaction = await initierPaiement({
        numeroDossier: candidat.numeroDossier,
        telephone: telNet,
        verificationToken,
      });
      definirTransaction(transaction);
    } catch (err) {
      setErreurLocale(err.message || "Erreur lors de l'initiation du paiement");
      finChargement();
    }
  };

  // Calcul des initiales pour l'avatar
  const initiales = candidat?.nomComplet
    ? candidat.nomComplet.split(' ').map((n) => n[0]).slice(0, 2).join('').toUpperCase()
    : '??';

  return (
    <div className="max-w-xl mx-auto px-3 sm:px-4 py-5 sm:py-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
      
      {/* ── BADGE CANDIDAT VÉRIFIÉ ── */}
      {candidat && (
        <div className="bg-gradient-to-r from-emerald-50 to-teal-50 border border-emerald-100 rounded-2xl p-3.5 sm:p-4 flex items-center gap-3 sm:gap-4 mb-5 sm:mb-6 shadow-sm">
          <div className="w-10 h-10 sm:w-12 sm:h-12 bg-emerald-100 text-emerald-700 rounded-full flex items-center justify-center font-bold text-base sm:text-lg flex-shrink-0">
            {initiales}
          </div>
          <div className="flex-1 min-w-0">
            <p className="font-bold text-gray-900 text-sm sm:text-base truncate">{candidat.nomComplet}</p>
            <div className="mt-0.5 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-gray-500 font-mono">
              <span className="whitespace-nowrap bg-white px-2 py-0.5 rounded border border-emerald-100 text-emerald-700 font-semibold">
                {candidat.numeroDossier}
              </span>
              <span className="min-w-0 truncate">{candidat.filiere}</span>
            </div>
          </div>
          <div className="text-emerald-600 flex-shrink-0">
            <svg className="w-5 h-5 sm:w-6 sm:h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
          </div>
        </div>
      )}

      {/* ── CARTE DE PAIEMENT PRINCIPALE ── */}
      <div className="bg-white rounded-2xl shadow-xl shadow-gray-200/50 border border-gray-100 p-4 sm:p-6 md:p-8">
        
        {/* En-tête */}
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between mb-5 sm:mb-6 pb-5 sm:pb-6 border-b border-gray-100">
          <div className="min-w-0">
            <h3 className="font-bold text-lg sm:text-xl text-gray-900">Paiement Mobile</h3>
            <p className="text-sm text-gray-500 mt-1">Règlement sécurisé des frais d'inscription</p>
          </div>
          <div className="flex items-center gap-2 flex-shrink-0">
            <LogoOperateurCirculaire code="MTN" className="w-8 h-8 sm:w-9 sm:h-9" />
            <LogoOperateurCirculaire code="ORANGE" className="w-8 h-8 sm:w-9 sm:h-9" />
          </div>
        </div>

        <form onSubmit={handleSoumettre} className="space-y-5 sm:space-y-6">
          
          {/* Affichage du Montant */}
          <div className="bg-gray-50 border border-gray-100 rounded-2xl p-4 sm:p-5 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p className="text-sm font-medium text-gray-500">Montant à régler</p>
              <p className="text-xs text-gray-400 mt-0.5">Montant fixe et non modifiable</p>
            </div>
            <span className="text-2xl sm:text-3xl font-extrabold text-gray-900 tracking-tight tabular-nums">
              {formaterMontant(montant)} <span className="text-base sm:text-lg text-gray-500 font-medium">{devise}</span>
            </span>
          </div>

          {/* Champ de saisie du téléphone */}
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2 ml-1">
              Numéro de paiement
            </label>
            <div className="relative flex items-center bg-gray-50 border border-gray-200 rounded-xl focus-within:ring-4 focus-within:ring-emerald-500/10 focus-within:border-emerald-500 focus-within:bg-white transition-all duration-200">
              
              {/* Logo dynamique de l'opérateur */}
              <div className={`absolute left-2 sm:left-3 transition-all duration-300 ease-out ${operateurDetecte ? 'opacity-100 translate-x-0' : 'opacity-0 -translate-x-2 pointer-events-none'}`}>
                {operateurDetecte && (
                  <LogoOperateurCirculaire code={operateurDetecte} className="w-7 h-7 sm:w-9 sm:h-9 shadow-sm" />
                )}
              </div>

              {/* Indicatif */}
              <span className={`flex-shrink-0 text-gray-400 font-mono text-xs sm:text-sm border-r border-gray-200 py-3.5 sm:py-4 transition-all duration-300 ${operateurDetecte ? 'pl-10 pr-2 sm:pl-14 sm:pr-3' : 'pl-3 pr-2 sm:pl-4 sm:pr-3'}`}>
                +237
              </span>

              {/* Input */}
              <input
                id="telephone"
                type="tel"
                size={9}
                className="flex-1 w-0 min-w-0 bg-transparent outline-none font-mono text-base sm:text-lg tracking-normal sm:tracking-widest py-3.5 sm:py-4 pr-2 sm:pr-4 text-gray-900 placeholder-gray-400"
                placeholder="6XXXXXXXX"
                value={telephone}
                onChange={(e) => {
                  const val = e.target.value.replace(/[^0-9]/g, '');
                  if (val.length <= 9) {
                    setTelephone(val);
                    setErreurLocale(null);
                  }
                }}
                disabled={chargement}
                maxLength={9}
                inputMode="numeric"
                autoFocus
              />
            </div>
            <p className="text-xs text-gray-500 mt-2 ml-1 flex items-center gap-1">
              <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
              Entrez le numéro qui recevra la demande de paiement (9 chiffres)
            </p>
          </div>

          {/* Indicateurs d'opérateurs en bas du champ */}
          {operateurs.length > 0 && (
            <div className="flex items-center gap-3 pt-2">
              {operateurs.map((op) => {
                const code = (op.code || '').toUpperCase();
                const cle = code === 'ORANGE' ? 'Orange' : code === 'MTN' ? 'MTN' : null;
                const estActif = operateurDetecte === cle;
                
                return (
                  <div
                    key={op.code}
                    className={`transition-all duration-300 cursor-default ${estActif ? 'scale-110' : 'scale-100'}`}
                    style={{
                      opacity: estActif ? 1 : operateurDetecte ? 0.3 : 0.6,
                      filter: estActif || !operateurDetecte ? 'none' : 'grayscale(1)',
                    }}
                    title={op.nom || cle}
                  >
                    <LogoOperateurCirculaire code={op.code} className="w-8 h-8" />
                  </div>
                );
              })}
            </div>
          )}

          {erreurLocale && (
            <Notification
              type="erreur"
              message={erreurLocale}
              onFermer={() => setErreurLocale(null)}
              duree={5000}
            />
          )}

          {/* Étapes simplifiées */}
          <div className="bg-emerald-50/50 border border-emerald-100 rounded-xl p-3.5 sm:p-4">
            <p className="text-xs font-bold uppercase tracking-wider text-emerald-800 mb-3">
              Comment ça fonctionne :
            </p>
            <ul className="space-y-2.5">
              {[
                'Saisissez votre numéro Mobile Money',
                'Cliquez sur "Initier le paiement"',
                'Tapez votre code secret sur votre téléphone',
                'Votre reçu est généré instantanément',
              ].map((etape, i) => (
                <li key={i} className="flex items-start gap-3 text-sm text-gray-600">
                  <span className="mt-0.5 flex-shrink-0 w-5 h-5 bg-emerald-100 text-emerald-700 rounded-full flex items-center justify-center text-xs font-bold">
                    {i + 1}
                  </span>
                  {etape}
                </li>
              ))}
            </ul>
          </div>

          {/* Bouton d'action */}
          <button
            type="submit"
            className="w-full bg-emerald-600 text-white font-bold text-base sm:text-lg py-3.5 sm:py-4 px-4 sm:px-6 rounded-xl shadow-lg shadow-emerald-600/20 hover:bg-emerald-700 hover:shadow-emerald-600/30 active:scale-[0.98] transition-all duration-200 flex items-center justify-center gap-2 disabled:opacity-60 disabled:cursor-not-allowed disabled:active:scale-100"
            disabled={chargement || telephone.length < 9}
          >
            {chargement ? (
              <>
                <svg className="animate-spin h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                </svg>
                Traitement en cours…
              </>
            ) : (
              <>
                <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
                </svg>
                Initier le paiement
              </>
            )}
          </button>
        </form>
      </div>
    </div>
  );
}