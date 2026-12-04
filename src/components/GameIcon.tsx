import type { CSSProperties } from 'react';

export type GameIconName =
  | 'adb'
  | 'check'
  | 'copy'
  | 'download'
  | 'external'
  | 'folder'
  | 'globe'
  | 'guide'
  | 'home'
  | 'info'
  | 'notice'
  | 'refresh'
  | 'restore'
  | 'shield'
  | 'sparkle'
  | 'star'
  | 'warning'
  | 'wifi';

interface GameIconProps {
  name: GameIconName;
  size?: number;
  className?: string;
}

export function GameIcon({ name, size = 18, className = '' }: GameIconProps) {
  const url = `url('./assets/ui/icons/icon_${name}.png')`;
  const style: CSSProperties = {
    width: size,
    height: size,
    WebkitMaskImage: url,
    maskImage: url,
  };
  return <span aria-hidden="true" className={`azur-game-icon ${className}`} style={style} />;
}
