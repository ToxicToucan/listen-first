/** A sheet to write on. Listen reads it back, and coming back here changes the same text. */

import { useEffect, useRef, useState } from 'react';
import { KeyboardAvoidingView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { keepDraft, lastDraft, takeWritten } from '@/state/desk';
import { Field } from '@/ui/field';
import { Note } from '@/ui/note';
import { goBack } from '@/ui/page';
import { Key, Words } from '@/ui/parts';
import { gap } from '@/ui/theme';

export default function Write() {
  const insets = useSafeAreaInsets();
  const [text, setText] = useState(() => lastDraft().text);
  // The text in Recent it is, once it was heard, so a change doesn't make a second one.
  const [doc, setDoc] = useState(() => lastDraft().doc);
  const [heard, setHeard] = useState<string | null>(null);
  const latest = useRef({ text, doc });
  useEffect(() => {
    // What was heard and not changed is in Recent, so the next sheet is empty.
    latest.current = text === heard ? { text: '', doc: null } : { text, doc };
    const timer = setTimeout(() => keepDraft(latest.current), 500);
    return () => clearTimeout(timer);
  }, [text, doc, heard]);
  // Closed before the half second was over.
  useEffect(() => () => keepDraft(latest.current), []);

  const listen = async () => {
    setHeard(text);
    setDoc(await takeWritten({ text, doc }));
  };
  const clear = () => {
    setDoc(null);
    setText('');
  };
  const edges = { paddingLeft: gap.lg + insets.left, paddingRight: gap.lg + insets.right };
  return (
    <KeyboardAvoidingView behavior="padding" style={[styles.fill, { paddingTop: Math.max(insets.top, 20) }]}>
      <View style={[styles.head, edges]}>
        <Key icon="back" says="Back" onPress={goBack} />
        <Words kind="title" accessibilityRole="header" style={styles.fill}>
          Write
        </Words>
        <Key label="New" says="Start an empty sheet" isDisabled={!text.trim()} onPress={clear} />
      </View>
      <View style={[styles.fill, edges]}>
        <Field
          label="Your text"
          placeholder="Write something to hear. The first line is its name."
          value={text}
          onChangeText={setText}
          multiline
          autoFocus
          style={styles.fill}
        />
      </View>
      <View style={[styles.under, edges, { paddingBottom: Math.max(14, insets.bottom) }]}>
        <Key label="Listen" icon="play" isMain isDisabled={!text.trim()} onPress={() => void listen()} />
      </View>
      <Note bottom={insets.bottom + 90} />
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1 },
  head: { flexDirection: 'row', alignItems: 'center', gap: gap.md, paddingBottom: gap.md },
  under: { paddingTop: gap.md },
});
