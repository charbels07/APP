import React from 'react';
import { SvgXml } from 'react-native-svg';

/** A drawing made by the app (SVG text), on the tablet apps. */
export const SvgPicture = React.memo(function SvgPicture({ svg, size }: { svg: string; size: number }) {
  return <SvgXml xml={svg} width={size} height={size} />;
});
