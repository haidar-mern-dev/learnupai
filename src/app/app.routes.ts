import { Routes } from '@angular/router';
import { LearningplanslistComponent } from './routes/learningplans/learningplanslist/learningplanslist.component';
import { GeneratelearningplanComponent } from './routes/learningplans/generatelearningplan/generatelearningplan.component';

export const routes: Routes = [
  {
    path: 'learning-plans',
    component: LearningplanslistComponent,
  },
  {
    path: 'generate-learning-plan',
    component: GeneratelearningplanComponent,
  },
];
