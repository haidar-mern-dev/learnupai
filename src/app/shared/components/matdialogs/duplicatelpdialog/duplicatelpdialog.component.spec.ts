import { ComponentFixture, TestBed } from '@angular/core/testing';

import { DuplicatelpdialogComponent } from './duplicatelpdialog.component';

describe('DuplicatelpdialogComponent', () => {
  let component: DuplicatelpdialogComponent;
  let fixture: ComponentFixture<DuplicatelpdialogComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [DuplicatelpdialogComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(DuplicatelpdialogComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
