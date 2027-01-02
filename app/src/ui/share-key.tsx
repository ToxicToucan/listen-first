/** How much of the text is known, before it is heard. A tap shows its words. */

import { router } from 'expo-router';
import { useEffect, useState } from 'react';
import type { StyleProp, ViewStyle } from 'react-native';

import { shareKnown } from '@/domain/known';

import { usePageWords } from './page-words';
import { Key } from './parts';
import { useDesk } from './use-desk';
import { useExtras } from './use-store';

export function ShareKey({ isSmall, style }: { isSmall?: boolean; style?: StyleProp<ViewStyle> }) {
  const { known } = useExtras();
  const { lines } = useDesk();
  const isLong = lines.length > 1500;
  const [isReady, setReady] = useState(false);
  // All the words of a novel take half a second, and the voice goes first.
  useEffect(() => {
    if (!isLong) return;
    const wait = setTimeout(() => setReady(true), 2000);
    return () => clearTimeout(wait);
  }, [isLong]);
  return known && (!isLong || isReady) ? <Share isSmall={isSmall} style={style} /> : null;
}

function Share({ isSmall, style }: { isSmall?: boolean; style?: StyleProp<ViewStyle> }) {
  const { found } = usePageWords(true);
  if (!found || found.all === 0) return null;
  const share = shareKnown(found);
  return (
    <Key
      label={isSmall ? `${share}%` : `${share}% known`}
      says={`You know ${share}% of this text. Shows its words`}
      onPress={() => router.push('/known')}
      style={style}
    />
  );
}
