/** The Paste key, and what can be added to what is open. */

import * as Clipboard from 'expo-clipboard';
import { useEffect, useState } from 'react';
import { AppState, StyleSheet, View } from 'react-native';

import { readCopied, takeFile, takesPictures, takeText } from '@/state/desk';

import { Key, Words } from './parts';
import { takePhoto } from './pick';
import { useDesk } from './use-desk';
import { gap, keyLook, useTheme } from './theme';

type PasteKeyProps = {
  isLarge?: boolean;
  isAdding?: boolean;
  /** Where the text goes, when it isn't to be read at once. */
  onText?: (text: string) => void;
  /** Only the drawing. */
  isSmall?: boolean;
};

/**
 * Starts something new, or adds to what is open. Apple's own paste key doesn't ask for permission each time, so
 * it is used where there is one.
 */
export function PasteKey({ isLarge = false, isAdding = false, onText, isSmall = false }: PasteKeyProps) {
  const theme = useTheme();
  const says = onText
    ? 'Paste another text to translate'
    : isAdding
      ? 'Paste at the end of this'
      : 'Paste and read';
  const isPlain = !!onText;
  const hasText = useCopiedText();
  if (!Clipboard.isPasteButtonAvailable) {
    return (
      <Key
        label={isSmall ? undefined : 'Paste'}
        icon="paste"
        says={says}
        isMain={!isPlain}
        isTall={isLarge}
        onPress={() => void readCopied(isAdding, onText)}
      />
    );
  }
  // Apple's own is an empty square then, which looked broken. Nothing may lie over it, or it doesn't paste.
  if (isPlain && !hasText) {
    return (
      <Key
        label={isSmall ? undefined : 'Paste'}
        icon="paste"
        says="No text is copied yet"
        isDisabled
        onPress={() => undefined}
      />
    );
  }
  return (
    <View
      style={{
        ...keyLook(theme),
        ...(!isPlain && { backgroundColor: theme.accent }),
      }}>
      <Clipboard.ClipboardPasteButton
        accessibilityLabel={says}
        acceptedContentTypes={isPlain ? ['plain-text', 'url'] : ['plain-text', 'url', 'image']}
        backgroundColor={isPlain ? theme.key : theme.accent}
        foregroundColor={isPlain ? theme.onKey : theme.onAccent}
        cornerStyle="fixed"
        displayMode={isSmall ? 'iconOnly' : 'iconAndLabel'}
        imageOptions={{ format: 'jpeg', jpegQuality: 0.9 }}
        style={isLarge ? styles.large : isSmall ? styles.icon : styles.small}
        onPress={(pasted) => {
          if (pasted.type === 'text')
            void (onText ? onText(pasted.text) : takeText(pasted.text, undefined, isAdding));
          else void pastePicture(pasted.data, isAdding);
        }}
      />
    </View>
  );
}

/** If there is text to paste. It looks again when the app comes back from another one. */
function useCopiedText(): boolean {
  const [hasText, setHasText] = useState(true);
  useEffect(() => {
    // A browser can't tell.
    if (!Clipboard.isPasteButtonAvailable) return;
    let isHere = true;
    const look = () =>
      void Clipboard.hasStringAsync().then(
        (has) => isHere && setHasText(has),
        () => undefined,
      );
    look();
    const back = AppState.addEventListener('change', (state) => state === 'active' && look());
    const copied = Clipboard.addClipboardListener(look);
    return () => {
      isHere = false;
      back.remove();
      copied.remove();
    };
  }, []);
  return hasText;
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
  icon: { height: 42, width: 42 },
  small: { height: 42, width: 104 },
  add: { gap: gap.sm },
  keys: { flexDirection: 'row', gap: gap.sm },
});
