/** The small parts that every page uses: words, keys, choices and boxes. */

import type { ReactNode } from 'react';
import {
  Pressable,
  StyleSheet,
  Text,
  View,
  type StyleProp,
  type TextProps,
  type ViewStyle,
} from 'react-native';
import Svg, { Path } from 'react-native-svg';

import { buzz, type Buzz } from '@/state/buzz';

import { icons, type IconName } from './icons';
import { boxLook, fonts, gap, keyLook, useTheme } from './theme';

type Kind = 'body' | 'head' | 'title' | 'small';
const sizes: Record<Kind, { fontFamily: string; fontSize: number; lineHeight: number }> = {
  body: { fontFamily: fonts.body, fontSize: 16, lineHeight: 23 },
  small: { fontFamily: fonts.body, fontSize: 14, lineHeight: 20 },
  head: { fontFamily: fonts.head, fontSize: 16.5, lineHeight: 22 },
  title: { fontFamily: fonts.head, fontSize: 22, lineHeight: 28 },
};

export function Words({ kind = 'body', color, style, ...rest }: TextProps & { kind?: Kind; color?: string }) {
  const theme = useTheme();
  return (
    <Text
      {...rest}
      style={[sizes[kind], { color: color ?? (kind === 'title' ? theme.pageTitle : theme.text) }, style]}
    />
  );
}

export function Icon({ name, color, size = 1 }: { name: IconName; color: string; size?: number }) {
  return (
    <Svg width={22 * size} height={20 * size} viewBox="0 0 11 10">
      <Path d={icons[name]} fill={color} fillRule="evenodd" />
    </Svg>
  );
}

type KeyProps = {
  label?: string;
  icon?: IconName;
  /** What it does, for VoiceOver, when there are no words on it. */
  says?: string;
  onPress: () => void;
  isMain?: boolean;
  isOn?: boolean;
  isDisabled?: boolean;
  /** A choice and a key that talks buzz by themselves, and the others only with this. */
  feel?: Buzz;
  isTall?: boolean;
  style?: StyleProp<ViewStyle>;
};

const talkers: IconName[] = ['play', 'pause', 'speaker'];

/** A raised key that goes down when it is pressed. */
export function Key({ label, icon, says, onPress, isMain, isOn, isDisabled, feel, isTall, style }: KeyProps) {
  const theme = useTheme();
  const own =
    feel ?? (isMain || (icon && talkers.includes(icon)) ? 'tap' : isOn === undefined ? null : 'pick');
  const [back, front] = isMain
    ? [theme.accent, theme.onAccent]
    : isOn
      ? [theme.selected, theme.onSelected]
      : [theme.key, theme.onKey];
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={says ?? label}
      accessibilityState={{ selected: isOn, disabled: isDisabled }}
      disabled={isDisabled}
      onPress={() => {
        if (own) buzz(own);
        onPress();
      }}
      style={({ pressed }) => [
        styles.key,
        { backgroundColor: back },
        keyLook(theme, pressed),
        isTall && styles.tall,
        !label && styles.square,
        isDisabled && styles.off,
        style,
      ]}>
      {icon && <Icon name={icon} color={front} size={isTall && !label ? 1.5 : 1} />}
      {label && (
        <Words kind="head" color={front} numberOfLines={1} style={styles.label}>
          {label}
        </Words>
      )}
    </Pressable>
  );
}

type BoxProps = {
  title: string;
  right?: ReactNode;
  /** The one box a page is for. Its bar is striped or filled. */
  isMain?: boolean;
  /** It is the one in use. */
  isPicked?: boolean;
  /** It takes all the room there is. */
  isFull?: boolean;
  children: ReactNode;
};

/** A box with a bar on top that says what is in it. */
export function Box({ title, right, isMain = false, isPicked, isFull, children }: BoxProps) {
  const theme = useTheme();
  const isFilled = isMain && theme.isSolid;
  const color = isMain ? theme.barTitle : theme.onHeader;
  const edge = isPicked ? theme.accent : isMain ? theme.mainLine : theme.line;
  return (
    <View style={[boxLook(theme, isMain), isPicked && { borderColor: edge }, isFull && styles.grow]}>
      <View
        style={[
          styles.boxBar,
          {
            backgroundColor: isFilled ? theme.stripe : theme.header,
            borderColor: edge,
          },
        ]}>
        <Words
          kind="head"
          color={color}
          accessibilityRole="header"
          style={isMain ? styles.shrink : styles.grow}>
          {title}
        </Words>
        {isMain && !isFilled && (
          <View style={styles.stripes}>
            {[0, 1, 2].map((one) => (
              <View key={one} style={[styles.stripe, { backgroundColor: theme.stripe }]} />
            ))}
          </View>
        )}
        {isFilled && <View style={styles.grow} />}
        {right}
      </View>
      {children}
    </View>
  );
}

type RowProps = {
  onPress: () => void;
  children: ReactNode;
  says?: string;
  isOn?: boolean;
  /** A key of its own at the end, beside what is tapped. */
  side?: ReactNode;
};

export function Row({ onPress, children, says, isOn, side }: RowProps) {
  const theme = useTheme();
  return (
    <View style={[styles.line, { borderColor: theme.line }]}>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={says}
        accessibilityState={{ selected: isOn }}
        onPress={onPress}
        style={({ pressed }) => [styles.row, pressed && { backgroundColor: theme.header }]}>
        {children}
      </Pressable>
      {side}
    </View>
  );
}

type VoiceRowProps = { name: string; says: string; isOn: boolean; onPress: () => void; side?: ReactNode };

/** A voice to pick. */
export function VoiceRow({ name, says, isOn, onPress, side }: VoiceRowProps) {
  const theme = useTheme();
  return (
    <Row onPress={onPress} isOn={isOn} says={`${name}, ${says}`} side={side}>
      <View style={styles.grow}>
        <Words>{name}</Words>
        <Words kind="small" color={theme.muted}>
          {says}
        </Words>
      </View>
      {isOn && <Icon name="done" color={theme.done} />}
    </Row>
  );
}

const styles = StyleSheet.create({
  key: {
    minHeight: 44,
    paddingHorizontal: 12,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  tall: { minHeight: 64 },
  square: { width: 46, paddingHorizontal: 0 },
  off: { opacity: 0.45 },
  label: { flexShrink: 1 },
  boxBar: {
    minHeight: 42,
    paddingHorizontal: gap.md,
    paddingVertical: 4,
    borderBottomWidth: 2,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  line: { borderTopWidth: 1, marginTop: -1, flexDirection: 'row', alignItems: 'center', paddingRight: 1 },
  row: {
    flex: 1,
    minHeight: 52,
    paddingHorizontal: gap.md,
    paddingVertical: 9,
    flexDirection: 'row',
    alignItems: 'center',
    gap: gap.md,
  },
  grow: { flex: 1 },
  shrink: { flexShrink: 1 },
  stripes: { flex: 1, gap: 4 },
  stripe: { height: 2 },
});
