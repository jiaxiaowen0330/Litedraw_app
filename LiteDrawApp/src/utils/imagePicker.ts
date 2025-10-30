import { Platform, PermissionsAndroid } from 'react-native';
import {
  Asset,
  ImageLibraryOptions,
  launchImageLibrary,
} from 'react-native-image-picker';

export interface PickedImage {
  uri: string;
  fileName?: string;
  type?: string;
  width?: number;
  height?: number;
  fileSize?: number;
  base64?: string;
}

const DEFAULT_OPTIONS: ImageLibraryOptions = {
  mediaType: 'photo',
  selectionLimit: 1,
  includeBase64: false,
  quality: 0.9,
};

const ensureAndroidPermission = async (): Promise<boolean> => {
  if (Platform.OS !== 'android') {
    return true;
  }

  const hasPermission = await PermissionsAndroid.check(
    PermissionsAndroid.PERMISSIONS.READ_MEDIA_IMAGES ??
      PermissionsAndroid.PERMISSIONS.READ_EXTERNAL_STORAGE,
  );
  if (hasPermission) {
    return true;
  }

  const result = await PermissionsAndroid.requestMultiple(
    [
      PermissionsAndroid.PERMISSIONS.READ_MEDIA_IMAGES,
      PermissionsAndroid.PERMISSIONS.READ_EXTERNAL_STORAGE,
      PermissionsAndroid.PERMISSIONS.READ_MEDIA_VISUAL_USER_SELECTED ?? '',
    ].filter(Boolean) as PermissionsAndroid.Permission[],
  );

  const grantedValues = Object.values(result);
  return grantedValues.includes(PermissionsAndroid.RESULTS.GRANTED);
};

const mapAssetToPickedImage = (asset?: Asset): PickedImage | null => {
  if (!asset?.uri) {
    return null;
  }
  return {
    uri: asset.uri,
    fileName: asset.fileName ?? undefined,
    type: asset.type ?? undefined,
    width: asset.width ?? undefined,
    height: asset.height ?? undefined,
    fileSize: asset.fileSize ?? undefined,
    base64: asset.base64 ?? undefined,
  };
};

export const pickImageFromLibrary = async (
  options?: ImageLibraryOptions,
): Promise<PickedImage | null> => {
  const hasPermission = await ensureAndroidPermission();
  if (!hasPermission) {
    return null;
  }

  const result = await launchImageLibrary({
    ...DEFAULT_OPTIONS,
    ...options,
  });

  if (result.didCancel || !result.assets || result.assets.length === 0) {
    return null;
  }

  return mapAssetToPickedImage(result.assets[0]);
};
