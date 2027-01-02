/** Around every page: fonts, the way pages open, and looking for what other apps shared. */

import { IBMPlexMono_400Regular } from '@expo-google-fonts/ibm-plex-mono/400Regular';
import { useFonts } from 'expo-font';
import { router, Stack } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { useEffect } from 'react';
import { AppState } from 'react-native';

import { narrator, lookForPc, lookForShared, lookForWanted, onWanted, start, takeWanted } from '@/state/desk';
import { watchMotion } from '@/state/buzz';
import { useDesk } from '@/ui/use-desk';
import { StripTabs } from '@/ui/strip';
import { useTheme } from '@/ui/theme';

void SplashScreen.preventAutoHideAsync();

export default function Layout() {
  const theme = useTheme();
  const { isReady } = useDesk();
  const [hasFonts, fontError] = useFonts({
    DepartureMono: require('../../assets/fonts/DepartureMono-Regular.otf'),
    PlexMono: IBMPlexMono_400Regular,
    Sounds: require('../../assets/fonts/NotoSansMono-Sounds.ttf'),
  });
  const isShown = isReady && (hasFonts || !!fontError);

  useEffect(watchMotion, []);
  useEffect(() => {
    void start().then(lookForShared).then(lookForWanted);
    const listener = AppState.addEventListener('change', (state) => {
      if (state !== 'active') return;
      narrator.wake();
      void lookForShared().then(lookForWanted);
      void lookForPc();
    });
    return () => listener.remove();
  }, []);

  useEffect(() => {
    if (!isShown) return;
    void SplashScreen.hideAsync();
    const go = () => {
      const page = takeWanted();
      // Going to a page that is open already leaves it there.
      if (page) router.navigate(page);
    };
    go();
    return onWanted(go);
  }, [isShown]);

  if (!isShown) return null;
  return (
    <>
      <Stack
        screenOptions={{
          headerShown: false,
          // From iOS 26 a swipe to the right goes back from anywhere, and took the line in the bar out of the hand.
          fullScreenGestureEnabled: false,
          contentStyle: { backgroundColor: theme.background },
          statusBarStyle: theme.statusBar,
        }}
      />
      <StripTabs />
    </>
  );
}
