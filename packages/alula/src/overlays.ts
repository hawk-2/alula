import { LitElement, css, html } from 'lit';
import { ifDefined } from 'lit/directives/if-defined.js';
import { AlControl, focus, foundation } from './base.js';

function deepActive(document: Document) {
  let active = document.activeElement;
  while (active?.shadowRoot?.activeElement) active = active.shadowRoot.activeElement;
  return active instanceof HTMLElement ? active : null;
}

/** @customElement al-menu-item
 * @slot - Command label
 * @csspart control - Command button
 */
export class AlMenuItem extends AlControl {
  static override properties = { ...AlControl.properties, selected: { type: Boolean, reflect: true }, checkable: { type: Boolean, reflect: true } };
  static override styles = [foundation, focus, css`
    :host { display: block; }
    button { width: 100%; min-height: 40px; text-align: start; color: inherit; border: 0; border-radius: 8px;
      background: transparent; padding: 8px 12px; overflow-wrap: anywhere; }
    button:hover { background: var(--al-color-surface-raised, #d9dce5); }
    button[aria-checked=true] { background: var(--al-color-selected, #e0e7ff); color: var(--al-color-on-selected, #19274a); }
    button:disabled { color: var(--al-color-on-disabled, #777b89); }
  `];
  selected = false;
  checkable = false;
  private toggle() {
    if (this.checkable) {
      this.selected = !this.selected;
      this.dispatchEvent(new Event('change', { bubbles: true, composed: true }));
    }
  }
  protected override render() {
    const checkable = this.selected || this.checkable;
    return html`<button part="control" type="button" tabindex="-1" role=${checkable ? 'menuitemcheckbox' : 'menuitem'}
      aria-checked=${ifDefined(checkable ? this.selected : undefined)} ?disabled=${this.disabled}
      aria-label=${ifDefined(this.controlLabel)} @click=${this.toggle}><slot></slot></button>`;
  }
}

/** @customElement al-menu
 * @slot trigger - Menu button
 * @slot - Menu items
 * @csspart panel - Menu surface
 */
export class AlMenu extends LitElement {
  static override properties = { open: { type: Boolean, reflect: true }, label: {} };
  static override styles = [foundation, css`
    :host { display: inline-block; position: relative; }
    [part=panel] { position: absolute; z-index: 5; inset-block-start: calc(100% + 4px); inset-inline-start: 0;
      inline-size: max-content; min-inline-size: min(max(100%, 10rem), calc(100vw - 16px));
      max-inline-size: calc(100vw - 16px); max-block-size: 50vh; overflow: auto;
      translate: var(--_inline-shift, 0px) 0;
      padding: 4px; border-radius: 12px; background: var(--al-color-surface, white);
      border: 1px solid var(--al-color-outline, #777b89); box-shadow: 0 4px 16px #0002; }
    [part=panel]:popover-open {
      position: fixed; inset: auto; margin: 0; translate: none;
      left: var(--_menu-left); top: var(--_menu-top);
      min-inline-size: min(max(var(--_anchor-width), 10rem), calc(100vw - 16px));
    }
    [part=panel][data-above] { inset-block-start: auto; inset-block-end: calc(100% + 4px); }
  `];
  open = false;
  label = 'Commands';
  private restore?: HTMLElement | null;
  private entry: 'first' | 'last' = 'first';
  private get items() { return Array.from(this.children).filter((item): item is AlMenuItem => item instanceof AlMenuItem && !item.disabled); }
  private get trigger() { return this.querySelector<HTMLElement>(':scope > [slot=trigger]'); }
  private get panel() { return this.renderRoot?.querySelector<HTMLElement>('[part=panel]'); }
  private position = () => {
    const panel = this.panel;
    if (!this.open || !panel) return;
    const viewport = this.ownerDocument.documentElement;
    const anchor = this.getBoundingClientRect();
    const margin = 8;
    const gap = 4;
    const below = viewport.clientHeight - anchor.bottom - gap - margin;
    const above = anchor.top - gap - margin;
    const topLayer = typeof panel.showPopover === 'function' && panel.matches(':popover-open');
    panel.style.setProperty('--_anchor-width', `${anchor.width}px`);
    panel.style.removeProperty('--_inline-shift');
    panel.style.removeProperty('max-block-size');
    panel.removeAttribute('data-above');
    const flip = panel.getBoundingClientRect().height > below && above > below;
    panel.toggleAttribute('data-above', flip && !topLayer);
    panel.style.maxBlockSize = `min(50vh, ${Math.max(0, flip ? above : below)}px)`;
    const rect = panel.getBoundingClientRect();
    const aligned = !topLayer ? rect.left :
      getComputedStyle(this).direction === 'rtl' ? anchor.right - rect.width : anchor.left;
    const left = Math.max(margin, Math.min(aligned, viewport.clientWidth - margin - rect.width));
    if (topLayer) {
      panel.style.setProperty('--_menu-left', `${left}px`);
      panel.style.setProperty('--_menu-top', `${flip ? anchor.top - gap - rect.height : anchor.bottom + gap}px`);
    } else panel.style.setProperty('--_inline-shift', `${left - rect.left}px`);
  };
  private configureTrigger() {
    this.trigger?.setAttribute('aria-haspopup', 'menu');
    this.trigger?.setAttribute('aria-expanded', String(this.open));
  }
  override connectedCallback() {
    super.connectedCallback();
    this.ownerDocument.addEventListener('pointerdown', this.outside, true);
    if (this.open) {
      this.startPositioning();
      this.requestUpdate();
    }
  }
  override disconnectedCallback() {
    this.ownerDocument.removeEventListener('pointerdown', this.outside, true);
    this.stopPositioning();
    super.disconnectedCallback();
  }
  private startPositioning() {
    this.ownerDocument.addEventListener('scroll', this.repositionOnScroll, true);
    this.ownerDocument.defaultView?.addEventListener('resize', this.position);
  }
  private stopPositioning() {
    this.ownerDocument.removeEventListener('scroll', this.repositionOnScroll, true);
    this.ownerDocument.defaultView?.removeEventListener('resize', this.position);
  }
  protected override updated(changes: Map<string, unknown>) {
    this.configureTrigger();
    const panel = this.panel;
    if (panel && typeof panel.showPopover === 'function' && this.isConnected) {
      const showing = panel.matches(':popover-open');
      if (this.open && !showing) panel.showPopover();
      if (!this.open && showing) panel.hidePopover();
    }
    if (this.open) this.position();
    if (!changes.has('open')) return;
    if (this.open) {
      if (this.isConnected) this.startPositioning();
      this.restore = deepActive(this.ownerDocument);
      const item = this.entry === 'last' ? this.items.at(-1) : this.items[0];
      item?.focus({ preventScroll: true });
      if (!item) this.panel?.focus({ preventScroll: true });
      this.entry = 'first';
    } else this.stopPositioning();
  }
  private repositionOnScroll = (event: Event) => {
    const panel = this.panel;
    if (panel && !event.composedPath().includes(panel)) this.position();
  };
  private outside = (event: Event) => { if (this.open && !event.composedPath().includes(this)) this.dismiss(false); };
  private dismiss(restore: boolean) {
    this.open = false;
    if (restore) (this.trigger ?? this.restore)?.focus();
  }
  private fromTrigger(event: Event) { return !!this.trigger && event.composedPath().includes(this.trigger); }
  private onClick(event: Event) {
    if (this.fromTrigger(event)) this.open ? this.dismiss(true) : this.open = true;
    else if (this.items.some(item => event.composedPath().includes(item))) this.dismiss(true);
  }
  private onKey(event: KeyboardEvent) {
    if (this.fromTrigger(event) && ['ArrowDown', 'ArrowUp'].includes(event.key)) {
      event.preventDefault();
      this.entry = event.key === 'ArrowUp' ? 'last' : 'first';
      if (this.open) (this.entry === 'last' ? this.items.at(-1) : this.items[0])?.focus();
      else this.open = true;
      return;
    }
    if (!this.open) return;
    if (event.key === 'Escape') { event.preventDefault(); event.stopPropagation(); this.dismiss(true); return; }
    if (event.key === 'Tab') { this.dismiss(true); return; }
    const items = this.items;
    const index = items.findIndex(item => event.composedPath().includes(item));
    const next = event.key === 'Home' ? items[0] : event.key === 'End' ? items.at(-1) :
      event.key === 'ArrowDown' ? items[(index + 1) % items.length] :
      event.key === 'ArrowUp' ? items[(index + items.length - 1) % items.length] : undefined;
    if (next) { event.preventDefault(); next.focus(); }
  }
  protected override render() {
    return html`<div @click=${this.onClick} @keydown=${this.onKey}><slot name="trigger" @slotchange=${this.configureTrigger}></slot>
      <div part="panel" popover="manual" role="menu" tabindex="-1" aria-label=${this.label} ?hidden=${!this.open}><slot></slot></div></div>`;
  }
}

/** @customElement al-tooltip
 * @slot - Associated native trigger
 * @csspart panel - Tooltip surface
 */
export class AlTooltip extends LitElement {
  static override properties = { content: {}, visible: { state: true } };
  static override styles = [foundation, css`
    :host { display: inline-block; position: relative; }
    [part=panel] { position: absolute; z-index: 6; inset-block-end: calc(100% + 4px); inset-inline-start: 0;
      width: max-content; max-width: min(18rem, 75vw); padding: 8px 12px; border-radius: 8px;
      background: var(--al-color-primary-container, #e0e7ff); color: var(--al-color-on-primary-container, #19274a); font-size: .75rem; }
    [part=panel]::after { content: ''; position: absolute; inset: 100% 0 auto; height: 4px; }
  `];
  content = '';
  private visible = false;
  private hovered = false;
  private focused = false;
  private dismissed = false;
  private associated?: HTMLElement;
  private description?: HTMLElement;
  private static serial = 0;
  private escape = (event: KeyboardEvent) => {
    if (event.key === 'Escape' && this.visible) {
      event.preventDefault();
      this.dismissed = true;
      this.syncVisible();
    }
  };
  override connectedCallback() {
    super.connectedCallback();
    this.addEventListener('pointerenter', this.pointerEnter);
    this.addEventListener('pointerleave', this.pointerLeave);
    this.ownerDocument.addEventListener('keydown', this.escape);
  }
  override disconnectedCallback() {
    this.removeEventListener('pointerenter', this.pointerEnter);
    this.removeEventListener('pointerleave', this.pointerLeave);
    this.ownerDocument.removeEventListener('keydown', this.escape);
    this.disassociate();
    super.disconnectedCallback();
  }
  private pointerEnter = () => { this.hovered = true; this.syncVisible(); };
  private pointerLeave = () => { this.hovered = false; this.syncVisible(); };
  private syncVisible() {
    if (!this.hovered && !this.focused) this.dismissed = false;
    this.visible = !this.dismissed && (this.hovered || this.focused) && !!this.content;
  }
  private disassociate() {
    if (this.associated && this.description) {
      const remaining = this.associated.getAttribute('aria-describedby')?.split(/\s+/).filter(id => id !== this.description!.id);
      if (remaining?.length) this.associated.setAttribute('aria-describedby', remaining.join(' '));
      else this.associated.removeAttribute('aria-describedby');
    }
    this.description?.remove();
    this.description = undefined;
    this.associated = undefined;
  }
  private associate() {
    if (!this.isConnected) return;
    const trigger = this.querySelector<HTMLElement>(':scope > :not([data-al-tooltip-description])');
    if (this.associated !== trigger) {
      this.disassociate();
      if (trigger) {
        const desc = this.ownerDocument.createElement('span');
        desc.id = `al-tooltip-description-${++AlTooltip.serial}`;
        desc.hidden = true;
        desc.dataset.alTooltipDescription = '';
        this.append(desc);
        const ids = trigger.getAttribute('aria-describedby');
        trigger.setAttribute('aria-describedby', ids ? `${ids} ${desc.id}` : desc.id);
        this.description = desc;
        this.associated = trigger;
      }
    }
    if (this.description) this.description.textContent = this.content;
  }
  protected override updated() { this.associate(); }
  private focusIn() { this.focused = true; this.syncVisible(); }
  private focusOut(event: FocusEvent) {
    if (event.relatedTarget instanceof Node && this.contains(event.relatedTarget)) return;
    this.focused = false;
    this.syncVisible();
  }
  protected override render() {
    return html`<span @focusin=${this.focusIn} @focusout=${this.focusOut}>
      <slot @slotchange=${this.associate}></slot><span part="panel" role="tooltip" ?hidden=${!this.visible}>${this.content}</span></span>`;
  }
}

/** @customElement al-dialog
 * @slot title - Accessible dialog title
 * @slot description - Accessible description
 * @slot - Dialog body
 * @slot footer - Dialog actions
 * @csspart panel - Native dialog
 * @csspart header - Title wrapper
 * @csspart body - Body wrapper
 * @csspart footer - Action wrapper
 * @csspart close-button - Default close action shown without a footer slot
 * @fires close - Native dialog closed
 */
export class AlDialog extends LitElement {
  static override properties = { open: { type: Boolean, reflect: true }, modal: { type: Boolean, reflect: true }, label: { attribute: 'aria-label' } };
  static override styles = [foundation, focus, css`
    dialog { max-inline-size: min(32rem, calc(100vw - 32px)); inline-size: 100%; max-block-size: calc(100dvh - 32px);
      padding: 24px; color: inherit; background: var(--al-color-surface, white);
      border: 1px solid var(--al-color-outline, #777b89); border-radius: var(--al-radius-24, 24px); overflow: auto; }
    dialog::backdrop { background: var(--al-dialog-backdrop, #14151980); }
    header { font-size: 1.125rem; font-weight: 700; }
    [part=body] { margin-block: 12px; }
    footer { display: flex; justify-content: flex-end; gap: 8px; flex-wrap: wrap; }
    [part=close-button] {
      min-block-size: 40px; padding: 4px 20px; border: 1px solid transparent; border-radius: 999px;
      background: var(--al-button-tonal-background, #e0e7ff); color: var(--al-button-tonal-foreground, #19274a);
      font-weight: 500;
    }
    [part=close-button]:hover { background: var(--al-color-selected, #e0e7ff); }
    [part=close-button]:active { border-radius: var(--al-radius-16, 16px); }
    @media (forced-colors: active) { [part=close-button] { border-color: ButtonText; } }
  `];
  open = false;
  modal = true;
  label = '';
  private restore?: HTMLElement | null;
  private shownModal?: boolean;
  private get dialog() { return this.renderRoot?.querySelector('dialog'); }
  show() { this.modal = false; this.open = true; }
  showModal() { this.modal = true; this.open = true; }
  close(value = '') { this.open = false; this.dialog?.close(value); }
  protected override updated() {
    const dialog = this.dialog!;
    if (this.open && this.isConnected) {
      if (dialog.open && this.shownModal !== this.modal) {
        this.modal = this.shownModal ?? this.modal;
      }
      if (!dialog.open) {
        this.restore = deepActive(this.ownerDocument);
        if (this.modal) dialog.showModal(); else dialog.show();
        this.shownModal = this.modal;
        this.querySelector<HTMLElement>('[autofocus]')?.focus();
      }
    } else if (dialog.open) dialog.close();
  }
  private onClose(event: Event) {
    event.stopPropagation();
    if (this.dialog?.open) return;
    this.open = false;
    this.restore?.focus();
    this.dispatchEvent(new Event('close', { bubbles: true, composed: true }));
  }
  private onCancel(event: Event) {
    if (!this.dispatchEvent(new Event('cancel', { cancelable: true }))) event.preventDefault();
  }
  protected override render() {
    return html`<dialog part="panel" aria-label=${ifDefined(this.label || undefined)}
      aria-labelledby=${ifDefined(this.label ? undefined : 'title')} aria-describedby="description"
      @close=${this.onClose} @cancel=${this.onCancel}>
      <header id="title" part="header"><slot name="title"></slot></header>
      <div id="description"><slot name="description"></slot></div>
      <section part="body"><slot></slot></section>
      <footer part="footer"><slot name="footer"><button part="close-button" type="button" @click=${() => this.close()}>Close</button></slot></footer>
    </dialog>`;
  }
}
