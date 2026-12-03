import { ReactElement, ReactNode } from 'react';
import {
  FlatList,
  ListRenderItemInfo,
  ScrollView,
  StyleProp,
  StyleSheet,
  Text,
  useWindowDimensions,
  View,
  ViewStyle,
} from 'react-native';
import { componentTokens, spacing, typography, useTheme } from '../../theme';

export interface DataTableColumn<T> {
  key: string;
  header: string;
  width: number;
  render: (item: T) => ReactNode;
  getFilterValue?: (item: T) => string;
  align?: 'left' | 'center' | 'right';
}

interface DataTableProps<T> {
  data: readonly T[];
  columns: readonly DataTableColumn<T>[];
  keyExtractor: (item: T, index: number) => string;
  renderActions?: (item: T) => ReactNode;
  headerContent?: ReactNode;
  ListEmptyComponent?: ReactNode;
  ListFooterComponent?: ReactNode;
  refreshing?: boolean;
  onRefresh?: () => void;
  onEndReached?: () => void;
  onEndReachedThreshold?: number;
  contentContainerStyle?: StyleProp<ViewStyle>;
  accessibilityLabel?: string;
}

function TableCell({ children, width, align = 'left' }: { children: ReactNode; width: number; align?: DataTableColumn<unknown>['align'] }) {
  return (
    <View style={[styles.cell, { width }, align === 'center' && styles.centerCell, align === 'right' && styles.rightCell]}>
      {children}
    </View>
  );
}

export function DataTable<T>({
  data,
  columns,
  keyExtractor,
  renderActions,
  headerContent,
  ListEmptyComponent,
  ListFooterComponent,
  refreshing,
  onRefresh,
  onEndReached,
  onEndReachedThreshold,
  contentContainerStyle,
  accessibilityLabel,
}: DataTableProps<T>) {
  const { theme } = useTheme();
  const { width } = useWindowDimensions();
  const columnsWidth = columns.reduce((total, column) => total + Math.max(column.width, componentTokens.table.minColumnWidth), 0);
  const tableWidth = Math.max(width - spacing.lg * 2, columnsWidth + (renderActions ? componentTokens.table.actionWidth : 0));

  const header = (
    <View style={[styles.row, styles.headerRow, { backgroundColor: theme.colors.surfaceVariant, borderColor: theme.colors.outline, width: tableWidth }]}>
      {columns.map((column) => (
        <TableCell key={column.key} width={Math.max(column.width, componentTokens.table.minColumnWidth)} align={column.align}>
          <Text style={[styles.headerText, { color: theme.colors.textSecondary }]} numberOfLines={1}>{column.header}</Text>
        </TableCell>
      ))}
      {renderActions ? (
        <TableCell width={componentTokens.table.actionWidth} align="center">
          <Text style={[styles.headerText, { color: theme.colors.textSecondary }]} numberOfLines={1}>Actions</Text>
        </TableCell>
      ) : null}
    </View>
  );

  const renderRow = ({ item }: ListRenderItemInfo<T>) => (
    <View style={[styles.row, styles.dataRow, { backgroundColor: theme.colors.surface, borderColor: theme.colors.outline, width: tableWidth }]}>
      {columns.map((column) => (
        <TableCell key={column.key} width={Math.max(column.width, componentTokens.table.minColumnWidth)} align={column.align}>
          {column.render(item)}
        </TableCell>
      ))}
      {renderActions ? (
        <View style={[styles.actionCell, { width: componentTokens.table.actionWidth }]}>
          {renderActions(item)}
        </View>
      ) : null}
    </View>
  );

  return (
    <View style={styles.container} accessibilityLabel={accessibilityLabel}>
      {headerContent}
      <ScrollView
        horizontal
        nestedScrollEnabled
        showsHorizontalScrollIndicator={false}
        style={styles.horizontalScroll}
        contentContainerStyle={{ minWidth: tableWidth }}
      >
        <FlatList
          data={data}
          keyExtractor={keyExtractor}
          renderItem={renderRow}
          ListHeaderComponent={header}
          ListEmptyComponent={ListEmptyComponent as ReactElement | undefined}
          ListFooterComponent={ListFooterComponent as ReactElement | undefined}
          refreshing={refreshing}
          onRefresh={onRefresh}
          onEndReached={onEndReached}
          onEndReachedThreshold={onEndReachedThreshold}
          keyboardShouldPersistTaps="handled"
          style={{ width: tableWidth }}
          contentContainerStyle={[styles.listContent, contentContainerStyle]}
          removeClippedSubviews={false}
        />
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  horizontalScroll: { flex: 1 },
  listContent: { flexGrow: 1 },
  row: { flexDirection: 'row', alignItems: 'stretch', borderBottomWidth: StyleSheet.hairlineWidth },
  headerRow: { minHeight: componentTokens.table.headerHeight, borderTopWidth: componentTokens.table.borderWidth, borderBottomWidth: componentTokens.table.borderWidth },
  dataRow: { minHeight: componentTokens.table.rowHeight },
  cell: { minHeight: componentTokens.table.rowHeight, paddingHorizontal: componentTokens.table.cellPaddingHorizontal, paddingVertical: spacing.sm, justifyContent: 'center' },
  centerCell: { alignItems: 'center' },
  rightCell: { alignItems: 'flex-end' },
  actionCell: { minHeight: componentTokens.table.rowHeight, paddingHorizontal: spacing.xs, justifyContent: 'center', alignItems: 'center', overflow: 'visible' },
  headerText: { ...typography.label, textTransform: 'uppercase', letterSpacing: 0.5 },
});
