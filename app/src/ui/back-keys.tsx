/** The keys that float over a text or a page: to the voice after scrolling away, and back after a tap. */

import { StyleSheet, View } from 'react-native';

import { jumpBack } from '@/state/desk';

import { Key } from './parts';
import { gap } from './theme';
import { useDesk } from './use-desk';

export function BackKeys({ isFollowing, onFollow }: { isFollowing: boolean; onFollow: () => void }) {
  const { before } = useDesk();
  if (isFollowing && !before) return null;
  return (
    <View style={styles.keys}>
      {before && (
        <Key
          label="Go back"
          icon="undo"
          says="Go back to where it was before the jump"
          onPress={() => {
            jumpBack();
            onFollow();
          }}
        />
      )}
      {!isFollowing && <Key label="Go to the voice" isMain onPress={onFollow} />}
    </View>
  );
}

const styles = StyleSheet.create({
  keys: { position: 'absolute', bottom: 14, alignSelf: 'center', flexDirection: 'row', gap: gap.sm },
});
