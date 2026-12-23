import { ChangeDetectionStrategy, Component, input, output, linkedSignal } from '@angular/core';
import { MatIconModule } from '@angular/material/icon';
import { MatMenuModule } from '@angular/material/menu';
import { AdminAssessment } from '../../models/assessment-test';

@Component({
  selector: 'ngx-assessment-inspector',
  imports: [MatIconModule, MatMenuModule],
  host: { tabindex: '-1' },
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    @let t = test();
    <header>
      <div class="at__spread">
        <span class="at__kicker"
          >{{ t.sectionTitle || t.subject }}　 /　 Level {{ t.level }}</span
        >
        @if (t.hasAttempts) {
          <span class="at__chip">Read only</span>
        } @else {
          <button
            class="at__link"
            [matMenuTriggerFor]="actions"
            aria-label="More assessment actions"
          >
            <mat-icon>more_horiz</mat-icon>
          </button>
          <mat-menu #actions="matMenu" class="ngx-design-system-overlay">
            <button mat-menu-item (click)="copy.emit()">Make a copy</button>
            <button mat-menu-item [disabled]="busy()" (click)="delete.emit()">
              Delete assessment
            </button>
          </mat-menu>
        }
      </div>
      <h2>{{ t.name }}</h2>
      <div class="at__spread">
        <b
          >{{ t.testQuestions.length }}
          {{ t.testQuestions.length === 1 ? 'question' : 'questions' }}</b
        >
        <button class="at__link" (click)="preview.emit()" [disabled]="!t.testQuestions.length">
          <mat-icon>visibility</mat-icon>Learner preview
        </button>
      </div>
    </header>
    <div class="inspector__questions">
      @for (q of t.testQuestions; track $index; let i = $index) {
        <details [open]="expanded() === i" (toggle)="onToggle($event, i)">
          <summary>
            <span class="at__kicker">{{ i < 9 ? '0' : '' }}{{ i + 1 }}</span
            >{{ q.question }}<mat-icon>expand_more</mat-icon>
          </summary>
          <p class="at__success"><b>Correct answer</b> {{ q.answer }}</p>
          <p><b>If correct</b> {{ q.correctResponse }}</p>
          <p><b>If incorrect</b> {{ q.incorrectResponse }}</p>
        </details>
      }
    </div>
    <footer>
      @if (t.hasAttempts) {
        <p class="at__note">
          A learner has started this test. Make a copy to edit it without changing their
          attempt.
        </p>
        <button class="at__primary" (click)="copy.emit()">Make a copy</button>
      } @else {
        <button class="at__primary" (click)="edit.emit()">Edit questions</button>
        <button class="at__outline" (click)="review.emit()">Review answers</button>
      }
    </footer>
  `,
  styles: [
    `
      :host {
        display: flex;
        flex-direction: column;
        scroll-margin-top: 100px;
        min-width: 0;
      }
      header,
      footer {
        padding: var(--gap);
      }
      header {
        border-bottom: var(--rule);
      }
      h2 {
        font-size: calc(32px * var(--heading-scale, 1));
        margin: 12px 0;
      }
      .inspector__questions {
        padding: 8px var(--gap);
        overflow: auto;
        max-height: clamp(310px, 46vh, 490px);
        font-size: 15px;
      }
      summary {
        display: grid;
        grid-template-columns: 26px 1fr 20px;
        gap: 10px;
        min-height: 70px;
        align-items: center;
        padding: 10px 0;
      }
      summary .at__kicker,
      summary mat-icon {
        color: var(--muted);
      }
      summary::-webkit-details-marker {
        display: none;
      }
      details[open] mat-icon {
        transform: rotate(180deg);
      }
      details + details {
        border-top: var(--rule);
      }
      p {
        margin-bottom: 12px;
        white-space: pre-wrap;
      }
      footer {
        display: flex;
        flex-wrap: wrap;
        gap: 12px;
        margin-top: auto;
      }
      footer .at__note {
        flex-basis: 100%;
      }
      footer button {
        flex: 1 1 155px;
        padding-inline: 10px;
      }
      @media (min-width: 941px) {
        :host {
          position: sticky;
          top: 90px;
          align-self: start;
          min-height: 704px;
        }
      }
    `,
  ],
})
export class AssessmentInspectorComponent {
  readonly test = input.required<AdminAssessment>();
  readonly busy = input(false);
  readonly expanded = linkedSignal<AdminAssessment, number | null>({
    source: this.test,
    computation: () => null,
  });
  onToggle(event: Event, index: number) {
    if ((event.target as HTMLDetailsElement).open) this.expanded.set(index);
    else if (this.expanded() === index) this.expanded.set(null);
  }
  readonly edit = output<void>();
  readonly review = output<void>();
  readonly copy = output<void>();
  readonly delete = output<void>();
  readonly preview = output<void>();
}
