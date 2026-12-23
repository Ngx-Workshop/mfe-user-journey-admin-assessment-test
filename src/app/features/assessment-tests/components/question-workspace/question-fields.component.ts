import {
  ChangeDetectionStrategy,
  Component,
  input,
  output,
  ChangeDetectorRef,
  inject,
  effect,
} from '@angular/core';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { MatIconModule } from '@angular/material/icon';
import { Question } from './question-workspace.view-model';

@Component({
  selector: 'ngx-question-fields',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [ReactiveFormsModule, MatIconModule],
  template: ` @let q = question();@let fields = q.controls;
    <div [formGroup]="q">
      <label class="at__field"
        >Prompt
        <textarea
          rows="1"
          class="at__input"
          formControlName="question"
          required
          maxlength="1000"
        ></textarea>
        @if (fields.question.touched && fields.question.invalid) {
          <small role="alert">Enter a prompt of up to 1,000 characters.</small>
        }
      </label>
      <div class="at__spread">
        <div class="at__row">
          <b>Choices</b><small class="at__muted">Select the one correct answer.</small>
        </div>
        <button class="at__link" (click)="addChoice.emit()">
          <mat-icon>add</mat-icon>Add choice
        </button>
      </div>
      <div role="radiogroup" aria-label="Correct answer">
        @let keyChoice = chosen();
        @for (control of fields.choices.controls; track $index; let i = $index) {
          @let selected = keyChoice === control;
          <div class="fields__choice" [class.fields__choice--correct]="selected">
            <input
              type="radio"
              name="answer-key"
              [attr.aria-label]="'Mark choice ' + (i + 1) + ' correct'"
              [checked]="selected"
              [disabled]="!control.value.trim()"
              (change)="select(control)"
            />
            <textarea
              rows="1"
              [attr.aria-label]="'Choice ' + (i + 1)"
              [value]="control.value"
              (input)="rename(control, text.value)"
              #text
              (blur)="control.markAsTouched()"
              required
              maxlength="400"
              placeholder="Enter a choice"
            ></textarea>
            @if (selected) {
              <span class="at__chip at__success"><mat-icon>check</mat-icon>Correct</span>
            }
            <button
              class="at__link"
              [disabled]="fields.choices.length <= 2"
              [attr.aria-label]="'Remove choice ' + (i + 1)"
              (click)="removeChoice.emit(i)"
            >
              <mat-icon>close</mat-icon>
            </button>
          </div>
          @if (control.touched && control.invalid) {
            <small role="alert">Enter choice {{ i + 1 }} using up to 400 characters.</small>
          }
        }
      </div>
      @if (q.hasError('duplicateChoices')) {
        <small role="alert">Each choice must be different.</small>
      }
      @if (q.touched && (!chosen() || fields.answer.invalid)) {
        <small role="alert">Select a correct answer.</small>
      }
      <b>Feedback</b>
      <div class="fields__feedback">
        @for (key of feedback; track key; let first = $first) {
          <label class="at__field"
            >{{ first ? 'If correct' : 'If incorrect' }}
            <textarea
              class="at__input"
              rows="3"
              [formControlName]="key"
              required
              maxlength="1000"
              [placeholder]="
                first ? 'Explain why the answer is correct' : 'Explain what to try next'
              "
            ></textarea>
            @if (fields[key].invalid && fields[key].touched) {
              <small role="alert"
                >Add feedback for {{ first ? 'a correct' : 'an incorrect' }} answer to
                continue.</small
              >
            }
          </label>
        }
      </div>
    </div>`,
  styles: [
    `
      [formGroup],
      :host > div {
        display: grid;
        grid-template-columns: minmax(0, 1fr);
        gap: 14px;
      }
      .fields__choice {
        display: flex;
        align-items: center;
        gap: 14px;
        border: var(--rule);
        border-radius: var(--ngx-radius);
        padding: 5px 15px;
        min-height: 54px;
      }
      .fields__choice + .fields__choice {
        margin-top: 10px;
      }
      .fields__choice--correct {
        border-color: var(--positive);
        background: var(--soft);
      }
      input[type='radio'] {
        appearance: none;
        border-radius: 50%;
        border: 2px solid var(--ngx-color-outline);
        width: 22px;
        height: 22px;
        cursor: pointer;
        margin: 0;
        flex: none;
      }
      input[type='radio']:checked {
        border-color: var(--positive);
        background: radial-gradient(circle, var(--positive) 0 6px, transparent 7px);
      }
      @media (forced-colors: active) {
        input[type='radio'] {
          appearance: auto;
        }
      }
      .fields__choice textarea {
        flex: 1;
        min-width: 0;
        background: transparent;
        color: inherit;
        font: inherit;
        resize: vertical;
        field-sizing: content;
        border: 0;
      }
      .fields__feedback textarea {
        min-height: 100px;
      }
      .fields__feedback {
        display: grid;
        grid-template-columns: repeat(2, minmax(0, 1fr));
        align-items: stretch;
        gap: 20px;
      }
      small {
        font-size: 14px;
      }
      @media (max-width: 700px) {
        .fields__feedback {
          grid-template-columns: 1fr;
        }
        .fields__choice {
          gap: 8px;
          padding-inline: 8px;
        }
        .fields__choice .at__chip {
          font-size: 11px;
          padding: 3px;
        }
        .at__chip mat-icon {
          display: none;
        }
      }
    `,
  ],
})
export class QuestionFieldsComponent {
  private readonly cd = inject(ChangeDetectorRef);
  constructor() {
    effect((cleanup) => {
      const sub = this.question().events.subscribe(() => this.cd.markForCheck());
      cleanup(() => sub.unsubscribe());
    });
  }
  readonly feedback = ['correctResponse', 'incorrectResponse'] as const;
  readonly question = input.required<Question>();
  readonly addChoice = output<void>();
  readonly removeChoice = output<number>();
  chosen() {
    const { answer, choices } = this.question().controls;
    const value = answer.value.trim();
    const matches = choices.controls.filter((c) => c.value.trim() === value);
    return value && matches.length === 1 ? matches[0] : undefined;
  }
  select(control: FormControl<string>) {
    const { answer } = this.question().controls;
    answer.markAsDirty();
    answer.setValue(control.value);
    answer.markAsTouched();
  }
  rename(control: FormControl<string>, value: string) {
    const selected = this.chosen() === control;
    control.markAsDirty();
    control.setValue(value);
    if (this.question().hasError('duplicateChoices')) {
      this.question().controls.answer.setValue('');
    } else if (selected) this.select(control);
  }
}
