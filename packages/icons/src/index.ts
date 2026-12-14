/** Return the URL of an icon distributed with this package. */
export function iconUrl(name: IconName) {
  return new URL(`./svg/${name}.svg`, import.meta.url);
}
export const iconNames = ['arrow-down', 'arrow-left', 'arrow-right', 'arrow-up', 'bell', 'calendar', 'check', 'chevron-down',
  'chevron-left', 'chevron-right', 'chevron-up', 'circle-alert', 'circle-check', 'circle-help', 'download', 'ellipsis',
  'external-link', 'filter', 'house', 'info', 'menu', 'minus', 'moon', 'plus', 'search', 'settings', 'sun', 'trash-2',
  'upload', 'user', 'x', 'triangle-alert'] as const;
export type IconName = typeof iconNames[number];
