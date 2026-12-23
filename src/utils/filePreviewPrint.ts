export function toEmbeddableUrl(rawUrl: string): {
  embedUrl: string;
  isGoogleWorkspace: boolean;
} {
  const trimmed = rawUrl.trim();
  try {
    const u = new URL(trimmed);

    // Google Drive file link: /file/d/{id}/view -> /file/d/{id}/preview
    const driveFileMatch = u.pathname.match(/\/file\/d\/([^/]+)/);
    if (u.hostname.includes('drive.google.com') && driveFileMatch?.[1]) {
      return {
        embedUrl: `https://drive.google.com/file/d/${driveFileMatch[1]}/preview`,
        isGoogleWorkspace: true,
      };
    }

    // Google Drive open?id={id}
    if (u.hostname.includes('drive.google.com') && u.searchParams.get('id')) {
      const id = u.searchParams.get('id');
      return {
        embedUrl: `https://drive.google.com/file/d/${id}/preview`,
        isGoogleWorkspace: true,
      };
    }

    // Google Drive folder link -> embedded folder view
    const driveFolderMatch = u.pathname.match(/\/drive\/(?:u\/\d+\/)?folders\/([^/]+)/);
    if (u.hostname.includes('drive.google.com') && driveFolderMatch?.[1]) {
      return {
        embedUrl: `https://drive.google.com/embeddedfolderview?id=${driveFolderMatch[1]}#list`,
        isGoogleWorkspace: true,
      };
    }

    // Google Docs / Sheets / Slides
    const docsMatch = u.pathname.match(/\/(document|spreadsheets|presentation)\/d\/([^/]+)/);
    if (u.hostname.includes('docs.google.com') && docsMatch?.[1] && docsMatch?.[2]) {
      return {
        embedUrl: `https://docs.google.com/${docsMatch[1]}/d/${docsMatch[2]}/preview`,
        isGoogleWorkspace: true,
      };
    }

    return { embedUrl: trimmed, isGoogleWorkspace: false };
  } catch {
    return { embedUrl: trimmed, isGoogleWorkspace: false };
  }
}

function escapeHtml(str: string): string {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

export function printHtmlInHiddenIframe(htmlContent: string): void {
  const iframe = document.createElement('iframe');
  iframe.style.position = 'fixed';
  iframe.style.right = '0';
  iframe.style.bottom = '0';
  iframe.style.width = '0';
  iframe.style.height = '0';
  iframe.style.border = '0';
  iframe.style.visibility = 'hidden';
  document.body.appendChild(iframe);

  const doc = iframe.contentDocument || iframe.contentWindow?.document;
  if (!doc) {
    document.body.removeChild(iframe);
    return;
  }

  doc.open();
  doc.write(htmlContent);
  doc.close();

  const triggerPrint = () => {
    try {
      iframe.contentWindow?.focus();
      iframe.contentWindow?.print();
    } finally {
      setTimeout(() => {
        if (iframe.parentNode) document.body.removeChild(iframe);
      }, 2500);
    }
  };

  setTimeout(triggerPrint, 250);
}

export function printBlobDirectly(
  blob: Blob,
  mime: string,
  title: string,
  subtitle?: string
): 'printed' | 'unsupported' {
  const effectiveMime = mime || blob.type || '';

  if (effectiveMime === 'application/pdf') {
    const objUrl = URL.createObjectURL(blob);
    const iframe = document.createElement('iframe');
    iframe.style.position = 'fixed';
    iframe.style.right = '0';
    iframe.style.bottom = '0';
    iframe.style.width = '0';
    iframe.style.height = '0';
    iframe.style.border = '0';
    iframe.src = objUrl;
    document.body.appendChild(iframe);

    iframe.onload = () => {
      try {
        iframe.contentWindow?.focus();
        iframe.contentWindow?.print();
      } finally {
        setTimeout(() => {
          URL.revokeObjectURL(objUrl);
          if (iframe.parentNode) document.body.removeChild(iframe);
        }, 4000);
      }
    };
    return 'printed';
  }

  if (effectiveMime.startsWith('image/')) {
    const objUrl = URL.createObjectURL(blob);
    const html = `<!doctype html>
<html>
<head>
<meta charset="utf-8" />
<title>${escapeHtml(title)}</title>
<style>
  body { margin: 24px; font-family: system-ui, sans-serif; color: #0f172a; }
  h1 { font-size: 16px; margin: 0 0 4px; }
  p { font-size: 12px; color: #475569; margin: 0 0 16px; }
  img { max-width: 100%; max-height: 85vh; object-fit: contain; display: block; }
</style>
</head>
<body>
  <h1>${escapeHtml(title)}</h1>
  ${subtitle ? `<p>${escapeHtml(subtitle)}</p>` : ''}
  <img src="${objUrl}" alt="${escapeHtml(title)}" />
</body>
</html>`;
    printHtmlInHiddenIframe(html);
    setTimeout(() => URL.revokeObjectURL(objUrl), 5000);
    return 'printed';
  }

  if (
    effectiveMime.startsWith('text/') ||
    effectiveMime === 'application/csv' ||
    effectiveMime === 'application/json'
  ) {
    blob.text().then((txt) => {
      const html = `<!doctype html>
<html>
<head>
<meta charset="utf-8" />
<title>${escapeHtml(title)}</title>
<style>
  body { margin: 24px; font-family: system-ui, sans-serif; color: #0f172a; }
  h1 { font-size: 16px; margin: 0 0 4px; }
  p { font-size: 12px; color: #475569; margin: 0 0 16px; }
  pre { white-space: pre-wrap; word-break: break-word; font-family: ui-monospace, monospace; font-size: 11px; line-height: 1.5; background: #f8fafc; padding: 12px; border: 1px solid #e2e8f0; border-radius: 6px; }
</style>
</head>
<body>
  <h1>${escapeHtml(title)}</h1>
  ${subtitle ? `<p>${escapeHtml(subtitle)}</p>` : ''}
  <pre>${escapeHtml(txt)}</pre>
</body>
</html>`;
      printHtmlInHiddenIframe(html);
    });
    return 'printed';
  }

  return 'unsupported';
}

export function printReferenceSlip(details: {
  heading: string;
  title: string;
  meta: { label: string; value: string }[];
  url?: string;
  catatan?: string;
}): void {
  const rowsHtml = details.meta
    .map(
      (m) =>
        `<tr><th>${escapeHtml(m.label)}</th><td>${escapeHtml(m.value)}</td></tr>`
    )
    .join('');

  const html = `<!doctype html>
<html>
<head>
<meta charset="utf-8" />
<title>${escapeHtml(details.title)}</title>
<style>
  body { margin: 32px; font-family: system-ui, -apple-system, sans-serif; color: #0f172a; }
  .header { border-bottom: 2px solid #0F2547; padding-bottom: 12px; margin-bottom: 20px; }
  .school { font-size: 12px; font-weight: 700; color: #0F2547; letter-spacing: 0.04em; text-transform: uppercase; }
  .sub { font-size: 11px; color: #64748b; margin-top: 2px; }
  h1 { font-size: 18px; margin: 16px 0 12px; color: #0F2547; }
  table { width: 100%; border-collapse: collapse; margin-top: 8px; }
  th, td { border: 1px solid #cbd5e1; padding: 8px 12px; text-align: left; font-size: 13px; }
  th { width: 180px; background: #f8fafc; color: #334155; font-weight: 600; }
  .url { font-family: ui-monospace, monospace; font-size: 11px; word-break: break-all; }
  .note { margin-top: 16px; font-size: 11px; color: #64748b; }
</style>
</head>
<body>
  <div class="header">
    <div class="school">SM Sains Machang · Buku Pengurusan 2027</div>
    <div class="sub">${escapeHtml(details.heading)}</div>
  </div>
  <h1>${escapeHtml(details.title)}</h1>
  <table>
    <tbody>
      ${rowsHtml}
      ${details.url ? `<tr><th>Pautan Fail</th><td class="url">${escapeHtml(details.url)}</td></tr>` : ''}
      ${details.catatan ? `<tr><th>Catatan</th><td>${escapeHtml(details.catatan)}</td></tr>` : ''}
    </tbody>
  </table>
  <p class="note">Dicetak daripada Portal Pengurusan Sekolah SM Sains Machang.</p>
</body>
</html>`;

  printHtmlInHiddenIframe(html);
}
