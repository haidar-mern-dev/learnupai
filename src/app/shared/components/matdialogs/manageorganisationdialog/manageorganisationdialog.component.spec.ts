import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ManageorganisationdialogComponent } from './manageorganisationdialog.component';

describe('ManageorganisationdialogComponent', () => {
  let component: ManageorganisationdialogComponent;
  let fixture: ComponentFixture<ManageorganisationdialogComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ManageorganisationdialogComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(ManageorganisationdialogComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
