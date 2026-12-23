import { Route } from '@angular/router';
import App from './app';
import { AssessmentTestListComponent } from './features/assessment-tests/pages/catalog/assessment-test-list.component';
import { AssessmentTestWizardComponent } from './features/assessment-tests/pages/wizard/assessment-test-wizard.component';

export const Routes: Route[] = [
  {
    path: '',
    component: App,
    children: [
      { path: '', component: AssessmentTestListComponent },
      {
        path: 'tests/new',
        component: AssessmentTestWizardComponent,
        canDeactivate: [(component: AssessmentTestWizardComponent) => component.canLeave()],
      },
      {
        path: 'tests/:copyId/copy',
        component: AssessmentTestWizardComponent,
        canDeactivate: [(component: AssessmentTestWizardComponent) => component.canLeave()],
      },
      {
        path: 'tests/:id',
        component: AssessmentTestWizardComponent,
        canDeactivate: [(component: AssessmentTestWizardComponent) => component.canLeave()],
      },
    ],
  },
  { path: '**', redirectTo: '' },
];
