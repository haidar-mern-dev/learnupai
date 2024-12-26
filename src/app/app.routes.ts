import { Routes } from '@angular/router';
import { LearningplanslistComponent } from './routes/learningplans/learningplanslist/learningplanslist.component';
import { GeneratelearningplanComponent } from './routes/learningplans/generatelearningplan/generatelearningplan.component';
import { SigninComponent } from './routes/account/signin/signin.component';
import { OrganisationsListComponent } from './routes/organisation/organisationslist/organisationslist.component';

export const routes: Routes = [
  {
    path: 'signin',
    component: SigninComponent,
  },
  {
    path: 'learning-plans',
    component: LearningplanslistComponent,
  },
  {
    path: 'generate-learning-plan',
    component: GeneratelearningplanComponent,
  },
  {
    path: 'organisations',
    component: OrganisationsListComponent,
  },
];
