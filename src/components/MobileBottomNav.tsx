import { memo } from 'react';
import { smoothScrollToSection } from '../hooks/useMotion';
import { GameIcon, type GameIconName } from './GameIcon';

interface MobileBottomNavProps {
  activeSection: string;
}

const MOBILE_NAV_ITEMS: ReadonlyArray<{
  id: string;
  label: string;
  icon: GameIconName;
}> = [
  { id: 'top', label: 'Đầu trang', icon: 'home' },
  { id: 'download', label: 'Tải về', icon: 'download' },
  { id: 'guide', label: 'Cách cài', icon: 'guide' },
  { id: 'changelog', label: 'Bản mới', icon: 'notice' },
  { id: 'faq', label: 'Hỏi đáp', icon: 'info' },
];

export const MobileBottomNav = memo(function MobileBottomNav({
  activeSection,
}: MobileBottomNavProps) {
  return (
    <nav
      className="azur-mobile-dock"
      aria-label="Điều hướng nhanh trên điện thoại"
      data-testid="azur-mobile-dock"
    >
      <div className="azur-mobile-dock-inner">
        {MOBILE_NAV_ITEMS.map((item) => {
          const isActive = activeSection === item.id;
          return (
            <button
              key={item.id}
              type="button"
              className={`azur-mobile-tab ${isActive ? 'azur-mobile-tab--active' : ''}`}
              aria-current={isActive ? 'location' : undefined}
              onClick={() => smoothScrollToSection(item.id)}
            >
              <GameIcon name={item.icon} size={18} />
              <span className="azur-mobile-tab-label">{item.label}</span>
            </button>
          );
        })}
      </div>
    </nav>
  );
});
