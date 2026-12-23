import { CdkDropList, CdkDrag, CdkDragHandle } from '@angular/cdk/drag-drop';
import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';
import { MatIconModule } from '@angular/material/icon';
import { Question, QuestionWorkspaceViewModel } from './question-workspace.view-model';
@Component({
  selector: 'ngx-question-outline',
  imports: [MatIconModule, CdkDropList, CdkDrag, CdkDragHandle],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    @let data = vm();@let count = data.questions().length;@let ready = data.completeCount();
    <header>
      <div class="at__spread">
        <h2>Questions</h2>
        <span class="at__chip" [class.at__success]="ready === count"
          >{{ ready }} of {{ count }} ready</span
        >
      </div>
      <progress
        aria-label="Questions ready for review"
        [value]="ready"
        [max]="count"
      ></progress>
      <label
        ><mat-icon>search</mat-icon
        ><input
          class="at__input"
          type="search"
          placeholder="Find a question"
          aria-label="Find a question"
          #search
          [value]="data.search()"
          (input)="searchChange.emit(search.value)"
      /></label>
      <div class="at__row">
        <button
          [attr.aria-pressed]="!data.incompleteOnly()"
          (click)="incompleteChange.emit(false)"
        >
          All {{ count }}
        </button>
        <button
          [attr.aria-pressed]="data.incompleteOnly()"
          (click)="incompleteChange.emit(true)"
        >
          Incomplete {{ count - ready }}
        </button>
      </div>
    </header>
    <nav
      aria-label="Select a question"
      cdkDropList
      (cdkDropListDropped)="
        reorder.emit({ from: $event.previousIndex, to: $event.currentIndex })
      "
    >
      @for (item of data.visible(); track item.question) {
        @let n = item.index + 1;
        @let label = item.question.controls.question.value || 'Untitled question';
        <button
          cdkDrag
          cdkDragPreviewContainer="parent"
          [cdkDragDisabled]="!!data.search() || data.incompleteOnly()"
          class="question-outline__question-link"
          [attr.aria-current]="item.question === data.selected()"
          [attr.aria-label]="
            'Question ' + n + ': ' + label + (item.question.valid ? ', ready' : ', incomplete')
          "
          (click)="questionSelect.emit(item.question)"
        >
          <mat-icon cdkDragHandle>drag_indicator</mat-icon
          ><span class="at__kicker">{{ n < 10 ? '0' : '' }}{{ n }}</span
          ><span>{{ label }}</span>
          <mat-icon [class.at__success]="item.question.valid">{{
            item.question.valid ? 'check_circle' : 'error_outline'
          }}</mat-icon>
        </button>
      } @empty {
        <p>No matching questions</p>
        <button class="at__link" (click)="clear.emit()">Clear filters</button>
      }
    </nav>
    @if (data.pageCount() > 1) {
      <div class="at__spread">
        <button
          class="at__link"
          aria-label="Previous questions"
          [disabled]="!data.currentPage()"
          (click)="pageChange.emit(data.currentPage() - 1)"
        >
          <mat-icon>arrow_back</mat-icon>
        </button>
        {{ data.currentPage() + 1 }} / {{ data.pageCount() }}
        <button
          class="at__link"
          aria-label="Next questions"
          [disabled]="data.currentPage() + 1 === data.pageCount()"
          (click)="pageChange.emit(data.currentPage() + 1)"
        >
          <mat-icon>arrow_forward</mat-icon>
        </button>
      </div>
    }
    <footer>
      <button class="at__outline" (click)="add.emit()">
        <mat-icon>add</mat-icon>Add question
      </button>
    </footer>
  `,
  styles: [
    `
      :host {
        display: flex;
        flex-direction: column;
        min-width: 0;
      }
      header {
        display: grid;
        gap: 14px;
        padding: 20px;
        border-bottom: var(--rule);
      }
      h2 {
        font-size: calc(30px * var(--heading-scale, 1));
      }
      progress {
        width: 100%;
        height: 10px;
        accent-color: var(--positive);
      }
      label {
        position: relative;
      }
      label mat-icon {
        position: absolute;
        top: 14px;
        left: 12px;
      }
      input.at__input {
        padding-left: 42px;
      }
      [aria-pressed] {
        font: var(--ngx-font-label);
        padding: 6px 10px;
        border-radius: var(--ngx-radius);
      }
      [aria-pressed='true'],
      .question-outline__question-link:hover,
      [aria-current='true'] {
        background: var(--soft);
        color: var(--link);
      }
      nav {
        padding: 12px;
        overflow: auto;
        max-height: 55vh;
      }
      .question-outline__question-link {
        width: 100%;
        display: grid;
        grid-template-columns: 18px 22px 1fr 20px;
        align-items: center;
        gap: 10px;
        padding: 16px 12px;
        border: 1px solid transparent;
        border-radius: var(--ngx-radius);
        text-align: left;
        font: var(--ngx-font-label);
        font-size: 14px;
        min-height: 72px;
        margin-bottom: 6px;
      }
      .question-outline__question-link[aria-current='true'] {
        border-color: var(--link);
      }
      [cdkDragHandle] {
        cursor: grab;
      }
      .cdk-drag-disabled [cdkDragHandle] {
        cursor: default;
        opacity: 0.4;
      }
      .cdk-drag-placeholder {
        opacity: 0.3;
      }
      .cdk-drag-preview {
        background: var(--soft);
        color: var(--link);
      }
      nav span:nth-child(3) {
        display: -webkit-box;
        -webkit-line-clamp: 4;
        -webkit-box-orient: vertical;
        overflow: hidden;
      }
      mat-icon:not(.at__success) {
        color: var(--muted);
      }
      :host > .at__spread {
        padding: 0 20px;
      }
      footer {
        padding: 20px;
        border-top: var(--rule);
        margin-top: auto;
      }
      footer button {
        width: 100%;
      }
    `,
  ],
})
export class QuestionOutlineComponent {
  readonly reorder = output<{ from: number; to: number }>();
  readonly vm = input.required<QuestionWorkspaceViewModel>();
  readonly searchChange = output<string>();
  readonly incompleteChange = output<boolean>();
  readonly questionSelect = output<Question>();
  readonly clear = output<void>();
  readonly pageChange = output<number>();
  readonly add = output<void>();
}
