import { Routes } from '@angular/router';
import { LearningplanslistComponent } from './routes/learningplans/learningplanslist/learningplanslist.component';
import { GeneratelearningplanComponent } from './routes/learningplans/generatelearningplan/generatelearningplan.component';
import { SigninComponent } from './routes/account/signin/signin.component';
import { OrganisationsListComponent } from './routes/organisations/organisationslist/organisationslist.component';
import { OrganisationsComponent } from './routes/organisations/organisations.component';
import { UserslistComponent } from './routes/organisations/userslist/userslist.component';
import { LearningPlanContentComponent } from './routes/learningplans/learning-plan-content/learning-plan-content.component';
import { TeamslistComponent } from './routes/organisations/teamslist/teamslist.component';
import { LearningplansComponent } from './routes/learningplans/learningplans.component';
import { InboxComponent } from './routes/inbox/inbox.component';
import { LibraryComponent } from './routes/library/library.component';
import { UseronboardComponent } from './routes/account/useronboard/useronboard.component';
import { ForgotpasswordComponent } from './routes/account/forgotpassword/forgotpassword.component';
import { RequestpasswordresetComponent } from './routes/account/requestpasswordreset/requestpasswordreset.component';
import { ListbookComponent } from './shared/components/listbook/listbook.component';
import { ExtractionComponent } from './routes/extraction/extraction.component';
import { guestGuard } from './shared/guards/guest.guard';
import { ListbookdetailsComponent } from './shared/components/listbookdetails/listbookdetails.component';
import { ContactusComponent } from './routes/contactus/contactus.component';
import { HomeComponent } from './routes/home/home.component';
import { KnowAllComponent } from './routes/know-all/know-all.component';
import { UseCasesComponent } from './routes/use-cases/use-cases.component';
import { LayoutComponent } from './layout/layout.component';
import { DashboardComponent } from './routes/dashboard/dashboard.component';
import { EmployeeAnalyticsComponent } from './routes/employee-analytics/employee-analytics.component';
import { FeedbackAnalyticsComponent } from './routes/feedback-analytics/feedback-analytics.component';
import { ReportListComponent } from './routes/report-list/report-list.component';
import { LearningPlanAnalyticsComponent } from './routes/learning-plan-analytics/learning-plan-analytics.component';
import { SsovalidateComponent } from './routes/account/ssovalidate/ssovalidate.component';

export const routes: Routes = [
  {
    path: '',
    component: HomeComponent,
    canActivate: [guestGuard],
  },
  {
    path: 'dashboard',
    component: LayoutComponent,
    children: [
      {
        path: '',
        component: DashboardComponent,
      },
      {
        path: 'employee',
        component: EmployeeAnalyticsComponent,
      },
      {
        path: 'feedback',
        component: FeedbackAnalyticsComponent,
      },
      {
        path: 'reports',
        component: ReportListComponent,
      },
      {
        path: 'learning',
        component: LearningPlanAnalyticsComponent,
      },
    ],
  },

  {
    path: 'know-all',
    component: KnowAllComponent,
  },
  {
    path: 'use-case/:id',
    component: UseCasesComponent,
  },
  {
    path: 'talk-to-us',
    component: ContactusComponent,
  },
  {
    path: 'signin',
    component: SigninComponent,
  },
  {
    path: 'sso/validate',
    component: SsovalidateComponent,
  },
  {
    path: 'user-onboard',
    component: UseronboardComponent,
  },
  {
    path: 'reset-password',
    component: ForgotpasswordComponent,
  },
  {
    path: 'forgot-password',
    component: RequestpasswordresetComponent,
  },
  {
    path: 'learning-plans',
    component: LearningplansComponent,
    children: [
      {
        path: 'generate',
        component: GeneratelearningplanComponent,
      },
      {
        path: 'list',
        component: LearningplanslistComponent,
      },
      {
        path: 'details/:id',
        component: LearningPlanContentComponent,
      },
    ],
  },
  {
    path: 'inbox',
    component: InboxComponent,
  },
  {
    path: 'notepad',
    component: ListbookComponent,
  },
  {
    path: 'notepad/:id',
    component: ListbookdetailsComponent,
  },
  {
    path: 'library',
    component: LibraryComponent,
  },
  {
    path: 'content/:id/:apiRouteName',
    component: ExtractionComponent,
  },
  {
    path: 'manage-organisation',
    component: OrganisationsComponent,
    children: [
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
  {
    path: '**',
    redirectTo: '',
  },
];
