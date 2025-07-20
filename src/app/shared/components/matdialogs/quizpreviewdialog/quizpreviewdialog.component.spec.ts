import { ComponentFixture, TestBed } from '@angular/core/testing';

import { QuizpreviewdialogComponent } from './quizpreviewdialog.component';

describe('QuizpreviewdialogComponent', () => {
  let component: QuizpreviewdialogComponent;
  let fixture: ComponentFixture<QuizpreviewdialogComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [QuizpreviewdialogComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(QuizpreviewdialogComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
