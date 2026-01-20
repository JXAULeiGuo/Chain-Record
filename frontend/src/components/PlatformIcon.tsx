import React, { memo } from 'react';
// 使用按需导入减少包体积
import { FaInstagram } from 'react-icons/fa';
import { FaWhatsapp } from 'react-icons/fa';
import { FaTiktok } from 'react-icons/fa';
import { FaYoutube } from 'react-icons/fa';
import { FaSpotify } from 'react-icons/fa';
import { FaFacebook } from 'react-icons/fa';
import { FaSoundcloud } from 'react-icons/fa';
import { FaSnapchat } from 'react-icons/fa';
import { FaPinterest } from 'react-icons/fa';
import { FaApple } from 'react-icons/fa';
import { FaWeibo } from 'react-icons/fa';
import { FaWeixin } from 'react-icons/fa';
import { FaGithub } from 'react-icons/fa';
import { FaLinkedin } from 'react-icons/fa';
import { FaTelegram } from 'react-icons/fa';
import { FaDiscord } from 'react-icons/fa';
import { FaGlobe } from 'react-icons/fa';
import { FaXTwitter, FaThreads } from 'react-icons/fa6';
import { SiBilibili } from 'react-icons/si';

interface PlatformIconProps {
  platformId: string;
  size?: number;
  color?: string;
  className?: string;
}

// 平台图标映射
const iconMap: Record<string, React.ComponentType<{ size?: number; color?: string }>> = {
  instagram: FaInstagram,
  whatsapp: FaWhatsapp,
  tiktok: FaTiktok,
  youtube: FaYoutube,
  spotify: FaSpotify,
  threads: FaThreads,
  facebook: FaFacebook,
  twitter: FaXTwitter,
  soundcloud: FaSoundcloud,
  snapchat: FaSnapchat,
  pinterest: FaPinterest,
  'apple-music': FaApple,
  bilibili: SiBilibili,
  weibo: FaWeibo,
  wechat: FaWeixin,
  github: FaGithub,
  linkedin: FaLinkedin,
  telegram: FaTelegram,
  discord: FaDiscord,
  website: FaGlobe,
};

// 平台颜色映射
const colorMap: Record<string, string> = {
  instagram: '#E4405F',
  whatsapp: '#25D366',
  tiktok: '#000000',
  youtube: '#FF0000',
  spotify: '#1DB954',
  threads: '#000000',
  facebook: '#1877F2',
  twitter: '#000000',
  soundcloud: '#FF5500',
  snapchat: '#FFFC00',
  pinterest: '#E60023',
  'apple-music': '#FA2D48',
  bilibili: '#00A1D6',
  weibo: '#E6162D',
  wechat: '#07C160',
  xiaohongshu: '#FE2C55',
  douyin: '#000000',
  github: '#181717',
  linkedin: '#0A66C2',
  telegram: '#26A5E4',
  discord: '#5865F2',
  website: '#333333',
};

// 平台缩写（用于无图标时的占位符）
const abbreviationMap: Record<string, string> = {
  instagram: 'IG',
  whatsapp: 'WA',
  tiktok: 'TT',
  youtube: 'YT',
  spotify: 'SP',
  threads: 'TH',
  facebook: 'FB',
  twitter: 'X',
  soundcloud: 'SC',
  snapchat: 'SN',
  pinterest: 'PI',
  'apple-music': 'AM',
  bilibili: 'B站',
  weibo: '微博',
  wechat: '微信',
  xiaohongshu: '小红书',
  douyin: '抖音',
  github: 'GH',
  linkedin: 'LI',
  telegram: 'TG',
  discord: 'DC',
  website: 'WEB',
};

const PlatformIcon: React.FC<PlatformIconProps> = memo(({ 
  platformId, 
  size = 24, 
  color,
  className 
}) => {
  const IconComponent = iconMap[platformId];
  const platformColor = color || colorMap[platformId] || '#666666';
  
  // 如果有对应的图标组件，使用 react-icons
  if (IconComponent) {
    return (
      <span className={className} style={{ display: 'inline-flex', alignItems: 'center', justifyContent: 'center' }}>
        <IconComponent size={size} color={platformColor} />
      </span>
    );
  }
  
  // 否则显示文字占位符
  const abbreviation = abbreviationMap[platformId] || platformId.slice(0, 2).toUpperCase();
  
  return (
    <span 
      className={className}
      style={{ 
        display: 'inline-flex',
        alignItems: 'center',
        justifyContent: 'center',
        width: size,
        height: size,
        fontSize: size * 0.4,
        fontWeight: 600,
        color: platformColor,
        backgroundColor: platformColor + '20',
        borderRadius: 6,
      }}
    >
      {abbreviation}
    </span>
  );
});

// 获取平台颜色
export const getPlatformColor = (platformId: string): string => {
  return colorMap[platformId] || '#666666';
};

// 检查平台是否有图标
export const hasPlatformIcon = (platformId: string): boolean => {
  return platformId in iconMap;
};

// 添加显示名称以便调试
PlatformIcon.displayName = 'PlatformIcon';

export default PlatformIcon;
