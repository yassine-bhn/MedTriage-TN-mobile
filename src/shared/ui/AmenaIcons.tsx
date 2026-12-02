import React from 'react';
import Svg, { Circle, Line, Path, Rect } from 'react-native-svg';

export type AmenaIconName =
  | 'home'
  | 'cases'
  | 'triage'
  | 'profile'
  | 'mic'
  | 'fileText'
  | 'image'
  | 'phone'
  | 'bell'
  | 'shield'
  | 'stethoscope'
  | 'chevronRight'
  | 'arrowLeft'
  | 'check'
  | 'alert'
  | 'search'
  | 'clock'
  | 'logOut'
  | 'send'
  | 'globe'
  | 'stop'
  | 'volume'
  | 'dots'
  | 'calendar'
  | 'pill'
  | 'pharmacy'
  | 'qr'
  | 'mail'
  | 'lock'
  | 'eye'
  | 'eyeOff'
  | 'heart'
  | 'star'
  | 'mapPin'
  | 'help'
  | 'creditCard'
  | 'settings'
  | 'x'
  | 'sparkle';

export interface AmenaIconProps {
  name: AmenaIconName;
  size?: number;
  color?: string;
  strokeWidth?: number;
}

/** Crisp 1.8px-stroke line icons matching amena-mobile v1 Paper designs. */
export const AmenaIcon = React.memo(function AmenaIcon({
  name,
  size = 20,
  color = '#0B1C30',
  strokeWidth = 1.8,
}: AmenaIconProps) {
  const common = {
    fill: 'none' as const,
    stroke: color,
    strokeWidth,
    strokeLinecap: 'round' as const,
    strokeLinejoin: 'round' as const,
  };

  return (
    <Svg width={size} height={size} viewBox="0 0 24 24">
      {name === 'home' ? (
        <>
          <Path d="m3 10 9-7 9 7v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2Z" {...common} />
          <Path d="M9 21v-7h6v7" {...common} />
        </>
      ) : null}
      {name === 'cases' ? (
        <>
          <Rect x={3} y={4} width={18} height={18} rx={3} {...common} />
          <Path d="M16 2v4M8 2v4M3 10h18" {...common} />
        </>
      ) : null}
      {name === 'triage' ? (
        <Path d="M3 12h4l3-7 4 14 3-7h4" {...common} />
      ) : null}
      {name === 'profile' ? (
        <>
          <Circle cx={12} cy={8} r={4} {...common} />
          <Path d="M5 21c0-3.9 3.1-7 7-7s7 3.1 7 7" {...common} />
        </>
      ) : null}
      {name === 'mic' ? (
        <>
          <Rect x={9} y={2} width={6} height={12} rx={3} {...common} />
          <Path d="M5 10a7 7 0 0 0 14 0M12 17v4M8 21h8" {...common} />
        </>
      ) : null}
      {name === 'fileText' ? (
        <>
          <Path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8Z" {...common} />
          <Path d="M14 2v6h6M8 13h8M8 17h5" {...common} />
        </>
      ) : null}
      {name === 'image' ? (
        <>
          <Rect x={3} y={3} width={18} height={18} rx={3} {...common} />
          <Circle cx={8.5} cy={8.5} r={1.5} {...common} />
          <Path d="m21 15-5-5L5 21" {...common} />
        </>
      ) : null}
      {name === 'phone' ? (
        <Path
          d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3 19.5 19.5 0 0 1-6-6 19.8 19.8 0 0 1-3-8.7A2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1 1 .4 2 .7 2.9a2 2 0 0 1-.4 2.1L8.1 10a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.4c.9.3 1.9.6 2.9.7a2 2 0 0 1 1.6 2Z"
          {...common}
        />
      ) : null}
      {name === 'bell' ? (
        <>
          <Path d="M18 8a6 6 0 1 0-12 0c0 7-3 9-3 9h18s-3-2-3-9" {...common} />
          <Path d="M13.7 21a2 2 0 0 1-3.4 0" {...common} />
        </>
      ) : null}
      {name === 'shield' ? (
        <>
          <Path d="M12 22s8-3.5 8-10V5l-8-3-8 3v7c0 6.5 8 10 8 10Z" {...common} />
          <Path d="m9 12 2 2 4-4" {...common} />
        </>
      ) : null}
      {name === 'stethoscope' ? (
        <>
          <Path d="M4 3v6a5 5 0 0 0 10 0V3" {...common} />
          <Path d="M9 14v2a5 5 0 0 0 10 0v-2" {...common} />
          <Circle cx={19} cy={10} r={2} {...common} />
        </>
      ) : null}
      {name === 'chevronRight' ? <Path d="m9 18 6-6-6-6" {...common} /> : null}
      {name === 'arrowLeft' ? <Path d="M15 18l-6-6 6-6" {...common} /> : null}
      {name === 'check' ? <Path d="M20 6 9 17l-5-5" {...common} /> : null}
      {name === 'alert' ? (
        <>
          <Path d="M10.29 3.86 1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0Z" {...common} />
          <Line x1={12} y1={9} x2={12} y2={13} {...common} />
          <Line x1={12} y1={17} x2={12.01} y2={17} {...common} />
        </>
      ) : null}
      {name === 'search' ? (
        <>
          <Circle cx={11} cy={11} r={7} {...common} />
          <Path d="m20 20-3.5-3.5" {...common} />
        </>
      ) : null}
      {name === 'clock' ? (
        <>
          <Circle cx={12} cy={12} r={9} {...common} />
          <Path d="M12 7v5l3 2" {...common} />
        </>
      ) : null}
      {name === 'logOut' ? (
        <>
          <Path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" {...common} />
          <Path d="m16 17 5-5-5-5M21 12H9" {...common} />
        </>
      ) : null}
      {name === 'send' ? (
        <>
          <Path d="m22 2-7 20-4-9-9-4Z" {...common} />
          <Path d="M22 2 11 13" {...common} />
        </>
      ) : null}
      {name === 'globe' ? (
        <>
          <Circle cx={12} cy={12} r={9} {...common} />
          <Path d="M3 12h18M12 3a14 14 0 0 1 0 18M12 3a14 14 0 0 0 0 18" {...common} />
        </>
      ) : null}
      {name === 'stop' ? (
        <Rect x={6} y={6} width={12} height={12} rx={2.5} fill={color} stroke="none" />
      ) : null}
      {name === 'volume' ? (
        <>
          <Path d="M11 5 6 9H2v6h4l5 4V5Z" {...common} />
          <Path d="M15.5 8.5a5 5 0 0 1 0 7M18.5 6a8.5 8.5 0 0 1 0 12" {...common} />
        </>
      ) : null}
      {name === 'dots' ? (
        <>
          <Circle cx={6} cy={12} r={1.6} fill={color} stroke="none" />
          <Circle cx={12} cy={12} r={1.6} fill={color} stroke="none" />
          <Circle cx={18} cy={12} r={1.6} fill={color} stroke="none" />
        </>
      ) : null}
      {name === 'calendar' ? (
        <>
          <Rect x={3} y={4} width={18} height={18} rx={3} {...common} />
          <Path d="M16 2v4M8 2v4M3 10h18M9 16l2 2 4-4" {...common} />
        </>
      ) : null}
      {name === 'pill' ? (
        <>
          <Path d="M10.5 20.5 4 14a2.1 2.1 0 0 1 3-3l6.5 6.5a2.1 2.1 0 0 1-3 3Z" {...common} />
          <Path d="m13 5 6 6M16.5 3.5a4.9 4.9 0 0 1 4 4L15 13l-4-4 3.5-3.5c.6-.6 1.4-1 2-1Z" {...common} />
        </>
      ) : null}
      {name === 'pharmacy' ? (
        <>
          <Path d="M4 21V8l8-5 8 5v13" {...common} />
          <Path d="M12 9v6M9 12h6M9 21v-4h6v4" {...common} />
        </>
      ) : null}
      {name === 'qr' ? (
        <>
          <Rect x={3} y={3} width={7} height={7} rx={1} {...common} />
          <Rect x={14} y={3} width={7} height={7} rx={1} {...common} />
          <Rect x={3} y={14} width={7} height={7} rx={1} {...common} />
          <Path d="M14 14h3v3h-3zM20 14v.01M14 20v.01M17 17h4M20 20h1" {...common} />
        </>
      ) : null}
      {name === 'mail' ? (
        <>
          <Rect x={2} y={4} width={20} height={16} rx={3} {...common} />
          <Path d="m2 7 10 6 10-6" {...common} />
        </>
      ) : null}
      {name === 'lock' ? (
        <>
          <Rect x={4} y={11} width={16} height={10} rx={2.5} {...common} />
          <Path d="M8 11V7a4 4 0 0 1 8 0v4" {...common} />
        </>
      ) : null}
      {name === 'eye' ? (
        <>
          <Path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7-10-7-10-7Z" {...common} />
          <Circle cx={12} cy={12} r={3} {...common} />
        </>
      ) : null}
      {name === 'eyeOff' ? (
        <>
          <Path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7-10-7-10-7Z" {...common} />
          <Circle cx={12} cy={12} r={3} {...common} />
          <Path d="m4 4 16 16" {...common} />
        </>
      ) : null}
      {name === 'heart' ? (
        <Path
          d="M12 20.5s-7.5-4.8-9.2-9.2C1.6 8.1 3.7 5 7 5c1.9 0 3.6 1 5 2.7C13.4 6 15.1 5 17 5c3.3 0 5.4 3.1 4.2 6.3-1.7 4.4-9.2 9.2-9.2 9.2Z"
          {...common}
        />
      ) : null}
      {name === 'star' ? (
        <Path
          d="m12 3 2.8 5.7 6.2.9-4.5 4.4 1.1 6.2L12 17.3 6.4 20.2l1.1-6.2L3 9.6l6.2-.9L12 3Z"
          fill={color}
          stroke={color}
          strokeWidth={1.2}
          strokeLinejoin="round"
        />
      ) : null}
      {name === 'mapPin' ? (
        <>
          <Path d="M20 10c0 6-8 12-8 12S4 16 4 10a8 8 0 0 1 16 0Z" {...common} />
          <Circle cx={12} cy={10} r={3} {...common} />
        </>
      ) : null}
      {name === 'help' ? (
        <>
          <Circle cx={12} cy={12} r={9} {...common} />
          <Path d="M9.1 9a3 3 0 0 1 5.8 1c0 2-3 3-3 3M12 17h.01" {...common} />
        </>
      ) : null}
      {name === 'creditCard' ? (
        <>
          <Rect x={2} y={5} width={20} height={14} rx={3} {...common} />
          <Path d="M2 10h20" {...common} />
        </>
      ) : null}
      {name === 'settings' ? (
        <>
          <Circle cx={12} cy={12} r={3} {...common} />
          <Path
            d="M19.4 15a1.7 1.7 0 0 0 .3 1.9l.1.1a2 2 0 1 1-2.9 2.9l-.1-.1a1.7 1.7 0 0 0-1.9-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.2a1.7 1.7 0 0 0-1-1.5 1.7 1.7 0 0 0-1.9.3l-.1.1a2 2 0 1 1-2.9-2.9l.1-.1a1.7 1.7 0 0 0 .3-1.9 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.2a1.7 1.7 0 0 0 1.5-1 1.7 1.7 0 0 0-.3-1.9l-.1-.1a2 2 0 1 1 2.9-2.9l.1.1a1.7 1.7 0 0 0 1.9.3h.1a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.2a1.7 1.7 0 0 0 1 1.5h.1a1.7 1.7 0 0 0 1.9-.3l.1-.1a2 2 0 1 1 2.9 2.9l-.1.1a1.7 1.7 0 0 0-.3 1.9v.1a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.2a1.7 1.7 0 0 0-1.5 1Z"
            {...common}
          />
        </>
      ) : null}
      {name === 'x' ? <Path d="M18 6 6 18M6 6l12 12" {...common} /> : null}
      {name === 'sparkle' ? (
        <Path
          d="M12 2c-1.8 1.2-3.5 2-5.5 2C4 4 2.5 5.8 2.5 8.4c0 3.2 1.1 5 2 7.1.8 1.9 1.1 4.4 2.6 4.4 2.2 0 1.5-5.4 4.9-5.4s2.7 5.4 4.9 5.4c1.5 0 1.8-2.5 2.6-4.4.9-2.1 2-3.9 2-7.1C21.5 5.8 20 4 17.5 4c-2 0-3.7-.8-5.5-2z"
          fill={color}
          stroke="none"
        />
      ) : null}
    </Svg>
  );
});
