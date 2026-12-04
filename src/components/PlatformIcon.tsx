interface PlatformIconProps {
  platform: 'android';
  size?: number;
  className?: string;
}

export function PlatformIcon({ size = 20, className = '' }: PlatformIconProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="currentColor"
      aria-hidden="true"
      className={className}
    >
      <path d="M17.523 15.341a.96.96 0 0 1-.96-.96c0-.53.43-.96.96-.96s.96.43.96.96-.43.96-.96.96Zm-11.046 0a.96.96 0 0 1-.96-.96c0-.53.43-.96.96-.96s.96.43.96.96-.43.96-.96.96Zm11.4-6.02 1.996-3.458a.416.416 0 1 0-.72-.416l-2.021 3.501A12.14 12.14 0 0 0 12 7.82c-1.855 0-3.606.404-5.132 1.128L4.847 5.447a.416.416 0 1 0-.72.416l1.996 3.458C2.688 11.186.344 14.66.04 18.78h23.92c-.304-4.12-2.648-7.594-6.083-9.459Z" />
    </svg>
  );
}
