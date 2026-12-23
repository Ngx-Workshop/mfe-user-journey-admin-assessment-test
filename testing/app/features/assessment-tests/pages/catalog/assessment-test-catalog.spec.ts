import { TestBed } from '@angular/core/testing';
import { ActivatedRoute, Router } from '@angular/router';
import { MatSnackBar } from '@angular/material/snack-bar';
import { of } from 'rxjs';
import { AssessmentTestsApiService } from '../../../../../../src/app/features/assessment-tests/api/assessment-tests-api.service';
import { AssessmentTestListComponent } from '../../../../../../src/app/features/assessment-tests/pages/catalog/assessment-test-list.component';

import { AssessmentTestDto } from '@tmdjr/service-nestjs-assessment-test-contracts';

const rows = Array.from(
  { length: 25 },
  (_, i) =>
    ({
      _id: String(i),
      __v: 0,
      name: `Assessment ${String(i).padStart(2, '0')}`,
      subject: i % 2 ? 'ANGULAR' : 'RXJS',
      sectionTitle: i % 2 ? 'Angular' : 'RxJS',
      level: i + 1,
      lastUpdated: '2026-10-01T00:00:00Z',
      testQuestions: Array.from({ length: 50 }, (_, q) => ({
        question: `Question ${q}`,
        choices: [],
        answer: '',
        correctResponse: '',
        incorrectResponse: '',
      })),
    }) as AssessmentTestDto
);

describe('assessment catalog', () => {
  beforeEach(() =>
    TestBed.configureTestingModule({
      providers: [
        {
          provide: AssessmentTestsApiService,
          useValue: { list$: jasmine.createSpy().and.returnValue(of(rows)) },
        },
        { provide: Router, useValue: { navigate: jasmine.createSpy() } },
        { provide: ActivatedRoute, useValue: {} },
        { provide: MatSnackBar, useValue: { open: jasmine.createSpy() } },
      ],
    })
  );
  it('capitalizes catalog labels while leaving the service subject key intact', () => {
    const component = TestBed.runInInjectionContext(() => new AssessmentTestListComponent());
    const row = { ...rows[1], sectionTitle: 'angular' };
    expect(component.vm.subjectLabel(row)).toBe('Angular');
    expect(component.vm.subjectLabel(rows[0])).toBe('RxJS');
    expect(row.subject).toBe('ANGULAR');
  });
  it('bounds rows and clamps the final page after refreshed data shrinks', () => {
    const component = TestBed.runInInjectionContext(() => new AssessmentTestListComponent());
    expect(component.vm.pagedTests().length).toBe(7);
    component.vm.pageIndex.set(3);
    expect(component.vm.pagedTests().length).toBe(4);
    (TestBed.inject(AssessmentTestsApiService).list$ as jasmine.Spy).and.returnValue(
      of(rows.slice(0, 11))
    );
    component.reload();
    expect(component.vm.currentPage()).toBe(1);
    expect(component.vm.pagedTests().length).toBe(4);
  });
  it('combines filters, resets pages and recovers from zero results', () => {
    const fixture = TestBed.createComponent(AssessmentTestListComponent);
    fixture.detectChanges();
    const component = fixture.componentInstance;
    component.vm.pageIndex.set(3);
    const search: HTMLInputElement = fixture.nativeElement.querySelector('input');
    search.value = 'Assessment 0';
    search.dispatchEvent(new Event('input'));
    fixture.detectChanges();
    expect(component.vm.pageIndex()).toBe(0);
    component.vm.subjectFilter.set('ANGULAR');
    component.vm.onLevelCapChange(5);
    expect(component.vm.filtered().map((row) => row._id)).toEqual(['1', '3']);
    component.vm.query.set('missing');
    fixture.detectChanges();
    expect(fixture.nativeElement.textContent).toContain('No matching assessments');
    component.vm.clearFilters();
    expect(component.vm.filtered().length).toBe(25);
  });
  it('shows every prompt for the selected row and switches to read-only actions', () => {
    const fixture = TestBed.createComponent(AssessmentTestListComponent);
    fixture.detectChanges();
    const host: HTMLElement = fixture.nativeElement;
    expect(host.querySelectorAll('details').length).toBe(50);
    expect(host.textContent).toContain('Question 49');
    fixture.componentInstance.vm.selectedId.set('1');
    fixture.detectChanges();
    const edit = Array.from(host.querySelectorAll('button')).find((b) =>
      b.textContent?.includes('Edit questions')
    );
    edit?.click();
    expect(TestBed.inject(Router).navigate).toHaveBeenCalledWith(
      ['tests', '1'],
      jasmine.objectContaining({ queryParams: { step: 1 } })
    );
    (TestBed.inject(AssessmentTestsApiService).list$ as jasmine.Spy).and.returnValue(
      of([{ ...rows[1], hasAttempts: true }])
    );
    fixture.componentInstance.reload();
    fixture.detectChanges();
    expect(host.textContent).toContain('Make a copy');
    expect(host.textContent).not.toContain('Edit questions');
    expect(host.textContent).not.toContain('Delete assessment');
  });
});
