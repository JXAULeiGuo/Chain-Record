// 社交媒体平台定义
export interface SocialPlatform {
  id: string;
  name: string;
  nameCn: string;
  icon: string;
  color: string;
  placeholder: string;
  urlPattern?: string;
}

export const socialPlatforms: SocialPlatform[] = [
  {
    id: 'instagram',
    name: 'Instagram',
    nameCn: 'Instagram',
    icon: 'IG',
    color: '#E4405F',
    placeholder: 'instagram.com/username',
    urlPattern: 'https://instagram.com/'
  },
  {
    id: 'whatsapp',
    name: 'WhatsApp',
    nameCn: 'WhatsApp',
    icon: 'WA',
    color: '#25D366',
    placeholder: 'WhatsApp 电话号码',
    urlPattern: 'https://wa.me/'
  },
  {
    id: 'tiktok',
    name: 'TikTok',
    nameCn: '抖音国际版',
    icon: 'TT',
    color: '#000000',
    placeholder: '@username',
    urlPattern: 'https://tiktok.com/@'
  },
  {
    id: 'youtube',
    name: 'YouTube',
    nameCn: 'YouTube',
    icon: 'YT',
    color: '#FF0000',
    placeholder: 'youtube.com/@channel',
    urlPattern: 'https://youtube.com/@'
  },
  {
    id: 'website',
    name: 'Personal Website',
    nameCn: '个人网站',
    icon: 'WEB',
    color: '#333333',
    placeholder: 'https://yourwebsite.com',
  },
  {
    id: 'spotify',
    name: 'Spotify',
    nameCn: 'Spotify',
    icon: 'SP',
    color: '#1DB954',
    placeholder: 'Spotify 链接',
    urlPattern: 'https://open.spotify.com/'
  },
  {
    id: 'threads',
    name: 'Threads',
    nameCn: 'Threads',
    icon: 'TH',
    color: '#000000',
    placeholder: '@username',
    urlPattern: 'https://threads.net/@'
  },
  {
    id: 'facebook',
    name: 'Facebook',
    nameCn: '脸书',
    icon: 'FB',
    color: '#1877F2',
    placeholder: 'facebook.com/username',
    urlPattern: 'https://facebook.com/'
  },
  {
    id: 'twitter',
    name: 'X',
    nameCn: 'X (推特)',
    icon: 'X',
    color: '#000000',
    placeholder: '@username',
    urlPattern: 'https://x.com/'
  },
  {
    id: 'soundcloud',
    name: 'SoundCloud',
    nameCn: 'SoundCloud',
    icon: 'SC',
    color: '#FF5500',
    placeholder: 'soundcloud.com/username',
    urlPattern: 'https://soundcloud.com/'
  },
  {
    id: 'snapchat',
    name: 'Snapchat',
    nameCn: 'Snapchat',
    icon: 'SN',
    color: '#FFFC00',
    placeholder: 'snapchat.com/add/username',
    urlPattern: 'https://snapchat.com/add/'
  },
  {
    id: 'pinterest',
    name: 'Pinterest',
    nameCn: 'Pinterest',
    icon: 'PI',
    color: '#E60023',
    placeholder: 'pinterest.com/username',
    urlPattern: 'https://pinterest.com/'
  },
  {
    id: 'apple-music',
    name: 'Apple Music',
    nameCn: 'Apple Music',
    icon: 'AM',
    color: '#FA2D48',
    placeholder: 'Apple Music 链接',
  },
  {
    id: 'bilibili',
    name: 'Bilibili',
    nameCn: '哔哩哔哩',
    icon: 'B站',
    color: '#00A1D6',
    placeholder: 'space.bilibili.com/uid',
    urlPattern: 'https://space.bilibili.com/'
  },
  {
    id: 'weibo',
    name: 'Weibo',
    nameCn: '微博',
    icon: '微博',
    color: '#E6162D',
    placeholder: 'weibo.com/u/uid',
    urlPattern: 'https://weibo.com/u/'
  },
  {
    id: 'wechat',
    name: 'WeChat',
    nameCn: '微信',
    icon: '微信',
    color: '#07C160',
    placeholder: '微信号',
  },
  {
    id: 'xiaohongshu',
    name: 'Xiaohongshu',
    nameCn: '小红书',
    icon: '小红书',
    color: '#FE2C55',
    placeholder: '小红书号',
  },
  {
    id: 'douyin',
    name: 'Douyin',
    nameCn: '抖音',
    icon: '抖音',
    color: '#000000',
    placeholder: '抖音号',
  },
  {
    id: 'github',
    name: 'GitHub',
    nameCn: 'GitHub',
    icon: 'GH',
    color: '#181717',
    placeholder: 'github.com/username',
    urlPattern: 'https://github.com/'
  },
  {
    id: 'linkedin',
    name: 'LinkedIn',
    nameCn: '领英',
    icon: 'LI',
    color: '#0A66C2',
    placeholder: 'linkedin.com/in/username',
    urlPattern: 'https://linkedin.com/in/'
  },
  {
    id: 'telegram',
    name: 'Telegram',
    nameCn: 'Telegram',
    icon: 'TG',
    color: '#26A5E4',
    placeholder: '@username',
    urlPattern: 'https://t.me/'
  },
  {
    id: 'discord',
    name: 'Discord',
    nameCn: 'Discord',
    icon: 'DC',
    color: '#5865F2',
    placeholder: 'Discord 服务器链接',
  }
];

// 获取平台信息
export const getPlatform = (platformId: string): SocialPlatform | undefined => {
  return socialPlatforms.find(p => p.id === platformId);
};

// 用户社交账号
export interface UserSocialAccount {
  id: string;
  platformId: string;
  url: string;
  username?: string;
  verified: boolean;
  createdAt: string;
}

// 用户链接
export interface UserLink {
  id: string;
  title: string;
  url: string;
  platformId?: string;
  createdAt: string;
  onChain: boolean;
  txHash?: string;
}
