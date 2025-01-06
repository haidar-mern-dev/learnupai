import { ComponentFixture, TestBed } from '@angular/core/testing';

import { LearningplansComponent } from './learningplans.component';

describe('LearningplansComponent', () => {
  let component: LearningplansComponent;
  let fixture: ComponentFixture<LearningplansComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [LearningplansComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(LearningplansComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
