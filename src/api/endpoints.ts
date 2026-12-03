// Compatibility exports; endpoint implementations live with their owning features.
export { login } from '../features/auth/api/authApi';
export { getBlocks } from '../features/blocks/api/blocksApi';
export { createRecord, deleteRecord, getFields, getRecords, getSavedRecords, recordTitle, updateRecord } from '../features/records/api/recordsApi';
export { getUsers } from '../features/records/api/userOptionsApi';
export type { Option } from '../features/records/api/userOptionsApi';
export { reverseGeocode, searchPlace, suggestPlaces } from '../features/records/api/locationApi';
export type { PlaceSuggestion } from '../features/records/api/locationApi';
