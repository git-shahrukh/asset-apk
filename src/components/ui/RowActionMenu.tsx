import { ComponentRef, useRef, useState } from 'react';
import {
  Alert,
  Animated,
  Dimensions,
  Modal,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { componentTokens, elevation, motion, shape, spacing, typography, useTheme } from '../../theme';

interface RowActionMenuProps {
  onEdit?: () => void;
  onDelete?: () => void;
  disabled?: boolean;
  accessibilityLabel?: string;
}

function confirmDelete(onConfirm: () => void) {
  if (Platform.OS === 'web') {
    if (window.confirm('Delete this record?\nThis action cannot be undone.')) onConfirm();
    return;
  }

  Alert.alert('Delete record?', 'This action cannot be undone.', [
    { text: 'Cancel', style: 'cancel' },
    { text: 'Delete', style: 'destructive', onPress: onConfirm },
  ]);
}

export function RowActionMenu({ onEdit, onDelete, disabled = false, accessibilityLabel = 'Open row actions' }: RowActionMenuProps) {
  const { theme, duration } = useTheme();
  const anchorRef = useRef<ComponentRef<typeof View>>(null);
  const [visible, setVisible] = useState(false);
  const [position, setPosition] = useState<{ top: number; left: number }>({ top: spacing.lg, left: spacing.lg });
  const [opacity] = useState(() => new Animated.Value(0));
  const [scale] = useState(() => new Animated.Value(0.96));
  const useNativeDriver = Platform.OS !== 'web';
  const visibleActionCount = Number(!!onEdit) + Number(!!onDelete);
  const menuHeight = componentTokens.actionMenu.itemHeight * visibleActionCount + componentTokens.table.borderWidth * 2;

  const animate = (open: boolean, after?: () => void) => {
    Animated.parallel([
      Animated.timing(opacity, { toValue: open ? 1 : 0, duration: duration(motion.duration.standard), easing: motion.easing.standard, useNativeDriver }),
      Animated.timing(scale, { toValue: open ? 1 : 0.96, duration: duration(motion.duration.standard), easing: motion.easing.standard, useNativeDriver }),
    ]).start(() => after?.());
  };

  const close = (after?: () => void) => {
    if (!visible) {
      after?.();
      return;
    }
    animate(false, () => {
      setVisible(false);
      if (after) setTimeout(after, 0);
    });
  };

  const open = () => {
    anchorRef.current?.measureInWindow((x: number, y: number, width: number, height: number) => {
      const screen = Dimensions.get('window');
      const left = Math.max(spacing.lg, Math.min(x + width - componentTokens.actionMenu.width, screen.width - componentTokens.actionMenu.width - spacing.lg));
      const belowTop = y + height + spacing.xs;
      const top = belowTop + menuHeight > screen.height - spacing.lg ? Math.max(spacing.lg, y - menuHeight - spacing.xs) : belowTop;
      setPosition({ top, left });
      setVisible(true);
      requestAnimationFrame(() => animate(true));
    });
  };

  const handleEdit = () => close(onEdit);
  const handleDelete = () => close(() => onDelete && confirmDelete(onDelete));

  return (
    <>
      <View ref={anchorRef} collapsable={false}>
        <Pressable
          onPress={visible ? () => close() : open}
          disabled={disabled}
          accessibilityLabel={accessibilityLabel}
          accessibilityState={{ disabled, selected: visible }}
          style={[styles.trigger, { backgroundColor: visible ? theme.colors.primaryContainer : 'transparent' }]}
        >
          <Ionicons name="ellipsis-vertical" size={componentTokens.iconSize.medium} color={theme.colors.textSecondary} />
        </Pressable>
      </View>

      <Modal transparent visible={visible} animationType="none" onRequestClose={() => close()}>
        <View style={styles.modalRoot}>
          <Pressable style={StyleSheet.absoluteFill} onPress={() => close()} accessibilityLabel="Close actions menu" />
          <Animated.View style={[styles.menu, { top: position.top, left: position.left, backgroundColor: theme.colors.surface, borderColor: theme.colors.outline, opacity, transform: [{ scale }] }]}>
            {onEdit ? (
              <Pressable onPress={handleEdit} style={[styles.menuItem, styles.menuItemContent, { borderBottomColor: theme.colors.outline }]} accessibilityLabel="Edit">
                <Ionicons name="pencil-outline" size={componentTokens.iconSize.medium} color={theme.colors.primary} />
                <Text style={[styles.menuText, { color: theme.colors.textPrimary }]}>Edit</Text>
              </Pressable>
            ) : null}
            {onDelete ? (
              <Pressable onPress={handleDelete} style={[styles.menuItem, styles.menuItemContent]} accessibilityLabel="Delete">
                <Ionicons name="trash-outline" size={componentTokens.iconSize.medium} color={theme.colors.error} />
                <Text style={[styles.menuText, { color: theme.colors.error }]}>Delete</Text>
              </Pressable>
            ) : null}
          </Animated.View>
        </View>
      </Modal>
    </>
  );
}

const styles = StyleSheet.create({
  modalRoot: { flex: 1 },
  trigger: { width: componentTokens.actionMenu.triggerSize, height: componentTokens.actionMenu.triggerSize, borderRadius: shape.pill, alignItems: 'center', justifyContent: 'center' },
  menu: { position: 'absolute', width: componentTokens.actionMenu.width, borderWidth: componentTokens.table.borderWidth, borderRadius: componentTokens.actionMenu.radius, overflow: 'hidden', ...elevation.medium },
  menuItem: { minHeight: componentTokens.actionMenu.itemHeight, paddingHorizontal: spacing.lg, borderBottomWidth: StyleSheet.hairlineWidth },
  menuItemContent: { flexDirection: 'row', alignItems: 'center', gap: spacing.md, width: '100%' },
  menuText: { ...typography.body, fontWeight: '600' },
});
