import { ComponentFixture, TestBed } from '@angular/core/testing';

import { LearningplanslistComponent } from './learningplanslist.component';

describe('LearningplanslistComponent', () => {
  let component: LearningplanslistComponent;
  let fixture: ComponentFixture<LearningplanslistComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [LearningplanslistComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(LearningplanslistComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
