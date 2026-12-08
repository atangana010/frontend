import React, { useState, useRef } from 'react';
import { useVerification } from '../../hooks/useVerification';
import Notification from '../commun/Notification';
import FicheCandidatA4 from './FicheCandidatA4';
import AttestationPaiement from '../paiement/AttestationPaiement';
import { telechargerElementEnPdf } from '../../services/pdfService';

const IDENTITE_INITIALE = {
  nom: '',
  prenom: '',
  dateNaissance: '',
  nationalite: 'Camerounais(e)',
};

/* ── Icônes SVG optimisées et cohérentes ── */
const IconeUser = ({ className = "w-5 h-5" }) => (
  <svg className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
    <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 6a3.75 3.75 0 11-7.5 0 3.75 3.75 0 017.5 0zM4.501 20.118a7.5 7.5 0 0114.998 0A17.933 17.933 0 0112 21.75c-2.676 0-5.216-.584-7.499-1.632z" />
  </svg>
);

const IconeCalendar = ({ className = "w-5 h-5" }) => (
  <svg className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
    <path strokeLinecap="round" strokeLinejoin="round" d="M6.75 3v2.25M17.25 3v2.25M3 18.75V7.5a2.25 2.25 0 012.25-2.25h13.5A2.25 2.25 0 0121 7.5v11.25m-18 0A2.25 2.25 0 005.25 21h13.5A2.25 2.25 0 0021 18.75m-18 0v-7.5A2.25 2.25 0 015.25 9h13.5A2.25 2.25 0 0121 11.25v7.5" />
  </svg>
);

const IconeSearch = ({ className = "w-5 h-5" }) => (
  <svg className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
    <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-5.197-5.197m0 0A7.5 7.5 0 105.196 5.196a7.5 7.5 0 0010.607 10.607z" />
  </svg>
);

const IconeBank = ({ className = "w-7 h-7" }) => (
  <svg className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
    <path strokeLinecap="round" strokeLinejoin="round" d="M12 21v-8.25M15.75 21v-8.25M8.25 21v-8.25M3 9l9-6 9 6m-1.5 12V10.332A48.36 48.36 0 0012 9.75c-2.551 0-5.056.2-7.5.582V21M3 21h18M12 6.75h.008v.008H12V6.75z" />
  </svg>
);

const IconeDocument = ({ className = "w-7 h-7" }) => (
  <svg className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
    <path strokeLinecap="round" strokeLinejoin="round" d="M19.5 14.25v-2.625a3.375 3.375 0 00-3.375-3.375h-1.5A1.125 1.125 0 0113.5 7.125v-1.5a3.375 3.375 0 00-3.375-3.375H8.25m0 12.75h7.5m-7.5 3H12M10.5 2.25H5.625c-.621 0-1.125.504-1.125 1.125v17.25c0 .621.504 1.125 1.125 1.125h12.75c.621 0 1.125-.504 1.125-1.125V11.25a9 9 0 00-9-9z" />
    <path strokeLinecap="round" strokeLinejoin="round" d="M9 13.5l3 3 6-6" />
  </svg>
);

const IconeArrowLeft = ({ className = "w-5 h-5" }) => (
  <svg className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
    <path strokeLinecap="round" strokeLinejoin="round" d="M10.5 19.5L3 12m0 0l7.5-7.5M3 12h18" />
  </svg>
);

export default function VerificationCandidat() {
  const [vue, setVue] = useState('accueil');
  const [identite, setIdentite] = useState(IDENTITE_INITIALE);
  const [numeroDossier, setNumeroDossier] = useState('');
  const [recu, setRecu] = useState(null);
  const [paiement, setPaiement] = useState(null);
  const [erreurLocale, setErreurLocale] = useState(null);
  const [modalNonPaye, setModalNonPaye] = useState(false);
  const attestationRef = useRef(null);

  const {
    chargement,
    erreur,
    candidat,
    rechercherParIdentite,
    rechercherRecu,
    passerAuPaiement,
    reinitialiserRecherche,
  } = useVerification();

  const reinitialiserTout = () => {
    setVue('accueil');
    setIdentite(IDENTITE_INITIALE);
    setNumeroDossier('');
    setRecu(null);
    setPaiement(null);
    setErreurLocale(null);
    setModalNonPaye(false);
    reinitialiserRecherche();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const ouvrirVue = (nouvelleVue) => {
    setErreurLocale(null);
    reinitialiserRecherche();
    setVue(nouvelleVue);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleIdentite = async (e) => {
    e.preventDefault();
    setErreurLocale(null);

    if (identite.nom.trim().length < 2 || identite.prenom.trim().length < 2) {
      setErreurLocale('Veuillez renseigner votre nom et votre prénom.');
      return;
    }
    if (!identite.dateNaissance) {
      setErreurLocale('Veuillez renseigner votre date de naissance.');
      return;
    }

    const donnees = await rechercherParIdentite(identite);
    if (donnees) {
      setPaiement(donnees.paiement || null);
      setVue('dossier');
    }
  };

  const handleRecu = async (e) => {
    e.preventDefault();
    setErreurLocale(null);

    const numero = numeroDossier.trim();
    if (numero.length < 3) {
      setErreurLocale('Le numéro de dossier est trop court.');
      return;
    }

    const resultat = await rechercherRecu(numero);
    if (resultat?.ok) {
      setRecu(resultat.donnees.transaction);
      setPaiement({ dejaPaye: true, paiementEnCours: false });
      setVue('dossier');
    } else if (resultat && /aucun reçu/i.test(resultat.message)) {
      setModalNonPaye(true);
    }
  };

  const handleVoirRecu = async () => {
    if (!candidat?.numeroDossier) return;
    const resultat = await rechercherRecu(candidat.numeroDossier);
    if (resultat?.ok) setRecu(resultat.donnees.transaction);
  };

  const handleTelechargerRecu = () => {
    telechargerElementEnPdf(
      attestationRef.current,
      `attestation-${candidat?.numeroDossier || 'paiement'}.pdf`
    );
  };

  const handleChangeIdentite = (champ) => (e) => {
    setIdentite((precedent) => ({ ...precedent, [champ]: e.target.value }));
    setErreurLocale(null);
  };

  // ── VUE : DOSSIER / RÉSULTAT ──
  if (vue === 'dossier' && candidat) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
        <button onClick={reinitialiserTout} className="group flex items-center gap-2 text-sm font-medium text-gray-500 hover:text-gray-800 mb-6 transition-colors">
          <IconeArrowLeft className="w-4 h-4 group-hover:-translate-x-1 transition-transform" />
          Retour à l'accueil
        </button>

        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden mb-6">
          <div className="a4-wrapper overflow-x-auto p-4 md:p-8 bg-gray-50/50">
            {recu ? (
              <AttestationPaiement ref={attestationRef} candidat={candidat} transaction={recu} />
            ) : (
              <FicheCandidatA4 candidat={candidat} />
            )}
          </div>
        </div>

        {erreur && (
          <div className="max-w-3xl mx-auto mb-4">
            <Notification type="erreur" message={erreur} duree={5000} />
          </div>
        )}

        <div className="flex flex-col sm:flex-row gap-3 justify-center max-w-3xl mx-auto">
          {recu ? (
            <>
              <button onClick={handleTelechargerRecu} className="flex-1 flex items-center justify-center gap-2 bg-blue-600 text-white font-semibold py-3.5 px-6 rounded-xl shadow-lg shadow-blue-600/20 hover:bg-blue-700 hover:shadow-blue-600/30 active:scale-[0.98] transition-all duration-200">
                <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" /></svg>
                Télécharger le reçu
              </button>
              <button onClick={reinitialiserTout} className="flex-1 bg-white text-gray-700 font-semibold py-3.5 px-6 rounded-xl border border-gray-200 hover:bg-gray-50 hover:border-gray-300 active:scale-[0.98] transition-all duration-200">
                Nouvelle recherche
              </button>
            </>
          ) : paiement?.dejaPaye ? (
            <>
              <button onClick={handleVoirRecu} className="flex-1 bg-blue-600 text-white font-semibold py-3.5 px-6 rounded-xl shadow-lg shadow-blue-600/20 hover:bg-blue-700 active:scale-[0.98] transition-all duration-200">
                Voir mon reçu de paiement
              </button>
              <button onClick={reinitialiserTout} className="flex-1 bg-white text-gray-700 font-semibold py-3.5 px-6 rounded-xl border border-gray-200 hover:bg-gray-50 active:scale-[0.98] transition-all duration-200">
                Nouvelle recherche
              </button>
            </>
          ) : paiement?.paiementEnCours ? (
            <div className="w-full rounded-xl border border-amber-200 bg-amber-50 px-6 py-4 text-sm text-amber-800 flex items-start gap-3">
              <svg className="w-5 h-5 flex-shrink-0 mt-0.5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
              <div>
                <p className="font-semibold">Paiement en cours de traitement</p>
                <p className="text-amber-700/80 mt-1">Veuillez valider l'opération sur votre téléphone ou patienter quelques instants avant de rafraîchir.</p>
              </div>
            </div>
          ) : (
            <>
              <button onClick={passerAuPaiement} className="flex-1 bg-emerald-600 text-white font-semibold py-3.5 px-6 rounded-xl shadow-lg shadow-emerald-600/20 hover:bg-emerald-700 hover:shadow-emerald-600/30 active:scale-[0.98] transition-all duration-200 flex items-center justify-center gap-2">
                <IconeBank className="w-5 h-5" />
                Procéder au paiement
              </button>
              <button onClick={reinitialiserTout} className="flex-1 bg-white text-gray-700 font-semibold py-3.5 px-6 rounded-xl border border-gray-200 hover:bg-gray-50 active:scale-[0.98] transition-all duration-200">
                Retour
              </button>
            </>
          )}
        </div>
      </div>
    );
  }

  // ── VUE : FORMULAIRE DE PAIEMENT (Par identité) ──
  if (vue === 'payer') {
    return (
      <div className="max-w-2xl mx-auto px-4 py-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
        <button onClick={() => ouvrirVue('accueil')} className="group flex items-center gap-2 text-sm font-medium text-gray-500 hover:text-gray-800 mb-6 transition-colors">
          <IconeArrowLeft className="w-4 h-4 group-hover:-translate-x-1 transition-transform" />
          Retour à l'accueil
        </button>

        <div className="bg-white rounded-2xl shadow-xl shadow-gray-200/50 border border-gray-100 p-6 md:p-8">
          <div className="text-center mb-8">
            <div className="w-16 h-16 bg-emerald-50 text-emerald-600 rounded-2xl flex items-center justify-center mx-auto mb-4">
              <IconeBank className="w-8 h-8" />
            </div>
            <h2 className="text-2xl font-bold text-gray-900">Droits Universitaires</h2>
            <p className="text-gray-500 mt-2">Renseignez vos informations pour retrouver votre dossier et régler vos frais académiques.</p>
          </div>

          <form onSubmit={handleIdentite} className="space-y-5">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
              <div className="space-y-1.5 min-w-0">
                <label className="text-sm font-semibold text-gray-700 ml-1">Nom</label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-gray-400">
                    <IconeUser className="w-5 h-5" />
                  </div>
                  <input
                    type="text"
                    className="w-full pl-11 pr-4 py-3 rounded-xl border border-gray-200 bg-gray-50/50 text-gray-900 placeholder-gray-400 focus:bg-white focus:border-emerald-500 focus:ring-4 focus:ring-emerald-500/10 transition-all duration-200 outline-none"
                    placeholder="Votre nom de famille"
                    value={identite.nom}
                    onChange={handleChangeIdentite('nom')}
                    disabled={chargement}
                    maxLength={100}
                    autoFocus
                  />
                </div>
              </div>
              <div className="space-y-1.5 min-w-0">
                <label className="text-sm font-semibold text-gray-700 ml-1">Prénom</label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-gray-400">
                    <IconeUser className="w-5 h-5" />
                  </div>
                  <input
                    type="text"
                    className="w-full pl-11 pr-4 py-3 rounded-xl border border-gray-200 bg-gray-50/50 text-gray-900 placeholder-gray-400 focus:bg-white focus:border-emerald-500 focus:ring-4 focus:ring-emerald-500/10 transition-all duration-200 outline-none"
                    placeholder="Votre prénom"
                    value={identite.prenom}
                    onChange={handleChangeIdentite('prenom')}
                    disabled={chargement}
                    maxLength={100}
                  />
                </div>
              </div>
              <div className="space-y-1.5 min-w-0">
                <label className="text-sm font-semibold text-gray-700 ml-1">Date de naissance</label>
                <div className="relative min-w-0">
                  <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-gray-400">
                    <IconeCalendar className="w-5 h-5" />
                  </div>
                  {/* `min-w-0` + `appearance-none` (classe .champ-date) : l'input
                      date natif a une largeur intrinsèque élevée sur mobile et
                      débordait de la carte (Safari iOS / Chrome Android). */}
                  <input
                    type="date"
                    className="champ-date w-full min-w-0 max-w-full appearance-none pl-11 pr-3 py-3 rounded-xl border border-gray-200 bg-gray-50/50 text-gray-900 text-base focus:bg-white focus:border-emerald-500 focus:ring-4 focus:ring-emerald-500/10 transition-all duration-200 outline-none"
                    value={identite.dateNaissance}
                    onChange={handleChangeIdentite('dateNaissance')}
                    disabled={chargement}
                  />
                </div>
              </div>
              <div className="space-y-1.5 min-w-0">
                <label className="text-sm font-semibold text-gray-700 ml-1">Nationalité</label>
                <div className="relative min-w-0">
                  <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-gray-400">
                    <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M3.055 11H5a2 2 0 012 2v1a2 2 0 002 2 2 2 0 012 2v2.945M8 3.935V5.5A2.5 2.5 0 0010.5 8h.5a2 2 0 012 2 2 2 0 104 0 2 2 0 012-2h1.064M15 20.488V18a2 2 0 012-2h3.064M21 12a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
                  </div>
                  <input
                    type="text"
                    className="w-full pl-11 pr-4 py-3 rounded-xl border border-gray-200 bg-gray-50/50 text-gray-900 placeholder-gray-400 focus:bg-white focus:border-emerald-500 focus:ring-4 focus:ring-emerald-500/10 transition-all duration-200 outline-none"
                    value={identite.nationalite}
                    onChange={handleChangeIdentite('nationalite')}
                    disabled={chargement}
                    maxLength={100}
                  />
                </div>
              </div>
            </div>

            {erreurLocale && <Notification type="erreur" message={erreurLocale} onFermer={() => setErreurLocale(null)} duree={5000} />}
            {erreur && !erreurLocale && <Notification type="erreur" message={erreur} duree={5000} />}

            <button 
              type="submit" 
              className="w-full bg-emerald-500 text-white font-semibold py-4 px-6 rounded-xl shadow-lg shadow-emerald-500/20 hover:bg-emerald-600 hover:shadow-emerald-500/30 active:scale-[0.98] transition-all duration-200 flex items-center justify-center gap-2 disabled:opacity-70 disabled:cursor-not-allowed mt-4" 
              disabled={chargement}
            >
              {chargement ? (
                <>
                  <svg className="animate-spin h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path></svg>
                  Recherche en cours…
                </>
              ) : (
                <>
                  <IconeSearch className="w-5 h-5" />
                  Rechercher mon dossier
                </>
              )}
            </button>
          </form>
        </div>
      </div>
    );
  }

  // ── VUE : RECHERCHE DE REÇU (Par N° Dossier) ──
  if (vue === 'recu') {
    return (
      <div className="max-w-xl mx-auto px-4 py-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
        <button onClick={() => ouvrirVue('accueil')} className="group flex items-center gap-2 text-sm font-medium text-gray-500 hover:text-gray-800 mb-6 transition-colors">
          <IconeArrowLeft className="w-4 h-4 group-hover:-translate-x-1 transition-transform" />
          Retour à l'accueil
        </button>

        <div className="bg-white rounded-2xl shadow-xl shadow-gray-200/50 border border-gray-100 p-6 md:p-8">
          <div className="text-center mb-8">
            <div className="w-16 h-16 bg-emerald-50 text-emerald-600 rounded-2xl flex items-center justify-center mx-auto mb-4">
              <IconeDocument className="w-8 h-8" />
            </div>
            <h2 className="text-2xl font-bold text-gray-900">Vérifier mon statut</h2>
            <p className="text-gray-500 mt-2">Entrez votre matricule pour consulter votre statut de paiement.</p>
          </div>

          <form onSubmit={handleRecu} className="space-y-6">
            <div className="space-y-1.5">
              <label className="text-sm font-semibold text-gray-700 ml-1">Matricule</label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-gray-400">
                  <IconeDocument className="w-5 h-5" />
                </div>
                <input
                  type="text"
                  className="w-full pl-11 pr-4 py-3.5 rounded-xl border border-gray-200 bg-gray-50/50 text-gray-900 placeholder-gray-400 focus:bg-white focus:border-emerald-500 focus:ring-4 focus:ring-emerald-500/10 transition-all duration-200 outline-none tracking-wider uppercase font-medium"
                  placeholder="Ex: ESG202610122"
                  value={numeroDossier}
                  onChange={(e) => {
                    setNumeroDossier(e.target.value.toUpperCase().replace(/[^A-Z0-9]/g, ''));
                    setErreurLocale(null);
                  }}
                  disabled={chargement}
                  maxLength={50}
                  autoFocus
                />
              </div>
              <p className="text-xs text-gray-400 ml-1">Votre matricule figure sur votre fiche d'inscription.</p>
            </div>

            {erreurLocale && <Notification type="erreur" message={erreurLocale} onFermer={() => setErreurLocale(null)} duree={5000} />}
            {erreur && !erreurLocale && !modalNonPaye && <Notification type="erreur" message={erreur} duree={5000} />}

            <button
              type="submit"
              className="w-full bg-emerald-600 text-white font-semibold py-4 px-6 rounded-xl shadow-lg shadow-emerald-600/20 hover:bg-emerald-700 hover:shadow-emerald-600/30 active:scale-[0.98] transition-all duration-200 flex items-center justify-center gap-2 disabled:opacity-70 disabled:cursor-not-allowed"
              disabled={chargement || numeroDossier.trim().length < 3}
            >
              {chargement ? (
                <>
                  <svg className="animate-spin h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path></svg>
                  Recherche en cours…
                </>
              ) : (
                <>
                  <IconeSearch className="w-5 h-5" />
                  Vérifier mon statut
                </>
              )}
            </button>
          </form>
        </div>

        {/* Modal Non Payé */}
        {modalNonPaye && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-gray-900/40 backdrop-blur-sm animate-in fade-in duration-200">
            <div className="bg-white w-full max-w-md rounded-2xl shadow-2xl p-6 text-center border border-gray-100 animate-in zoom-in-95 duration-200">
              <div className="w-16 h-16 rounded-full bg-amber-50 text-amber-600 mx-auto mb-4 flex items-center justify-center">
                <svg className="w-8 h-8" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v3.75m9-.75a9 9 0 11-18 0 9 9 0 0118 0zm-9 3.75h.008v.008H12v-.008z" />
                </svg>
              </div>
              <h3 className="text-xl font-bold text-gray-900 mb-2">Aucun paiement trouvé</h3>
              <p className="text-gray-500 mb-6 leading-relaxed">
                Aucun reçu n'est associé à ce matricule. Vous pouvez procéder au règlement de vos frais dès maintenant.
              </p>
              <div className="flex flex-col sm:flex-row gap-3">
                <button 
                  onClick={() => { setModalNonPaye(false); setRecu(null); setPaiement(null); ouvrirVue('payer'); }} 
                  className="flex-1 bg-blue-600 text-white font-semibold py-3 px-4 rounded-xl hover:bg-blue-700 active:scale-[0.98] transition-all duration-200"
                >
                  Payer maintenant
                </button>
                <button 
                  onClick={() => { setModalNonPaye(false); reinitialiserRecherche(); }} 
                  className="flex-1 bg-white text-gray-700 font-semibold py-3 px-4 rounded-xl border border-gray-200 hover:bg-gray-50 active:scale-[0.98] transition-all duration-200"
                >
                  Fermer
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    );
  }

  // ── VUE : ACCUEIL ──
  return (
    <div className="max-w-4xl mx-auto px-4 py-8 md:py-12 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div className="text-center mb-10">
        <h1 className="text-3xl md:text-4xl font-extrabold text-gray-900 tracking-tight mb-3">
          Portail de Paiement <span>Électronique</span>
        </h1>
        <p className="text-gray-500 text-lg max-w-xl mx-auto">
          Sélectionnez l'action que vous souhaitez effectuer pour continuer en toute sécurité.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-12">
        {/* Carte 1 : Payer */}
        <div className="group bg-white rounded-2xl p-6 md:p-8 border border-gray-100 shadow-sm  flex flex-col">
          <div className="flex items-start gap-4 mb-6">
            <div className="w-14 h-14 rounded-2xl bg-emerald-50 text-emerald-600 flex items-center justify-center flex-shrink-0 ">
              <IconeBank className="w-7 h-7" />
            </div>
            <div>
              <h3 className="text-xl font-bold text-gray-900 mb-1">Droits Universitaires</h3>
              <p className="text-gray-500 text-sm leading-relaxed">
                Payez vos frais de Universitaire pour compte de l'année 2026-2027 dès maintenant.
              </p>
            </div>
          </div>
          <div className="mt-auto space-y-3">
            <button 
              onClick={() => ouvrirVue('payer')} 
              className="w-full bg-emerald-500 text-white font-semibold py-3.5 px-4 rounded-xl shadow-lg shadow-emerald-500/20 hover:bg-emerald-600 hover:shadow-emerald-500/30 active:scale-[0.98] transition-all duration-200 flex items-center justify-center gap-2"
            >
              
              Payer maintenant
            </button>
            <button 
              onClick={() => ouvrirVue('payer')} 
              className="w-full bg-transparent text-gray-600 font-medium py-3 px-4 rounded-xl border border-gray-200 hover:bg-gray-50 hover:text-gray-900 active:scale-[0.98] transition-all duration-200 flex items-center justify-center gap-2"
            >
              <IconeSearch className="w-5 h-5" />
              Vérifier mes informations
            </button>
          </div>
        </div>

        {/* Carte 2 : Vérifier */}
        <div className="group bg-white rounded-2xl p-6 md:p-8 border border-gray-100 shadow-sm  flex flex-col">
          <div className="flex items-start gap-4 mb-6">
            <div className="w-14 h-14 rounded-2xl bg-emerald-50 text-emerald-600 flex items-center justify-center flex-shrink-0 ">
              <IconeDocument className="w-7 h-7" />
            </div>
            <div>
              <h3 className="text-xl font-bold text-gray-900 mb-1">Vérifier mon statut</h3>
              <p className="text-gray-500 text-sm leading-relaxed">
                Consultez l'état de votre paiement et téléchargez votre attestation en un clic.
              </p>
            </div>
          </div>
          <div className="mt-auto">
            <button 
              onClick={() => ouvrirVue('recu')} 
              className="w-full bg-emerald-500 text-white font-semibold py-3.5 px-4 rounded-xl shadow-lg shadow-emerald-500/20 hover:bg-emerald-600 hover:shadow-emerald-500/30 active:scale-[0.98] transition-all duration-200 flex items-center justify-center gap-2"
            >
              <IconeSearch className="w-5 h-5" />
              Vérifier mon reçu
            </button>
          </div>
        </div>
      </div>

      {/* Section Opérateurs */}
      <div className="bg-gray-50/80 rounded-2xl p-6 border border-gray-100">
        <p className="text-center font-semibold uppercase tracking-wider text-xs text-gray-400 mb-5">
          Opérateurs acceptés
        </p>
        <div className="flex items-center justify-center gap-6 md:gap-8 flex-wrap">
  {/* Orange Money */}
  <div className="group flex items-center justify-center w-10 h-10 md:w-12 md:h-12 rounded-full bg-white border border-gray-100 shadow-sm hover:shadow-lg hover:border-orange-100 transition-all duration-300 overflow-hidden">
    <img 
      src={`${process.env.PUBLIC_URL}/operateurs/orange-money.png`} 
      alt="Orange Money" 
      className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-300" 
    />
  </div>

  {/* MTN Mobile Money */}
  <div className="group flex items-center justify-center w-10 h-10 md:w-12 md:h-12 rounded-full bg-white border border-gray-100 shadow-sm hover:shadow-lg hover:border-yellow-100 transition-all duration-300 overflow-hidden">
    <img 
      src={`${process.env.PUBLIC_URL}/operateurs/mtn-mobile-money.webp`} 
      alt="MTN Mobile Money" 
      className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-300" 
    />
  </div>
</div>
      </div>

      
    </div>
  );
}