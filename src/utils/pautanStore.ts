export type PautanCategory = 'teras' | 'kpm' | 'smach';

export type PautanIconKey =
  | 'idme'
  | 'hrmis'
  | 'spads'
  | 'delima'
  | 'infomurid'
  | 'winjaws'
  | 'didik'
  | 'eoperasi'
  | 'epangkat'
  | 'ssdm'
  | 'epenyata'
  | 'smach-rasmi'
  | 'smach-youtube'
  | 'smart-hem'
  | 'opr-kosbp'
  | 'smach-tv'
  | 'info-media-2025'
  | 'info-media-2026'
  | 'ekoko'
  | 'telegram'
  | 'canva-ref'
  | 'custom';

export interface PautanAppItem {
  id: string;
  name: string;
  description: string;
  category: PautanCategory;
  iconKey: PautanIconKey;
  url: string;
  defaultUrl: string;
  isPrimary?: boolean;
  isCustom?: boolean;
}

const STORAGE_KEY = 'smach_pautan_penting_v1';

export const DEFAULT_PAUTAN_APPS: PautanAppItem[] = [
  // 3 Aplikasi Teras (Diminta secara khusus)
  {
    id: 'app-idme',
    name: 'IDME',
    description: 'Aplikasi Sistem Pengurusan Identiti (KPM)',
    category: 'teras',
    iconKey: 'idme',
    url: 'https://idme.moe.gov.my',
    defaultUrl: 'https://idme.moe.gov.my',
    isPrimary: true,
  },
  {
    id: 'app-hrmis',
    name: 'HRMIS',
    description: 'Aplikasi Sistem Maklumat Sumber Manusia (JPA)',
    category: 'teras',
    iconKey: 'hrmis',
    url: 'https://hrmis2.eghrmis.gov.my',
    defaultUrl: 'https://hrmis2.eghrmis.gov.my',
    isPrimary: true,
  },
  {
    id: 'app-spads',
    name: 'SPADS App',
    description: 'Aplikasi Portal Online & Menu SPADS SMACH (AppSheet)',
    category: 'teras',
    iconKey: 'spads',
    url: 'https://www.appsheet.com',
    defaultUrl: 'https://www.appsheet.com',
    isPrimary: true,
  },

  // Sistem KPM & Kerajaan (Rujukan Imej 1 & 2)
  {
    id: 'app-delima',
    name: 'DELIMA',
    description: 'Aplikasi Pelantar Pembelajaran Digital KPM',
    category: 'kpm',
    iconKey: 'delima',
    url: 'https://delima.moe.edu.my',
    defaultUrl: 'https://delima.moe.edu.my',
  },
  {
    id: 'app-infomurid',
    name: 'INFO MURID',
    description: 'ISIS (Integrated Student Information System)',
    category: 'kpm',
    iconKey: 'infomurid',
    url: 'https://infomurid.com',
    defaultUrl: 'https://infomurid.com',
  },
  {
    id: 'app-winjaws',
    name: 'WINJAWS',
    description: 'Aplikasi Jadual Waktu Persekolahan',
    category: 'kpm',
    iconKey: 'winjaws',
    url: 'https://www.winjaws.com',
    defaultUrl: 'https://www.winjaws.com',
  },
  {
    id: 'app-didik',
    name: 'DIDIK DIGITAL',
    description: 'Aplikasi Sistem eWallet Sekolah',
    category: 'kpm',
    iconKey: 'didik',
    url: 'https://ng.didikdigital.my',
    defaultUrl: 'https://ng.didikdigital.my',
  },
  {
    id: 'app-eoperasi',
    name: 'eOPERASI',
    description: 'Aplikasi Sistem Modul Pengurusan Guru',
    category: 'kpm',
    iconKey: 'eoperasi',
    url: 'https://eoperasi.moe.gov.my',
    defaultUrl: 'https://eoperasi.moe.gov.my',
  },
  {
    id: 'app-epangkat',
    name: 'ePANGKAT',
    description: 'Aplikasi Sistem Pengurusan Kenaikan Pangkat',
    category: 'kpm',
    iconKey: 'epangkat',
    url: 'https://epangkat.moe.gov.my',
    defaultUrl: 'https://epangkat.moe.gov.my',
  },
  {
    id: 'app-ssdm',
    name: 'SSDM',
    description: 'Aplikasi Sistem Sahsiah Diri Murid',
    category: 'kpm',
    iconKey: 'ssdm',
    url: 'https://ssdm.moe.gov.my',
    defaultUrl: 'https://ssdm.moe.gov.my',
  },
  {
    id: 'app-epenyata',
    name: 'ePENYATA GAJI',
    description: 'Aplikasi Sistem Penyata Gaji & Laporan (ANM)',
    category: 'kpm',
    iconKey: 'epenyata',
    url: 'https://epenyatagaji-laporan.anm.gov.my',
    defaultUrl: 'https://epenyatagaji-laporan.anm.gov.my',
  },

  // Aplikasi Sekolah & Menu SPADS (Rujukan Imej 3)
  {
    id: 'app-smach-central-hub',
    name: 'SMACH CENTRAL DATA HUB',
    description: 'Pangkalan Data Utama & Repositori Berpusat Pelbagai Unit SMACH',
    category: 'smach',
    iconKey: 'smach-rasmi',
    url: 'https://script.google.com/a/macros/moe-dl.edu.my/s/AKfycbwA7fEPMDf26HtYPfTmNszcjHx9ElOLCM-kONpk8CdIq6TnmJWd2VRrny3WSdnBBAmQ/exec',
    defaultUrl:
      'https://script.google.com/a/macros/moe-dl.edu.my/s/AKfycbwA7fEPMDf26HtYPfTmNszcjHx9ElOLCM-kONpk8CdIq6TnmJWd2VRrny3WSdnBBAmQ/exec',
  },
  {
    id: 'app-smach-canva-ref',
    name: 'RUJUKAN CANVA SMACH 2026',
    description: 'Pautan Rujukan Canva Rasmi SMACH (Disegerak Secara Langsung)',
    category: 'smach',
    iconKey: 'canva-ref',
    url: 'https://canva.link/nysu68khkp0z92t',
    defaultUrl: 'https://canva.link/nysu68khkp0z92t',
  },
  {
    id: 'app-smach-rasmi',
    name: 'SMACH RASMI',
    description: 'Aplikasi Maklumat Rasmi SMACH',
    category: 'smach',
    iconKey: 'smach-rasmi',
    url: '',
    defaultUrl: '',
  },
  {
    id: 'app-smach-youtube',
    name: 'SMACH YOUTUBE CHANNEL',
    description: 'Aplikasi Youtube Rasmi Smach',
    category: 'smach',
    iconKey: 'smach-youtube',
    url: 'https://www.youtube.com',
    defaultUrl: 'https://www.youtube.com',
  },
  {
    id: 'app-smart-hem',
    name: 'SMART_HEM',
    description: 'Aplikasi Sistem Maklumat & Rekod Terancang HEM',
    category: 'smach',
    iconKey: 'smart-hem',
    url: '',
    defaultUrl: '',
  },
  {
    id: 'app-opr-kosbp',
    name: 'OPR_KOSBP',
    description: 'Aplikasi Laporan Kokurikulum SBP',
    category: 'smach',
    iconKey: 'opr-kosbp',
    url: '',
    defaultUrl: '',
  },
  {
    id: 'app-smach-tv',
    name: 'SMACH TV',
    description: 'Aplikasi Tiktok Smach',
    category: 'smach',
    iconKey: 'smach-tv',
    url: 'https://www.tiktok.com',
    defaultUrl: 'https://www.tiktok.com',
  },
  {
    id: 'app-info-media-2025',
    name: 'INFO MEDIA SMACH 2025',
    description: 'Aplikasi Info Media Smach 2025',
    category: 'smach',
    iconKey: 'info-media-2025',
    url: '',
    defaultUrl: '',
  },
  {
    id: 'app-info-media-2026',
    name: 'INFO MEDIA SMACH 2026',
    description: 'Aplikasi Info Media Smach 2026',
    category: 'smach',
    iconKey: 'info-media-2026',
    url: '',
    defaultUrl: '',
  },
  {
    id: 'app-ekoko-2026',
    name: 'eKOKO SMACH 2026',
    description: 'Aplikasi Laporan & Rekod Kokurikulum SMACH 2026',
    category: 'smach',
    iconKey: 'ekoko',
    url: '',
    defaultUrl: '',
  },
  {
    id: 'app-telegram-group',
    name: 'GROUP TELEGRAM RASMI SMACH',
    description: 'Saluran / Kumpulan Telegram Rasmi Warga & Info Sekolah (t.me)',
    category: 'smach',
    iconKey: 'telegram',
    url: '',
    defaultUrl: '',
  },
];

export function loadPautanApps(): PautanAppItem[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_PAUTAN_APPS;
    const saved = JSON.parse(raw) as PautanAppItem[];
    if (!Array.isArray(saved)) return DEFAULT_PAUTAN_APPS;

    const savedMap = new Map(saved.map((item) => [item.id, item]));
    const mergedDefaults = DEFAULT_PAUTAN_APPS.map((def) => {
      const match = savedMap.get(def.id);
      return match
        ? {
            ...def,
            name: match.name ?? def.name,
            description: match.description ?? def.description,
            url: match.url ?? def.url,
          }
        : def;
    });
    const customItems = saved.filter((item) => item.isCustom);
    return [...mergedDefaults, ...customItems];
  } catch {
    return DEFAULT_PAUTAN_APPS;
  }
}

export function savePautanApps(items: PautanAppItem[]): void {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
}
