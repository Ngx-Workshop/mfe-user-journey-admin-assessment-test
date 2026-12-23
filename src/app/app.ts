import { ChangeDetectionStrategy, Component, ViewEncapsulation } from '@angular/core';
import { RouterOutlet } from '@angular/router';

@Component({
  selector: 'ngx-seed-mfe',
  host: { class: 'assessment-shell ngx-design-system' },
  imports: [RouterOutlet],
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  template: `<router-outlet />`,
  styles: [
    `
      .assessment-shell {
        --rule: 1px solid var(--ngx-color-border);
        --ink: var(--ngx-color-text);
        --muted: var(--ngx-color-muted);
        --link: var(--ngx-color-secondary);
        --soft: var(--ngx-color-surface-low);
        --positive: var(--ngx-color-success);
        --danger: var(--ngx-color-error);
        --pad: clamp(16px, 3.05vw, 44px);
        --gap: clamp(14px, 1.7vw, 24px);
        --panel-radius: calc(var(--ngx-radius) + 2px);
        display: block;
        min-width: 0;
        background: var(--ngx-color-canvas);
        color: var(--ink);
        min-height: calc(100dvh - 72px);
        font: 400 16px/1.5 var(--ngx-font-body);
        overflow-wrap: anywhere;
        *,
        *::before,
        *::after {
          box-sizing: border-box;
        }
        :where(h1, h2, h3, h4, p, figure, ol, ul) {
          margin: 0;
        }
        :where(h1, h2, h3) {
          font: 400 30px/1.16 var(--ngx-font-heading);
          letter-spacing: -0.02em;
        }
        :where(button) {
          background: none;
          border: none;
          padding: 0;
          color: inherit;
          font: inherit;
        }
        :where(button:not(:disabled), summary, select) {
          cursor: pointer;
        }
        :where(button:disabled) {
          opacity: 0.55;
        }
        :where(button, a, summary, input, textarea, select):focus-visible {
          outline: 3px solid var(--link);
          outline-offset: 2px;
        }
        mat-icon {
          flex: none;
          width: 20px;
          height: 20px;
          font-size: 20px;
          vertical-align: middle;
        }
        .at__wrap {
          margin: auto;
          max-width: 1440px;
          padding: 28px var(--pad);
        }
        .at__card {
          min-width: 0;
          border: var(--rule);
          background: var(--ngx-color-surface);
          border-radius: var(--panel-radius);
        }
        .at__row,
        .at__spread,
        .at__link,
        .at__primary,
        .at__outline,
        .at__chip {
          display: flex;
          align-items: center;
          flex-wrap: wrap;
          gap: 10px;
        }
        .at__spread {
          justify-content: space-between;
        }
        .at__kicker {
          font: 500 13px/20px var(--ngx-font-mono);
          color: var(--link);
          text-transform: uppercase;
          letter-spacing: 0.04em;
        }
        .at__muted {
          color: var(--muted);
        }
        .at__error,
        [role='alert'] {
          color: var(--danger);
        }
        .at__success {
          color: var(--positive);
        }
        .at__chip {
          display: inline-flex;
          background: var(--soft);
          border-radius: var(--ngx-radius);
          padding: 5px 11px;
          font: var(--ngx-font-label);
          font-size: 13px;
          gap: 6px;
        }
        .at__primary,
        .at__outline,
        .at__link {
          justify-content: center;
          font: var(--ngx-font-label);
          gap: 7px;
          min-height: 40px;
          color: var(--link);
        }
        .at__link:hover:not(:disabled) {
          text-decoration: underline;
          text-underline-offset: 4px;
        }
        .at__primary,
        .at__outline {
          min-height: 48px;
          padding: 10px 22px;
          border-radius: var(--ngx-radius);
        }
        .at__primary {
          background: var(--ngx-color-action, var(--ngx-color-primary));
          color: var(--ngx-color-on-action, var(--ngx-color-on-primary));
          border: var(--ngx-action-border, none);
          box-shadow: var(--ngx-depth);
        }
        .at__primary:hover:not(:disabled) {
          background: var(--ngx-color-action-hover);
        }
        .at__outline {
          border: 1px solid var(--ngx-color-outline);
        }
        .at__outline:hover:not(:disabled) {
          background: var(--soft);
        }
        .at__field {
          display: grid;
          gap: 8px;
          min-width: 0;
          font: var(--ngx-font-label);
        }
        .at__input {
          font: 400 16px/1.5 var(--ngx-font-body);
          padding: 12px 15px;
          width: 100%;
          min-width: 0;
          color: var(--ink);
          background: var(--ngx-color-surface);
          border: 1px solid var(--ngx-color-outline);
          border-radius: var(--ngx-radius);
        }
        .at__input::placeholder {
          color: var(--muted);
          opacity: 1;
        }
        textarea.at__input {
          resize: vertical;
          field-sizing: content;
        }
        .at__input.ng-touched.ng-invalid {
          border-color: var(--danger);
        }
        .at__note {
          padding: 18px;
          border-radius: var(--ngx-radius);
          background: var(--soft);
        }
        .at__footer {
          margin-top: auto;
          border-top: var(--rule);
          padding-top: 18px;
        }
      }
      html[data-ngx-theme^='rewind'] .assessment-shell.ngx-design-system {
        --panel-radius: 4px;
        --heading-scale: 0.85;
      }
    `,
  ],
})
export class App {}
export default App;
