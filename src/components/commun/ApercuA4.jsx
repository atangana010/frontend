// components/commun/ApercuA4.jsx
//
// Aperçu d'un document A4 (fiche candidat, attestation) adapté à la largeur de
// l'écran :
//   - le document reste au format A4 exact (210 mm) pour l'impression et le PDF ;
//   - à l'écran il est réduit (`transform: scale`) pour tenir dans le cadre :
//     plus de barre de défilement horizontale, design intact sur mobile ;
//   - une copie hors écran, toujours à l'échelle 1, sert à la génération du PDF
//     (html2canvas capture l'échelle du parent : une copie réduite donnerait un
//     PDF minuscule et flou — vérifié) ;
//   - un bouton « Agrandir » ouvre le document à 100 % en plein écran.
import React, {
  forwardRef,
  useEffect,
  useImperativeHandle,
  useLayoutEffect,
  useRef,
  useState,
} from 'react';
import { createPortal } from 'react-dom';
import { telechargerElementEnPdf } from '../../services/pdfService';

// 210 mm à 96 ppp — même valeur que `.a4-sheet` dans index.css.
const LARGEUR_A4 = 793.7;

/**
 * html2canvas capture le DOM tel qu'il est : une photo d'identité encore en
 * cours de chargement donnerait une fiche / attestation sans photo. On attend
 * donc que toutes les images du document soient chargées (ou en échec).
 */
function attendreImages(element) {
  if (!element) return Promise.resolve();
  const images = [...element.querySelectorAll('img')];
  return Promise.all(
    images.map((image) =>
      image.complete
        ? Promise.resolve()
        : new Promise((resolve) => {
            image.addEventListener('load', resolve, { once: true });
            image.addEventListener('error', resolve, { once: true });
          })
    )
  );
}

const ApercuA4 = forwardRef(function ApercuA4(
  { children, titre = 'Document', className = '' },
  ref
) {
  const cadreRef = useRef(null);
  const documentRef = useRef(null);
  const [echelle, setEchelle] = useState(1);
  const [hauteur, setHauteur] = useState(null);
  const [agrandi, setAgrandi] = useState(false);

  // ── Mesure : échelle de réduction et hauteur du cadre ───────────────────────
  useLayoutEffect(() => {
    const cadre = cadreRef.current;
    const documentA4 = documentRef.current;
    if (!cadre || !documentA4) return undefined;

    const mesurer = () => {
      const largeurDisponible = cadre.clientWidth;
      if (!largeurDisponible) return;
      const nouvelleEchelle = Math.min(1, largeurDisponible / LARGEUR_A4);
      setEchelle(nouvelleEchelle);
      // Hauteur réelle du document (il peut dépasser 297 mm) × échelle :
      // le cadre occupe ainsi exactement la place du document réduit.
      setHauteur(Math.round(documentA4.offsetHeight * nouvelleEchelle));
    };

    mesurer();

    if (typeof ResizeObserver === 'undefined') {
      window.addEventListener('resize', mesurer);
      return () => window.removeEventListener('resize', mesurer);
    }

    const observateur = new ResizeObserver(mesurer);
    observateur.observe(cadre);
    observateur.observe(documentA4);
    return () => observateur.disconnect();
  }, [children]);

  // ── Plein écran : fermeture par Échap + blocage du défilement de la page ────
  useEffect(() => {
    if (!agrandi) return undefined;
    const surTouche = (evenement) => {
      if (evenement.key === 'Escape') setAgrandi(false);
    };
    const overflowPrecedent = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', surTouche);
    return () => {
      window.removeEventListener('keydown', surTouche);
      document.body.style.overflow = overflowPrecedent;
    };
  }, [agrandi]);

  // ── API exposée aux parents ─────────────────────────────────────────────────
  useImperativeHandle(
    ref,
    () => ({
      /** Télécharge le document en PDF A4 (capture à l'échelle 1). */
      async capturer(nomFichier) {
        // La photo d'identité (Cloudinary) doit être chargée avant la capture.
        await attendreImages(documentRef.current);
        await telechargerElementEnPdf(documentRef.current, nomFichier);
      },
      agrandir() {
        setAgrandi(true);
      },
    }),
    []
  );

  return (
    <>
      <div
        ref={cadreRef}
        className={`a4-cadre ${className}`}
        style={hauteur != null ? { height: `${hauteur}px` } : undefined}
      >
        <div className="a4-echelle" style={{ transform: `scale(${echelle})` }}>
          {children}
        </div>
      </div>

      {echelle < 0.98 && (
        <div className="no-print mt-3 flex justify-center">
          <button
            type="button"
            onClick={() => setAgrandi(true)}
            className="btn-secondaire px-4 py-2 text-sm"
          >
            <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={1.8}
                d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"
              />
            </svg>
            Agrandir le document
          </button>
        </div>
      )}

      {/* Copie hors écran à l'échelle 1 : source du PDF */}
      {typeof document !== 'undefined' &&
        createPortal(
          <div ref={documentRef} className="a4-capture" aria-hidden="true">
            {children}
          </div>,
          document.body
        )}

      {/* Document agrandi (100 %) : défilement + zoom pincement natifs */}
      {agrandi &&
        typeof document !== 'undefined' &&
        createPortal(
          <div
            className="a4-plein-ecran no-print"
            role="dialog"
            aria-modal="true"
            aria-label={titre}
          >
            <div className="a4-plein-ecran-barre">
              <p className="min-w-0 truncate pr-2 text-sm font-semibold text-gray-800">
                {titre}
              </p>
              <button
                type="button"
                onClick={() => setAgrandi(false)}
                className="flex-shrink-0 rounded-lg bg-gray-100 px-3 py-2 text-sm font-semibold text-gray-700 hover:bg-gray-200 active:scale-95"
              >
                Fermer
              </button>
            </div>
            <div className="a4-plein-ecran-zone">
              <div className="mx-auto w-[210mm] max-w-none">{children}</div>
            </div>
          </div>,
          document.body
        )}
    </>
  );
});

export default ApercuA4;
