import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ImportusersdialogComponent } from './importusersdialog.component';

describe('ImportusersdialogComponent', () => {
  let component: ImportusersdialogComponent;
  let fixture: ComponentFixture<ImportusersdialogComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ImportusersdialogComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(ImportusersdialogComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
