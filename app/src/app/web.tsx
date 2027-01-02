/** A small browser. Listen reads the article of the page that is shown. */

import { randomUUID } from 'expo-crypto';
import { useLocalSearchParams, Stack } from 'expo-router';
import { useEffect, useEffectEvent, useRef, useState } from 'react';
import { KeyboardAvoidingView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { WebView, type WebViewMessageEvent } from 'react-native-webview';
import type { WebViewScrollEvent } from 'react-native-webview/lib/WebViewTypes';

import { looksLikeFile, mayOpen, pageFor, shortAddress } from '@/domain/address';
import { takeAddress, takePage, tell } from '@/state/desk';
import { lastPlace, rememberPlace } from '@/state/last-place';
import { Field } from '@/ui/field';
import { Note } from '@/ui/note';
import { goBack } from '@/ui/back';

import { pageIn, pageScript } from '@/ui/page-script';
import { Key, Words } from '@/ui/parts';
import { gap, useTheme } from '@/ui/theme';

/** How long a page may take to answer. */
const longestAnswer = 6000;
/** How long Listen waits for a page that still loads. After that it takes what is there. */
const longestLoad = 12_000;
/** How long a page has to rest before its place is kept. */
const restFor = 800;
/** Goes down to where the page was. A page grows while it loads, so it tries for a while, until a finger comes. */
const goDown = (y: number) =>
  `(()=>{let n=0;const go=()=>{if(n++>12||Math.abs(scrollY-${y})<4)return;scrollTo(0,${y});setTimeout(go,250)};addEventListener('touchstart',()=>{n=99},{once:true});go()})();true;`;
/** The page that was shown last, for the next time while the app is open. */
let last: string | null = null;

export default function Web() {
  const theme = useTheme();
  const insets = useSafeAreaInsets();
  const { address } = useLocalSearchParams<{ address?: string }>();
  const [back] = useState(() => {
    const { place } = lastPlace.get();
    return place?.kind === 'web' ? place : null;
  });
  const [start, setStart] = useState(() => pageFor(address ?? '') ?? back?.address ?? last);
  const [asked, setAsked] = useState(address);
  // A link that didn't open by itself comes here while the browser may be open already.
  if (address !== asked) {
    setAsked(address);
    setStart(pageFor(address ?? '') ?? start);
  }
  const [shown, setShown] = useState(start ?? '');
  /** What is being written in the bar, or null while nobody writes. */
  const [written, setWritten] = useState<string | null>(null);
  const [canGoBack, setCanGoBack] = useState(false);
  /** How much of the page is there, from 0 to 1. */
  const [loaded, setLoaded] = useState(1);
  const [isAsking, setAsking] = useState(false);
  /** Listen was tapped while the page was still loading. */
  const wait = useRef<ReturnType<typeof setTimeout> | null>(null);
  const page = useRef<WebView<object>>(null);
  /** What is shown, for the key that comes back here. `y` is where to go once it has loaded. */
  const here = useRef({ address: start ?? '', title: back?.title ?? '', y: back?.y ?? 0, isBack: false });
  const rest = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const remember = () => {
    const { address: at, title, y } = here.current;
    if (at) rememberPlace({ kind: 'web', address: at, title, y });
  };
  const keepPlace = useEffectEvent(() => {
    clearTimeout(rest.current);
    remember();
  });
  useEffect(() => () => keepPlace(), []);
  const ask = useRef<{ key: string; timer: ReturnType<typeof setTimeout> } | null>(null);

  const stopAsking = () => {
    clearTimeout(ask.current?.timer);
    clearTimeout(wait.current ?? undefined);
    wait.current = null;
    ask.current = null;
  };
  useEffect(() => stopAsking, []);

  // The text comes from the key itself, because the last letters may not be in `written` yet.
  const go = (text: string) => {
    const next = pageFor(text);
    setWritten(null);
    if (!next) return;
    // The same address again has to load again too.
    if (next === start) page.current?.injectJavaScript(`location.href = ${JSON.stringify(next)}; true;`);
    setStart(next);
  };
  const listen = () => {
    if (looksLikeFile(shown)) return void takeAddress(shown);
    setAsking(true);
    if (loaded === 1) askPage();
    else wait.current = setTimeout(askPage, longestLoad);
  };
  const askPage = () => {
    stopAsking();
    const key = randomUUID();
    const timer = setTimeout(() => {
      stopAsking();
      setAsking(false);
      tell('The page didn’t answer. Wait until it has loaded, and try again.');
    }, longestAnswer);
    ask.current = { key, timer };
    page.current?.injectJavaScript(pageScript(key));
  };
  const hear = ({ nativeEvent }: WebViewMessageEvent) => {
    const html = ask.current && pageIn(nativeEvent.data, ask.current.key);
    if (html === null) return;
    stopAsking();
    setAsking(false);
    void takePage(html);
  };

  return (
    <KeyboardAvoidingView behavior="padding" style={[styles.fill, { paddingTop: Math.max(insets.top, 20) }]}>
      {/* A swipe from the edge goes to the page before, as in any browser, and at the first one it closes this. */}
      <Stack.Screen options={{ gestureEnabled: !canGoBack }} />
      <View style={[styles.bar, { paddingLeft: gap.lg + insets.left, paddingRight: gap.lg + insets.right }]}>
        <Key icon="close" says="Close the browser" onPress={goBack} />
        <Field
          label="Address or search"
          value={written ?? shortAddress(shown)}
          onFocus={() => setWritten(shown)}
          onBlur={() => setWritten(null)}
          onChangeText={setWritten}
          onSubmitEditing={({ nativeEvent }) => go(nativeEvent.text)}
          autoFocus={!start}
          selectTextOnFocus
          autoCorrect={false}
          autoCapitalize="none"
          keyboardType="web-search"
          returnKeyType="go"
          style={styles.fill}
        />
      </View>
      <View style={styles.line}>
        {loaded < 1 && <View style={{ flex: Math.max(0.08, loaded), backgroundColor: theme.accent }} />}
        <View style={{ flex: loaded < 1 ? 1 - loaded : 1 }} />
      </View>
      {start ? (
        <WebView
          ref={page}
          source={{ uri: start }}
          style={styles.paper}
          // Anything that isn't in the list would open another app, so everything is, and `mayOpen` decides.
          originWhitelist={['*']}
          onShouldStartLoadWithRequest={({ url, isTopFrame }) => {
            if (mayOpen(url)) return true;
            // An old link without the safe `https`.
            if (isTopFrame && /^http:/i.test(url)) setStart(pageFor(url));
            return false;
          }}
          onNavigationStateChange={({ url, title, canGoBack: can }) => {
            setCanGoBack(can);
            if (!/^https:/i.test(url)) return;
            setShown(url);
            last = url;
            if (url !== here.current.address) here.current = { address: url, title: '', y: 0, isBack: true };
            if (title && title !== url) here.current.title = title;
            remember();
          }}
          onScroll={({ nativeEvent }: WebViewScrollEvent) => {
            const { y } = nativeEvent.contentOffset;
            // Before it is where it was, its top would be kept.
            if (!here.current.isBack) return;
            clearTimeout(rest.current);
            here.current.y = Math.max(0, Math.round(y));
            rest.current = setTimeout(remember, restFor);
          }}
          onMessage={hear}
          onLoadStart={() => setLoaded(0)}
          onLoadProgress={({ nativeEvent }) => setLoaded(nativeEvent.progress)}
          onLoadEnd={() => {
            setLoaded(1);
            const { y, isBack } = here.current;
            here.current.isBack = true;
            if (!isBack && y > 0) page.current?.injectJavaScript(goDown(Math.round(y)));
            if (wait.current) askPage();
          }}
          // What went wrong is on the page then.
          onError={() => {
            stopAsking();
            setAsking(false);
          }}
          renderError={(_, __, why) => (
            <View style={[StyleSheet.absoluteFill, styles.empty, { backgroundColor: theme.background }]}>
              <Words kind="title" color={theme.onBackground}>
                That page didn’t open.
              </Words>
              <Words color={theme.onBackgroundMuted}>{why}</Words>
              <Key label="Try again" isMain onPress={() => page.current?.reload()} style={styles.again} />
            </View>
          )}
          // The phone lets go of a page when memory runs low, and the screen would stay white.
          onContentProcessDidTerminate={() => page.current?.reload()}
          allowsBackForwardNavigationGestures={canGoBack}
          pullToRefreshEnabled
          allowsInlineMediaPlayback
          mediaPlaybackRequiresUserAction
          mediaCapturePermissionGrantType="deny"
        />
      ) : (
        <View style={[styles.fill, styles.empty]}>
          <Words color={theme.onBackgroundMuted}>
            Write an address or what you are looking for. Listen reads the article of the page you see.
          </Words>
        </View>
      )}
      <View
        style={[
          styles.bar,
          {
            paddingTop: gap.md,
            paddingBottom: Math.max(14, insets.bottom),
            paddingLeft: gap.lg + insets.left,
            paddingRight: gap.lg + insets.right,
          },
        ]}>
        <Key
          icon="back"
          says="The page before"
          isDisabled={!canGoBack}
          onPress={() => page.current?.goBack()}
        />
        <Key
          label={!isAsking ? 'Listen' : loaded < 1 ? 'Waiting for the page…' : 'Reading the page…'}
          says="Listen to this page"
          icon="play"
          isMain
          isDisabled={!start || isAsking}
          onPress={listen}
          style={styles.fill}
        />
      </View>
      <Note bottom={insets.bottom + 90} />
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1 },
  bar: { flexDirection: 'row', alignItems: 'center', gap: gap.sm, paddingBottom: gap.md },
  empty: { padding: gap.lg, gap: gap.md },
  again: { alignSelf: 'flex-start' },
  line: { height: 3, flexDirection: 'row' },
  /** A site that names no color of its own counts on white. */
  paper: { flex: 1, backgroundColor: '#ffffff' },
});
