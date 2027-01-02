/** Back. On iPhone Duo it is in the strip with the clock on every page, and else it is a key on the page itself. */

import { router } from 'expo-router';
import { useVerticalBarEdgeIOS } from 'expo-status-bar';

import { Key } from './parts';

export const goBack = () => (router.canGoBack() ? router.back() : router.replace('/'));

/** Which side has the strip, or null on a phone without one. */
export function useStrip(): 'left' | 'right' | null {
  const edge = useVerticalBarEdgeIOS();
  return edge && (edge === 'leading' ? 'left' : 'right');
}

export function BackKey() {
  return useStrip() ? null : <Key icon="back" says="Back" onPress={goBack} />;
}
