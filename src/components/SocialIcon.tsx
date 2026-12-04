interface SocialIconProps {
  brand: 'github' | 'issues';
  size?: number;
  className?: string;
}

export function SocialIcon({ brand, size = 16, className = '' }: SocialIconProps) {
  if (brand === 'issues') {
    return (
      <svg
        width={size}
        height={size}
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
        className={className}
      >
        <circle cx="12" cy="12" r="9.5" />
        <circle cx="12" cy="12" r="2.2" fill="currentColor" stroke="none" />
      </svg>
    );
  }

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="currentColor"
      aria-hidden="true"
      className={className}
    >
      <path d="M12 .5a11.5 11.5 0 0 0-3.636 22.41c.575.106.785-.25.785-.555 0-.274-.01-1-.016-1.963-3.195.694-3.87-1.54-3.87-1.54-.522-1.327-1.275-1.68-1.275-1.68-1.043-.713.079-.699.079-.699 1.153.081 1.76 1.184 1.76 1.184 1.025 1.756 2.688 1.249 3.344.955.104-.743.401-1.25.729-1.537-2.551-.29-5.233-1.276-5.233-5.678 0-1.254.448-2.28 1.183-3.084-.119-.29-.513-1.459.112-3.042 0 0 .965-.309 3.162 1.178a10.98 10.98 0 0 1 5.756 0c2.195-1.487 3.159-1.178 3.159-1.178.627 1.583.233 2.752.114 3.042.737.804 1.182 1.83 1.182 3.084 0 4.413-2.687 5.385-5.246 5.669.412.355.78 1.056.78 2.129 0 1.537-.014 2.776-.014 3.154 0 .308.207.667.792.554A11.503 11.503 0 0 0 12 .5Z" />
    </svg>
  );
}
