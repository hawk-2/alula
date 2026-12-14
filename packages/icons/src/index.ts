/** Return the URL of an icon distributed with this package. */
export function iconUrl(name: IconName) {
  return new URL(`./svg/${name}.svg`, import.meta.url);
}
export const iconNames = [
  'check', 'x', 'plus', 'minus', 'search', 'chevron-down', 'chevron-up', 'chevron-right',
  'chevron-left', 'arrow-left', 'arrow-right', 'arrow-up-right', 'menu', 'ellipsis', 'settings', 'info',
  'calendar', 'bell', 'house', 'user', 'layout-dashboard', 'folder', 'file-text', 'download',
  'upload', 'pencil', 'moon', 'sun', 'panel-left', 'loader-circle', 'circle-check', 'external-link',
] as const;
export type IconName = typeof iconNames[number];
