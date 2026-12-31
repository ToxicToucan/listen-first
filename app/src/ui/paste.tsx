/** The Paste key, and what each paste does. */

import * as Clipboard from 'expo-clipboard';
import { StyleSheet, View } from 'react-native';

import type { PasteMode } from '@/domain/doc';
import { addTarget, pictureTarget, readCopied, setPasteMode, takeFile, takeText } from '@/state/desk';

import { Key, Words } from './parts';
import { useDesk } from './use-desk';
import { fonts, keyLook, useTheme } from './theme';

/** Apple's own paste key doesn't ask for permission each time, so it is used where there is one. */
export function PasteKey({ isLarge = false }: { isLarge?: boolean }) {
  const theme = useTheme();
  if (!Clipboard.isPasteButtonAvailable) {
    return (
      <Key
        label="Paste"
        icon="paste"
        says="Paste and read"
        isMain
        isTall={isLarge}
        onPress={() => void readCopied()}
      />
    );
  }
  return (
    <View
      style={{
        ...keyLook(theme),
        backgroundColor: theme.accent,
      }}>
      <Clipboard.ClipboardPasteButton
        accessibilityLabel="Paste and read"
        acceptedContentTypes={['plain-text', 'url', 'image']}
        backgroundColor={theme.accent}
        foregroundColor={theme.onAccent}
        cornerStyle="fixed"
        displayMode="iconAndLabel"
        imageOptions={{ format: 'jpeg', jpegQuality: 0.9 }}
        style={isLarge ? styles.large : styles.small}
        onPress={(pasted) => {
          if (pasted.type === 'text') void takeText(pasted.text);
          else void pastePicture(pasted.data);
        }}
      />
    </View>
  );
}

async function pastePicture(data: string) {
  const { writePicture } = await import('@/files/pasted');
  await takeFile(writePicture(data), 'Pasted picture.jpg', 'image/jpeg');
}

const choices: { mode: PasteMode; label: string; says: string }[] = [
  { mode: 'new', label: 'Starts new', says: 'Starts new' },
  { mode: 'add', label: 'Adds', says: 'Adds a section' },
  { mode: 'next', label: 'Waits', says: 'Waits until this is over' },
];

/** Starts new, adds a section, or waits. It stands beside Paste, because it changes what that does. */
export function PasteChoice({ isShort = false }: { isShort?: boolean }) {
  const theme = useTheme();
  const desk = useDesk();
  const { pasteMode } = desk;
  const comic = pictureTarget(desk);
  // Pictures go to the comic, and text to the last text.
  const target = comic ?? addTarget(desk);
  return (
    <View style={styles.choice}>
      {!isShort && (
        <Words kind="small" color={theme.onBackgroundMuted}>
          Each paste
        </Words>
      )}
      <View style={styles.keys}>
        {choices.map(({ mode, label, says }) => (
          <Key
            key={mode}
            label={label}
            says={says}
            isOn={pasteMode === mode}
            onPress={() => setPasteMode(mode)}
            style={styles.part}
          />
        ))}
      </View>
      {!isShort && (
        <Words
          kind="small"
          color={theme.onBackgroundMuted}
          numberOfLines={2}
          style={{ fontFamily: fonts.body }}>
          {pasteMode === 'new'
            ? 'What you had open waits in Recent.'
            : pasteMode === 'next'
              ? 'While something is read, it waits until that is over.'
              : target
                ? `${comic ? 'A picture' : 'It'} goes at the end of “${target.title}”.`
                : 'The first one starts a new text.'}
        </Words>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  large: { height: 60 },
  small: { height: 42, width: 104 },
  choice: { gap: 8 },
  keys: { flexDirection: 'row', gap: 8 },
  part: { flexGrow: 1, paddingHorizontal: 4 },
});
