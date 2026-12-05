import { useEffect } from 'react';
import { Text } from 'react-native';
import { useRelationOptions } from '../../queries';
import { hasPermission } from '../../../auth/policies/permissions';
import { useAuth } from '../../../auth/store/authStore';
import { OptionPicker } from '../../../../components/ui';
import { typography, useTheme } from '../../../../theme';
import type { FieldProps } from './fieldComponents';

// e.g. "Warehouse": lets the user pick one record of the related block.
export function RelationshipField({ field, value, onChange, onBlur, hasError, onReveal }: FieldProps) {
  const { theme } = useTheme();
  const relatedBlockId = field.relation?.blockId;
  const permissions = useAuth((s) => s.user?.permissions);
  const canReadRelatedBlock = !!relatedBlockId && hasPermission(permissions, relatedBlockId, 'read');
  const { data, isLoading, isError } = useRelationOptions(relatedBlockId);

  useEffect(() => {
    if (!value || !data?.length || data.some((option) => option.value === String(value))) return;
    const match = data.find((option) => option.label.toLowerCase() === String(value).toLowerCase());
    if (match) onChange(match.value);
  }, [data, onChange, value]);

  if (!field.relation) return <Text style={{ color: theme.colors.textSecondary }}>No related block configured.</Text>;
  const name = field.relation.blockName;
  if (!canReadRelatedBlock) return <Text style={{ color: theme.colors.textSecondary, ...typography.bodySmall }}>{`You do not have permission to view ${name}.`}</Text>;

  return (
    <>
      <OptionPicker
        placeholder={`Select ${name}`}
        value={value}
        options={data ?? []}
        loading={isLoading}
        onChange={(v) => { onChange(v); onBlur(); }}
        hasError={hasError}
        onReveal={onReveal}
      />
      {isError && <Text style={{ color: theme.colors.error, ...typography.bodySmall }}>{`Couldn't load the ${name} list.`}</Text>}
    </>
  );
}
