export interface RecordItem {
  id: string;
  values: Record<string, unknown>;
}

export interface SavedRecord extends RecordItem {
  blockId: string | null;
  createdAt: string | null;
  referenceNo: string | null;
}

export interface SavedRecordsPage {
  totalRecord: number;
  totalPage: number;
  currentPage: number;
  perPage: number;
  nextPage: boolean;
  prevPage: boolean;
  records: SavedRecord[];
}

// A file chosen in an attachment field. `file` only exists in the browser.
export interface PickedFile {
  uri: string;
  name: string;
  mimeType?: string;
  file?: File;
  latitude?: number | null; // set for camera photos
  longitude?: number | null;
}

export type FormValues = Record<string, unknown>;

// The location chosen for a record. Latitude and longitude stay null until the pin is placed.
export interface Place {
  location: string;
  latitude: number | null;
  longitude: number | null;
}
