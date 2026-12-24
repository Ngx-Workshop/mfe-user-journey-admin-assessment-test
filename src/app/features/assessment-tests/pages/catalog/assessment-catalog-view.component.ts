import { AssessmentTestListFiltersComponent } from './assessment-test-list-filters.component';
import {
  ChangeDetectionStrategy,
  Component,
  input,
  output,
  signal,
  viewChild,
  ElementRef,
} from '@angular/core';
import { DatePipe } from '@angular/common';
import { MatIconModule } from '@angular/material/icon';
import { AdminAssessment } from '../../models/assessment-test';
import { AssessmentCatalogViewModel } from './assessment-catalog.view-model';
import { AssessmentTestListEmptyStateComponent } from './assessment-test-list-empty-state.component';
import { AssessmentInspectorComponent } from './assessment-inspector.component';
import { AssessmentPreviewComponent } from '../../components/assessment-preview.component';

@Component({
  selector: 'ngx-assessment-catalog-view',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    AssessmentTestListFiltersComponent,
    DatePipe,
    MatIconModule,
    AssessmentTestListEmptyStateComponent,
    AssessmentInspectorComponent,
    AssessmentPreviewComponent,
  ],
  template: `
    @let data = vm();
    @if (preview(); as test) {
      <ngx-assessment-preview [test]="test" (close)="preview.set(null)" />
    } @else {
      <main class="at__wrap">
        <ngx-assessment-filters
          [vm]="data"
          [notice]="notice()"
          (create)="create.emit()"
          (clear)="clear.emit()"
          (queryChange)="queryChange.emit($event)"
          (subjectChange)="subjectChange.emit($event)"
          (levelChange)="levelChange.emit($event)"
          (sortChange)="sortChange.emit($event)"
        />
        @if (data.error()) {
          <div role="alert" class="at__note at__spread">
            {{ data.error() }}<button class="at__link" (click)="refresh.emit()">Retry</button>
          </div>
        }
        @if (data.loading()) {
          <p role="status">Loading assessments…</p>
        }
        @if (data.tests().length) {
          @let total = data.filtered().length;
          <section class="catalog__grid" aria-label="Assessment catalog">
            <div class="at__card">
              <div class="at__spread catalog__bar">
                <div class="at__row">
                  <h2>Assessments</h2>
                  <span class="at__chip at__muted" role="status"
                    >{{ total }} {{ total === 1 ? 'test' : 'tests' }}</span
                  >
                </div>
                <button class="at__link" (click)="refresh.emit()" [disabled]="data.loading()">
                  <mat-icon>refresh</mat-icon>Refresh
                </button>
              </div>
              <div class="catalog__row catalog__head at__kicker" aria-hidden="true">
                <span>Name</span><span>Level</span><span>Questions</span><span>Updated</span>
              </div>
              @for (test of data.pagedTests(); track test._id) {
                <button
                  class="catalog__row"
                  [attr.aria-pressed]="data.selected()?._id === test._id"
                  (click)="choose(test)"
                >
                  <span
                    ><b>{{ test.name }}</b
                    ><small
                      >{{ data.subjectLabel(test) }}
                      @if (test.isEntryAssessment) { <strong> · Entry assessment</strong> }
                      @if (test.hasAttempts) {
                        <strong> · Read only</strong>
                      }
                    </small></span
                  >
                  <span><em>Level </em>{{ test.level }}</span
                  ><span>{{ test.testQuestions.length }}<em> questions</em></span>
                  <span>{{ test.lastUpdated | date: 'MMM d, y' }}</span
                  ><mat-icon>chevron_right</mat-icon>
                </button>
              } @empty {
                <div class="catalog__bar">
                  <p>No matching assessments</p>
                  <button class="at__link" (click)="clear.emit()">Clear filters</button>
                </div>
              }
              @if (total) {
                @let page = data.currentPage(); @let start = page * data.pageSize;
                <nav class="at__spread catalog__bar" aria-label="Assessment list pages">
                  <span
                    >{{ start + 1 }}–{{ start + data.pagedTests().length }} of
                    {{ total }} assessments</span
                  >
                  <div class="at__row">
                    <button
                      class="at__link"
                      aria-label="Previous page"
                      [disabled]="!page"
                      (click)="pageChange.emit(page - 1)"
                    >
                      <mat-icon>arrow_back</mat-icon>
                    </button>
                    {{ page + 1 }} / {{ data.pageCount() }}
                    <button
                      class="at__link"
                      aria-label="Next page"
                      [disabled]="page + 1 >= data.pageCount()"
                      (click)="pageChange.emit(page + 1)"
                    >
                      <mat-icon>arrow_forward</mat-icon>
                    </button>
                  </div>
                </nav>
              }
            </div>
            @if (data.selected(); as current) {
              <ngx-assessment-inspector
                class="at__card"
                [test]="current"
                [busy]="data.loading()"
                (preview)="preview.set(current)"
                (edit)="edit.emit(current)"
                (review)="review.emit(current)"
                (copy)="copy.emit(current)"
                (delete)="delete.emit(current)"
              />
            }
          </section>
        } @else if (!data.loading() && !data.error()) {
          <ngx-assessment-test-list-empty-state (create)="create.emit()" />
        }
      </main>
    }
  `,
  styles: [
    `
      .catalog__grid {
        display: grid;
        grid-template-columns: minmax(0, 832fr) minmax(365px, 496fr);
        gap: var(--gap);
      }
      .catalog__bar {
        padding: 15px 24px;
      }
      .catalog__bar h2 {
        font-size: calc(30px * var(--heading-scale, 1));
      }
      .catalog__bar .at__link {
        color: var(--muted);
        font-weight: 400;
      }
      .catalog__row small {
        color: var(--muted);
      }
      nav {
        font-size: 14px;
        color: var(--muted);
      }
      nav button {
        width: 40px;
      }
      .catalog__row {
        display: grid;
        width: 100%;
        grid-template-columns: minmax(0, 1fr) 11.5% 14.5% 16% 20px;
        gap: 4px;
        min-height: 75px;
        text-align: left;
        align-items: center;
        border-bottom: var(--rule);
        padding: 9px 24px;
        font-size: 14px;
        color: var(--muted);
      }
      .catalog__row b {
        font: 600 15px/1.35 var(--ngx-font-body);
        color: var(--ink);
      }
      small {
        display: block;
        font-size: 13px;
      }
      strong {
        color: var(--ngx-color-warning);
      }
      .catalog__row em {
        position: absolute;
        clip-path: inset(50%);
        width: 1px;
        height: 1px;
        overflow: hidden;
      }
      .catalog__row:hover,
      .catalog__head,
      .catalog__row[aria-pressed='true'] {
        background: var(--soft);
      }
      .catalog__row[aria-pressed='true'] {
        box-shadow: inset 4px 0 var(--link);
        color: var(--link);
      }
      .catalog__row[aria-pressed='true'] b {
        color: inherit;
      }
      .catalog__head.at__kicker {
        min-height: 44px;
        font-size: 12px;
        color: var(--muted);
      }
      @media (max-width: 1180px) {
        .catalog__row {
          padding-inline: 16px;
          grid-template-columns: minmax(0, 1fr) 56px 84px 96px 20px;
        }
      }
      @media (max-width: 940px) {
        .catalog__grid {
          grid-template-columns: 1fr;
        }
      }
      @media (max-width: 640px) {
        .catalog__head {
          display: none;
        }
        .catalog__row {
          grid-template-columns: auto auto 1fr 20px;
          font-size: 13px;
          gap: 10px;
        }
        .catalog__row span:first-child {
          grid-column: 1/-1;
        }
        .catalog__row em {
          position: static;
          clip-path: none;
          font-style: normal;
        }
        .catalog__bar {
          padding: 14px;
        }
      }
    `,
  ],
})
export class AssessmentCatalogViewComponent {
  readonly vm = input.required<AssessmentCatalogViewModel>();
  readonly notice = input('');
  readonly queryChange = output<string>();
  readonly subjectChange = output<string>();
  readonly levelChange = output<number | null>();
  readonly sortChange = output<'name' | 'level' | 'updated'>();
  readonly pageChange = output<number>();
  readonly clear = output<void>();
  readonly refresh = output<void>();
  readonly create = output<void>();
  readonly edit = output<AdminAssessment>();
  readonly review = output<AdminAssessment>();
  readonly copy = output<AdminAssessment>();
  readonly delete = output<AdminAssessment>();
  private readonly inspector = viewChild(AssessmentInspectorComponent, {
    read: ElementRef<HTMLElement>,
  });
  readonly preview = signal<AdminAssessment | null>(null);
  choose(test: AdminAssessment) {
    this.vm().selectedId.set(test._id);
    if (matchMedia('(max-width:940px)').matches) this.inspector()?.nativeElement.focus();
  }
}
