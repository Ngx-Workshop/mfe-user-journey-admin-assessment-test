import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';
import { MatIconModule } from '@angular/material/icon';
@Component({
  selector: 'ngx-assessment-wizard-heading',
  imports: [MatIconModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: ` <header class="at__spread">
    <div class="at__row">
      <button class="at__link" (click)="leave.emit()">
        <mat-icon>arrow_back</mat-icon>Assessments
      </button>
      <h1 [title]="name()">{{ name() || 'New assessment' }}</h1>
    </div>
    <div class="at__row">
      <span
        class="at__chip"
        [class.at__success]="!dirty() && mode() === 'edit'"
        role="status"
        >{{
          dirty()
            ? 'Unsaved changes'
            : copy()
              ? 'Unsaved copy'
              : mode() === 'edit'
                ? 'Saved'
                : 'New assessment'
        }}</span
      >
      <nav aria-label="Assessment steps" class="at__row">
        @for (label of ['Basics', 'Questions', 'Review']; track label; let i = $index) {
          <button
            class="at__link"
            [attr.aria-current]="i === step() ? 'step' : null"
            [disabled]="busy()"
            (click)="changeStep.emit(i)"
          >
            <span>
              @if (i < step()) {
                <mat-icon class="at__success">check</mat-icon>
              } @else {
                {{ i + 1 }}
              }</span
            >{{ label }}
          </button>
        }
      </nav>
    </div>
  </header>`,
  styles: [
    `
      :host {
        display: block;
        background: var(--ngx-color-surface);
        border-bottom: var(--rule);
      }
      header {
        max-width: 1440px;
        margin: auto;
        min-height: 80px;
        padding: 14px var(--pad);
      }
      header > div:first-child {
        flex: 1;
        min-width: 0;
        flex-wrap: nowrap;
      }
      h1 {
        border-left: var(--rule);
        padding-left: 18px;
        margin-left: 10px;
        white-space: nowrap;
        text-overflow: ellipsis;
        overflow: hidden;
        font: var(--ngx-font-label);
        font-size: 16px;
      }
      nav button span {
        display: grid;
        place-items: center;
        width: 30px;
        height: 30px;
        border-radius: 50%;
        background: var(--soft);
      }
      :host-context([data-ngx-theme^='rewind']) nav button span {
        border-radius: var(--ngx-radius);
      }
      nav button:not([aria-current]) {
        color: var(--muted);
      }
      nav button[aria-current] span {
        background: var(--ngx-color-action);
        color: var(--ngx-color-on-action);
      }
      nav button + button:before {
        content: '';
        width: 24px;
        border-top: var(--rule);
        margin-right: 4px;
      }
      .at__chip {
        color: var(--ngx-color-warning);
      }
      .at__chip.at__success {
        color: var(--positive);
      }
      @media (max-width: 1000px) {
        header > div:first-child {
          flex-basis: 100%;
        }
        header > div:last-child {
          flex: 1;
          justify-content: space-between;
        }
      }
      @media (max-width: 660px) {
        nav.at__row {
          order: 2;
          width: 100%;
          gap: 4px;
          justify-content: space-between;
        }
        nav button.at__link {
          font-size: 13px;
          gap: 4px;
        }
        nav button span {
          width: 23px;
          height: 23px;
        }
        nav button + button:before {
          display: none;
        }
      }
    `,
  ],
})
export class AssessmentWizardHeadingComponent {
  readonly name = input('');
  readonly step = input(0);
  readonly dirty = input(false);
  readonly mode = input('create');
  readonly busy = input(false);
  readonly copy = input(false);
  readonly leave = output<void>();
  readonly changeStep = output<number>();
}
