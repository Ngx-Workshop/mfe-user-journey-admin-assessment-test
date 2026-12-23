import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  HostListener,
  signal,
  ElementRef,
  inject,
  effect,
  viewChild,
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { AssessmentPreviewComponent } from '../../components/assessment-preview.component';
import { AssessmentTestPayload } from '../../models/assessment-test';
import { MatProgressBarModule } from '@angular/material/progress-bar';

import { ActivatedRoute, Router } from '@angular/router';
import { distinctUntilChanged, map, startWith, Subject, switchMap, tap } from 'rxjs';
import { AssessmentWizardHeadingComponent } from './assessment-wizard-heading.component';

import { QuestionWorkspaceComponent } from '../../components/question-workspace/question-workspace.component';
import { AssessmentBasicsComponent } from './assessment-basics.component';
import { AssessmentReviewComponent } from './assessment-review.component';
import { AssessmentWizardViewModel } from './assessment-wizard.view-model';
import { AssessmentTestFormService } from '../../forms/assessment-test-form.service';
import { AssessmentSubjectsStore } from '../../state/assessment-subjects.store';
import { AssessmentEditorStore } from '../../state/assessment-editor.store';

@Component({
  selector: 'ngx-assessment-test-wizard',
  imports: [
    AssessmentPreviewComponent,
    AssessmentWizardHeadingComponent,

    QuestionWorkspaceComponent,
    AssessmentBasicsComponent,
    AssessmentReviewComponent,

    MatProgressBarModule,
  ],
  template: ` @if (preview(); as data) {
      <ngx-assessment-preview
        [test]="data"
        [returnLabel]="locked() ? 'Back to assessment' : 'Back to review'"
        (close)="preview.set(null)"
      />
    } @else {
      @if (!locked()) {
        <ngx-assessment-wizard-heading
          [name]="form.controls.name.value"
          [dirty]="form.dirty"
          [mode]="mode()"
          [copy]="copy()"
          [busy]="loading() || saving() || loadFailed()"
          [step]="vm.step()"
          (leave)="goBack()"
          (changeStep)="vm.setStep($event)"
        />
      }
      <main class="at__wrap">
        @if (loading()) {
          <mat-progress-bar mode="indeterminate" />
        } @else if (loadFailed()) {
          <div class="at__note" role="alert">
            {{ error() }}<button class="at__link" (click)="retry()">Retry loading</button>
          </div>
        } @else if (locked()) {
          <section class="at__card wizard__locked">
            <button class="at__link" (click)="goBack()">← Assessments</button>
            <h1>{{ form.controls.name.value }}</h1>
            <p class="at__note">
              A learner has started this test. It can no longer be edited or deleted.
            </p>
            <div class="at__row">
              <button class="at__primary" (click)="openCopy()">Make a copy</button>
              <button class="at__outline" (click)="startPreview()">Learner preview</button>
            </div>
          </section>
        } @else {
          <div [attr.inert]="saving() ? '' : null" [attr.aria-busy]="saving()">
            @switch (vm.step()) {
              @case (0) {
                <ngx-assessment-basics
                  [form]="form"
                  [editing]="mode() === 'edit'"
                  [copy]="copy()"
                  [subjects]="subjects.sections()"
                  [loading]="subjects.loading()"
                  [error]="subjects.error()"
                  (retry)="reloadSubjects()"
                  (cancel)="goBack()"
                  (next)="vm.nextStep()"
                />
              }
              @case (1) {
                <ngx-question-workspace
                  [form]="form"
                  [requestedQuestion]="vm.requestedQuestion()"
                  (selectionChange)="vm.requestedQuestion.set($event)"
                  (back)="vm.prevStep()"
                  (review)="vm.nextStep()"
                />
              }
              @case (2) {
                <ngx-assessment-review
                  [details]="vm.reviewDetails()"
                  [total]="vm.questionControls().length"
                  [questions]="vm.reviewQuestions()"
                  [reviewPage]="vm.reviewPage()"
                  [pageCount]="vm.reviewPageCount()"
                  (pageChange)="vm.reviewPage.set($event)"
                  (edit)="vm.editQuestion($event)"
                  [editing]="mode() === 'edit'"
                  [copy]="copy()"
                  [saving]="saving()"
                  [error]="error()"
                  (preview)="startPreview()"
                  (back)="vm.prevStep()"
                  (save)="submit()"
                  (saveCopy)="convertToCopy()"
                />
              }
            }
          </div>
        }
      </main>
    }
    <dialog
      #discard
      (cancel)="resolveLeave(false)"
      aria-labelledby="leave-title"
      class="at__card"
    >
      <p class="at__kicker">Assessment tests　 /　 Unsaved changes</p>
      <h2 id="leave-title">Discard your changes?</h2>
      <p>
        Your edits to “{{ form.controls.name.value || 'New assessment' }}” haven’t been saved.
        Leaving now will discard them.
      </p>
      <div class="at__spread at__footer">
        <button class="at__link" autofocus (click)="resolveLeave(false)">Keep editing</button>
        <button class="at__outline" (click)="resolveLeave(true)">Discard changes</button>
      </div>
    </dialog>`,
  styles: [
    `
      dialog,
      .wizard__locked {
        max-width: min(604px, 94vw);
        padding: var(--pad);
        color: var(--ink);
        margin: auto;
      }
      dialog > * + *,
      .wizard__locked > * + * {
        margin-top: 22px;
      }
      dialog::backdrop {
        background: rgb(10 20 44 / 45%);
      }
      dialog .at__outline {
        color: var(--danger);
      }
    `,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AssessmentTestWizardComponent {
  readonly subjects = inject(AssessmentSubjectsStore);
  private readonly store = inject(AssessmentEditorStore);
  private readonly forms = inject(AssessmentTestFormService);
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);

  private readonly destroyRef = inject(DestroyRef);
  private readonly workspace = viewChild(QuestionWorkspaceComponent);
  private readonly retryLoad = new Subject<void>();
  readonly copy = signal(false);
  readonly locked = this.store.locked;
  readonly preview = signal<AssessmentTestPayload | null>(null);
  readonly discard = viewChild<ElementRef<HTMLDialogElement>>('discard');
  private decision?: (leave: boolean) => void;
  startPreview() {
    this.preview.set(this.forms.toPayload(this.form));
  }
  openCopy() {
    this.router.navigate(['tests', this.store.testId(), 'copy'], {
      relativeTo: this.route.parent,
    });
  }
  convertToCopy() {
    this.store.detach();
    this.copy.set(true);
    this.form.controls.name.setValue(this.copyName(this.form.controls.name.value));
    this.form.markAsDirty();
    this.vm.setStep(0);
  }
  private copyName(name: string) {
    return name.slice(0, 153).trimEnd() + ' · Copy';
  }

  readonly vm = new AssessmentWizardViewModel(this.forms, this.store, (question) =>
    this.workspace()?.showInvalid(question)
  );
  readonly loading = this.store.loading;
  readonly saving = this.store.saving;
  readonly error = this.store.error;
  readonly loadFailed = this.store.loadFailed;
  readonly mode = this.store.mode;
  get form() {
    return this.vm.form;
  }

  constructor() {
    this.reloadSubjects();
    effect(() => {
      const section = this.subjects
        .sections()
        .find((section) => section._id === this.form.controls.subject.value);
      if (section) this.form.controls.sectionTitle.setValue(section.sectionTitle);
    });
    this.route.paramMap
      .pipe(
        map((params) => ({
          id: params.get('id') ?? params.get('copyId'),
          copy: params.has('copyId'),
        })),
        distinctUntilChanged((a, b) => a.id === b.id && a.copy === b.copy),
        switchMap(({ id, copy }) =>
          this.retryLoad.pipe(
            startWith(undefined),
            tap(() => {
              this.preview.set(null);
              this.copy.set(copy);
              this.vm.reset();
            }),
            switchMap(() => this.store.open$(id, copy))
          )
        ),
        takeUntilDestroyed(this.destroyRef)
      )
      .subscribe((test) => {
        this.vm.form = this.forms.createForm(test ?? undefined);
        if (!test) return;
        if (this.copy()) this.form.controls.name.setValue(this.copyName(test.name));
        else if (!this.locked()) {
          const step = this.route.snapshot?.queryParamMap.get('step');
          if (step === '1' || step === '2') this.vm.setStep(Number(step));
        }
      });
  }

  reloadSubjects() {
    this.subjects.reload$().pipe(takeUntilDestroyed(this.destroyRef)).subscribe();
  }

  @HostListener('window:beforeunload', ['$event'])
  beforeUnload(event: BeforeUnloadEvent) {
    if (this.form.dirty || this.saving()) {
      event.preventDefault();
      event.returnValue = '';
    }
  }
  canLeave(): boolean | Promise<boolean> {
    if (this.saving()) return false;
    if (!this.form.dirty) return true;
    const dialog = this.discard()?.nativeElement;
    if (!dialog?.showModal) return confirm('Discard your unsaved assessment changes?');
    if (this.decision) return false;
    return new Promise((resolve) => {
      this.decision = resolve;
      dialog.showModal();
    });
  }
  resolveLeave(leave: boolean) {
    this.discard()?.nativeElement.close();
    this.decision?.(leave);
    this.decision = undefined;
  }
  retry() {
    if (this.loadFailed()) this.retryLoad.next();
  }
  goBack() {
    this.router.navigate(['.'], { relativeTo: this.route.parent });
  }
  submit() {
    if (this.locked() || this.saving() || this.loading() || this.loadFailed()) return;
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      this.vm.setStep(2);
      return;
    }
    this.store
      .save$(this.forms.toPayload(this.form))
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe((saved) => {
        this.form.markAsPristine();
        this.router.navigate(['.'], {
          relativeTo: this.route.parent,
          state: {
            assessmentId: saved._id,
            assessmentMessage: this.copy()
              ? 'Copy saved'
              : this.mode() === 'edit'
                ? 'Changes saved'
                : 'Assessment created',
          },
        });
      });
  }
}
