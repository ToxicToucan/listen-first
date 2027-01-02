/** Everything in one file, and back. */

import { useEffect } from 'react';
import { StyleSheet, View } from 'react-native';

import { listOf, whenOf } from '@/domain/backup';
import { bring, forget, readLastBackup, save, type Backups } from '@/state/backup';
import { narrator } from '@/state/desk';
import { Page } from '@/ui/page';
import { Box, Key, Words } from '@/ui/parts';
import { pickFile } from '@/ui/pick';
import { gap, useTheme } from '@/ui/theme';
import { useBackups } from '@/ui/use-store';

export default function Backup() {
  const theme = useTheme();
  const { last, doing, share, found, said } = useBackups();
  useEffect(() => void readLastBackup(), []);
  const isBusy = doing !== null;
  const percent = `${Math.floor(share * 100)}%`;
  return (
    <Page title="Backup">
      {said && <Words color={theme.onBackground}>{said}</Words>}
      {(found || doing === 'opening') && <Opened found={found} doing={doing} percent={percent} />}
      <Box title="Save" isMain={!found}>
        <View style={styles.box}>
          <Words>
            One file with your texts and their pages, marks, kept words, finished lessons, own voices and
            settings. Without it, they are gone when the app is deleted.
          </Words>
          <Key
            label={doing === 'saving' ? `Saving… ${percent}` : 'Save a backup'}
            isMain={!found}
            isDisabled={isBusy}
            onPress={() => void save()}
          />
          <Words kind="small" color={theme.muted}>
            {last
              ? `Last saved ${whenOf(last)}.`
              : 'Pick Save to Files, or send it to your PC. Nothing is saved yet.'}
          </Words>
        </View>
      </Box>
      <Box title="Bring back">
        <View style={styles.box}>
          <Words>It only adds what isn’t here. What is on this iPhone stays as it is.</Words>
          <Key label="Pick a backup" isDisabled={isBusy} onPress={() => void pickFile()} />
          <Words kind="small" color={theme.muted}>
            If nothing happens after that, open Files, hold the backup, tap Share and pick Alter Vox.
          </Words>
        </View>
      </Box>
      <Box title="Not in the file">
        <View style={styles.box}>
          <Words>
            Decks from Anki: add them again from their own files. Voices that were downloaded: get them again
            on Voices. The code of your PC: scan it again.
          </Words>
        </View>
      </Box>
    </Page>
  );
}

/** What is in the file that was opened, before anything of it comes back. */
function Opened({ found, doing, percent }: Pick<Backups, 'found' | 'doing'> & { percent: string }) {
  const theme = useTheme();
  if (!found)
    return (
      <Box title="This backup" isMain>
        <View style={styles.box}>
          <Words color={theme.muted}>Looking into it…</Words>
        </View>
      </Box>
    );
  const { about, adds } = found;
  const added = listOf(adds);
  return (
    <Box title="This backup" isMain>
      <View style={styles.box}>
        <Words>{`Saved ${whenOf(about.at)}, with ${listOf(about) || 'your settings'}.`}</Words>
        <Words color={theme.muted}>
          {added ? `New on this iPhone: ${added}.` : 'All of its texts, words and lessons are here already.'}
        </Words>
        <View style={styles.keys}>
          <Key label="Not now" isDisabled={doing !== null} onPress={forget} style={styles.grow} />
          <Key
            label={doing === 'bringing' ? percent : 'Bring back'}
            isMain
            isDisabled={doing !== null}
            onPress={() => {
              narrator.hush();
              if (narrator.now.status === 'playing') narrator.pause();
              void bring(found);
            }}
            style={styles.grow}
          />
        </View>
      </View>
    </Box>
  );
}

const styles = StyleSheet.create({
  box: { padding: gap.md, gap: gap.md },
  keys: { flexDirection: 'row', gap: gap.sm },
  grow: { flex: 1 },
});
