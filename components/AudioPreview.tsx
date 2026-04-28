import { ReactNode } from 'react';

interface AudioPreviewProps {
  src: string;
  title?: string;
  actions?: ReactNode;
}

export function AudioPreview({ src, title, actions }: AudioPreviewProps) {
  return (
    <div className="space-y-4">
      {title && (
        <h3 className="text-lg font-medium text-text-primary">{title}</h3>
      )}
      <audio
        controls
        src={src}
        className="w-full"
        style={{ maxWidth: '100%' }}
      />
      {actions && (
        <div className="flex gap-3">
          {actions}
        </div>
      )}
    </div>
  );
}