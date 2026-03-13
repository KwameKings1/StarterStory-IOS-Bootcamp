import { Image } from 'expo-image';
import React from 'react';
import { ImageStyle, StyleProp } from 'react-native';

const APP_ICON_SOURCE = require('../assets/images/icon.png');

type AppIconProps = {
  style?: StyleProp<ImageStyle>;
};

/**
 * App icon that uses expo-image for caching so it appears immediately
 * when navigating to a new page (no load delay).
 */
export function AppIcon({ style }: AppIconProps) {
  return (
    <Image
      source={APP_ICON_SOURCE}
      style={style}
      contentFit="contain"
      cachePolicy="memory-disk"
    />
  );
}
