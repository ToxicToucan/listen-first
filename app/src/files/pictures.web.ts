/** In a browser the picture itself is in the page's record. */

export const folderOf = (doc: string): string => doc;
export const pictureOf = (image: string): string => image;
export const dropFolder = (): void => undefined;
export const dropPictures = (): void => undefined;
export const hasPicture = (): boolean => true;
