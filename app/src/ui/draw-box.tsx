/** A layer over a page to draw a box on with one finger. */

import { useRef, useState } from 'react';
import { StyleSheet, View } from 'react-native';

import type { Box } from '@/domain/pages';

/** Smaller than this it was a tap. */
const smallest = 12;

export function DrawBox({ onBox }: { onBox: (box: Box) => void }) {
  const [box, setBox] = useState<Box | null>(null);
  const layer = useRef<React.ComponentRef<typeof View>>(null);
  // Where the layer is on the screen, because a touch only says where it is there.
  const corner = useRef({ x: 0, y: 0 });
  const start = useRef({ x: 0, y: 0 });
  const boxTo = (x: number, y: number): Box => ({
    x: Math.min(x, start.current.x) - corner.current.x,
    y: Math.min(y, start.current.y) - corner.current.y,
    w: Math.abs(x - start.current.x),
    h: Math.abs(y - start.current.y),
  });
  return (
    <View
      ref={layer}
      testID="draw"
      accessibilityLabel="Draw a box around what you want to hear"
      style={StyleSheet.absoluteFill}
      onStartShouldSetResponder={() => true}
      onMoveShouldSetResponder={() => true}
      onResponderTerminationRequest={() => false}
      onResponderGrant={({ nativeEvent: { pageX, pageY } }) => {
        start.current = { x: pageX, y: pageY };
        layer.current?.measureInWindow((x, y) => (corner.current = { x, y }));
      }}
      onResponderMove={({ nativeEvent: { pageX, pageY } }) => setBox(boxTo(pageX, pageY))}
      onResponderTerminate={() => setBox(null)}
      onResponderRelease={({ nativeEvent: { pageX, pageY } }) => {
        const found = boxTo(pageX, pageY);
        setBox(null);
        if (found.w > smallest && found.h > smallest) onBox(found);
      }}>
      {box && <View style={[styles.box, { left: box.x, top: box.y, width: box.w, height: box.h }]} />}
    </View>
  );
}

const styles = StyleSheet.create({
  box: { position: 'absolute', borderWidth: 3, borderColor: '#a34a00', backgroundColor: '#e08a3a40' },
});
