import type { State } from './rules';
import type { MasteryStorage } from './mastery';
import { storageForRecord, writeConfirmed } from './save-storage';

export const MOSS_REQUEST = 'Leave me at Stone Pier. Take Pip and Rue home, then come back for me.';
export const MOSS_ENTRY_TITLE = 'Moss’s Own Crossing';
export const HARBOR_LOG_KEY = 'last-ferry.harbor-log.v1';

// Each first delivery must happen while Moss is at Stone, even if the rabbits
// travel separately. A later stop at Stone cannot qualify an earlier delivery.
export function rabbitsCameHomeFirst(history: readonly State[]): boolean {
  return ['rabbit-1', 'rabbit-2'].every(id => {
    const arrival = history.find(state => state.delivered.includes(id));
    return arrival?.waitingByPier['stone-pier']?.includes('sheep-1') === true;
  });
}

// Keepsakes survive replacing a Journey. None implies a lantern rating.
// Unknown bytes (including a future format) stay intact on disk.
type Keepsake = 'rue-lantern' | 'moss-own-crossing' | 'nells-tow';
function readEntries(raw: string | null): Keepsake[] {
  if (raw === null) return [];
  const record = JSON.parse(raw);
  const allowed = record?.version === 1 ? ['rue-lantern', 'moss-own-crossing']
    : record?.version === 2 ? ['rue-lantern', 'moss-own-crossing', 'nells-tow'] : null;
  if (!allowed || !Array.isArray(record.entries) || Object.keys(record).length !== 2 ||
    record.entries.length > allowed.length || !record.entries.every((id: unknown) => typeof id === 'string' && allowed.includes(id)))
    throw new Error('Unrecognized Harbor entry');
  return record.entries;
}

export class HarborEntryStore {
  private entries = new Set<Keepsake>();
  private unsaved = false;
  issue: string | null = null;

  constructor(private getStorage: () => MasteryStorage = () => storageForRecord(HARBOR_LOG_KEY)) {
    try {
      this.entries = new Set(readEntries(this.getStorage().getItem(HARBOR_LOG_KEY)));
    } catch {
      this.issue = 'The saved Harbor log could not be read. New entries last for this visit.';
    }
  }

  get mossEarned() {
    return this.entries.has('moss-own-crossing');
  }

  get holdingRescued() {
    return this.entries.has('rue-lantern');
  }

  get nellEarned() {
    return this.entries.has('nells-tow');
  }

  keep(entry: Keepsake) {
    if (!this.entries.has(entry)) {
      this.entries.add(entry);
      this.unsaved = true;
    }
    this.retry();
  }

  retry() {
    if (this.unsaved || this.issue) this.refresh();
  }

  refresh() {
    try {
      const storage = this.getStorage();
      const saved = readEntries(storage.getItem(HARBOR_LOG_KEY));
      for (const id of saved) this.entries.add(id);
      if ([...this.entries].some(id => !saved.includes(id))) {
        const raw = JSON.stringify({ version: this.nellEarned ? 2 : 1, entries: [...this.entries].sort() });
        writeConfirmed(storage, HARBOR_LOG_KEY, raw);
      }
      this.unsaved = false;
      this.issue = null;
    } catch {
      this.issue = 'New Harbor log entries last for this visit. Saving is unavailable on this device.';
    }
  }
}
