import { useEffect, useState } from 'react';
import { SCHOOL_INFO } from '../data/schoolInfo';

export const DEFAULT_CANVA_REF_URL = SCHOOL_INFO.canvaRefUrl;
export const DEFAULT_CANVA_DESIGN_URL = SCHOOL_INFO.canvaDesignUrl;
export const DEFAULT_CANVA_EMBED_URL = SCHOOL_INFO.canvaEmbedUrl;

export const CANVA_REF_UPDATED_EVENT = 'smach-canva-ref-updated';

const CONFIG_STORAGE_KEY = 'smach_canva_ref_config_v1';
const STATE_STORAGE_KEY = 'smach_canva_ref_state_v1';

const ALLOWED_CANVA_HOSTS = new Set(['canva.link', 'canva.com', 'www.canva.com']);

export interface CanvaReferenceConfig {
  sourceUrl: string;
  embedUrl: string;
  autoSyncEnabled: boolean;
  syncIntervalMinutes: number;
}

export interface CanvaReferenceState {
  lastSyncedAt: string | null;
  syncCount: number;
  lastTrigger: 'startup' | 'auto' | 'focus' | 'online' | 'manual';
}

export const DEFAULT_CANVA_CONFIG: CanvaReferenceConfig = {
  sourceUrl: DEFAULT_CANVA_REF_URL,
  embedUrl: DEFAULT_CANVA_EMBED_URL,
  autoSyncEnabled: true,
  syncIntervalMinutes: 2,
};

export const DEFAULT_CANVA_STATE: CanvaReferenceState = {
  lastSyncedAt: null,
  syncCount: 0,
  lastTrigger: 'startup',
};

function notifyCanvaRefUpdated(): void {
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent(CANVA_REF_UPDATED_EVENT));
  }
}

export function deriveCanvaEmbedUrl(rawUrl: string): string | null {
  const trimmed = rawUrl.trim();
  if (!trimmed) return null;

  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol !== 'https:') return null;
    const host = parsed.hostname.toLowerCase();
    if (!ALLOWED_CANVA_HOSTS.has(host)) return null;

    // Known official SMACH Canva short links
    const cleanPath = parsed.pathname.replace(/\/+$/, '');
    if (host === 'canva.link' && cleanPath === '/nysu68khkp0z92t') {
      return DEFAULT_CANVA_EMBED_URL;
    }
    if (host === 'canva.link' && cleanPath === '/srkqh6ucuox3hwd') {
      return SCHOOL_INFO.staffCanvaEmbedUrl;
    }

    // Standard Canva design URL: /design/{designId}/{shareToken}/(edit|view|watch)
    if (host === 'canva.com' || host === 'www.canva.com') {
      const match = parsed.pathname.match(/^\/design\/([A-Za-z0-9_-]+)(?:\/([A-Za-z0-9_-]+))?/);
      if (match) {
        const designId = match[1];
        const shareToken = match[2];
        if (shareToken) {
          return `https://www.canva.com/design/${designId}/${shareToken}/view?embed`;
        }
        return `https://www.canva.com/design/${designId}/view?embed`;
      }
    }

    return null;
  } catch {
    return null;
  }
}

export function validateCanvaReferenceUrl(rawUrl: string): {
  valid: boolean;
  normalized: string;
  embedUrl: string | null;
  error?: string;
} {
  const trimmed = rawUrl.trim();
  if (!trimmed) {
    return {
      valid: false,
      normalized: '',
      embedUrl: null,
      error: 'Sila masukkan pautan Canva yang sah.',
    };
  }

  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol !== 'https:') {
      return {
        valid: false,
        normalized: trimmed,
        embedUrl: null,
        error: 'Pautan Canva mesti menggunakan protokol HTTPS yang selamat.',
      };
    }

    const host = parsed.hostname.toLowerCase();
    if (!ALLOWED_CANVA_HOSTS.has(host)) {
      return {
        valid: false,
        normalized: trimmed,
        embedUrl: null,
        error: 'Hanya domain rasmi canva.link atau www.canva.com dibenarkan.',
      };
    }

    const embedUrl = deriveCanvaEmbedUrl(parsed.toString());
    return {
      valid: true,
      normalized: parsed.toString(),
      embedUrl,
    };
  } catch {
    return {
      valid: false,
      normalized: trimmed,
      embedUrl: null,
      error: 'Format URL Canva tidak sah.',
    };
  }
}

export function loadCanvaRefConfig(): CanvaReferenceConfig {
  try {
    const raw = localStorage.getItem(CONFIG_STORAGE_KEY);
    if (!raw) return DEFAULT_CANVA_CONFIG;
    const parsed = JSON.parse(raw) as Partial<CanvaReferenceConfig>;
    const check = validateCanvaReferenceUrl(parsed.sourceUrl ?? DEFAULT_CANVA_REF_URL);
    if (!check.valid) return DEFAULT_CANVA_CONFIG;

    const validEmbed =
      typeof parsed.embedUrl === 'string' && parsed.embedUrl.startsWith('https://www.canva.com/design/')
        ? parsed.embedUrl
        : check.embedUrl ?? DEFAULT_CANVA_EMBED_URL;

    return {
      sourceUrl: check.normalized,
      embedUrl: validEmbed,
      autoSyncEnabled:
        typeof parsed.autoSyncEnabled === 'boolean'
          ? parsed.autoSyncEnabled
          : DEFAULT_CANVA_CONFIG.autoSyncEnabled,
      syncIntervalMinutes:
        typeof parsed.syncIntervalMinutes === 'number' && parsed.syncIntervalMinutes >= 0
          ? parsed.syncIntervalMinutes
          : DEFAULT_CANVA_CONFIG.syncIntervalMinutes,
    };
  } catch {
    return DEFAULT_CANVA_CONFIG;
  }
}

export function saveCanvaRefConfig(config: CanvaReferenceConfig): void {
  try {
    localStorage.setItem(CONFIG_STORAGE_KEY, JSON.stringify(config));
  } catch {
    // Ignore storage quota errors
  }
  notifyCanvaRefUpdated();
}

export function loadCanvaRefState(): CanvaReferenceState {
  try {
    const raw = localStorage.getItem(STATE_STORAGE_KEY);
    if (!raw) return DEFAULT_CANVA_STATE;
    const parsed = JSON.parse(raw) as Partial<CanvaReferenceState>;
    return {
      lastSyncedAt: typeof parsed.lastSyncedAt === 'string' ? parsed.lastSyncedAt : null,
      syncCount: typeof parsed.syncCount === 'number' ? parsed.syncCount : 0,
      lastTrigger: parsed.lastTrigger ?? 'startup',
    };
  } catch {
    return DEFAULT_CANVA_STATE;
  }
}

function saveCanvaRefState(state: CanvaReferenceState): void {
  try {
    localStorage.setItem(STATE_STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage quota errors
  }
  notifyCanvaRefUpdated();
}

export function triggerCanvaSync(
  trigger: CanvaReferenceState['lastTrigger'] = 'manual'
): CanvaReferenceState {
  const prev = loadCanvaRefState();
  const next: CanvaReferenceState = {
    lastSyncedAt: new Date().toISOString(),
    syncCount: prev.syncCount + 1,
    lastTrigger: trigger,
  };
  saveCanvaRefState(next);
  return next;
}

export function buildLiveCanvaIframeSrc(embedUrl: string, syncCount: number): string {
  try {
    const url = new URL(embedUrl);
    if (url.protocol !== 'https:' || !ALLOWED_CANVA_HOSTS.has(url.hostname.toLowerCase())) {
      return DEFAULT_CANVA_EMBED_URL;
    }
    url.searchParams.set('embed', '');
    if (syncCount > 0) {
      url.searchParams.set('sync', String(syncCount));
    }
    return url.toString();
  } catch {
    return DEFAULT_CANVA_EMBED_URL;
  }
}

export function useCanvaReference(): {
  config: CanvaReferenceConfig;
  state: CanvaReferenceState;
} {
  const [config, setConfig] = useState<CanvaReferenceConfig>(() => loadCanvaRefConfig());
  const [state, setState] = useState<CanvaReferenceState>(() => loadCanvaRefState());

  useEffect(() => {
    const refresh = () => {
      setConfig(loadCanvaRefConfig());
      setState(loadCanvaRefState());
    };
    window.addEventListener(CANVA_REF_UPDATED_EVENT, refresh);
    window.addEventListener('storage', refresh);
    return () => {
      window.removeEventListener(CANVA_REF_UPDATED_EVENT, refresh);
      window.removeEventListener('storage', refresh);
    };
  }, []);

  return { config, state };
}
