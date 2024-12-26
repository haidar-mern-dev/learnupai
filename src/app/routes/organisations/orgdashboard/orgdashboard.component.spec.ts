import { ComponentFixture, TestBed } from '@angular/core/testing';

import { OrgdashboardComponent } from './orgdashboard.component';

describe('OrgdashboardComponent', () => {
  let component: OrgdashboardComponent;
  let fixture: ComponentFixture<OrgdashboardComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [OrgdashboardComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(OrgdashboardComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
