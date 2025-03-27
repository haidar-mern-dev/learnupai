import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ListbookdetailsComponent } from './listbookdetails.component';

describe('ListbookdetailsComponent', () => {
  let component: ListbookdetailsComponent;
  let fixture: ComponentFixture<ListbookdetailsComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ListbookdetailsComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(ListbookdetailsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
