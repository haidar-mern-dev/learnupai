import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ManageaudienceComponent } from './manageaudience.component';

describe('ManageaudienceComponent', () => {
  let component: ManageaudienceComponent;
  let fixture: ComponentFixture<ManageaudienceComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ManageaudienceComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(ManageaudienceComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
