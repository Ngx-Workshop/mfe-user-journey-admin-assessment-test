import {
  ChangeDetectionStrategy,
  Component,
  computed,
  input,
  output,
  signal,
} from '@angular/core';
import { MatIconModule } from '@angular/material/icon';
import type { AssessmentTestPayload } from '../models/assessment-test';

@Component({
  selector: 'ngx-assessment-preview',
  imports: [MatIconModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: ` @let data = test(); @let q = question();
    <header class="at__spread">
      <div class="at__row">
        <b class="at__chip"><mat-icon>visibility</mat-icon>Learner preview</b>
        <span>This preview won’t create a learner attempt or record a score.</span>
      </div>
      <button class="at__link" (click)="close.emit()">
        <mat-icon>close</mat-icon>Close preview
      </button>
    </header>
    <section class="at__card">
      <div class="at__spread">
        <span class="at__kicker"
          >{{ data.sectionTitle || data.subject }}　 /　 Level {{ data.level }}</span
        >
        <b>Question {{ index() + 1 }} of {{ data.testQuestions.length }}</b>
      </div>
      <h1>{{ data.name }}</h1>
      <progress
        [value]="index() + 1"
        [max]="data.testQuestions.length"
        aria-label="Question progress"
      ></progress>
      <h2 aria-live="polite">{{ q.question }}</h2>
      <p>Choose one answer.</p>
      @for (option of q.choices; track option.value) {
        <button
          class="preview__choice"
          [attr.aria-pressed]="choice() === option.value"
          [class.preview__wrong]="choice() === option.value && !correct()"
          (click)="choice.set(option.value)"
        >
          <mat-icon>{{
            choice() === option.value ? 'radio_button_checked' : 'radio_button_unchecked'
          }}</mat-icon
          >{{ option.value }}
        </button>
      }
      @if (choice() !== null) {
        <div
          role="status"
          class="at__note"
          [class.at__error]="!correct()"
          [class.at__success]="correct()"
        >
          <b>{{ correct() ? 'Correct.' : 'Incorrect.' }}</b>
          {{ explanation() }}
        </div>
      }
      <footer class="at__spread at__footer">
        <button class="at__link" (click)="close.emit()">
          <mat-icon>arrow_back</mat-icon>{{ returnLabel() }}
        </button>
        <div class="at__row">
          @if (index()) {
            <button class="at__link" (click)="move(-1)">Previous</button>
          }
          @if (choice() !== null && !correct()) {
            <button class="at__outline" (click)="choice.set(null)">Try again</button>
          }
          @if (index() + 1 < data.testQuestions.length) {
            <button class="at__primary" (click)="move(1)">Next question</button>
          } @else {
            <button class="at__primary" (click)="close.emit()">Finish preview</button>
          }
        </div>
      </footer>
    </section>`,
  styles: [
    `
      header {
        padding: 18px var(--pad);
        background: var(--soft);
        font-size: 15px;
        color: var(--muted);
      }
      section {
        max-width: 932px;
        width: calc(100% - 2 * var(--pad));
        display: grid;
        grid-template-columns: minmax(0, 1fr);
        gap: 20px;
        margin: 36px auto;
        padding: clamp(18px, 3vw, 44px);
      }
      h1 {
        font-size: 34px;
      }
      h2 {
        font: var(--ngx-font-label);
        font-size: 23px;
        line-height: 1.4;
      }
      progress {
        width: 100%;
        height: 10px;
        accent-color: var(--link);
      }
      .preview__choice {
        display: flex;
        align-items: center;
        gap: 16px;
        padding: 16px;
        text-align: left;
        border: var(--rule);
        min-height: 60px;
        border-radius: var(--ngx-radius);
      }
      .preview__choice:hover,
      [aria-pressed='true'] {
        background: var(--soft);
      }
      [aria-pressed='true'] {
        border-color: var(--positive);
      }
      .preview__choice.preview__wrong {
        border-color: var(--danger);
      }
    `,
  ],
})
export class AssessmentPreviewComponent {
  readonly test = input.required<AssessmentTestPayload>();
  readonly returnLabel = input('Back to catalog');
  readonly close = output<void>();
  readonly index = signal(0);
  readonly choice = signal<string | null>(null);
  readonly question = computed(() => this.test().testQuestions[this.index()]);
  readonly correct = computed(() => this.question().answer === this.choice());
  readonly explanation = computed(() => {
    const q = this.question();
    // Some existing assessments already include the verdict in their feedback.
    return this.correct()
      ? (q.correctResponse ?? '').replace(/^\s*correct[.!:](?:\s+|$)/i, '')
      : (q.incorrectResponse ?? '').replace(/^\s*incorrect[.!:](?:\s+|$)/i, '');
  });

  move(delta: number) {
    this.choice.set(null);
    this.index.update((i) => i + delta);
  }
}
