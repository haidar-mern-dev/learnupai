import { ComponentFixture, TestBed } from '@angular/core/testing';

import { LearningPlanContentComponent } from './learning-plan-content.component';

describe('LearningPlanContentComponent', () => {
  let component: LearningPlanContentComponent;
  let fixture: ComponentFixture<LearningPlanContentComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [LearningPlanContentComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(LearningPlanContentComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
