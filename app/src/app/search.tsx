/** Finds words in every text, also in those that Recent doesn't show any more. */

import { useLocalSearchParams } from 'expo-router';
import { useEffect } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import type { Found } from '@/domain/search';
import { lookFor, openFound, stopLooking } from '@/state/search';
import { Field } from '@/ui/field';
import { Page } from '@/ui/page';
import { Box, Icon, Row, Words } from '@/ui/parts';
import { useTheme } from '@/ui/theme';
import { useSearch } from '@/ui/use-store';

export default function Search() {
  const theme = useTheme();
  const { asked: first = '' } = useLocalSearchParams<{ asked?: string }>();
  const { asked, found, isLooking, hasFailed } = useSearch();
  useEffect(() => {
    void lookFor(first);
    return stopLooking;
  }, [first]);
  const isAsking = asked.trim().length > 1;
  const said = !isAsking
    ? 'It looks in every text, page and book you kept, and in their names.'
    : hasFailed
      ? 'Your texts couldn’t be read. Change a letter to try again.'
      : isLooking
        ? 'Looking…'
        : found.length === 0
          ? 'In none of your texts.'
          : `In ${found.length} ${found.length === 1 ? 'text' : 'texts'}.`;
  return (
    <Page title="Search all texts">
      <Field
        label="Words in any text"
        defaultValue={first}
        onChangeText={(text) => void lookFor(text)}
        autoFocus={!first}
        autoCorrect={false}
        returnKeyType="search"
        clearButtonMode="while-editing"
      />
      <Words color={theme.onBackgroundMuted} accessibilityLiveRegion="polite">
        {said}
      </Words>
      {found.map((one) => (
        <FoundBox key={one.doc.id} found={one} />
      ))}
    </Page>
  );
}

function FoundBox({ found }: { found: Found }) {
  const theme = useTheme();
  const { doc, hits, isMore } = found;
  return (
    <Box title={doc.title}>
      {hits.length === 0 && (
        <Row onPress={() => void openFound(found)} says={`Open ${doc.title}`}>
          <Icon name={doc.kind === 'pages' ? 'file' : 'pad'} color={theme.muted} />
          <Words style={styles.grow}>Open it</Words>
        </Row>
      )}
      {hits.map((hit, at) => (
        <Row
          key={at}
          onPress={() => void openFound(found, hit)}
          says={`Read from: ${hit.before}${hit.found}${hit.after}`}>
          <Words style={styles.grow}>
            {hit.before}
            <Text style={{ backgroundColor: theme.lit, color: theme.onLit }}>{hit.found}</Text>
            {hit.after}
          </Words>
        </Row>
      ))}
      {isMore && (
        <View style={styles.more}>
          <Words kind="small" color={theme.muted}>
            There is more in it. Open it and tap Find for all places.
          </Words>
        </View>
      )}
    </Box>
  );
}

const styles = StyleSheet.create({
  grow: { flex: 1 },
  more: { padding: 12 },
});
