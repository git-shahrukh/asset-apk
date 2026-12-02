export type FieldType ='text' | 'number' | 'boolean' | 'date' | 'datetime' | 'time' | 'select' | 'multiselect' | 'file' | 'image' | 'video' | 'audio' | 'json' | 'object' | 'array'|'relationship'|(string & {})|'durations'|'user'|'location'|'currency'|'photo'|'attachment';

export interface Field{
    id: string;
  label: string;
  type: FieldType;
  required: boolean;
  isTitle: boolean;  // set_as_title: this field's value names the record
  options: string[]; // for "select"
  relation: { blockId: string; blockName: string } | null; // for "relationship"
  visibleTo: string[];  // userType: roles that can see it (empty = everyone)
  hiddenFrom: string[]; // hideFrom: roles that can't see it
}

// Compatibility type exports; feature-owned types are defined alongside their features.
export type { Block } from '../features/blocks/types';
export type { FormValues, PickedFile, Place, RecordItem } from '../features/records/types';
