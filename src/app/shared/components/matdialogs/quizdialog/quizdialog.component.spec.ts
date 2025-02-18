import { ComponentFixture, TestBed } from '@angular/core/testing';

import { QuizdialogComponent } from './quizdialog.component';

describe('QuizdialogComponent', () => {
  let component: QuizdialogComponent;
  let fixture: ComponentFixture<QuizdialogComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [QuizdialogComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(QuizdialogComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
