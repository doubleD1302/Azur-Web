import { tokenizeInline } from '../services/releaseParser';

interface SafeTextProps {
  text: string;
}

export function SafeText({ text }: SafeTextProps) {
  const tokens = tokenizeInline(text);
  return (
    <>
      {tokens.map((tok, idx) => {
        switch (tok.type) {
          case 'strong':
            return <strong key={idx}>{tok.text}</strong>;
          case 'em':
            return <em key={idx}>{tok.text}</em>;
          case 'code':
            return (
              <code key={idx} className="azur-inline-code">
                {tok.text}
              </code>
            );
          case 'link':
            return (
              <a
                key={idx}
                href={tok.href}
                target="_blank"
                rel="noopener noreferrer"
                className="azur-safe-link"
              >
                {tok.label}
              </a>
            );
          default:
            return <span key={idx}>{tok.text}</span>;
        }
      })}
    </>
  );
}
