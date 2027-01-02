/** The folder in Files that gets a backup by itself, from modules/backup-folder. */

import { requireOptionalNativeModule, type NativeModule } from 'expo';

declare class BackupFolder extends NativeModule {
  /** Blocked means that iOS kept the folder to itself, as it does for some sideloaded apps. */
  pick(): Promise<'picked' | 'cancelled' | 'blocked'>;
  /** Null when none was picked, and not open when it can't be reached now. */
  look(): Promise<{ isOpen: boolean; name: string } | null>;
  forget(): Promise<void>;
  list(): Promise<{ name: string; size: number }[]>;
  /** Copies a whole file in. The answer is its size there. */
  put(file: string, name: string): Promise<number>;
  remove(name: string): Promise<void>;
}

/** Null in a browser. Which folder it is belongs to the phone, so it isn't in a backup. */
export const backupFolder = requireOptionalNativeModule<BackupFolder>('BackupFolder');
