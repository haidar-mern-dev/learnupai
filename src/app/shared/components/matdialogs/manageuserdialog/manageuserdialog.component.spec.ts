import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ManageuserdialogComponent } from './manageuserdialog.component';

describe('ManageuserdialogComponent', () => {
  let component: ManageuserdialogComponent;
  let fixture: ComponentFixture<ManageuserdialogComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ManageuserdialogComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(ManageuserdialogComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
