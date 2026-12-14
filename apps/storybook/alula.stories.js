import plusIcon from '../../packages/icons/dist/svg/plus.svg?url';

export default { title: 'Alula/Components' };

const densities = ['compact', 'standard', 'comfortable'];
const tones = ['info', 'success', 'neutral', 'error'];
const values = [0, 25, 50, 75, 100];
const specimen = (title, source) => `<section><h2 class="al-type-card-title">${title}</h2><div class="specimens">${source}</div></section>`;
const row = (label, content) => `<div class="sample"><p>${label}</p><div>${content}</div></div>`;
const markup = (source, setup) => () => {
  const element = document.createElement('div');
  element.innerHTML = `<style>
    .specimens { display: flex; flex-wrap: wrap; align-items: start; gap: 24px; }
    .sample { display: grid; min-width: min(12rem, 100%); gap: 6px; }
    .sample p { margin: 0; font-weight: 500; }
    .sample > div { display: grid; justify-items: start; gap: 8px; }
    section + section { margin-block-start: 28px; }
    section > h2 { margin-block: 0 12px; }
    .plus-icon { display: inline-block; width: 20px; height: 20px; background: currentColor; mask: url("${plusIcon}") center / contain no-repeat; }
    al-text-field, al-textarea, al-select, al-slider, al-progress { width: min(16rem, 100%); }
  </style>${source}`;
  setup?.(element);
  return element;
};
const states = '<p>Use Tab for focus, point for hover, and hold Space or the pointer to see pressed geometry.</p>';

export const Actions = {
  render: markup(states + densities.map(density => specimen(density,
    ['filled', 'tonal', 'outline'].map(variant => row(variant,
      `<al-button density="${density}" variant="${variant}">Continue</al-button>
      <al-button density="${density}" variant="${variant}" disabled>Unavailable</al-button>`)).join('') +
    row('icon', `<al-icon-button density="${density}" aria-label="Add">
      <span class="plus-icon" aria-hidden="true"></span></al-icon-button>
      <al-icon-button density="${density}" aria-label="Add" disabled>
      <span class="plus-icon" aria-hidden="true"></span></al-icon-button>`))).join('')),
};

export const Fields = {
  render: markup(states + ['al-text-field', 'al-select', 'al-textarea'].map(tag => specimen(tag,
    (tag === 'al-text-field' ? densities : densities.slice(1)).map(density => row(density,
      ['empty', 'filled', 'invalid', 'disabled'].map(state => {
        const value = state === 'empty' || state === 'disabled' ? '' : tag === 'al-select' ? 'sample' : 'Sample text';
        return `<${tag} label="${state}" density="${density}" value="${value}" ${['disabled', 'invalid'].includes(state) ? state : ''}>
          ${tag === 'al-select' ? '<option value="">Choose a value</option><option value="sample">Sample text</option>' : ''}
          <span slot="hint">Supporting text</span><span slot="error">Check this value.</span></${tag}>`;
      }).join(''))).join(''))).join('') + specimen('Slider', values.map(value => row(String(value),
    `<al-slider label="Volume" value="${value}"></al-slider><al-slider label="Volume" value="${value}" disabled></al-slider>`)).join(''))),
};

export const Selection = {
  render: markup(states + specimen('Checkbox, radio and switch',
    ['al-checkbox', 'al-radio', 'al-switch', 'al-chip'].map(tag => row(tag,
      ['', 'checked', 'disabled', 'checked disabled'].map(state =>
        `<${tag} ${tag === 'al-chip' ? state.replace('checked', 'selected') : state}>${state || 'Unselected'}</${tag}>`).join('') +
      (tag === 'al-checkbox' ? '<al-checkbox data-mixed>Mixed</al-checkbox><al-checkbox data-mixed disabled>Mixed disabled</al-checkbox>' : ''))).join('')) +
    specimen('Segments', row('Standalone', '<al-segment>Unselected</al-segment><al-segment selected>Selected</al-segment><al-segment selected disabled>Disabled selected</al-segment>') +
      ['first', 'middle', 'last'].map(selected => row(selected,
        `<al-segment-group aria-label="Period" value="${selected}"><al-segment value="first">Day</al-segment><al-segment value="middle">Week</al-segment><al-segment value="last">Month</al-segment></al-segment-group>`)).join('') +
      row('Right to left', '<al-segment-group dir="rtl" aria-label="الفترة" value="week"><al-segment value="day">يوم</al-segment><al-segment value="week">أسبوع</al-segment><al-segment value="month" disabled>شهر</al-segment></al-segment-group>')),
    root => root.querySelectorAll('[data-mixed]').forEach(element => { element.indeterminate = true; })),
};

export const Navigation = {
  render: markup(states + specimen('Tabs and navigation', row('Tabs', `<al-tabs aria-label="Section">
    <al-tab slot="tabs" value="overview">Overview</al-tab><al-tab slot="tabs" value="history">History</al-tab><al-tab slot="tabs" value="archive" disabled>Archive</al-tab>
    <div data-al-panel="overview">Overview content</div><div data-al-panel="history">History content</div><div data-al-panel="archive">Archive content</div></al-tabs>`) +
    row('Links', '<al-nav-item selected href="#workspace">Workspace</al-nav-item><al-nav-item href="#settings">Settings</al-nav-item><al-nav-item disabled>Unavailable</al-nav-item>'))),
};

export const Surfaces = {
  render: markup(specimen('Cards', ['flat', 'raised', 'outlined'].map(emphasis => row(emphasis,
    `<al-card emphasis="${emphasis}"><strong slot="heading">Project overview</strong>A concise summary.<al-button slot="footer" variant="tonal">Open</al-button></al-card>`)).join('')) +
    specimen('Disclosure and separators', row('Accordion',
      '<al-accordion><span slot="summary">Collapsed</span>Content</al-accordion><al-accordion expanded><span slot="summary">Expanded</span>Content</al-accordion>') +
      row('Divider', '<div style="width:12rem">Horizontal<al-divider></al-divider></div><div style="display:flex;gap:8px">Left<al-divider orientation="vertical"></al-divider>Right</div>'))),
};

export const Feedback = {
  render: markup(specimen('Alerts and badges', tones.map(tone => row(tone,
    `<al-alert tone="${tone}"><span slot="title">Status update</span>Short status description.</al-alert><al-badge tone="${tone}">${tone}</al-badge>`)).join('')) +
    specimen('Progress', values.map(value => row(String(value), `<al-progress value="${value}" label="Upload progress"></al-progress>`)).join('') +
      row('Indeterminate', '<al-progress label="Loading"></al-progress>'))),
};

export const Overlays = {
  render: markup(states + specimen('Menus, tooltips and dialogs',
    row('Commands', `<al-menu><button slot="trigger">Open commands</button><al-menu-item>Edit</al-menu-item>
      <al-menu-item selected>Pin</al-menu-item><al-menu-item disabled>Unavailable</al-menu-item></al-menu>`) +
    row('Tooltips', `<al-tooltip content="Copy the link"><button>Short help</button></al-tooltip>
      <al-tooltip content="This explanation can wrap across lines and appears on both keyboard focus and pointer hover."><button>Extended help</button></al-tooltip>`) +
    ['Information', 'Confirmation'].map(purpose => row(purpose, `<al-button data-open>Open ${purpose.toLowerCase()}</al-button>
      <al-dialog><strong slot="title">${purpose}</strong>Review the details of this action.
      <al-button slot="footer" variant="tonal" data-close>Close</al-button>
      ${purpose === 'Confirmation' ? '<al-button slot="footer" data-close>Confirm</al-button>' : ''}</al-dialog>`)).join('')),
    root => {
      root.querySelectorAll('[data-open]').forEach(button => button.addEventListener('click', () => button.nextElementSibling.showModal()));
      root.querySelectorAll('[data-close]').forEach(button => button.addEventListener('click', () => button.closest('al-dialog').close()));
    }),
};

export const DataDisplay = {
  render: markup(specimen('Avatar sizes', [24, 32, 40, 48].map(size => row(String(size), `<al-avatar size="${size}" initials="AL"></al-avatar>`)).join('')) +
    specimen('Native table rows', densities.map(density => row(density,
      `<table class="al-table" data-al-density="${density}">
      <caption>Projects</caption><thead><tr><th scope="col">Name</th><th scope="col">Status</th></tr></thead>
      <tbody><tr><td>Alula</td><td>In review</td></tr><tr data-selected><td>Talon</td><td>Draft</td></tr></tbody></table>`)).join(''))),
};

export const LongContent = {
  render: markup(specimen('Localized labels and combined states',
    '<al-button>Arbeitsbereichseinstellungen und Benachrichtigungen verwalten</al-button>' +
    '<al-text-field label="Workspace" invalid value="An existing workspace"><span slot="error">Select a unique name.</span></al-text-field>' +
    '<al-card emphasis="outlined" dir="rtl"><strong slot="heading">إعدادات مساحة العمل</strong>يمكنك مراجعة التغييرات وتحديث خيارات التنبيهات.</al-card>')),
};
