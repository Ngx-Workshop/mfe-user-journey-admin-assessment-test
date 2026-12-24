import { NgxButton } from '@tmdjr/ngx-workshop-design-system';
import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';
import { ReactiveFormsModule } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
declare const __webpack_public_path__: string;
const assets = typeof __webpack_public_path__ === 'undefined' ? '' : __webpack_public_path__;
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { AssessmentSection, NEW_SUBJECT } from '../../models/assessment-test';
import { AssessmentTestForm } from '../../forms/assessment-test-form.service';

@Component({
  selector: 'ngx-assessment-basics',
  imports: [
    NgxButton,
    ReactiveFormsModule,
    MatButtonModule,

    MatFormFieldModule,
    MatInputModule,
    MatSelectModule,
  ],
  template: `
    @let values = form().controls;
    <section class="at__card">
      <p class="at__kicker">Step 01　 /　 Basics</p>
      <h2>
        {{ copy() ? 'Make a copy' : editing() ? 'Assessment basics' : 'Create an assessment' }}
      </h2>
      <p class="at__muted">
        {{
          copy()
            ? 'Give the copy a new name. The original and its attempts stay intact.'
            : 'Choose a subject, or select New subject for an entry assessment.'
        }}
      </p>
      <form [formGroup]="form()" class="assessment-basics__grid">
        <mat-form-field
          subscriptSizing="dynamic"
          appearance="outline"
          class="assessment-basics__full"
        >
          <mat-label>Assessment name</mat-label>
          <input matInput formControlName="name" required />
          @if (form().controls.name.hasError('required')) {
            <mat-error>Required</mat-error>
          }
          @if (form().controls.name.hasError('maxlength')) {
            <mat-error>Too long</mat-error>
          }
        </mat-form-field>

        <mat-form-field
          subscriptSizing="dynamic"
          appearance="outline"
          [attr.inert]="loading() ? '' : null"
          [attr.aria-busy]="loading()"
        >
          <mat-label>Subject</mat-label>
          <mat-select
            panelClass="ngx-design-system-overlay ngx-select-panel"
            formControlName="subject"
            required
            (selectionChange)="selectSubject($event.value)"
          >
            @if (values.isEntryAssessment.value && !pendingSubject()) {
              <mat-option [value]="newSubject">New subject</mat-option>
            }
            @if (hasUnavailableSubject()) {
              <mat-option [value]="form().controls.subject.value"
                >{{
                  form().controls.sectionTitle.value || form().controls.subject.value
                }}
                {{ pendingSubject() ? '' : '(existing subject)' }}</mat-option
              >
            }
            @for (s of subjects(); track s._id) {
              <mat-option [value]="s._id">{{ s.sectionTitle }}</mat-option>
            }
          </mat-select>
          @if (form().controls.subject.hasError('required')) {
            <mat-error>Pick a subject</mat-error>
          }
        </mat-form-field>

        <mat-form-field subscriptSizing="dynamic" appearance="outline">
          <mat-label>Level</mat-label>
          <input matInput type="number" min="1" [readonly]="values.isEntryAssessment.value" formControlName="level" required />
          @if (form().controls.level.invalid) {
            <mat-error>Enter a whole number of at least 1</mat-error>
          }
        </mat-form-field>
        <label class="at__note assessment-basics__full">
          <input type="checkbox" formControlName="isEntryAssessment" (change)="changeEntry()" />
          <span><b>Entry assessment</b><br />
            @if (values.subject.value === newSubject) {
              After saving, link this test in Document Editor → New section.
            } @else {
              Link this test to a section so learners take it before Level 1.
            }
          </span>
        </label>
      </form>
      @if (loading()) {
        <p role="status">Loading subjects…</p>
      } @else if (error()) {
        <p role="alert">
          {{ error() }}
          <button
            type="button"
            mat-stroked-button
            ngxButton
            surface="outline"
            (click)="retry.emit()"
          >
            Retry subjects
          </button>
        </p>
      } @else if (!subjects().length) {
        <p role="status">
          No sections are available. Check Entry assessment and select New subject to get started.
        </p>
      }
      <div>
        <b>{{ copy() ? 'What gets copied' : 'When editing closes' }}</b>
        <p class="at__muted">
          {{
            copy()
              ? 'All questions, choices, correct answers and feedback. Learner attempts stay with the original.'
              : 'Once a learner starts the test, you can view it or make a copy. Editing and deletion are then unavailable.'
          }}
        </p>
      </div>
      <footer class="at__spread at__footer">
        <button class="at__link" (click)="cancel.emit()">Cancel</button>
        <button class="at__primary" (click)="next.emit()">
          {{ editing() || copy() ? 'Continue to questions' : 'Build questions' }} →
        </button>
      </footer>
    </section>
    <aside class="at__card">
      <p class="at__kicker">Learner view</p>
      <figure aria-hidden="true" [style.--academy]="academy" [style.--rewind]="rewind"></figure>
      <div class="at__row">
        <span class="at__chip">{{ values.sectionTitle.value || 'Choose a subject' }}</span
        ><span class="at__chip">Level {{ values.level.value || '–' }}</span>
      </div>
      <h3>{{ values.name.value || 'New assessment' }}</h3>
      @let count = values.testQuestions.length;
      <p class="at__muted">
        {{
          count === 1 && !values.testQuestions.at(0).controls.question.value
            ? 'Add your first question in the next step.'
            : count + (count === 1 ? ' multiple-choice question' : ' multiple-choice questions')
        }}
      </p>
      <p class="at__footer at__muted">
        {{
          copy()
            ? 'Saving creates a separate assessment. It won’t replace the original in a workshop.'
            : 'Changes to the name and level will appear here before you save.'
        }}
      </p>
    </aside>
  `,
  styles: [
    `
      :host {
        display: grid;
        grid-template-columns: minmax(0, 772fr) minmax(0, 440fr);
        gap: 28px;
        max-width: 1240px;
        margin: clamp(0px, 5vh, 68px) auto;
      }
      section,
      aside {
        display: flex;
        flex-direction: column;
        gap: 18px;
        padding: clamp(18px, 3vw, 44px);
      }
      aside {
        padding: clamp(18px, 2.3vw, 32px);
      }
      h2 {
        font-size: calc(clamp(32px, 3.2vw, 44px) * var(--heading-scale, 1));
      }
      h3 {
        font-size: calc(34px * var(--heading-scale, 1));
      }
      .at__note {
        display: flex;
        align-items: center;
        gap: 14px;
      }
      .at__note input {
        flex: none;
        width: 20px;
        height: 20px;
        accent-color: var(--link);
      }
      .at__note { cursor: pointer; }

      aside .at__chip:first-child {
        color: var(--link);
      }
      .assessment-basics__grid {
        display: grid;
        grid-template-columns: minmax(0, 0.74fr) minmax(0, 1fr);
        gap: 26px 24px;
        margin-block: 10px;
      }
      .assessment-basics__full {
        grid-column: 1/-1;
      }
      mat-form-field {
        min-width: 0;
      }
      figure {
        background: var(--soft) var(--academy) center/75% auto no-repeat;
        border-radius: var(--ngx-radius);
        aspect-ratio: 1.58;
      }
      :host-context([data-ngx-theme^='rewind']) figure {
        background-image: var(--rewind);
      }
      @media (max-width: 880px) {
        :host {
          grid-template-columns: 1fr;
          margin: 0;
        }
        figure {
          display: none;
        }
      }
      @media (max-width: 540px) {
        .assessment-basics__grid {
          grid-template-columns: 1fr;
        }
      }
    `,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AssessmentBasicsComponent {
  readonly editing = input(false);
  readonly copy = input(false);
  readonly next = output<void>();
  readonly cancel = output<void>();
  readonly academy = 'url("' + assets + 'assessment/academy.svg")';
  readonly rewind = 'url("' + assets + 'assessment/rewind.svg")';
  readonly form = input.required<AssessmentTestForm>();
  readonly subjects = input<readonly AssessmentSection[]>([]);
  readonly loading = input(false);
  readonly error = input<string | null>(null);
  readonly retry = output<void>();

  readonly newSubject = NEW_SUBJECT;

  changeEntry() {
    const controls = this.form().controls;
    if (controls.isEntryAssessment.value) {
      controls.level.setValue(1);
      if (!controls.subject.value) {
        controls.subject.setValue(NEW_SUBJECT);
        this.selectSubject(NEW_SUBJECT);
      }
    } else if (
      controls.subject.value === NEW_SUBJECT ||
      this.pendingSubject()
    ) {
      controls.subject.setValue('');
      controls.sectionTitle.setValue('');
    }
  }

  pendingSubject() {
    return this.hasUnavailableSubject() && this.form().controls.sectionTitle.value === 'New subject';
  }

  hasUnavailableSubject() {
    const id = this.form().controls.subject.value;
    return !!id && id !== NEW_SUBJECT && !this.subjects().some((section) => section._id === id);
  }
  selectSubject(id: string) {
    if (id === NEW_SUBJECT) {
      this.form().controls.sectionTitle.setValue('New subject');
      return;
    }
    const section = this.subjects().find((section) => section._id === id);
    if (section) this.form().controls.sectionTitle.setValue(section.sectionTitle);
  }
}
