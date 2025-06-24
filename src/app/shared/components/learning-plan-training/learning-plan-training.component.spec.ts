import { ComponentFixture, TestBed } from '@angular/core/testing';

import { LearningPlanTrainingComponent } from './learning-plan-training.component';

describe('LearningPlanTrainingComponent', () => {
  let component: LearningPlanTrainingComponent;
  let fixture: ComponentFixture<LearningPlanTrainingComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [LearningPlanTrainingComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(LearningPlanTrainingComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
