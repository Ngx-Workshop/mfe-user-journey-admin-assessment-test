import { ChangeDetectionStrategy, Component, DestroyRef, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { ActivatedRoute, Router } from '@angular/router';
import type { AdminAssessment } from '../../models/assessment-test';
import { AssessmentCatalogStore } from '../../state/assessment-catalog.store';
import { AssessmentCatalogViewModel } from './assessment-catalog.view-model';
import { AssessmentCatalogViewComponent } from './assessment-catalog-view.component';

@Component({
  selector: 'ngx-assessment-test-list',
  imports: [AssessmentCatalogViewComponent, MatSnackBarModule],
  template: `
    <ngx-assessment-catalog-view
      [vm]="vm"
      [notice]="notice()"
      (review)="openEdit($event, 2)"
      (copy)="copy($event)"
      (queryChange)="vm.query.set($event); vm.pageIndex.set(0)"
      (subjectChange)="vm.subjectFilter.set($event); vm.pageIndex.set(0)"
      (levelChange)="vm.onLevelCapChange($event)"
      (sortChange)="vm.sort.set($event); vm.pageIndex.set(0)"
      (pageChange)="vm.pageIndex.set($event)"
      (clear)="vm.clearFilters()"
      (refresh)="reload()"
      (create)="openCreate()"
      (edit)="openEdit($event)"
      (delete)="confirmDelete($event)"
    />
  `,
  styles: [
    `
      :host {
        display: block;
      }
    `,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AssessmentTestListComponent {
  private readonly store = inject(AssessmentCatalogStore);
  private readonly snack = inject(MatSnackBar);
  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);
  private readonly destroyRef = inject(DestroyRef);
  readonly vm = new AssessmentCatalogViewModel(this.store);

  private readonly result = this.router.currentNavigation?.()?.extras.state;
  readonly notice = signal<string>(this.result?.['assessmentMessage'] ?? '');
  constructor() {
    this.vm.selectedId.set(this.result?.['assessmentId'] ?? null);
    if (this.notice()) {
      const timeout = setTimeout(() => this.notice.set(''), 5000);
      this.destroyRef.onDestroy(() => clearTimeout(timeout));
    }
    this.reload();
  }

  reload() {
    this.store.reload$().pipe(takeUntilDestroyed(this.destroyRef)).subscribe();
  }

  openCreate() {
    this.router.navigate(['tests', 'new'], {
      relativeTo: this.route,
    });
  }

  copy(test: AdminAssessment) {
    this.router.navigate(['tests', test._id, 'copy'], { relativeTo: this.route });
  }
  openEdit(test: AdminAssessment, step = 1) {
    if (test.hasAttempts) return;
    this.router.navigate(['tests', test._id], {
      queryParams: { step },
      relativeTo: this.route,
    });
  }

  confirmDelete(test: AdminAssessment) {
    if (test.hasAttempts || this.store.loading() || !confirm(`Delete "${test.name}"?`)) return;
    this.store
      .delete$(test._id)
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe(() => this.snack.open('Test deleted', undefined, { duration: 2000 }));
  }
}
