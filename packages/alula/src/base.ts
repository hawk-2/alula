import { LitElement, css } from 'lit';

export const focus = css`
  :focus-visible { outline: 2px solid var(--al-color-focus, #344b80); outline-offset: 2px; }
  @media (forced-colors: active) { :focus-visible { outline-color: Highlight; } }
`;
export const foundation = css`
  :host { color: var(--al-color-on-surface, #141519); font: 400 .875rem/1.4286 var(--al-font-interface, system-ui, sans-serif); }
  *, *::before, *::after { box-sizing: border-box; }
  [hidden] { display: none !important; }
  button, input, select, textarea { font: inherit; }
  button { cursor: pointer; }
  :disabled { cursor: default; }
`;
export class AlControl extends LitElement {
  static override shadowRootOptions: ShadowRootInit = { mode: 'open', delegatesFocus: true };
  static override properties = {
    disabled: { type: Boolean, reflect: true },
    accessibleLabel: { attribute: 'aria-label' },
    labelledBy: { attribute: 'aria-labelledby' },
  };
  disabled = false;
  accessibleLabel = '';
  labelledBy = '';
  protected get control(): HTMLElement | null { return this.renderRoot?.querySelector('[part~="control"]') ?? null; }
  protected get controlLabel(): string | undefined {
    const root = this.getRootNode() as Document | ShadowRoot;
    const text = this.labelledBy.split(/\s+/).filter(Boolean)
      .map(id => root.getElementById?.(id)?.textContent?.trim()).filter(Boolean).join(' ');
    return text || this.accessibleLabel || undefined;
  }
  override focus(options?: FocusOptions) { this.control?.focus(options); }
  override click() { this.control?.click(); }
}

export class AlFormControl extends AlControl {
  static formAssociated = true;
  static override properties = {
    ...AlControl.properties,
    name: { reflect: true },
    required: { type: Boolean, reflect: true },
    fieldsetDisabled: { state: true },
  };
  protected readonly internals = this.attachInternals();
  protected fieldsetDisabled = false;
  name = '';
  required = false;
  get form() { return this.internals.form; }
  get labels() { return this.internals.labels; }
  get validity() { return this.internals.validity; }
  get validationMessage() { return this.internals.validationMessage; }
  get willValidate() { return this.internals.willValidate; }
  checkValidity() { return this.internals.checkValidity(); }
  reportValidity() { return this.internals.reportValidity(); }
  get effectivelyDisabled() { return this.disabled || this.fieldsetDisabled; }
  formDisabledCallback(disabled: boolean) { this.fieldsetDisabled = disabled; }
  protected get formLabel() {
    return this.controlLabel || Array.from(this.labels ?? [])
      .map(label => Array.from(label.childNodes)
        .filter(node => node !== this).map(node => node.textContent).join('').trim())
      .filter(Boolean).join(' ') || undefined;
  }
  override connectedCallback() {
    super.connectedCallback();
    this.addEventListener('click', this.onLabelClick);
  }
  override disconnectedCallback() {
    this.removeEventListener('click', this.onLabelClick);
    super.disconnectedCallback();
  }
  private onLabelClick = (event: Event) => {
    if (event.composedPath()[0] !== this || this.effectivelyDisabled) return;
    this.focus();
    if (this.control?.matches('[type=checkbox],[type=radio],button')) this.control.click();
  };
  protected relayChange(event: Event) {
    event.stopPropagation();
    this.dispatchEvent(new Event('change', { bubbles: true, composed: true }));
  }
}
