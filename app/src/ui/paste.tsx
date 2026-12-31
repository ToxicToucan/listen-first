/** The Paste key, and what can be added to what is open. */

import * as Clipboard from 'expo-clipboard';
import { StyleSheet, View } from 'react-native';

import { readCopied, takeFile, takesPictures, takeText } from '@/state/desk';

import { Key, Words } from './parts';
import { takePhoto } from './pick';
import { useDesk } from './use-desk';
import { gap, keyLook, useTheme } from './theme';

/**
 * Starts something new, or adds to what is open. Apple's own paste key doesn't ask for permission each time, so
 * it is used where there is one.
 */
export function PasteKey({ isLarge = false, isAdding = false }: { isLarge?: boolean; isAdding?: boolean }) {
  const theme = useTheme();
  const says = isAdding ? 'Paste at the end of this' : 'Paste and read';
  if (!Clipboard.isPasteButtonAvailable) {
    return (
      <Key
        label="Paste"
        icon="paste"
        says={says}
        isMain
        isTall={isLarge}
        onPress={() => void readCopied(isAdding)}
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
        accessibilityLabel={says}
        acceptedContentTypes={['plain-text', 'url', 'image']}
        backgroundColor={theme.accent}
        foregroundColor={theme.onAccent}
        cornerStyle="fixed"
        displayMode="iconAndLabel"
        imageOptions={{ format: 'jpeg', jpegQuality: 0.9 }}
        style={isLarge ? styles.large : styles.small}
        onPress={(pasted) => {
          if (pasted.type === 'text') void takeText(pasted.text, undefined, isAdding);
          else void pastePicture(pasted.data, isAdding);
        }}
      />
    </View>
  );
}

async function pastePicture(data: string, isAdding: boolean) {
  const { writePicture } = await import('@/files/pasted');
  await takeFile(writePicture(data), 'Pasted picture.jpg', 'image/jpeg', { isAdding });
}

/** What the Add key of an open text shows. A text takes text, and pictures take pictures. */
export function AddKeys() {
  const theme = useTheme();
  const isPictures = takesPictures(useDesk());
  return (
    <View style={styles.add}>
      <Words kind="small" color={theme.onBackgroundMuted}>
        {isPictures ? 'Add a page at the end' : 'Add text or a link at the end'}
      </Words>
      <View style={styles.keys}>
        <PasteKey isAdding />
        {isPictures && (
          <>
            <Key
              says="Add photos at the end"
              icon="photo"
              onPress={() => void takePhoto('library', { isAdding: true })}
            />
            <Key
              says="Add a page with the camera"
              icon="camera"
              onPress={() => void takePhoto('camera', { isAdding: true })}
            />
          </>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  large: { height: 60 },
  small: { height: 42, width: 104 },
  add: { gap: gap.sm },
  keys: { flexDirection: 'row', gap: gap.sm },
});
