/** Sends a sentence to another app. Only there when that extra is on, and nothing goes without a tap. */

import { StyleSheet, View } from 'react-native';

import { languageOf, type Language } from '@/domain/language';
import { sendAnywhere, sendToChatGpt, sendToGoogle } from '@/files/send';
import { tell } from '@/state/desk';

import { Key } from './parts';
import { gap } from './theme';
import { useExtras } from './use-store';

export function SendKeys({ text, language = languageOf(text) }: { text: string; language?: Language }) {
  const { send } = useExtras();
  if (!send || !text.trim()) return null;
  const go = (sending: Promise<unknown>) =>
    void sending.catch(() => tell('That app didn’t open. Try the share key.'));
  const question =
    language === 'fr'
      ? `I am learning French. Translate this and explain its words and grammar in simple English:\n\n${text}`
      : text;
  return (
    <View style={styles.keys}>
      <Key
        label="Google"
        says="Send to Google Translate"
        onPress={() => go(sendToGoogle(text, language, language === 'fr' ? 'en' : 'fr'))}
        style={styles.key}
      />
      <Key
        label="ChatGPT"
        says="Send to ChatGPT"
        onPress={() => go(sendToChatGpt(question))}
        style={styles.key}
      />
      <Key icon="send" says="Share with another app" onPress={() => go(sendAnywhere(text))} />
    </View>
  );
}

const styles = StyleSheet.create({
  keys: { flexDirection: 'row', gap: gap.sm },
  key: { flex: 1, paddingHorizontal: 4 },
});
