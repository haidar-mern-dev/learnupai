import { ComponentFixture, TestBed } from '@angular/core/testing';

import { LearningPlanAnalyticsComponent } from './learning-plan-analytics.component';

describe('LearningPlanAnalyticsComponent', () => {
  let component: LearningPlanAnalyticsComponent;
  let fixture: ComponentFixture<LearningPlanAnalyticsComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [LearningPlanAnalyticsComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(LearningPlanAnalyticsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
