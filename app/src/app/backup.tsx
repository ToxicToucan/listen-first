/** Everything in one file, and back. */

import { useEffect } from 'react';
import { StyleSheet, View } from 'react-native';

import { listOf, whenOf } from '@/domain/backup';
import {
  bring,
  copyNow,
  forget,
  forgetFolder,
  pickFolder,
  readLastBackup,
  save,
  type Backups,
} from '@/state/backup';
import { narrator } from '@/state/desk';
import { Page } from '@/ui/page';
import { Box, Key, Words } from '@/ui/parts';
import { pickFile } from '@/ui/pick';
import { gap, useTheme } from '@/ui/theme';
import { useBackups } from '@/ui/use-store';

export default function Backup() {
  const theme = useTheme();
  const backups = useBackups();
  const { last, doing, share, found, said } = backups;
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
      <ByItself backups={backups} percent={percent} />
      <Box title="From a backup">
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
            on Voices. The code of your PC: scan it again. Deleted texts aren’t in it either.
          </Words>
        </View>
      </Box>
    </Page>
  );
}

/** A folder in Files, such as one in iCloud Drive, that gets a copy each day. */
function ByItself({ backups, percent }: { backups: Backups; percent: string }) {
  const theme = useTheme();
  const { folder, lastAuto, hasFailed, doing } = backups;
  const isBusy = doing !== null;
  if (!folder)
    return (
      <Box title="By itself">
        <View style={styles.box}>
          <Words>
            Pick a folder in Files, best in iCloud Drive. It gets a copy each day that something changed, and
            keeps the newest three.
          </Words>
          <Key label="Pick a folder" isDisabled={isBusy} onPress={() => void pickFolder()} />
        </View>
      </Box>
    );
  const isLost = !folder.isOpen || hasFailed;
  return (
    <Box title="By itself">
      <View style={styles.box}>
        <Words>{folder.name ? `Each day in “${folder.name}”, when something changed.` : 'Each day.'}</Words>
        <Words color={isLost ? theme.danger : theme.muted}>
          {[
            isLost && 'The folder can’t be reached right now. It is tried again when the app opens.',
            lastAuto ? `Last copy ${whenOf(lastAuto)}.` : 'No copy yet.',
          ]
            .filter(Boolean)
            .join(' ')}
        </Words>
        <View style={styles.keys}>
          <Key label="Stop" isDisabled={isBusy} onPress={() => void forgetFolder()} style={styles.grow} />
          <Key
            label={doing === 'copying' ? percent : 'Copy now'}
            isDisabled={isBusy}
            onPress={() => void copyNow()}
            style={styles.grow}
          />
        </View>
      </View>
    </Box>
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
