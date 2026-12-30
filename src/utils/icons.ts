import { AccentTone, IconKey } from '../types';

export const ICON_OPTIONS: { key: IconKey; label: string }[] = [
  { key: 'key', label: '密钥' },
  { key: 'code', label: '开发' },
  { key: 'landmark', label: '金融' },
  { key: 'gamepad', label: '娱乐' },
  { key: 'pen', label: '设计' },
  { key: 'file-text', label: '文档' },
  { key: 'globe', label: '网站' },
  { key: 'mail', label: '邮箱' },
  { key: 'server', label: '服务器' },
  { key: 'shield', label: '安全' },
  { key: 'shopping-bag', label: '购物' },
  { key: 'message-square', label: '社交' },
  { key: 'credit-card', label: '银行卡' },
  { key: 'lock', label: '隐私' },
];

export const ACCENT_OPTIONS: { key: AccentTone; label: string; color: string }[] = [
  { key: 'green', label: '翡翠绿', color: '#34D399' },
  { key: 'blue', label: '电光蓝', color: '#60A5FA' },
  { key: 'amber', label: '琥珀金', color: '#F59E0B' },
  { key: 'purple', label: '紫罗兰', color: '#A78BFA' },
  { key: 'cyan', label: '青空蓝', color: '#22D3EE' },
  { key: 'red', label: '警示红', color: '#F87171' },
];

export function suggestIconAndAccent(title: string, category: string): { icon: IconKey; accent: AccentTone } {
  const lower = `${title} ${category}`.toLowerCase();
  if (/github|gitlab|vercel|docker|aws|ssh|开发|代码/.test(lower)) {
    return { icon: 'code', accent: 'green' };
  }
  if (/steam|epic|xbox|psn|nintendo|游戏|娱乐|bilibili|netflix/.test(lower)) {
    return { icon: 'gamepad', accent: 'amber' };
  }
  if (/figma|adobe|sketch|canva|设计|dribbble/.test(lower)) {
    return { icon: 'pen', accent: 'purple' };
  }
  if (/notion|obsidian|文档|笔记|feishu|飞书/.test(lower)) {
    return { icon: 'file-text', accent: 'green' };
  }
  if (/银行|招商|工商|建设|支付宝|微信支付|金融|证券|paypal|stripe/.test(lower)) {
    return { icon: 'landmark', accent: 'blue' };
  }
  if (/mail|outlook|gmail|qq邮箱|163|邮箱/.test(lower)) {
    return { icon: 'mail', accent: 'cyan' };
  }
  if (/淘宝|京东|拼多多|amazon|购物/.test(lower)) {
    return { icon: 'shopping-bag', accent: 'amber' };
  }
  if (/server|vps|aliyun|阿里云|腾讯云|cloudflare/.test(lower)) {
    return { icon: 'server', accent: 'blue' };
  }
  return { icon: 'key', accent: 'green' };
}
