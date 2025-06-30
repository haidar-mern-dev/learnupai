import { ComponentFixture, TestBed } from '@angular/core/testing';

import { LearningPlanTrainingDetailpageComponent } from './learning-plan-training-detailpage.component';

describe('LearningPlanTrainingDetailpageComponent', () => {
  let component: LearningPlanTrainingDetailpageComponent;
  let fixture: ComponentFixture<LearningPlanTrainingDetailpageComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [LearningPlanTrainingDetailpageComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(LearningPlanTrainingDetailpageComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
