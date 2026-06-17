import * as Print from 'expo-print';
import * as Sharing from 'expo-sharing';
import { Platform } from 'react-native';

function escapeHtml(value) {
  if (value == null) return '';
  return String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function buildHtml(item) {
  return `
    <!DOCTYPE html>
    <html lang="fr">
      <head>
        <meta charset="utf-8" />
        <style>
          body { font-family: -apple-system, Helvetica, Arial, sans-serif; padding: 32px; color: #222; }
          h1 { margin: 0 0 4px 0; }
          .tag { color: #1f6feb; text-transform: uppercase; font-size: 12px; }
          .row { margin-top: 16px; }
          .label { font-size: 11px; color: #888; text-transform: uppercase; }
          .value { font-size: 15px; margin-top: 2px; }
          hr { margin: 24px 0; border: none; border-top: 1px solid #eee; }
        </style>
      </head>
      <body>
        <h1>${escapeHtml(item.label)}</h1>
        ${item.category ? `<div class="tag">${escapeHtml(item.category)}</div>` : ''}
        <hr />
        <div class="row"><div class="label">Nom complet</div><div class="value">${escapeHtml(item.full_name)}</div></div>
        <div class="row"><div class="label">Identifiant</div><div class="value">${escapeHtml(item.identifier)}</div></div>
        <div class="row"><div class="label">Notes</div><div class="value">${escapeHtml(item.notes)}</div></div>
        ${item.scanned_payload ? `<div class="row"><div class="label">Code scanné</div><div class="value">${escapeHtml(item.scanned_payload)}</div></div>` : ''}
        <div class="row"><div class="label">Créé le</div><div class="value">${new Date(item.created_at).toLocaleString('fr-FR')}</div></div>
      </body>
    </html>
  `;
}

export async function exportIdentificationAsPdf(item) {
  const html = buildHtml(item);

  if (Platform.OS === 'web') {
    // Ouvre le document HTML dans un nouvel onglet ; l'utilisateur peut
    // imprimer en PDF via la boîte de dialogue du navigateur (Ctrl+P).
    const blob = new Blob([html], { type: 'text/html;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const win = window.open(url, '_blank');
    if (!win) {
      // Pop-up bloquée : on propose un lien de téléchargement à la place.
      const a = document.createElement('a');
      a.href = url;
      a.download = `${(item.label || 'identification').replace(/[^\w-]+/g, '_')}.html`;
      a.click();
    }
    return url;
  }

  const { uri } = await Print.printToFileAsync({ html });
  const available = await Sharing.isAvailableAsync();
  if (available) {
    await Sharing.shareAsync(uri, { mimeType: 'application/pdf' });
  }
  return uri;
}
