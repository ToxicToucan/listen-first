/** The picture of a page. A PDF draws its pages only when they are looked at, so a long book needs little room. */

import { useEffect, useState } from 'react';
import { Image, StyleSheet } from 'react-native';

import { pageReader } from '@/files/page-reader';
import { hasPicture, pictureOf } from '@/files/pictures';

export function PagePicture({ image }: { image: string }) {
  const [isThere, setThere] = useState(() => hasPicture(image));
  useEffect(() => {
    if (isThere) return;
    let isOver = false;
    pageReader.draw(image).then(
      () => !isOver && setThere(true),
      () => undefined,
    );
    return () => void (isOver = true);
  }, [image, isThere]);
  return isThere ? <Image source={{ uri: pictureOf(image) }} style={styles.picture} /> : null;
}

const styles = StyleSheet.create({ picture: { width: '100%', height: '100%' } });
