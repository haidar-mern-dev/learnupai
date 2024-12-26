import { ComponentFixture, TestBed } from '@angular/core/testing';

import { OrganisationsListComponent } from './organisationslist.component';

describe('OrganisationsListComponent', () => {
  let component: OrganisationsListComponent;
  let fixture: ComponentFixture<OrganisationsListComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [OrganisationsListComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(OrganisationsListComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
