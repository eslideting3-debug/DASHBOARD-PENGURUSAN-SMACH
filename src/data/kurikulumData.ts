import { Committee } from './types';
import {
  LINKED_KURIKULUM_COMMITTEES,
  LINKED_PANITIA_BY_BIDANG,
} from './linkedCommitteeDefaults';

export const KURIKULUM_COMMITTEES: Committee[] = LINKED_KURIKULUM_COMMITTEES;

export interface PanitiaDetail {
  bidang: string;
  gkmp: string;
  setiausahaBidang: string;
  panitiaList: {
    nama: string;
    ketua: string;
    setiausaha?: string;
    ahli: string[];
  }[];
}

export const PANITIA_BY_BIDANG: PanitiaDetail[] = LINKED_PANITIA_BY_BIDANG;
