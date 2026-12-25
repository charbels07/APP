import React from 'react';
import { Image } from 'react-native';
import { svgUri } from '../lib/daltDraw';

/** The same in a browser: an ordinary picture, so that nothing in it can act on the page. */
export const SvgPicture = React.memo(function SvgPicture({ svg, size }: { svg: string; size: number }) {
  return <Image source={{ uri: svgUri(svg) }} style={{ width: size, height: size }} resizeMode="contain" accessibilityIgnoresInvertColors />;
});
