import { ComponentFixture, TestBed } from '@angular/core/testing';

import { LearningPlanCardComponent } from './learning-plan-card.component';

describe('LearningPlanCardComponent', () => {
  let component: LearningPlanCardComponent;
  let fixture: ComponentFixture<LearningPlanCardComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [LearningPlanCardComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(LearningPlanCardComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
