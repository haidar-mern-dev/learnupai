import { Routes } from '@angular/router';
import { LearningplanslistComponent } from './routes/learningplans/learningplanslist/learningplanslist.component';
import { GeneratelearningplanComponent } from './routes/learningplans/generatelearningplan/generatelearningplan.component';
import { SigninComponent } from './routes/account/signin/signin.component';
import { OrganisationsListComponent } from './routes/organisations/organisationslist/organisationslist.component';
import { OrganisationsComponent } from './routes/organisations/organisations.component';
import { OrgdashboardComponent } from './routes/organisations/orgdashboard/orgdashboard.component';
import { UserslistComponent } from './routes/organisations/userslist/userslist.component';
import { LearningPlanContentComponent } from './routes/learningplans/learning-plan-content/learning-plan-content.component';
import { TeamslistComponent } from './routes/organisations/teamslist/teamslist.component';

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
    path: 'learning-plans/:id',
    component: LearningPlanContentComponent
  },
  {
    path: 'generate-learning-plan',
    component: GeneratelearningplanComponent,
  },
  {
    path: 'manage-organisation',
    component: OrganisationsComponent,
    children: [
      {
        path: 'dashboard',
        component: OrgdashboardComponent,
      },
      {
        path: 'list',
        component: OrganisationsListComponent,
      },
      {
        path: 'users',
        component: UserslistComponent,
      },
      {
        path: 'teams',
        component: TeamslistComponent,
      },
    ],
  },
];
