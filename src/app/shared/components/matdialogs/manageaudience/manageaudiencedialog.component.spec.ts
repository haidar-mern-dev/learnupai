import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ManageaudiencedialogComponent } from './manageaudiencedialog.component';

describe('ManageaudiencedialogComponent', () => {
  let component: ManageaudiencedialogComponent;
  let fixture: ComponentFixture<ManageaudiencedialogComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ManageaudiencedialogComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(ManageaudiencedialogComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
