import { validateInventoryLot, validateMenuSelections } from '../domain/contract';
import type { InventoryLot, MenuSelection } from '../domain/types';

/** Personal-only state. Draft allocations are derived from this ORIGINAL snapshot, not persisted. */
export interface SessionDraft {
  catalogRevision: string;
  selections: MenuSelection[];
  inventorySnapshot: InventoryLot[];
  asOfDate?: string;
}

export interface SessionEnvelope extends SessionDraft {
  format: 'solar-master-chef-session';
  schemaVersion: 1;
  revision: number;
  savedAt: string;
}

export type SessionErrorCode =
  | 'UNAVAILABLE' | 'OPEN_FAILED' | 'BLOCKED' | 'READ_FAILED' | 'SAVE_FAILED'
  | 'QUOTA_EXCEEDED' | 'VERSION_UNSUPPORTED' | 'IMPORT_INVALID'
  | 'IMPORT_TOO_LARGE' | 'CONFIRMATION_REQUIRED' | 'CATALOG_MISMATCH'
  | 'REVISION_CONFLICT' | 'NOT_FOUND' | 'STORAGE_CORRUPT';
export type SessionResult<T> =
  | { ok: true; value: T }
  | { ok: false; code: SessionErrorCode; message: string };

export interface SessionRepositoryOptions {
  indexedDb?: IDBFactory;
  now?: () => Date;
  maxImportBytes?: number;
}

export type PreWriteValidationResult =
  | SessionResult<void>
  | { ok: boolean; code?: SessionErrorCode; message?: string }
  | boolean;

export interface ImportSessionSettings {
  catalogRevision: string;
  confirmReplace?: boolean;
  expectedRevision?: number | null;
  validateBeforeWrite?: (envelope: SessionEnvelope) => PreWriteValidationResult;
}

const FORMAT = 'solar-master-chef-session';
const DB_NAME = 'solar-master-chef-session';
const STORE_NAME = 'sessions';
const CURRENT_KEY = 'current';
const DEFAULT_MAX_BYTES = 1024 * 1024;
const prohibitedKeys = new Set(['__proto__', 'prototype', 'constructor']);
const requiredDraftKeys = ['catalogRevision', 'selections', 'inventorySnapshot'];
const allowedDraftKeys = [...requiredDraftKeys, 'asOfDate'];
const requiredEnvelopeKeys = [...requiredDraftKeys, 'format', 'schemaVersion', 'revision', 'savedAt'];
const allowedEnvelopeKeys = [...requiredEnvelopeKeys, 'asOfDate'];

const fail = <T>(code: SessionErrorCode, message: string): SessionResult<T> => ({ ok: false, code, message });
const pass = <T>(value: T): SessionResult<T> => ({ ok: true, value });
const object = (value: unknown): value is Record<string, unknown> =>
  value !== null && typeof value === 'object' && !Array.isArray(value) &&
  (Object.getPrototypeOf(value) === Object.prototype || Object.getPrototypeOf(value) === null);
const validKeySet = (value: Record<string, unknown>, required: string[], allowed: string[]): boolean => {
  const keys = Object.keys(value);
  return required.every(key => keys.includes(key)) && keys.every(key => allowed.includes(key));
};
const revisionValid = (value: unknown): value is number =>
  typeof value === 'number' && Number.isSafeInteger(value) && value > 0;
const catalogValid = (value: unknown): value is string =>
  typeof value === 'string' && value.length > 0 && value.length <= 128 &&
  value.trim() === value && [...value].every(char => char.charCodeAt(0) >= 32);

// Reject dangerous object keys before merging any untrusted data, including nested overrides.
// Bounded traversal also rejects cycles, accessor properties, functions and exotic prototypes.
function safeTree(value: unknown): boolean {
  const seen = new WeakSet<object>();
  let count = 0;
  const visit = (node: unknown, depth: number): boolean => {
    if (++count > 20000 || depth > 48) return false;
    if (node === null || typeof node === 'string' || typeof node === 'boolean') return true;
    if (typeof node === 'number') return Number.isFinite(node);
    if (typeof node !== 'object') return false;
    if (seen.has(node)) return false;
    seen.add(node);
    if (!Array.isArray(node) && !object(node)) return false;
    for (const key of Object.keys(node)) {
      if (prohibitedKeys.has(key)) return false;
      const descriptor = Object.getOwnPropertyDescriptor(node, key);
      if (!descriptor || !('value' in descriptor) || !visit(descriptor.value, depth + 1)) return false;
    }
    return true;
  };
  return visit(value, 0);
}

function parseDraft(input: unknown): SessionResult<SessionDraft> {
  if (!object(input) || !validKeySet(input, requiredDraftKeys, allowedDraftKeys) || !safeTree(input))
    return fail('IMPORT_INVALID', 'Session must contain only catalogRevision, selections and original inventorySnapshot');
  if (!catalogValid(input.catalogRevision))
    return fail('IMPORT_INVALID', 'A nonempty catalog revision (at most 128 characters) is required');
  if (input.asOfDate !== undefined && (typeof input.asOfDate !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(input.asOfDate)))
    return fail('IMPORT_INVALID', 'Session asOfDate must be a YYYY-MM-DD date string');
  const selected = validateMenuSelections(input.selections);
  if (!selected.ok) return fail('IMPORT_INVALID', `Invalid menu selections: ${selected.errors.join('; ')}`);
  if (!Array.isArray(input.inventorySnapshot))
    return fail('IMPORT_INVALID', 'Original inventory snapshot must be an array');
  const lots: InventoryLot[] = [];
  const lotIds = new Set<string>();
  for (const raw of input.inventorySnapshot) {
    const checked = validateInventoryLot(raw);
    if (!checked.ok) return fail('IMPORT_INVALID', `Invalid inventory lot: ${checked.errors.join('; ')}`);
    if (lotIds.has(checked.value.id)) return fail('IMPORT_INVALID', `Duplicate inventory lot ${checked.value.id}`);
    lotIds.add(checked.value.id);
    lots.push(checked.value);
  }
  // Copy only explicitly validated fields, never embed derived allocations or source-owned catalog records.
  return pass({
    catalogRevision: input.catalogRevision,
    selections: structuredClone(selected.value),
    inventorySnapshot: structuredClone(lots),
    ...(typeof input.asOfDate === 'string' ? { asOfDate: input.asOfDate } : {}),
  });
}

function parseEnvelope(input: unknown): SessionResult<SessionEnvelope> {
  if (!object(input) || !safeTree(input)) return fail('IMPORT_INVALID', 'Session backup must be a plain JSON object');
  if (input.schemaVersion !== 1) return fail('VERSION_UNSUPPORTED', 'Unsupported session schemaVersion; explicit migration is required');
  if (!validKeySet(input, requiredEnvelopeKeys, allowedEnvelopeKeys) || input.format !== FORMAT)
    return fail('IMPORT_INVALID', 'Session backup has an invalid format or unexpected fields');
  if (!revisionValid(input.revision)) return fail('IMPORT_INVALID', 'Session revision must be a positive safe integer');
  if (typeof input.savedAt !== 'string' || !Number.isFinite(Date.parse(input.savedAt)) ||
      new Date(input.savedAt).toISOString() !== input.savedAt)
    return fail('IMPORT_INVALID', 'Session savedAt must be an ISO timestamp');
  const draft = parseDraft({
    catalogRevision: input.catalogRevision,
    selections: input.selections,
    inventorySnapshot: input.inventorySnapshot,
    ...(typeof input.asOfDate === 'string' ? { asOfDate: input.asOfDate } : {}),
  });
  if (!draft.ok) return draft;
  return pass({ format: FORMAT, schemaVersion: 1, revision: input.revision,
    savedAt: input.savedAt, ...draft.value });
}

export function parseSessionEnvelopeJson(
  json: string,
  maxImportBytes: number = DEFAULT_MAX_BYTES
): SessionResult<SessionEnvelope> {
  if (typeof json !== 'string' || !Number.isSafeInteger(maxImportBytes) || maxImportBytes <= 0)
    return fail('IMPORT_INVALID', 'Invalid JSON backup or import size limit');
  if (new TextEncoder().encode(json).byteLength > maxImportBytes)
    return fail('IMPORT_TOO_LARGE', `Backup exceeds ${maxImportBytes} bytes; nothing was written`);
  let input: unknown;
  try { input = JSON.parse(json); }
  catch { return fail('IMPORT_INVALID', 'Backup is not valid JSON'); }
  return parseEnvelope(input);
}

function storageError(input: unknown): SessionResult<SessionEnvelope | null> {
  if (input === undefined || input === null) return pass(null);
  const parsed = parseEnvelope(input);
  if (!parsed.ok) {
    const futureVersion = object(input) && Object.hasOwn(input, 'schemaVersion') &&
      parsed.code === 'VERSION_UNSUPPORTED';
    return fail(futureVersion ? 'VERSION_UNSUPPORTED' : 'STORAGE_CORRUPT',
      `Stored session cannot be trusted: ${parsed.message}`);
  }
  return pass(parsed.value);
}

function failureFromDom(error: DOMException | Error | null, fallback: SessionErrorCode): SessionResult<never> {
  if (error?.name === 'QuotaExceededError')
    return fail('QUOTA_EXCEEDED', 'Storage quota exceeded; the session was not saved. Export an accessible backup.');
  return fail(fallback, error?.message || 'Browser storage operation failed; no save was confirmed');
}

export function createSessionRepository(options: SessionRepositoryOptions = {}) {
  const indexedDb = Object.hasOwn(options, 'indexedDb') ? options.indexedDb : globalThis.indexedDB;
  const now = options.now ?? (() => new Date());
  const maxImportBytes = options.maxImportBytes ?? DEFAULT_MAX_BYTES;

  async function open(): Promise<SessionResult<IDBDatabase>> {
    if (!indexedDb) return fail('UNAVAILABLE', 'IndexedDB is unavailable (storage disabled or ephemeral browser)');
    return new Promise(resolve => {
      let settled = false;
      const finish = (result: SessionResult<IDBDatabase>) => {
        if (settled) { if (result.ok) result.value.close(); return; }
        settled = true;
        resolve(result);
      };
      try {
        const request = indexedDb.open(DB_NAME, 1);
        request.onupgradeneeded = () => {
          try {
            const db = request.result;
            if (!db.objectStoreNames.contains(STORE_NAME)) db.createObjectStore(STORE_NAME);
          } catch { finish(fail('OPEN_FAILED', 'Could not initialize session object store')); }
        };
        request.onerror = () => finish(failureFromDom(request.error, 'OPEN_FAILED'));
        request.onblocked = () => finish(fail('BLOCKED', 'Another tab blocked opening the session database'));
        request.onsuccess = () => finish(pass(request.result));
      } catch (error) {
        finish(failureFromDom(error instanceof Error ? error : null, 'OPEN_FAILED'));
      }
    });
  }

  /** Validate stored data before returning; readonly transactions are never allowed to claim a save. */
  async function read(): Promise<SessionResult<SessionEnvelope | null>> {
    const opened = await open();
    if (!opened.ok) return opened;
    const db = opened.value;
    return new Promise(resolve => {
      let settled = false;
      let candidate: SessionResult<SessionEnvelope | null> = pass(null);
      const finish = (result: SessionResult<SessionEnvelope | null>) => {
        if (settled) return;
        settled = true;
        db.close();
        resolve(result);
      };
      try {
        const tx = db.transaction(STORE_NAME, 'readonly');
        tx.oncomplete = () => finish(candidate);
        tx.onabort = () => finish(failureFromDom(tx.error, 'READ_FAILED'));
        tx.onerror = () => { /* Abort decides outcome; no premature success. */ };
        const request = tx.objectStore(STORE_NAME).get(CURRENT_KEY);
        request.onsuccess = () => { candidate = storageError(request.result); };
        request.onerror = () => { candidate = failureFromDom(request.error, 'READ_FAILED'); };
      } catch (error) {
        finish(failureFromDom(error instanceof Error ? error : null, 'READ_FAILED'));
      }
    });
  }

  async function write(draft: SessionDraft, mode: 'save' | 'import',
    options: { expectedRevision?: number | null; confirmReplace?: boolean }): Promise<SessionResult<SessionEnvelope>> {
    const validated = parseDraft(draft);
    if (!validated.ok) return validated;
    const opened = await open();
    if (!opened.ok) return opened;
    const db = opened.value;
    return new Promise(resolve => {
      let settled = false;
      let controlled: SessionResult<SessionEnvelope> | null = null;
      let pendingValue: SessionEnvelope | null = null;
      const finish = (result: SessionResult<SessionEnvelope>) => {
        if (settled) return;
        settled = true;
        db.close();
        resolve(result);
      };
      try {
        const tx = db.transaction(STORE_NAME, 'readwrite');
        // A handled request error can still be followed by transaction completion: never claim such a put succeeded.
        tx.oncomplete = () => finish(controlled ?? (pendingValue ? pass(pendingValue) : fail('SAVE_FAILED', 'No session write was completed')));
        tx.onabort = () => finish(controlled ?? failureFromDom(tx.error, 'SAVE_FAILED'));
        tx.onerror = () => { /* Wait for transaction abort, including quota failures. */ };
        const store = tx.objectStore(STORE_NAME);
        const request = store.get(CURRENT_KEY);
        request.onerror = () => { controlled = failureFromDom(request.error, 'READ_FAILED'); };
        request.onsuccess = () => {
          const current = storageError(request.result);
          if (!current.ok) { controlled = fail(current.code, current.message); tx.abort(); return; }
          const old = current.value;
          if (old !== null) {
            if (mode === 'import' && !options.confirmReplace) {
              controlled = fail('CONFIRMATION_REQUIRED', 'Import would replace an existing session; explicit confirmation is required');
              tx.abort(); return;
            }
            if (options.expectedRevision !== old.revision) {
              controlled = fail('REVISION_CONFLICT', 'Session changed; reload and confirm the exact current revision');
              tx.abort(); return;
            }
          } else if (options.expectedRevision !== undefined && options.expectedRevision !== null) {
            controlled = fail('REVISION_CONFLICT', 'No existing session matches the expected revision');
            tx.abort(); return;
          }
          const revision = old === null ? 1 : old.revision + 1;
          if (!Number.isSafeInteger(revision)) {
            controlled = fail('VERSION_UNSUPPORTED', 'Session revision exhausted; preserve a backup before migrating');
            tx.abort(); return;
          }
          let savedAt: string;
          try { savedAt = now().toISOString(); }
          catch { controlled = fail('SAVE_FAILED', 'Invalid local save clock'); tx.abort(); return; }
          pendingValue = { format: FORMAT, schemaVersion: 1, revision, savedAt,
            ...validated.value };
          try {
            const put = store.put(pendingValue, CURRENT_KEY);
            put.onerror = () => { controlled = failureFromDom(put.error, 'SAVE_FAILED'); };
          } catch (error) {
            controlled = failureFromDom(error instanceof Error ? error : null, 'SAVE_FAILED');
            tx.abort();
          }
        };
      } catch (error) {
        finish(failureFromDom(error instanceof Error ? error : null, 'SAVE_FAILED'));
      }
    });
  }

  return {
    async load(expectedCatalogRevision: string): Promise<SessionResult<{ session: SessionEnvelope | null; needsReevaluation: boolean }>> {
      if (!catalogValid(expectedCatalogRevision)) return fail('IMPORT_INVALID', 'Expected catalog revision is required');
      const result = await read();
      if (!result.ok) return result;
      return pass({ session: result.value, needsReevaluation:
        result.value !== null && result.value.catalogRevision !== expectedCatalogRevision });
    },
    save(draft: SessionDraft, settings: { expectedRevision?: number | null } = {}): Promise<SessionResult<SessionEnvelope>> {
      return write(draft, 'save', settings);
    },
    async exportJson(): Promise<SessionResult<string>> {
      const current = await read();
      if (!current.ok) return current;
      if (current.value === null) return fail('NOT_FOUND', 'No saved session is available for export');
      return pass(JSON.stringify(current.value, null, 2));
    },
    async importJson(json: string, settings: ImportSessionSettings): Promise<SessionResult<SessionEnvelope>> {
      const parsed = parseSessionEnvelopeJson(json, maxImportBytes);
      if (!parsed.ok) return parsed;
      if (!settings || !catalogValid(settings.catalogRevision))
        return fail('IMPORT_INVALID', 'A current catalog revision is required before import');
      if (parsed.value.catalogRevision !== settings.catalogRevision)
        return fail('CATALOG_MISMATCH', 'Backup catalog revision differs; reevaluate before confirming a menu');
      if (settings.validateBeforeWrite) {
        const check = settings.validateBeforeWrite(parsed.value);
        if (typeof check === 'boolean') {
          if (!check) return fail('IMPORT_INVALID', 'Session pre-write validation failed');
        } else if (!check.ok) {
          const code = ('code' in check && check.code) ? check.code : 'IMPORT_INVALID';
          return fail(code, check.message || 'Session pre-write validation failed');
        }
      }
      return write({
        catalogRevision: parsed.value.catalogRevision,
        selections: parsed.value.selections,
        inventorySnapshot: parsed.value.inventorySnapshot,
        ...(parsed.value.asOfDate ? { asOfDate: parsed.value.asOfDate } : {}),
      }, 'import', settings);
    },
  };
}
