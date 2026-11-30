import { ApiError, api } from '../../../services/api/client';
import type { Field } from '../../../api/types';
import type { FormValues, PickedFile, RecordItem } from '../types';

const PATHS = {
  fields: '/fields/lists', // ?block_id=<block id>          fields of that block
  createRecord: (blockId: string) => `/records/${blockId}/create`, // save record
  relationOptions: (blockId: string) => `/records/${blockId}/relation_list`,
};

// Files take longer to send than the normal 20 second timeout allows.
const UPLOAD_TIMEOUT_MS = 120_000;

interface RawField {
  id: string;
  label: string;
  type: string;
  status: string;
  options: string[] | null;
  userType: string[] | null;
  hideFrom: string[] | null;
  set_as_title: boolean;
  isRequired: boolean;
  blockRelation: { relationBlock: { id: string; singular_name: string } }[] | null;
}

// ---------- Fields (only active) ----------
export async function getFields(blockId: string): Promise<Field[]> {
  const { data } = await api.get(PATHS.fields, { params: { block_id: blockId } });
  return (data.fields as RawField[]).filter((f) => f.status === 'active').map(toField);
}

function toField(f: RawField): Field {
  const related = f.blockRelation?.[0]?.relationBlock;
  return {
    id: f.id,
    label: f.label.trim(),
    type: f.type,
    required: f.isRequired,
    isTitle: f.set_as_title,
    options: f.options ?? [],
    relation: related ? { blockId: related.id, blockName: related.singular_name } : null,
    visibleTo: f.userType ?? [],
    hiddenFrom: f.hideFrom ?? [],
  };
}

// ---------- Records (used by relationship pickers) ----------
// Not connected yet: relationship pickers show "Couldn't load the … list" until the
// records API is shared. Then call it here and map rows to { id, values }.
// export async function getRecords(blockId: string): Promise<RecordItem[]> {
//   const { data } = await api.get(PATHS.relationOptions(blockId));
//   console.log('relation_list response:', JSON.stringify(data, null, 2));
//
//   const rows: any[] = data.records ?? data.data ?? data;
//   if (!Array.isArray(rows)) throw new ApiError('relation_list did not return an array');
//
//   return rows.map((r) => ({
//     id: String(r.id),
//     values: r.values ?? r.data ?? r,
//   }));
// }
export async function getRecords(blockId: string): Promise<RecordItem[]> {
  const { data } = await api.get(PATHS.relationOptions(blockId));

  const rows = data?.relation_records;
  if (!Array.isArray(rows)) throw new ApiError('relation_list did not return relation_records');

  return rows.map((r: { id: string; name?: string }) => ({
    id: String(r.id),
    values: { name: r.name ?? '' },
  }));
}

// A record's display name is the value of the field marked set_as_title.
export function recordTitle(record: RecordItem, fields: Field[]) {
  const titleField = fields.find((f) => f.isTitle);
  // const value = titleField ? record.values[titleField.id] : undefined;
  const value = (titleField ? record.values[titleField.id] : undefined) ?? record.values.name;
  return value ? String(value) : `#${record.id.slice(0, 8)}`;
}

function isPickedFile(value: unknown): value is PickedFile {
  return typeof value === 'object' && value !== null && 'uri' in value;
}

// A phone sends a file as { uri, name, type }. The browser needs the real File.
function toUploadPart(file: PickedFile) {
  return (file.file ?? { uri: file.uri, name: file.name, type: file.mimeType ?? 'application/octet-stream' }) as Blob;
}

// Empty fields reach here as '' or null. Only these are dropped, so a typed 0 is still sent.
function onlyFilled(values: FormValues): FormValues {
  return Object.fromEntries(Object.entries(values).filter(([, value]) => value != null && value !== ''));
}

// A browser file's uri can be megabytes of text, so the log shows only its name.
function logPayload(blockId: string, filled: FormValues) {
  const text = JSON.stringify(filled, (_key, value) => (isPickedFile(value) ? `file: ${value.name}` : value), 2);
  if (__DEV__) console.log(`POST ${PATHS.createRecord(blockId)} payload:`, text);
}

// save new records in block
export async function createRecord(blockId: string, values: FormValues): Promise<void> {
  const filled = onlyFilled(values);
  // __DEV__ is false in a release build, so user data never goes to the device log.
  if (__DEV__) logPayload(blockId, filled);

  if (!Object.values(filled).some(isPickedFile)) {
    const { data } = await api.post(PATHS.createRecord(blockId), filled);
    if (__DEV__) console.log('Backend response:', data);
    return;
  }

  // JSON can't carry a file, so a record with a file goes as multipart/form-data.
  const form = new FormData();
  for (const [id, value] of Object.entries(filled)) {
    if (isPickedFile(value)) form.append(id, toUploadPart(value));
    else form.append(id, String(value));
  }
  const { data } = await api.post(PATHS.createRecord(blockId), form, { timeout: UPLOAD_TIMEOUT_MS });
  if (__DEV__) console.log('Backend response:', data);
}
