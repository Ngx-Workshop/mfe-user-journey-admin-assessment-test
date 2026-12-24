import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';

import { MatIconModule } from '@angular/material/icon';
import { AssessmentTestPayload } from '../../models/assessment-test';
import { TestQuestionForm } from '../../forms/assessment-test-form.service';
import { FormGroup } from '@angular/forms';
type ReviewQuestion = ReturnType<FormGroup<TestQuestionForm>['getRawValue']>;

@Component({
  selector: 'ngx-assessment-review',
  imports: [MatIconModule],
  template: ` <article class="at__card">
      <header class="at__spread">
        <h2>Review answers</h2>
        <button class="at__link" (click)="preview.emit()">
          <mat-icon>visibility</mat-icon>Learner preview
        </button>
      </header>
      @for (q of questions(); track reviewPage() * 10 + $index; let i = $index) {
        @let n = reviewPage() * 10 + i + 1;
        <section>
          <details [open]="i === 0">
            <summary>
              <span class="at__chip">{{ n < 10 ? '0' : '' }}{{ n }}</span>
              <span
                ><b>{{ q.question }}</b
                ><span class="at__row at__success"
                  ><mat-icon>check_circle</mat-icon>{{ q.answer }}</span
                ></span
              >
              <mat-icon>expand_more</mat-icon>
            </summary>
            <div class="at__note">
              <p><b>Correct feedback:</b>{{ q.correctResponse }}</p>
              <p><b>Incorrect feedback:</b>{{ q.incorrectResponse }}</p>
            </div>
            <p class="at__muted"><b>Other choices</b></p>
            <ul>
              @for (v of q.choices; track $index) {
                @if (v.trim() !== q.answer.trim()) {
                  <li>{{ v }}</li>
                }
              }
            </ul>
          </details>
          <button class="at__link" (click)="edit.emit(n - 1)">
            <mat-icon>edit</mat-icon>Edit<span class="review__hidden"> question {{ n }}</span>
          </button>
        </section>
      }
      @if (pageCount() > 1) {
        <nav class="at__spread">
          <button
            class="at__link"
            [disabled]="reviewPage() === 0"
            (click)="pageChange.emit(reviewPage() - 1)"
          >
            Previous 10
          </button>
          Page {{ reviewPage() + 1 }} of {{ pageCount() }}
          <button
            class="at__link"
            [disabled]="reviewPage() + 1 >= pageCount()"
            (click)="pageChange.emit(reviewPage() + 1)"
          >
            Next 10
          </button>
        </nav>
      }
    </article>
    <aside class="at__card">
      <p class="at__kicker">Step 03　 /　 Review</p>
      <h3>{{ details().name }}</h3>
      <div class="at__row">
        <span class="at__chip">{{ details().sectionTitle }}</span
        ><span class="at__chip">Level {{ details().level }}</span>
        @if (details().isEntryAssessment) { <span class="at__chip">Entry assessment</span> }
      </div>
      <h4 class="at__footer">Ready to save</h4>
      @for (
        label of [
          total() + (total() === 1 ? ' question complete' : ' questions complete'),
          'One correct choice per question',
          'Both feedback messages provided',
        ];
        track label
      ) {
        <p class="at__row"><mat-icon class="at__success">check_circle</mat-icon>{{ label }}</p>
      }
      <div class="at__note">
        <b>After saving</b>
        <p>
          {{
            copy()
              ? 'The copy will appear as a separate test. The original and its learner attempts stay intact.'
              : 'Once a learner starts this test, it becomes read only. You can make a copy to keep editing.'
          }}
        </p>
      </div>
      <div class="review__actions">
        @if (error()) {
          <div role="alert">
            <b>Couldn’t save changes</b>
            <p>{{ error() }}</p>
            <p>Your edits are still here.</p>
          </div>
        }
        <button class="at__primary" [disabled]="saving()" (click)="save.emit()">
          {{
            saving()
              ? 'Saving…'
              : error()
                ? 'Retry save'
                : copy()
                  ? 'Save as new assessment'
                  : editing()
                    ? 'Save changes'
                    : 'Create assessment'
          }}
        </button>
        @if (error() && editing()) {
          <button class="at__outline" (click)="saveCopy.emit()">Save changes as a copy</button>
        }
        <button class="at__outline" (click)="back.emit()">Back to questions</button>
      </div>
    </aside>`,
  styles: [
    `
      :host {
        display: grid;
        grid-template-columns: minmax(0, 892fr) minmax(340px, 436fr);
        gap: var(--gap);
        margin: 12px auto;
      }
      header,
      section,
      nav {
        padding: var(--gap);
        border-bottom: var(--rule);
      }
      h2 {
        font-size: calc(37px * var(--heading-scale, 1));
      }
      section {
        position: relative;
      }
      summary {
        display: grid;
        grid-template-columns: auto 1fr auto;
        align-items: start;
        gap: 14px;
        padding-right: 78px;
        white-space: pre-wrap;
      }
      summary::-webkit-details-marker {
        display: none;
      }
      summary .at__row {
        margin-top: 10px;
        font: var(--ngx-font-label);
      }
      details[open] summary > mat-icon {
        transform: rotate(180deg);
      }
      section button {
        position: absolute;
        top: var(--gap);
        right: var(--gap);
      }
      .review__hidden {
        position: absolute;
        clip-path: inset(50%);
        width: 1px;
        height: 1px;
        overflow: hidden;
      }
      section .at__note {
        margin: 18px 0;
        display: grid;
        grid-template-columns: 1fr 1fr;
        gap: 16px;
        white-space: pre-wrap;
      }
      .at__note b {
        display: block;
        margin-bottom: 6px;
      }
      ul {
        margin: 8px 0 0;
      }
      aside {
        display: flex;
        flex-direction: column;
        gap: 18px;
        padding: var(--gap);
        min-height: min(780px, 80vh);
        align-self: start;
        position: sticky;
        top: 88px;
      }
      aside .at__footer {
        margin-top: 0;
        font-size: 19px;
      }
      .review__actions {
        margin-top: auto;
        display: grid;
        gap: 16px;
      }
      @media (max-width: 940px) {
        :host {
          grid-template-columns: 1fr;
        }
        aside {
          min-height: auto;
          position: static;
        }
        section .at__note {
          grid-template-columns: 1fr;
        }
        summary {
          gap: 8px;
          padding-right: 0;
        }
        section button {
          position: static;
          margin-left: auto;
        }
      }
    `,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AssessmentReviewComponent {
  readonly preview = output<void>();
  readonly save = output<void>();
  readonly saveCopy = output<void>();
  readonly back = output<void>();
  readonly saving = input(false);
  readonly error = input<string | null>(null);
  readonly editing = input(false);
  readonly copy = input(false);
  readonly details =
    input.required<
      Pick<AssessmentTestPayload, 'name' | 'subject' | 'sectionTitle' | 'level' | 'isEntryAssessment'>
    >();
  readonly total = input.required<number>();
  readonly questions = input.required<ReviewQuestion[]>();
  readonly reviewPage = input.required<number>();
  readonly pageCount = input.required<number>();
  readonly pageChange = output<number>();
  readonly edit = output<number>();
}
