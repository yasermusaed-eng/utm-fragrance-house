import React from 'react';
import { WhatsappLogo } from '@phosphor-icons/react';

interface WhatsAppIconProps {
  className?: string;
}

export const WhatsAppIcon: React.FC<WhatsAppIconProps> = ({ className = 'w-4 h-4' }) => {
  return <WhatsappLogo className={className} aria-hidden="true" />;
};
