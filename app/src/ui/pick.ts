/** Picking files and pictures. Home starts something new with them, and Add puts pictures in what is open. */

import * as DocumentPicker from 'expo-document-picker';
import * as ImagePicker from 'expo-image-picker';

import { ActionSheetIOS, Platform } from 'react-native';

import { takeFiles, tell, type How } from '@/state/desk';

export async function pickFile() {
  const { assets } = await DocumentPicker.getDocumentAsync({ copyToCacheDirectory: true, multiple: true });
  if (assets?.length)
    await takeFiles(assets.map(({ uri, name, mimeType }) => ({ file: uri, name, type: mimeType })));
}

/** One key for pictures: Apple's menu asks if it is the camera or the photos. */
export function askForPhoto(how: How) {
  if (Platform.OS !== 'ios') return void takePhoto('library', how);
  const ways =
    how.kind === 'comic'
      ? ['Take a photo of a page', 'Choose pages from Photos']
      : ['Take a photo', 'Choose from Photos'];
  ActionSheetIOS.showActionSheetWithOptions({ options: [...ways, 'Cancel'], cancelButtonIndex: 2 }, (at) => {
    if (at < 2) void takePhoto(at === 0 ? 'camera' : 'library', how);
  });
}

async function takePhoto(from: 'camera' | 'library', how: How) {
  if (from === 'camera' && !(await ImagePicker.requestCameraPermissionsAsync()).granted) {
    return tell(
      'Alter Vox may not use the camera. You can change that in the iPhone’s Settings, or pick a photo.',
    );
  }
  const { assets } = await (from === 'camera'
    ? ImagePicker.launchCameraAsync()
    : ImagePicker.launchImageLibraryAsync({
        // Several pages come in the order they are tapped.
        allowsMultipleSelection: true,
        orderedSelection: true,
      }));
  if (assets?.length)
    await takeFiles(
      assets.map(({ uri, mimeType }) => ({ file: uri, name: 'Photo.jpg', type: mimeType ?? 'image/jpeg' })),
      how,
    );
}
