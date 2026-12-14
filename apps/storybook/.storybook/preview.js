import '../../../packages/alula/dist/register.js';
import '../../../packages/css/dist/styles.css';

export default {
  globalTypes: {
    theme: { toolbar: { items: ['light', 'dark', 'system'] } },
    density: { toolbar: { items: ['compact', 'standard', 'comfortable'] } },
    motion: { toolbar: { items: ['standard', 'reduced'] } },
  },
  initialGlobals: { theme: 'light', density: 'standard', motion: 'standard' },
  decorators: [(story, { globals }) => {
    const wrapper = document.createElement('div');
    wrapper.className = 'al-surface';
    wrapper.dataset.alTheme = globals.theme;
    wrapper.dataset.alDensity = globals.density;
    wrapper.dataset.alMotion = globals.motion;
    wrapper.style.padding = '20px';
    wrapper.append(story());
    return wrapper;
  }],
};
