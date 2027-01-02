/** Texts that were deleted. They wait here until someone takes them away for good. */

import { useEffect, useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { whenOf } from '@/domain/backup';
import { bringDoc, dropForGood, tell } from '@/state/desk';
import { library } from '@/storage/library';
import { Page } from '@/ui/page';
import { Box, Icon, Key, Row, Words } from '@/ui/parts';
import { gap, useTheme } from '@/ui/theme';

type Deleted = Awaited<ReturnType<typeof library.deleted>>;

export default function DeletedTexts() {
  const theme = useTheme();
  const [all, setAll] = useState<Deleted | null>(null);
  /** What a second tap takes away: one text by its ID, or `all`. */
  const [asking, setAsking] = useState<string | null>(null);
  const read = () =>
    library.deleted().then(setAll, () => tell('Your deleted texts couldn’t be read. Go back and try again.'));
  useEffect(() => {
    // Undo has done its job here, and can't bring back what is emptied.
    tell(null);
    void read();
  }, []);
  const bring = async ({ id, title }: Deleted[number]) => {
    await bringDoc(id);
    await read();
    tell(`“${title}” is back in Recent.`);
  };
  const drop = async (ids: string[]) => {
    setAsking(null);
    await dropForGood(ids).catch(() => tell('That didn’t work. Try again in a moment.'));
    await read();
  };
  return (
    <Page title="Deleted texts">
      {all?.length === 0 && (
        <Words color={theme.onBackgroundMuted}>
          Nothing here. A text that you delete waits on this page until you empty it.
        </Words>
      )}
      {all && all.length > 0 && (
        <>
          <Box title={all.length === 1 ? 'One text' : `${all.length} texts`} isMain>
            {all.map((doc) => (
              <View key={doc.id}>
                <Row
                  onPress={() => void bring(doc)}
                  says={`Bring ${doc.title} back`}
                  side={
                    <View style={styles.side}>
                      <Key
                        icon="bin"
                        says={`Delete ${doc.title} for good`}
                        isOn={asking === doc.id}
                        onPress={() => setAsking(asking === doc.id ? null : doc.id)}
                      />
                    </View>
                  }>
                  <Icon name="undo" color={theme.accent} />
                  <View style={styles.grow}>
                    <Words numberOfLines={2}>{doc.title}</Words>
                    <Words kind="small" color={theme.muted}>
                      {`Deleted ${whenOf(doc.deletedAt)}. Tap to bring it back`}
                    </Words>
                  </View>
                </Row>
                {asking === doc.id && (
                  <View style={styles.more}>
                    <Key label="Delete it for good" onPress={() => void drop([doc.id])} />
                  </View>
                )}
              </View>
            ))}
          </Box>
          {asking === 'all' ? (
            <Box title="Delete them all for good?">
              <View style={styles.more}>
                <Words>They can’t come back after that, and their marks and notes go too.</Words>
                <View style={styles.keys}>
                  <Key label="Keep them" onPress={() => setAsking(null)} style={styles.grow} />
                  <Key
                    label="Delete all"
                    onPress={() => void drop(all.map(({ id }) => id))}
                    style={styles.grow}
                  />
                </View>
              </View>
            </Box>
          ) : (
            <Key label="Empty this page" icon="bin" onPress={() => setAsking('all')} />
          )}
        </>
      )}
    </Page>
  );
}

const styles = StyleSheet.create({
  grow: { flex: 1 },
  side: { paddingRight: gap.md },
  more: { padding: gap.md, gap: gap.md },
  keys: { flexDirection: 'row', gap: gap.sm },
});
