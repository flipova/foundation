import React from 'react';
import { ImageBackground as RNImageBackground } from 'react-native';
import { toImageSource, type ImageBackgroundProps } from '../../contract';

export function ImageBackground({ source, children, testID }: ImageBackgroundProps) {
  return (
    <RNImageBackground testID={testID} source={toImageSource(source)} resizeMode="cover">
      {children}
    </RNImageBackground>
  );
}
