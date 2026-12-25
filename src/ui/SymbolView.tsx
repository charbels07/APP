import React, { useEffect, useState } from 'react';
import { Image, Text, View } from 'react-native';
import { SYMBOL_IMAGES } from '../data/symbolMap';
import { mediaUri } from '../lib/media';
import { onMediaArrived } from '../lib/mediaArrivals';
import { pictoImageUriByKey } from '../lib/pictoLibrary';
import { daltPicture, isDaltKey } from '../lib/dalt';
import { daltSvg } from '../lib/daltDraw';
import { SvgPicture } from './SvgPicture';
import type { SymbolRef } from '../model/types';

export function useMediaUri(name: string | undefined): string | undefined {
  const [uri, setUri] = useState<string | undefined>();
  useEffect(() => {
    let alive = true;
    setUri(undefined);
    if (!name) return;
    const load = () => mediaUri(name).then((u) => alive && setUri(u));
    void load();
    // Made on another device: it is drawn as soon as its copy arrives from the account.
    const off = onMediaArrived((n) => {
      if (n === name) void load();
    });
    return () => {
      alive = false;
      off();
    };
  }, [name]);
  return uri;
}

/** A library pictogram that is not one of the built-in pictures: read from the offline library. */
export function useLibraryUri(key: string | undefined, look?: string): string | undefined {
  const [uri, setUri] = useState<string | undefined>();
  useEffect(() => {
    let alive = true;
    setUri(undefined);
    if (key)
      pictoImageUriByKey(key, look)
        .then((u) => alive && setUri(u))
        .catch(() => {});
    return () => {
      alive = false;
    };
  }, [key, look]);
  return uri;
}

export const SymbolView = React.memo(function SymbolView({ symbol, size }: { symbol: SymbolRef; size: number }) {
  const media = useMediaUri(symbol.kind === 'media' ? symbol.name : undefined);
  const bundled = symbol.kind === 'picto' ? SYMBOL_IMAGES[symbol.key] : undefined;
  // A Dālt drawing with a person or drawn in lines: made here, at once (no file to read).
  const dalt = symbol.kind === 'picto' && isDaltKey(symbol.key) ? daltPicture(symbol.key, symbol.look) : undefined;
  const drawn = dalt?.kind === 'svg' ? dalt : undefined;
  const look = symbol.kind === 'picto' ? symbol.look : undefined;
  const fromLibrary = useLibraryUri(symbol.kind === 'picto' && !bundled && !drawn ? symbol.key : undefined, look);
  if (drawn) return <SvgPicture svg={daltSvg(drawn, look)} size={size} />;
  if (symbol.kind === 'picto') {
    const source = bundled ?? (fromLibrary ? { uri: fromLibrary } : undefined);
    return source ? (
      <Image source={source} style={{ width: size, height: size }} resizeMode="contain" accessibilityIgnoresInvertColors />
    ) : (
      <View style={{ width: size, height: size }} />
    );
  }
  if (symbol.kind === 'media') {
    return media ? (
      <Image source={{ uri: media }} style={{ width: size, height: size, borderRadius: 8 }} resizeMode="cover" />
    ) : (
      <View style={{ width: size, height: size, borderRadius: 8, backgroundColor: '#E4E7EC' }} />
    );
  }
  return (
    <View style={{ width: size, height: size, alignItems: 'center', justifyContent: 'center' }}>
      <Text style={{ fontSize: Math.round(size * 0.72), lineHeight: Math.round(size * 0.95) }}>{symbol.value}</Text>
    </View>
  );
});
