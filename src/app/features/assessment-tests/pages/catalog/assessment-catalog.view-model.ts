import { computed, signal } from '@angular/core';
import type { AdminAssessment } from '../../models/assessment-test';
import { AssessmentCatalogStore } from '../../state/assessment-catalog.store';

/** Local filters and derived rows; each mounted catalog gets its own view model. */
export class AssessmentCatalogViewModel {
  readonly tests;
  readonly loading;
  readonly error;
  constructor(store: AssessmentCatalogStore) {
    this.tests = store.tests;
    this.loading = store.loading;
    this.error = store.error;
  }
  subjectLabel(test: AdminAssessment): string {
    const name = test.sectionTitle || test.subject || '';
    if (/^rxjs$/i.test(name)) return 'RxJS';
    return name.charAt(0).toUpperCase() + name.slice(1);
  }

  readonly subjects = computed(() =>
    [
      ...new Map(
        this.tests().map((test) => [
          test.subject,
          {
            _id: test.subject,
            sectionTitle: this.subjectLabel(test),
          },
        ])
      ).values(),
    ].sort((a, b) => a.sectionTitle.localeCompare(b.sectionTitle))
  );
  readonly query = signal('');
  readonly subjectFilter = signal<AdminAssessment['subject'] | 'ALL'>('ALL');
  readonly levelCap = signal<number | null>(null);
  readonly sort = signal<'updated' | 'name' | 'level'>('updated');
  readonly filtered = computed(() => {
    const q = this.query().toLowerCase().trim();
    const subject = this.subjectFilter();
    const levelCap = this.levelCap();

    let rows = this.tests();

    if (subject !== 'ALL') {
      rows = rows.filter((t) => t.subject === subject);
    }

    if (levelCap !== null) {
      rows = rows.filter((t) => t.level <= levelCap);
    }

    if (q) {
      rows = rows.filter((t) => {
        const haystack = [t.name, t.sectionTitle || t.subject, String(t.level)].join(' ');
        return haystack.toLowerCase().includes(q);
      });
    }

    return this.sortRows(rows);
  });

  readonly pageSize = 7;
  readonly selectedId = signal<string | null>(null);
  readonly selected = computed<AdminAssessment | undefined>(
    () => this.pagedTests().find((t) => t._id === this.selectedId()) ?? this.pagedTests()[0]
  );
  readonly pageCount = computed(() => Math.ceil(this.filtered().length / this.pageSize));
  readonly pageIndex = signal(0);
  readonly currentPage = computed(() =>
    Math.min(this.pageIndex(), Math.max(0, this.pageCount() - 1))
  );
  readonly pagedTests = computed(() =>
    this.filtered().slice(
      this.currentPage() * this.pageSize,
      this.currentPage() * this.pageSize + this.pageSize
    )
  );
  readonly levels = computed(() =>
    [...new Set(this.tests().map((test) => test.level))].sort((a, b) => a - b)
  );
  readonly hasFilters = computed(
    () => !!this.query().trim() || this.subjectFilter() !== 'ALL' || this.levelCap() !== null
  );

  onLevelCapChange(value: number | null) {
    this.pageIndex.set(0);
    if (value === null) {
      this.levelCap.set(null);
      return;
    }
    if (!Number.isNaN(value) && value > 0) {
      this.levelCap.set(value);
    }
  }

  clearFilters() {
    this.pageIndex.set(0);
    this.query.set('');
    this.subjectFilter.set('ALL');
    this.levelCap.set(null);
    this.sort.set('updated');
  }

  private sortRows(rows: readonly AdminAssessment[]): AdminAssessment[] {
    const order = this.sort();

    if (order === 'name') {
      return [...rows].sort((a, b) => a.name.localeCompare(b.name));
    }

    if (order === 'level') {
      return [...rows].sort((a, b) => b.level - a.level);
    }

    return [...rows].sort(
      (a, b) => new Date(b.lastUpdated).getTime() - new Date(a.lastUpdated).getTime()
    );
  }
}
