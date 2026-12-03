import type { FormValues } from '../features/records/types';

export type RootStackParamList = {
  Login: undefined;
  Blocks: undefined;
  BlockRecords: { blockId: string; blockName: string };
  RecordForm: { blockId: string; blockName: string; recordId?: string; initialValues?: FormValues };
  OcrTest: undefined;
};
