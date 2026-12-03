import { useMemo } from 'react';
import { ActivityIndicator, FlatList, StyleSheet, Text, View } from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { Button, EmptyView, ErrorView, Loader, Surface } from '../../../components/ui';
import type { Field } from '../../../api/types';
import type { RootStackParamList } from '../../../navigation/types';
import { spacing, typography, useTheme } from '../../../theme';
import { recordTitle } from '../api/recordsApi';
import { useFields, useSavedRecords } from '../queries';
import type { SavedRecord } from '../types';

type Props = NativeStackScreenProps<RootStackParamList, 'BlockRecords'>;

function formatValue(value: unknown): string {
  if (value == null || value === '') return '—';
  if (typeof value === 'string' || typeof value === 'number' || typeof value === 'boolean') return String(value);
  if (Array.isArray(value)) return value.map(formatValue).join(', ');
  try {
    return JSON.stringify(value);
  } catch {
    return 'Unsupported value';
  }
}

function RecordCard({ record, fields }: { record: SavedRecord; fields: Field[] }) {
  const { theme } = useTheme();
  const title = recordTitle(record, fields);
  const values = fields
    .filter((field) => record.values[field.id] !== undefined)
    .map((field) => ({ label: field.label, value: formatValue(record.values[field.id]) }));

  return (
    <Surface outlined style={styles.card}>
      <Text style={[styles.cardTitle, { color: theme.colors.textPrimary }]} numberOfLines={2}>{title}</Text>
      {record.referenceNo ? <Text style={[styles.reference, { color: theme.colors.textSecondary }]}>Ref: {record.referenceNo}</Text> : null}
      {values.map((value) => (
        <View key={value.label} style={styles.fieldRow}>
          <Text style={[styles.fieldLabel, { color: theme.colors.textSecondary }]}>{value.label}</Text>
          <Text style={[styles.fieldValue, { color: theme.colors.textPrimary }]}>{value.value}</Text>
        </View>
      ))}
    </Surface>
  );
}

export function BlockRecordsScreen({ route, navigation }: Props) {
  const { blockId, blockName } = route.params;
  const { theme } = useTheme();
  const fieldsQuery = useFields(blockId);
  const recordsQuery = useSavedRecords(blockId);
  const fields = fieldsQuery.data ?? [];
  const records = useMemo(() => recordsQuery.data?.pages.flatMap((page) => page.records) ?? [], [recordsQuery.data]);
  const retry = () => { void Promise.all([fieldsQuery.refetch(), recordsQuery.refetch()]); };

  if (fieldsQuery.isLoading || recordsQuery.isLoading) return <Loader />;
  if (fieldsQuery.error || recordsQuery.error) return <ErrorView message={(fieldsQuery.error ?? recordsQuery.error)?.message ?? 'Unable to load records.'} onRetry={retry} />;

  return (
    <FlatList
      data={records}
      keyExtractor={(record) => record.id}
      contentContainerStyle={[styles.list, records.length === 0 && styles.emptyList, { backgroundColor: theme.colors.background }]}
      refreshing={recordsQuery.isRefetching || fieldsQuery.isRefetching}
      onRefresh={retry}
      onEndReached={() => {
        if (recordsQuery.hasNextPage && !recordsQuery.isFetchingNextPage) void recordsQuery.fetchNextPage();
      }}
      onEndReachedThreshold={0.4}
      ListHeaderComponent={<Button title="New record" icon="add-outline" onPress={() => navigation.navigate('RecordForm', { blockId, blockName })} />}
      ListEmptyComponent={<EmptyView title={`No ${blockName} records`} message="Create the first record for this module." icon="document-text-outline" />}
      ListFooterComponent={recordsQuery.isFetchingNextPage ? <ActivityIndicator style={styles.footer} color={theme.colors.primary} /> : undefined}
      renderItem={({ item }) => <RecordCard record={item} fields={fields} />}
    />
  );
}

const styles = StyleSheet.create({
  list: { flexGrow: 1, padding: spacing.lg, gap: spacing.md },
  emptyList: { justifyContent: 'flex-start' },
  card: { gap: spacing.sm },
  cardTitle: { ...typography.title },
  reference: { ...typography.bodySmall },
  fieldRow: { gap: spacing.xs },
  fieldLabel: { ...typography.label },
  fieldValue: { ...typography.body },
  footer: { marginVertical: spacing.md },
});
