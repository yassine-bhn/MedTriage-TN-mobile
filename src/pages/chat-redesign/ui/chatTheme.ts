import { useColorScheme } from 'react-native';

/**
 * CH6 chat-redesign prototype tokens (light + dark), scoped to the prototype screens only.
 * The rest of the app keeps its own palette; this mirrors the design template.
 */
export interface ChatTheme {
  bg: string;
  fg: string;
  muted: string;
  surface: string;
  bubble: string;
  border: string;
  dash: string;
  accent: string;
  accentText: string;
  dangerBg: string;
  dangerFg: string;
  dangerFg2: string;
  ok: string;
  icon: string;
  wave: string;
  glow: string;
  gradient: [string, string, string];
}

const LIGHT: ChatTheme = {
  bg: '#F1F1F4',
  fg: '#17171C',
  muted: '#55555F',
  surface: '#FFFFFF',
  bubble: '#E2E2E8',
  border: '#D4D4DC',
  dash: '#8B8B99',
  accent: '#4A2FD0',
  accentText: '#4A2FD0',
  dangerBg: '#FDE8E8',
  dangerFg: '#A31616',
  dangerFg2: '#7D1010',
  ok: '#1F7A4D',
  icon: '#33333C',
  wave: '#6D4FE0',
  glow: 'rgba(123,69,230,0.28)',
  gradient: ['#3411B8', '#7B45E6', '#C9609F'],
};

const DARK: ChatTheme = {
  bg: '#111019',
  fg: '#F2F1F8',
  muted: '#B9B7C8',
  surface: '#1D1B2A',
  bubble: '#2D2942',
  border: '#4A4760',
  dash: '#77748F',
  accent: '#6247E8',
  accentText: '#C9BDFF',
  dangerBg: '#3B1619',
  dangerFg: '#FFB4AB',
  dangerFg2: '#FFC9C2',
  ok: '#6FE0A6',
  icon: '#D5D3E3',
  wave: '#9B7BF0',
  glow: 'rgba(123,69,230,0.55)',
  gradient: ['#3411B8', '#7B45E6', '#C9609F'],
};

export function useChatTheme(): { c: ChatTheme; isDark: boolean } {
  const isDark = useColorScheme() === 'dark';
  return { c: isDark ? DARK : LIGHT, isDark };
}
