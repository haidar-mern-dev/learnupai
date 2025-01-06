import { ComponentFixture, TestBed } from '@angular/core/testing';

import { LearningPlanContentListCardComponent } from './learning-plan-content-list-card.component';

describe('LearningPlanContentListCardComponent', () => {
  let component: LearningPlanContentListCardComponent;
  let fixture: ComponentFixture<LearningPlanContentListCardComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [LearningPlanContentListCardComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(LearningPlanContentListCardComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
