import { Platform } from 'react-native';

export const fonts = {
  regular: Platform.select({ ios: 'System', default: 'sans-serif' }),
  serifBold: Platform.select({ ios: 'Georgia-Bold', default: 'serif' }),
};

/** Escala tipográfica base (multiplicada pelo fontScale do usuário). */
export const typeScale = {
  hero: 26,
  title: 20,
  subtitle: 17,
  body: 16,
  caption: 13,
  small: 11,
};
