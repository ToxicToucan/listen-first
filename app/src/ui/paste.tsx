/** The Paste key, and what each paste does. */

import * as Clipboard from 'expo-clipboard';
import { StyleSheet, View } from 'react-native';

import { addTarget, setPasteMode, takeFile, takeText, tell } from '@/state/desk';

import { Key, Words } from './parts';
import { useDesk } from './use-desk';
import { fonts, useTheme } from './theme';

async function pasteNow() {
  const text = await Clipboard.getStringAsync().catch(() => '');
  if (text.trim()) await takeText(text);
  else tell('Nothing to paste. Copy some text first.');
}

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
        onPress={() => void pasteNow()}
      />
    );
  }
  return (
    <View
      style={{
        borderWidth: 2,
        borderColor: theme.edge,
        boxShadow: `2px 2px 0 ${theme.keyShadow}`,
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

/** Starts new, or adds a section. It stands beside Paste, because it changes what that does. */
export function PasteChoice({ isShort = false }: { isShort?: boolean }) {
  const theme = useTheme();
  const desk = useDesk();
  const { pasteMode } = desk;
  const target = addTarget(desk);
  return (
    <View style={styles.choice}>
      {!isShort && (
        <Words kind="small" color={theme.muted}>
          Each paste
        </Words>
      )}
      <View style={styles.keys}>
        <Key
          label="Starts new"
          isOn={pasteMode === 'new'}
          onPress={() => setPasteMode('new')}
          style={styles.half}
        />
        <Key
          label="Adds a section"
          isOn={pasteMode === 'add'}
          onPress={() => setPasteMode('add')}
          style={styles.wide}
        />
      </View>
      {!isShort && (
        <Words kind="small" color={theme.muted} numberOfLines={2} style={{ fontFamily: fonts.body }}>
          {pasteMode === 'new'
            ? 'What you had open waits in Recent.'
            : target
              ? `It goes at the end of “${target.title}”.`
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
  half: { flexGrow: 2, flexBasis: 0, paddingHorizontal: 4 },
  wide: { flexGrow: 3, flexBasis: 0, paddingHorizontal: 4 },
});
