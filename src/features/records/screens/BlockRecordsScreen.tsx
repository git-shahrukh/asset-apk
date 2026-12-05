import { useMemo, useState } from 'react';
import { ActivityIndicator, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { Button, DataTable, EmptyView, ErrorView, Input, Loader, RowActionMenu, showPopup } from '../../../components/ui';
import type { DataTableColumn } from '../../../components/ui';
import type { Field } from '../../../api/types';
import type { RootStackParamList } from '../../../navigation/types';
import { componentTokens, spacing, typography, useTheme } from '../../../theme';
import { recordTitle } from '../api/recordsApi';
import { useDeleteRecord, useFields, useSavedRecords } from '../queries';
import { hasPermission } from '../../auth/policies/permissions';
import { useAuth } from '../../auth/store/authStore';
import type { SavedRecord } from '../types';

type Props = NativeStackScreenProps<RootStackParamList, 'BlockRecords'>;

export function formatValue(value: unknown): string {
  if (value == null || value === '') return '—';
  if (typeof value === 'string' || typeof value === 'number' || typeof value === 'boolean') return String(value);
  if (Array.isArray(value)) return value.map(formatValue).join(', ');
  try {
    return JSON.stringify(value);
  } catch {
    return 'Unsupported value';
  }
}

function columnWidth(field: Field) {
  if (field.type === 'attachment' || field.type === 'location') return 220;
  if (field.label.length > 24) return 220;
  return 180;
}

export function BlockRecordsScreen({ route, navigation }: Props) {
  const { blockId, blockName } = route.params;
  const { theme } = useTheme();
  const permissions = useAuth((s) => s.user?.permissions);
  const canRead = hasPermission(permissions, blockId, 'read');
  const canCreate = hasPermission(permissions, blockId, 'create');
  const canUpdate = hasPermission(permissions, blockId, 'update');
  const canDelete = hasPermission(permissions, blockId, 'delete');
  const fieldsQuery = useFields(blockId);
  const recordsQuery = useSavedRecords(blockId);
  const deleteRecord = useDeleteRecord(blockId);
  const [search, setSearch] = useState('');
  const fields = useMemo(() => fieldsQuery.data ?? [], [fieldsQuery.data]);
  const records = useMemo(() => recordsQuery.data?.pages.flatMap((page) => page.records) ?? [], [recordsQuery.data]);
  const retry = () => { void Promise.all([fieldsQuery.refetch(), recordsQuery.refetch()]); };

  const columns = useMemo<DataTableColumn<SavedRecord>[]>(() => [
    ...fields.map((field) => ({
      key: field.id,
      header: field.label,
      width: columnWidth(field),
      render: (record: SavedRecord) => (
        <Text style={[styles.cellText, { color: theme.colors.textPrimary }]} numberOfLines={2}>
          {formatValue(record.values[field.id])}
        </Text>
      ),
      getFilterValue: (record: SavedRecord) => formatValue(record.values[field.id]),
    })),
    {
      key: 'referenceNo',
      header: 'Reference',
      width: 160,
      render: (record: SavedRecord) => <Text style={[styles.cellText, { color: theme.colors.textSecondary }]} numberOfLines={1}>{record.referenceNo ?? '—'}</Text>,
      getFilterValue: (record: SavedRecord) => record.referenceNo ?? '',
    },
    {
      key: 'createdAt',
      header: 'Created',
      width: 180,
      render: (record: SavedRecord) => <Text style={[styles.cellText, { color: theme.colors.textSecondary }]} numberOfLines={1}>{formatValue(record.createdAt)}</Text>,
      getFilterValue: (record: SavedRecord) => formatValue(record.createdAt),
    },
  ], [fields, theme.colors.textPrimary, theme.colors.textSecondary]);

  const searchQuery = search.trim().toLowerCase();
  const filteredRecords = useMemo(() => records.filter((record) => {
    if (!searchQuery) return true;
    return columns.some((column) => (column.getFilterValue?.(record) ?? '').toLowerCase().includes(searchQuery));
  }), [columns, records, searchQuery]);
  const createLabel = blockName.toLowerCase().includes('registration') ? 'Register' : 'Add record';

  if (!canRead) return <EmptyView title="Access restricted" message="You do not have permission to view this module." icon="lock-closed-outline" />;
  if (fieldsQuery.isLoading || recordsQuery.isLoading) return <Loader />;
  if (fieldsQuery.error || recordsQuery.error) return <ErrorView message={(fieldsQuery.error ?? recordsQuery.error)?.message ?? 'Unable to load records.'} onRetry={retry} />;

  return (
    <DataTable
        data={filteredRecords}
        columns={columns}
        keyExtractor={(record) => record.id}
        headerContent={(
          <View style={[styles.pageHeader, { backgroundColor: theme.colors.background }]}>
            <View style={styles.pageHeaderText}>
              <Text style={[styles.eyebrow, { color: theme.colors.primary }]}>Module records</Text>
              <Text style={[styles.pageTitle, { color: theme.colors.textPrimary }]} numberOfLines={1}>{blockName}</Text>
              <Text style={[styles.pageMeta, { color: theme.colors.textSecondary }]}>
                {filteredRecords.length} of {records.length} {records.length === 1 ? 'record' : 'records'} shown
              </Text>
            </View>
              <View style={styles.actionRow}>
              <View style={styles.searchBox}>
                <Input
                  placeholder={`Search ${blockName.toLowerCase()} records`}
                  value={search}
                  onChangeText={setSearch}
                  autoCorrect={false}
                  accessibilityLabel={`Search ${blockName} records`}
                  right={<Ionicons name="search-outline" size={componentTokens.iconSize.medium} color={theme.colors.textSecondary} />}
                />
              </View>
              {canCreate ? (
                <Button compact title={createLabel} icon="add-outline" onPress={() => navigation.navigate('RecordForm', { blockId, blockName })} />
              ) : null}
            </View>
          </View>
        )}
        renderActions={canUpdate || canDelete ? (record) => (
          <RowActionMenu
            onEdit={canUpdate ? () => navigation.navigate('RecordForm', { blockId, blockName, recordId: record.id, initialValues: record.values }) : undefined}
            onDelete={canDelete ? () => {
              deleteRecord.mutate(record.id, {
                onSuccess: () => showPopup('Record deleted', `${recordTitle(record, fields)} was deleted successfully.`),
                onError: (error) => showPopup('Delete failed', error instanceof Error ? error.message : 'Unable to delete this record.'),
              });
            } : undefined}
            disabled={deleteRecord.isPending}
          />
        ) : undefined}
        refreshing={recordsQuery.isRefetching || fieldsQuery.isRefetching}
        onRefresh={retry}
        onEndReached={() => {
          if (recordsQuery.hasNextPage && !recordsQuery.isFetchingNextPage) void recordsQuery.fetchNextPage();
        }}
        onEndReachedThreshold={0.4}
        ListEmptyComponent={<EmptyView title={records.length > 0 ? 'No matching records' : `No ${blockName} records`} message={records.length > 0 ? 'Try a different search term.' : 'Create the first record for this module.'} icon="document-text-outline" />}
        ListFooterComponent={recordsQuery.isFetchingNextPage ? <ActivityIndicator style={styles.footer} color={theme.colors.primary} /> : undefined}
        contentContainerStyle={records.length === 0 ? styles.emptyList : undefined}
        accessibilityLabel={`${blockName} records table`}
    />
  );
}

const styles = StyleSheet.create({
  pageHeader: { padding: spacing.lg, paddingBottom: spacing.md, gap: spacing.md },
  pageHeaderText: { width: '100%', minWidth: 0 },
  eyebrow: { ...typography.label, textTransform: 'uppercase', letterSpacing: 0.8 },
  pageTitle: { ...typography.title, marginTop: spacing.xs },
  pageMeta: { ...typography.bodySmall, marginTop: spacing.xs },
  actionRow: { width: '100%', flexDirection: 'column', alignItems: 'flex-end', gap: spacing.sm },
  searchBox: { width: '100%', minWidth: 0 },
  emptyList: { justifyContent: 'flex-start' },
  cellText: { ...typography.bodySmall },
  footer: { marginVertical: spacing.md },
});
