import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { useCreateRecord, useFields, useUpdateRecord } from '../queries';
import { EmptyView, ErrorView, Loader, showPopup } from '../../../components/ui';
import { DynamicForm } from '../components/DynamicForm';
import type { RootStackParamList } from '../../../navigation/types';
import { hasPermission } from '../../auth/policies/permissions';
import { useAuth } from '../../auth/store/authStore';

type Props = NativeStackScreenProps<RootStackParamList, 'RecordForm'>;

export function RecordFormScreen({ route, navigation }: Props) {
  const { blockId, blockName, recordId, initialValues } = route.params;
  const permissions = useAuth((s) => s.user?.permissions);
  const { data: fields, isLoading, error, refetch } = useFields(blockId);
  const createRecord = useCreateRecord(blockId);
  const updateRecord = useUpdateRecord(blockId, recordId ?? '');
  const editing = !!recordId;
  const canRead = hasPermission(permissions, blockId, 'read');
  const canWrite = hasPermission(permissions, blockId, editing ? 'update' : 'create');

  if (!canRead || !canWrite) return <EmptyView title="Access restricted" message={`You do not have permission to ${editing ? 'update' : 'create'} records in this module.`} icon="lock-closed-outline" />;
  if (isLoading) return <Loader />;
  if (error) return <ErrorView message={error.message} onRetry={refetch} />;
  if (!fields?.length) return <EmptyView message="This module has no fields yet." />;

  return (
    <DynamicForm
      fields={fields}
      initialValues={initialValues}
      submitLabel={editing ? 'Update' : 'Save'}
      onSubmit={async (values) => {
        if (editing) await updateRecord.mutateAsync(values);
        else await createRecord.mutateAsync(values);
        navigation.goBack();
        showPopup(editing ? 'Record updated' : 'Data saved', `${blockName} was ${editing ? 'updated' : 'saved'} successfully.`);
      }}
    />
  );
}
