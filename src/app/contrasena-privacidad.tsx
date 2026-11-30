import { useState, type PropsWithChildren } from 'react';
import { router } from 'expo-router';
import { SymbolView } from 'expo-symbols';
import {
  Alert,
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
  type StyleProp,
  type ViewStyle,
} from 'react-native';
import { createThemedStyles, themeColors as colors, useAppThemeMode } from '@/hooks/use-app-theme';
import { deleteCuenta } from '@/services/backend';
import { useProfile } from '@/hooks/use-profile';

const icons = {
  back: { ios: 'arrow.left', android: 'arrow_back', web: 'arrow_back' },
  chevron: { ios: 'chevron.right', android: 'chevron_right', web: 'chevron_right' },
  privacy: { ios: 'hand.raised', android: 'privacy_tip', web: 'privacy_tip' },
  terms: { ios: 'doc.text', android: 'description', web: 'description' },
  delete: { ios: 'trash', android: 'delete', web: 'delete' },
  lock: { ios: 'lock', android: 'lock', web: 'lock' },
  warning: {
    ios: 'exclamationmark.triangle.fill',
    android: 'warning',
    web: 'warning',
  },
  info: { ios: 'info.circle', android: 'info', web: 'info' },
} as const;

type IconName = keyof typeof icons;

function Icon({
  name,
  size = 18,
  color = colors.cyan,
  style,
}: {
  name: IconName;
  size?: number;
  color?: string;
  style?: StyleProp<ViewStyle>;
}) {
  return <SymbolView name={icons[name]} size={size} tintColor={color} style={style} />;
}

function AccordionSection({
  title,
  children,
}: PropsWithChildren<{ title: string }>) {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <View style={styles.accordion}>
      <Pressable
        accessibilityRole="button"
        accessibilityState={{ expanded: isOpen }}
        onPress={() => setIsOpen((open) => !open)}
        style={({ pressed }) => [styles.accordionHeader, pressed && styles.pressed]}>
        <Text style={styles.accordionTitle}>{title}</Text>
        <Icon
          name="chevron"
          size={17}
          color={colors.muted}
          style={{ transform: [{ rotate: isOpen ? '90deg' : '0deg' }] }}
        />
      </Pressable>
      {isOpen ? <View style={styles.accordionContent}>{children}</View> : null}
    </View>
  );
}

function MenuRow({
  title,
  icon,
  onPress,
  destructive = false,
}: {
  title: string;
  icon: IconName;
  onPress: () => void;
  destructive?: boolean;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      style={({ pressed }) => [styles.menuRow, pressed && styles.pressed]}>
      <View style={[styles.menuIcon, destructive && styles.destructiveIcon]}>
        <Icon name={icon} size={17} color={destructive ? colors.red : colors.cyan} />
      </View>
      <Text style={[styles.menuTitle, destructive && styles.destructiveTitle]}>{title}</Text>
      <Icon name="chevron" size={16} color={colors.muted} />
    </Pressable>
  );
}

export default function SeguridadPrivacidadScreen() {
  useAppThemeMode();
  const profile = useProfile();
  const [isDeleteModalVisible, setDeleteModalVisible] = useState(false);

  const confirmUnavailableDeletion = async () => {
    setDeleteModalVisible(false);
    try {
      await deleteCuenta();
    } catch (error) {
      Alert.alert(
        'Eliminación no disponible',
        error instanceof Error ? error.message : 'La cuenta no se eliminó.',
        [{ text: 'Entendido' }],
      );
    }
  };

  return (
    <View style={styles.screen}>
      <View pointerEvents="none" style={styles.backgroundGrid}>
        <View style={styles.gridColumns}>
          {Array.from({ length: 10 }, (_, index) => (
            <View key={`column-${index}`} style={styles.gridLineVertical} />
          ))}
        </View>
        <View style={styles.gridRows}>
          {Array.from({ length: 12 }, (_, index) => (
            <View key={`row-${index}`} style={styles.gridLineHorizontal} />
          ))}
        </View>
      </View>

      <ScrollView
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}>
        <View style={styles.header}>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Volver"
            onPress={() => router.back()}
            style={({ pressed }) => [styles.backButton, pressed && styles.pressed]}>
            <Icon name="back" size={18} />
          </Pressable>
          <View style={styles.headerCopy}>
            <Text style={styles.eyebrow}>CONFIGURACIÓN DE CUENTA</Text>
            <Text style={styles.title}>Contraseña y privacidad</Text>
          </View>
        </View>

        <View style={styles.accordionList}>
          <AccordionSection title="Contraseña">
            <MenuRow
              icon="lock"
              onPress={() =>
                router.push({
                  pathname: '/recuperar-contrasena',
                  params: profile.email ? { email: profile.email } : undefined,
                })
              }
              title="Cambiar contraseña"
            />
          </AccordionSection>

          <AccordionSection title="Privacidad">
            <MenuRow
              icon="privacy"
              onPress={() => router.push('/aviso-privacidad')}
              title="Aviso de privacidad"
            />
            <View style={styles.rowDivider} />
            <MenuRow
              icon="terms"
              onPress={() => router.push('/terminos-condiciones')}
              title="Términos y condiciones"
            />
            <View style={styles.rowDivider} />
            <MenuRow
              destructive
              icon="delete"
              onPress={() => setDeleteModalVisible(true)}
              title="Eliminar cuenta"
            />
          </AccordionSection>
        </View>
      </ScrollView>

      <Modal
        animationType="fade"
        onRequestClose={() => setDeleteModalVisible(false)}
        transparent
        visible={isDeleteModalVisible}>
        <View style={styles.modalOverlay}>
          <View
            accessibilityViewIsModal
            style={styles.confirmationCard}>
            <View style={styles.modalTitleRow}>
              <Icon name="warning" size={22} color={colors.red} />
              <Text style={styles.modalTitle}>Eliminar cuenta</Text>
            </View>
            <Text style={styles.modalDescription}>
              ¿Estás seguro de que deseas eliminar tu cuenta? Esta acción no se puede deshacer.
            </Text>
            <View style={styles.modalNotice}>
              <Icon name="info" size={16} color={colors.cyan} />
              <Text style={styles.modalNoticeText}>
                La eliminación todavía no está habilitada. Al continuar, tus datos no se eliminarán.
              </Text>
            </View>
            <View style={styles.modalActions}>
              <Pressable
                accessibilityRole="button"
                onPress={() => setDeleteModalVisible(false)}
                style={({ pressed }) => [
                  styles.cancelButton,
                  pressed && styles.modalButtonPressed,
                ]}>
                <Text style={styles.cancelButtonText}>Cancelar</Text>
              </Pressable>
              <Pressable
                accessibilityRole="button"
                onPress={confirmUnavailableDeletion}
                style={({ pressed }) => [
                  styles.confirmButton,
                  pressed && styles.modalButtonPressed,
                ]}>
                <Icon name="delete" size={17} color="#ffffff" />
                <Text style={styles.confirmButtonText}>Sí, eliminar cuenta</Text>
              </Pressable>
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = createThemedStyles(() => StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: colors.background,
  },
  backgroundGrid: {
    ...StyleSheet.absoluteFill,
  },
  gridColumns: {
    ...StyleSheet.absoluteFill,
    flexDirection: 'row',
  },
  gridRows: {
    ...StyleSheet.absoluteFill,
  },
  gridLineVertical: {
    flex: 1,
    borderRightWidth: StyleSheet.hairlineWidth,
    borderRightColor: 'rgba(84, 210, 255, 0.055)',
  },
  gridLineHorizontal: {
    flex: 1,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: 'rgba(84, 210, 255, 0.055)',
  },
  content: {
    width: '100%',
    maxWidth: 620,
    alignSelf: 'center',
    paddingHorizontal: 20,
    paddingTop: 18,
    paddingBottom: 32,
    gap: 24,
  },
  header: {
    minHeight: 48,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 13,
  },
  backButton: {
    width: 40,
    height: 40,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 14,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.panel,
  },
  headerCopy: {
    flex: 1,
  },
  eyebrow: {
    color: colors.cyan,
    fontSize: 10,
    fontWeight: '700',
    letterSpacing: 1.1,
  },
  title: {
    color: colors.text,
    fontSize: 20,
    fontWeight: '700',
    letterSpacing: -0.4,
    marginTop: 5,
  },
  accordionList: {
    gap: 12,
  },
  accordion: {
    paddingHorizontal: 14,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.panel,
  },
  accordionHeader: {
    minHeight: 62,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  accordionTitle: {
    color: colors.text,
    fontSize: 14,
    fontWeight: '700',
  },
  accordionContent: {
    paddingBottom: 4,
  },
  menuRow: {
    minHeight: 58,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 11,
  },
  menuIcon: {
    width: 34,
    height: 34,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 12,
    backgroundColor: 'rgba(84, 210, 255, 0.1)',
  },
  destructiveIcon: {
    backgroundColor: 'rgba(255, 120, 133, 0.08)',
  },
  menuTitle: {
    flex: 1,
    color: colors.text,
    fontSize: 12,
    fontWeight: '600',
  },
  destructiveTitle: {
    color: colors.red,
  },
  rowDivider: {
    height: StyleSheet.hairlineWidth,
    backgroundColor: colors.border,
  },
  pressed: {
    opacity: 0.75,
  },
  modalOverlay: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 20,
    backgroundColor: 'rgba(0, 0, 0, 0.66)',
  },
  confirmationCard: {
    width: '100%',
    maxWidth: 560,
    padding: 22,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.panel,
    gap: 18,
  },
  modalTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 11,
  },
  modalTitle: {
    color: colors.red,
    fontSize: 20,
    fontWeight: '700',
  },
  modalDescription: {
    color: colors.muted,
    fontSize: 14,
    lineHeight: 21,
  },
  modalNotice: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingHorizontal: 14,
    paddingVertical: 11,
    borderRadius: 28,
    borderWidth: 1,
    borderColor: 'rgba(84, 210, 255, 0.13)',
    backgroundColor: 'rgba(84, 210, 255, 0.08)',
  },
  modalNoticeText: {
    flex: 1,
    color: colors.muted,
    fontSize: 12,
    lineHeight: 17,
  },
  modalActions: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    justifyContent: 'flex-end',
    gap: 10,
  },
  cancelButton: {
    minHeight: 44,
    minWidth: 108,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 16,
    borderRadius: 15,
    borderWidth: 1,
    borderColor: 'rgba(84, 210, 255, 0.42)',
  },
  cancelButtonText: {
    color: colors.cyan,
    fontSize: 14,
    fontWeight: '600',
  },
  confirmButton: {
    minHeight: 44,
    minWidth: 174,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 7,
    paddingHorizontal: 14,
    borderRadius: 15,
    backgroundColor: '#d94d5b',
  },
  confirmButtonText: {
    color: '#ffffff',
    fontSize: 13,
    fontWeight: '600',
  },
  modalButtonPressed: {
    opacity: 0.78,
  },
}));
