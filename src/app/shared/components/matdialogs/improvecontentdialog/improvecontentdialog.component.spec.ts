import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ImprovecontentdialogComponent } from './improvecontentdialog.component';

describe('ImprovecontentdialogComponent', () => {
  let component: ImprovecontentdialogComponent;
  let fixture: ComponentFixture<ImprovecontentdialogComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ImprovecontentdialogComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(ImprovecontentdialogComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
