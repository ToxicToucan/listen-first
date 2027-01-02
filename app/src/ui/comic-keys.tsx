/** How the page of a comic is read, and where it stands among the others. It shows while its order is picked. */

import { StyleSheet, View } from 'react-native';

import type { Comic } from '@/domain/pages';
import { movePage, pickPage, removePage, setComic } from '@/state/desk';

import { Key, Words } from './parts';
import { gap, useTheme } from './theme';
import { useDesk } from './use-desk';

const kinds: { label: string; says: string; comic: Comic | undefined }[] = [
  { label: 'Comic', says: 'A comic, from the left to the right', comic: 'left' },
  { label: 'Manga', says: 'A comic, from the right to the left', comic: 'right' },
  { label: 'Page', says: 'A page with columns', comic: undefined },
];

export function ComicKeys() {
  const theme = useTheme();
  const { pages, picking } = useDesk();
  if (picking === null || !pages[picking]) return null;
  const { comic: now } = pages[picking].reading;
  return (
    <View style={styles.all}>
      <View style={styles.keys}>
        {kinds.map(({ label, says, comic }) => (
          <Key
            key={label}
            label={label}
            says={says}
            isOn={now === comic}
            onPress={() => setComic(comic)}
            style={styles.key}
          />
        ))}
      </View>
      {pages.length > 1 && (
        <View style={styles.keys}>
          <Key
            icon="rewind"
            says="The page before"
            isDisabled={picking === 0}
            onPress={() => pickPage(picking - 1)}
          />
          <Words kind="small" color={theme.onBackground} style={styles.number}>
            {`${picking + 1} of ${pages.length}`}
          </Words>
          <Key
            icon="skip"
            says="The next page"
            isDisabled={picking === pages.length - 1}
            onPress={() => pickPage(picking + 1)}
          />
          <Key
            label="Earlier"
            says="Move this page earlier"
            isDisabled={picking === 0}
            onPress={() => movePage(-1)}
          />
          <Key icon="bin" says="Take this page out" onPress={removePage} />
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  all: { gap: gap.sm },
  keys: { flexDirection: 'row', gap: gap.sm, alignItems: 'center' },
  key: { flex: 1, paddingHorizontal: 2 },
  number: { flex: 1, textAlign: 'center' },
});
