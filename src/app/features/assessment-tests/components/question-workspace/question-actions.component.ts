import { MatMenuModule } from '@angular/material/menu';
import { NgxButton } from '@tmdjr/ngx-workshop-design-system';
import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
@Component({
  selector: 'ngx-question-actions',
  imports: [
    NgxButton,
    MatMenuModule,
    MatButtonModule,
    MatIconModule,
    MatFormFieldModule,
    MatInputModule,
  ],
  template: `
    <div class="question-actions__question-actions">
      <button class="at__link" aria-label="Move question to position" (click)="openMove.emit()">
        <mat-icon>drag_indicator</mat-icon>Move
      </button>
      <button class="at__link" aria-label="Duplicate question" (click)="duplicate.emit()">
        <mat-icon>content_copy</mat-icon>Duplicate
      </button>
      <button mat-icon-button [matMenuTriggerFor]="actions" aria-label="More question actions">
        <mat-icon>more_horiz</mat-icon>
      </button>
      <mat-menu #actions="matMenu" class="ngx-design-system-overlay">
        <button mat-menu-item [disabled]="selectedIndex() === 0" (click)="move.emit(-1)">
          Move question up
        </button>
        <button
          mat-menu-item
          [disabled]="selectedIndex() === count() - 1"
          (click)="move.emit(1)"
        >
          Move question down
        </button>
        <button mat-menu-item [disabled]="count() === 1" (click)="remove.emit()">
          Remove question
        </button>
      </mat-menu>
    </div>
    @if (moveOpen()) {
      <div class="question-actions__move-controls">
        <mat-form-field appearance="outline"
          ><mat-label>Move to position</mat-label
          ><input
            matInput
            type="number"
            min="1"
            [max]="count()"
            [value]="moveTarget()"
            (input)="targetChange.emit(+$any($event.target).value)"
          /><mat-hint>1–{{ count() }}</mat-hint></mat-form-field
        ><button
          mat-flat-button
          ngxButton
          surface="outline"
          [disabled]="!validMove()"
          (click)="moveTo.emit()"
        >
          Move</button
        ><button mat-button ngxButton surface="glass" (click)="cancelMove.emit()">
          Cancel
        </button>
      </div>
    }
  `,
  styles: [
    `
      :host {
        --line: var(--ngx-color-border);
        --muted: var(--ngx-color-muted);
        display: contents;
        min-width: 0;
      }
      .question-actions__question-actions {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 0.75rem;
        flex-wrap: wrap;
      }
      mat-form-field {
        width: 100%;
        min-width: 0;
      }
      .question-actions__question-actions .at__link {
        color: var(--muted);
        font-size: 14px;
      }
      button:focus-visible {
        outline: 2px solid var(--ngx-color-primary);
        outline-offset: 2px;
      }
      .question-actions__move-controls {
        flex-basis: 100%;
        display: flex;
        gap: 0.5rem;
        align-items: baseline;
        flex-wrap: wrap;
        margin-bottom: 1rem;
      }
      .question-actions__move-controls mat-form-field {
        width: 140px;
      }
    `,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class QuestionActionsComponent {
  readonly selectedIndex = input.required<number>();
  readonly count = input.required<number>();
  readonly moveOpen = input.required<boolean>();
  readonly moveTarget = input.required<number>();
  readonly validMove = input.required<boolean>();
  readonly move = output<number>();
  readonly openMove = output<void>();
  readonly duplicate = output<void>();
  readonly remove = output<void>();
  readonly moveTo = output<void>();
  readonly targetChange = output<number>();
  readonly cancelMove = output<void>();
}
