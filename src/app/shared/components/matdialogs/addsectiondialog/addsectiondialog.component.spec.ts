import { ComponentFixture, TestBed } from '@angular/core/testing';
import { MatDialogRef, MAT_DIALOG_DATA } from '@angular/material/dialog';
import { AddsectiondialogComponent } from './addsectiondialog.component';

describe('AddsectiondialogComponent', () => {
  let component: AddsectiondialogComponent;
  let fixture: ComponentFixture<AddsectiondialogComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [AddsectiondialogComponent],
      providers: [
        { provide: MatDialogRef, useValue: {} },
        { provide: MAT_DIALOG_DATA, useValue: {} },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(AddsectiondialogComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
