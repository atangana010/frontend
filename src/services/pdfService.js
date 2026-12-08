// services/pdfService.js
// Génère un PDF (A4) à partir d'un élément DOM puis le télécharge.
// html2canvas + jsPDF sont chargés dynamiquement (code-splitting) : ils ne
// sont téléchargés qu'au moment du clic, et n'alourdissent pas le démarrage.

/**
 * Capture un élément DOM et le télécharge en PDF A4 (une seule page).
 * @param {HTMLElement} element  nœud à capturer (ex : la fiche / l'attestation)
 * @param {string} nomFichier    nom du fichier PDF téléchargé
 */
export async function telechargerElementEnPdf(element, nomFichier = 'document.pdf') {
  if (!element) {
    throw new Error("Aucun élément à convertir en PDF.");
  }

  const [{ default: html2canvas }, { jsPDF }] = await Promise.all([
    import('html2canvas'),
    import('jspdf'),
  ]);

  const canvas = await html2canvas(element, {
    scale: 2,
    useCORS: true,
    backgroundColor: '#ffffff',
    logging: false,
  });

  const imgData = canvas.toDataURL('image/jpeg', 0.95);

  const pdf = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });
  const pageLargeur = pdf.internal.pageSize.getWidth(); // 210 mm
  const pageHauteur = pdf.internal.pageSize.getHeight(); // 297 mm

  // Ratio conservé ; si le contenu dépasse la page, on réduit pour tenir sur 1 page.
  let largeur = pageLargeur;
  let hauteur = (canvas.height * pageLargeur) / canvas.width;
  if (hauteur > pageHauteur) {
    hauteur = pageHauteur;
    largeur = (canvas.width * pageHauteur) / canvas.height;
  }
  const x = (pageLargeur - largeur) / 2;

  pdf.addImage(imgData, 'JPEG', x, 0, largeur, hauteur);
  pdf.save(nomFichier);
}
