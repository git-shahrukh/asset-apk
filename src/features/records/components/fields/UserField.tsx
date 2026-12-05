import { useEffect } from 'react';
import { OptionPicker } from '../../../../components/ui';
import { typography, useTheme } from '../../../../theme';
import { Text } from 'react-native';
import { useUserOptions } from '../../queries';
import { hasPermission } from '../../../auth/policies/permissions';
import { useAuth } from '../../../auth/store/authStore';
import type { FieldProps } from './fieldComponents';

export function UserField({ field, value, onChange, onBlur, hasError, onReveal }: FieldProps) {
  const { theme } = useTheme();
  const permissions = useAuth((s) => s.user?.permissions);
  const canReadUsers = hasPermission(permissions, 'users', 'read');
  const { data: options = [], isLoading, error } = useUserOptions();

  useEffect(() => {
    if (!value || !options.length || options.some((option) => option.value === String(value))) return;
    const match = options.find((option) => option.label.toLowerCase() === String(value).toLowerCase());
    if (match) onChange(match.value);
  }, [onChange, options, value]);

  if (error) return <Text style={{ color: theme.colors.error, ...typography.bodySmall }}>{`Couldn't load the user list: ${String(error)}`}</Text>;
  if (!canReadUsers) return <Text style={{ color: theme.colors.textSecondary, ...typography.bodySmall }}>You do not have permission to view users.</Text>;

  return (
    <OptionPicker
      placeholder={isLoading ? 'Loading…' : `Select ${field.label}`}
      value={value}
      options={options}
      onChange={(v) => { onChange(v); onBlur(); }}
      hasError={hasError}
      onReveal={onReveal}
    />
  );
}
