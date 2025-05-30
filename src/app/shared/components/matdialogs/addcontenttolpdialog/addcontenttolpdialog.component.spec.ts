import { ComponentFixture, TestBed } from '@angular/core/testing';

import { AddcontenttolpdialogComponent } from './addcontenttolpdialog.component';

describe('AddcontenttolpdialogComponent', () => {
  let component: AddcontenttolpdialogComponent;
  let fixture: ComponentFixture<AddcontenttolpdialogComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [AddcontenttolpdialogComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(AddcontenttolpdialogComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
