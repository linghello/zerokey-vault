import React from 'react';
import {
  Code2,
  CreditCard,
  FileText,
  Gamepad2,
  Globe,
  KeyRound,
  Landmark,
  LayoutGrid,
  Lock,
  Mail,
  MessageSquare,
  PenTool,
  Server,
  Shield,
  ShieldCheck,
  ShoppingBag,
  AlertTriangle,
} from 'lucide-react';
import { AccentTone, IconKey } from '../types';

export type ExtendedIconKey = IconKey | 'grid' | 'shield-check' | 'alert-triangle';

interface IconTileProps {
  icon: ExtendedIconKey;
  tone: AccentTone;
  size?: 'sm' | 'md' | 'lg';
}

export const IconTile: React.FC<IconTileProps> = ({ icon, tone, size = 'md' }) => {
  const iconSize = size === 'sm' ? 16 : size === 'lg' ? 22 : 18;

  const renderSvg = () => {
    switch (icon) {
      case 'grid':
        return <LayoutGrid size={iconSize} strokeWidth={1.8} />;
      case 'shield-check':
        return <ShieldCheck size={iconSize} strokeWidth={1.8} />;
      case 'alert-triangle':
        return <AlertTriangle size={iconSize} strokeWidth={1.8} />;
      case 'gamepad':
        return <Gamepad2 size={iconSize} strokeWidth={1.8} />;
      case 'pen':
        return <PenTool size={iconSize} strokeWidth={1.8} />;
      case 'file-text':
        return <FileText size={iconSize} strokeWidth={1.8} />;
      case 'landmark':
        return <Landmark size={iconSize} strokeWidth={1.8} />;
      case 'code':
        return <Code2 size={iconSize} strokeWidth={1.8} />;
      case 'shield':
        return <Shield size={iconSize} strokeWidth={1.8} />;
      case 'globe':
        return <Globe size={iconSize} strokeWidth={1.8} />;
      case 'mail':
        return <Mail size={iconSize} strokeWidth={1.8} />;
      case 'server':
        return <Server size={iconSize} strokeWidth={1.8} />;
      case 'shopping-bag':
        return <ShoppingBag size={iconSize} strokeWidth={1.8} />;
      case 'message-square':
        return <MessageSquare size={iconSize} strokeWidth={1.8} />;
      case 'credit-card':
        return <CreditCard size={iconSize} strokeWidth={1.8} />;
      case 'lock':
        return <Lock size={iconSize} strokeWidth={1.8} />;
      case 'key':
      default:
        return <KeyRound size={iconSize} strokeWidth={1.8} />;
    }
  };

  return <span className={`icon-tile ${size} tone-${tone}`}>{renderSvg()}</span>;
};
