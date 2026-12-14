import '@hawk2/alula/register';
import { iconUrl } from '@hawk2/alula-icons';
const theme = document.querySelector('al-segment-group[aria-label="Theme"]');
const preferred = new URL(location.href).searchParams.get('theme');
if (['light', 'dark', 'system'].includes(preferred)) theme.value = preferred;
function applyTheme() { document.documentElement.dataset.alTheme = theme.value; }
if (preferred) applyTheme();
theme.addEventListener('change', applyTheme);
document.querySelector('#show-dialog').addEventListener('click', () => document.querySelector('#dialog').showModal());
for (const element of document.querySelectorAll('[data-icon]')) {
  const image = new Image(20, 20);
  image.alt = '';
  image.src = iconUrl(element.dataset.icon);
  if (element.dataset.icon === 'plus') image.style.filter = 'invert(.45)';
  element.append(image);
}
