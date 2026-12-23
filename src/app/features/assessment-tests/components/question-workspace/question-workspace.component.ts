import { signal } from '@angular/core';

import { NgxButton } from '@tmdjr/ngx-workshop-design-system';
import {
  afterNextRender,
  Injector,
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  inject,
  input,
  output,
  viewChild,
} from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import {
  AssessmentTestForm,
  AssessmentTestFormService,
} from '../../forms/assessment-test-form.service';
import { Question, QuestionWorkspaceViewModel } from './question-workspace.view-model';
import { QuestionActionsComponent } from './question-actions.component';
import { QuestionOutlineComponent } from './question-outline.component';
import { QuestionFieldsComponent } from './question-fields.component';

@Component({
  selector: 'ngx-question-workspace',
  imports: [
    NgxButton,
    QuestionActionsComponent,
    QuestionOutlineComponent,
    QuestionFieldsComponent,
    MatButtonModule,
    MatIconModule,
  ],
  template: `
    <div class="question-workspace__switch" role="group" aria-label="Question panels">
      <button
        mat-button
        [attr.aria-pressed]="pane() === 'outline'"
        (click)="pane.set('outline')"
      >
        Outline
      </button>
      <button mat-button [attr.aria-pressed]="pane() === 'editor'" (click)="pane.set('editor')">
        Question editor
      </button>
    </div>
    <div class="question-workspace__workspace">
      <aside class="at__card" [class.question-workspace__hidden]="pane() !== 'outline'">
        <ngx-question-outline
          [vm]="vm"
          (reorder)="vm.reorderVisible($event.from, $event.to)"
          (add)="vm.add()"
          (searchChange)="vm.find($event)"
          (incompleteChange)="vm.filterIncomplete($event)"
          (questionSelect)="selectQuestion($event)"
          (clear)="vm.clearFilters()"
          (pageChange)="vm.page.set($event)"
        />
      </aside>
      <div class="at__card" [class.question-workspace__hidden]="pane() !== 'editor'">
        <section class="question-workspace__question-editor">
          <div
            class="question-workspace__status-message"
            role="status"
            [hidden]="!vm.announcement() && !vm.removed()"
          >
            {{ vm.announcement() }}
            @if (vm.removed()) {
              <button mat-button ngxButton surface="glass" (click)="vm.undo()">
                Undo removal
              </button>
            }
          </div>
          @if (vm.selected(); as q) {
            <div class="question-workspace__editor-header">
              <div>
                <h2 #editorHeading tabindex="-1">
                  Question {{ vm.selectedIndex() + 1 }} of {{ vm.questions().length }}
                </h2>
                <span class="at__chip" [class.at__success]="q.valid">
                  @if (q.valid) {
                    <mat-icon>check_circle</mat-icon>
                  }
                  {{ q.valid ? 'Ready' : 'Incomplete' }}</span
                >
              </div>
              <ngx-question-actions
                [selectedIndex]="vm.selectedIndex()"
                [count]="vm.questions().length"
                [moveOpen]="vm.moveOpen()"
                [moveTarget]="vm.moveTarget()"
                [validMove]="vm.validMove()"
                (move)="vm.move($event)"
                (openMove)="vm.openMove()"
                (duplicate)="vm.duplicate()"
                (remove)="vm.remove()"
                (moveTo)="vm.moveTo()"
                (targetChange)="vm.moveTarget.set($event)"
                (cancelMove)="vm.moveOpen.set(false)"
              />
            </div>
            <ngx-question-fields
              [question]="q"
              (addChoice)="addChoice(q)"
              (removeChoice)="removeChoice(q, $event)"
            />
            <footer class="at__spread at__footer">
              <button class="at__link" (click)="back.emit()">← Back to basics</button>
              <div class="at__row">
                @if (vm.selectedIndex() > 0) {
                  <button class="at__link" (click)="vm.adjacent(-1)">Previous question</button>
                }
                @if (vm.selectedIndex() + 1 < vm.questions().length) {
                  <button class="at__link" (click)="vm.adjacent(1)">Next question →</button>
                }
                <button class="at__primary" (click)="review.emit()">Review assessment →</button>
              </div>
            </footer>
          }
        </section>
      </div>
    </div>
  `,
  styles: [
    `
      .question-workspace__workspace {
        display: grid;
        grid-template-columns: clamp(300px, 25.6%, 348px) minmax(0, 1fr);
        gap: var(--gap);
      }
      aside {
        display: flex;
        flex-direction: column;
      }
      ngx-question-outline {
        flex: 1;
      }
      .question-workspace__question-editor {
        display: flex;
        flex-direction: column;
        gap: 20px;
        padding: clamp(16px, 2.2vw, 32px);
        min-height: min(870px, calc(100dvh - 210px));
      }
      .question-workspace__editor-header,
      .question-workspace__editor-header > div {
        display: flex;
        align-items: center;
        flex-wrap: wrap;
        gap: 12px;
        justify-content: space-between;
      }
      .question-workspace__status-message {
        color: var(--link);
        font-size: 14px;
      }
      .question-workspace__status-message:empty,
      .question-workspace__switch {
        display: none;
      }
      h2 {
        scroll-margin-top: 110px;
        font-size: calc(33px * var(--heading-scale, 1));
      }
      @media (max-width: 1000px) {
        .question-workspace__workspace {
          grid-template-columns: 1fr;
        }
        .question-workspace__switch {
          display: flex;
          gap: 8px;
          margin-bottom: 12px;
        }
        .question-workspace__switch [aria-pressed='true'] {
          background: var(--soft);
        }
        .question-workspace__hidden {
          display: none;
        }
      }
    `,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class QuestionWorkspaceComponent {
  readonly back = output<void>();
  readonly review = output<void>();
  readonly pane = signal<'outline' | 'editor'>('editor');
  readonly form = input.required<AssessmentTestForm>();
  readonly requestedQuestion = input<Question | null>(null);
  readonly selectionChange = output<Question>();
  private readonly forms = inject(AssessmentTestFormService);
  private readonly injector = inject(Injector);
  private readonly heading = viewChild<ElementRef<HTMLElement>>('editorHeading');
  readonly vm = new QuestionWorkspaceViewModel(
    this.forms,
    this.form,
    this.requestedQuestion,
    (question) => {
      this.pane.set('editor');
      this.selectionChange.emit(question);
    },
    () =>
      afterNextRender(() => this.heading()?.nativeElement.focus(), { injector: this.injector })
  );

  selectQuestion(question: Question) {
    this.pane.set('editor');
    this.vm.select(question);
  }
  showInvalid(question: Question) {
    this.pane.set('editor');
    this.vm.showInvalid(question);
  }
  addChoice(question: Question) {
    this.forms.addChoice(question);
  }
  removeChoice(question: Question, index: number) {
    this.forms.removeChoice(question, index);
  }
}
