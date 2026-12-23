import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';
import { MatIconModule } from '@angular/material/icon';
import { AssessmentCatalogViewModel } from './assessment-catalog.view-model';
@Component({
  selector: 'ngx-assessment-filters',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [MatIconModule],
  template: `@let data = vm();
    <header class="at__spread">
      <div>
        <p class="at__kicker">Publisher　 /　 Assessments</p>
        <h1>Assessment tests</h1>
      </div>
      <div class="at__row">
        @if (notice()) {
          <span role="status" class="at__chip at__success"
            ><mat-icon>check_circle</mat-icon>{{ notice() }}</span
          >
        }
        <button class="at__primary" (click)="create.emit()">
          <mat-icon>add</mat-icon>New assessment
        </button>
      </div>
    </header>
    <div class="catalog__filters" role="search" aria-label="Filter assessments">
      <label class="at__field"
        >Find an assessment
        <span
          ><mat-icon>search</mat-icon
          ><input
            #search
            class="at__input"
            type="search"
            placeholder="Search by name, subject or level"
            [value]="data.query()"
            (input)="queryChange.emit(search.value)"
        /></span>
      </label>
      <label class="at__field"
        >Subject
        <select class="at__input" #subject (change)="subjectChange.emit(subject.value)">
          <option value="ALL" [selected]="data.subjectFilter() === 'ALL'">All subjects</option>
          @for (s of data.subjects(); track s._id) {
            <option [value]="s._id" [selected]="data.subjectFilter() === s._id">
              {{ s.sectionTitle }}
            </option>
          }
        </select>
      </label>
      <label class="at__field"
        >Maximum level
        <select
          class="at__input"
          #level
          (change)="levelChange.emit(level.value ? +level.value : null)"
        >
          <option value="" [selected]="data.levelCap() === null">Any level</option>
          @for (l of data.levels(); track l) {
            <option [value]="l" [selected]="data.levelCap() === l">Level {{ l }}</option>
          }
        </select>
      </label>
      <label class="at__field"
        >Sort by
        <select class="at__input" #sort [value]="data.sort()" (change)="changeSort(sort.value)">
          <option value="updated">Recently updated</option>
          <option value="name">Name A–Z</option>
          <option value="level">Highest level</option>
        </select>
      </label>
      <button class="at__link" (click)="clear.emit()">
        <mat-icon>close</mat-icon>Clear filters
      </button>
    </div> `,
  styles: [
    `
      header {
        padding: 8px 0 38px;
      }
      h1 {
        margin-top: 10px;
        font-size: calc(clamp(36px, 4vw, 51px) * var(--heading-scale, 1));
      }
      header button {
        min-height: 52px;
        min-width: 210px;
      }
      .catalog__filters {
        display: grid;
        grid-template-columns: 2fr 1fr 0.86fr 1fr auto;
        align-items: end;
        gap: 18px;
        margin-bottom: 24px;
      }
      .catalog__filters span {
        position: relative;
      }
      .catalog__filters span mat-icon {
        position: absolute;
        top: 15px;
        left: 14px;
        color: var(--muted);
      }
      input.at__input {
        padding-left: 44px;
      }
      .catalog__filters button {
        height: 50px;
        color: var(--muted);
      }
      @media (max-width: 1180px) {
        .catalog__filters {
          grid-template-columns: repeat(4, minmax(0, 1fr));
        }
        .catalog__filters label:first-child {
          grid-column: 1/-1;
        }
      }
      @media (max-width: 940px) {
        .catalog__filters {
          grid-template-columns: 1fr 1fr;
        }
      }
      @media (max-width: 640px) {
        header {
          padding-bottom: 22px;
        }
        .catalog__filters {
          gap: 12px;
        }
        .catalog__filters select {
          padding-inline: 7px;
        }
      }
    `,
  ],
})
export class AssessmentTestListFiltersComponent {
  readonly vm = input.required<AssessmentCatalogViewModel>();
  readonly notice = input('');
  readonly create = output<void>();
  readonly clear = output<void>();
  readonly queryChange = output<string>();
  readonly subjectChange = output<string>();
  readonly levelChange = output<number | null>();
  readonly sortChange = output<'updated' | 'name' | 'level'>();
  changeSort(sort: string) {
    if (sort === 'updated' || sort === 'level' || sort === 'name') this.sortChange.emit(sort);
  }
}
