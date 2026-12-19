declare global {
  interface Window {
    __SMACH_STANDALONE__?: boolean;
  }
}

const STANDALONE_URL = '/Dashboard_SMACH_2026.html';
const DOWNLOAD_FILENAME = 'Dashboard_Pengurusan_SMACH_2026.html';
const STATE_START = '/*__SMACH_STATE_JSON__*/';
const STATE_END = '/*__END_SMACH_STATE_JSON__*/';

function collectAppStorageSnapshot(): Record<string, string> | null {
  try {
    const snap: Record<string, string> = {};
    let count = 0;
    for (let i = 0; i < window.localStorage.length; i += 1) {
      const key = window.localStorage.key(i);
      if (!key) continue;
      if (
        key.startsWith('smach_') ||
        key.startsWith('emis_') ||
        key.startsWith('pbs_') ||
        key.startsWith('penjaminan_') ||
        key.startsWith('wa_')
      ) {
        const val = window.localStorage.getItem(key);
        if (val !== null) {
          snap[key] = val;
          count += 1;
        }
      }
    }
    return count > 0 ? snap : null;
  } catch {
    return null;
  }
}

function injectSnapshotIntoHtml(html: string, snapshot: Record<string, string> | null): string {
  const startIdx = html.indexOf(STATE_START);
  const endIdx = html.indexOf(STATE_END);
  if (startIdx === -1 || endIdx === -1 || endIdx < startIdx) {
    return html;
  }
  const serialized = snapshot
    ? JSON.stringify(snapshot).replace(/<\/script/gi, '<\\/script')
    : 'null';
  return (
    html.slice(0, startIdx + STATE_START.length) +
    serialized +
    html.slice(endIdx)
  );
}

function triggerHtmlDownload(htmlContent: string, filename: string): void {
  const blob = new Blob([htmlContent], { type: 'text/html;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  setTimeout(() => URL.revokeObjectURL(url), 4000);
}

export async function downloadStandaloneDashboardHtml(): Promise<void> {
  const snapshot = collectAppStorageSnapshot();

  // If already running inside a downloaded offline standalone HTML file, re-export directly
  if (window.__SMACH_STANDALONE__ || window.location.protocol === 'file:') {
    const clone = document.documentElement.cloneNode(true) as HTMLElement;
    const rootEl = clone.querySelector('#root');
    if (rootEl) rootEl.innerHTML = '';
    const rawHtml = `<!doctype html>\n${clone.outerHTML}`;
    const updatedHtml = injectSnapshotIntoHtml(rawHtml, snapshot);
    triggerHtmlDownload(updatedHtml, DOWNLOAD_FILENAME);
    return;
  }

  const res = await fetch(STANDALONE_URL, { cache: 'no-store' });
  if (!res.ok) {
    throw new Error(`Fail HTML tidak ditemui (${res.status})`);
  }
  const templateHtml = await res.text();
  const finalHtml = injectSnapshotIntoHtml(templateHtml, snapshot);
  triggerHtmlDownload(finalHtml, DOWNLOAD_FILENAME);
}
