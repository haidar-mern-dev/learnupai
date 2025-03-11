import { Component, ElementRef, Inject, ViewChild } from '@angular/core';
import { FormGroup, FormControl, Validators, FormsModule } from '@angular/forms';
import { MatDialogRef, MAT_DIALOG_DATA } from '@angular/material/dialog';
import { UsertokenService } from '../../http/usertoken.service';
import { CommonModule } from '@angular/common';
import { ContentService } from '../../http/content.service';
import { NotepadService } from '../../http/notepad.service';

@Component({
  selector: 'app-selectcreatenotebook',
  imports: [FormsModule, CommonModule],
  templateUrl: './selectcreatenotebook.component.html',
  styleUrl: './selectcreatenotebook.component.scss'
})
export class SelectcreatenotebookComponent {

  public canShowNotebook = false;
  public selectedNotebookObj = {
    id: null,
    name: 'Choose list',
  };
  currentUser;
  public dropdownStyle = { top: 0, width: 0 };
  public isNewNotebookFormVisible = false;
  public newNotebookForm: FormGroup;
  @ViewChild('chooseNotebookBtnTrigger') chooseNotebookBtnTrigger: ElementRef;
  public filteredNotebookList = [];
  public notebookList = [];
  public receivedData = null;
  inputValue = '';
  hover;
  selectedCommandIndex: number | null = null;
  selectedCommandBool = false;

  constructor(
    public dialogRef: MatDialogRef<SelectcreatenotebookComponent>,
    @Inject(MAT_DIALOG_DATA) ReceivedData,
    private userTokenSVC: UsertokenService,
    private contentSVC: ContentService,
    private notepad: NotepadService
  ) {
    this.receivedData = ReceivedData;
    this.userTokenSVC.currentUser.subscribe((x) => {
      this.currentUser = x;
    });
    this.newNotebookForm = new FormGroup({
      name: new FormControl(null, Validators.required),
    });
    this.onGetNotebookList();
  }

  ngAfterViewInit(): void {
    this.setPosition();
  }

  onCloseDialog() {
    this.dialogRef.close();
  }

  onAssigntoNotebook() {
    let payload = {
      source: `<p>${this.receivedData['text']}</p>`,
      type: 'CONTENT_HIGHLIGHT',
      notePadId: this.receivedData['contentId']
    }
    this.notepad.createNewNote(payload).subscribe(res => {
      this.dialogRef.close(true);
    })
    // this.contentSVC.onAddHighlightToNotebook(payload).subscribe((res) => {
    //   this.dialogRef.close(true);
    // });
  }

  filterNotbooklist(event) {
    let searchTerm = event;
    if (!searchTerm) {
      // If search term is empty, display all categories
      this.filteredNotebookList = this.notebookList;
    } else {
      // Filter categories based on search term
      this.filteredNotebookList = this.notebookList.filter((category) =>
        category.name.toLowerCase().includes(searchTerm.toLowerCase())
      );
      if (this.filteredNotebookList?.length === 0) {
        this.selectedCommandIndex = 0;
        this.selectedCommandBool = true;
      } else {
        this.selectedCommandBool = false;
        this.selectedCommandIndex = null;
      }
    }
  }

  closeDialog() {
    this.dialogRef.close();
  }

  onSelectNotebook(notebook: object) {
    this.selectedNotebookObj.id = notebook['id'];
    this.selectedNotebookObj.name = notebook['name'];
    this.canShowNotebook = false;
  }

  onShowNewCategoryForm() {
    this.isNewNotebookFormVisible = true;
  }

  onKeyDown(event) {
    if (event.key === 'Enter' && this.selectedCommandIndex !== null) {
      const selectedCommand = this.filteredNotebookList[this.selectedCommandIndex];
      if (this.filteredNotebookList?.length > 0) {
        this.onSelectNotebook(selectedCommand);
        this.onAssigntoNotebook();
      } else {
        this.onAddNewNotebook(this.inputValue);
      }
      // this.action(selectedCommand);
    }
  }

  onAddNewNotebook(val?) {
    let payload;
    if (val) {
      payload = {
        name: val
      }
    }
    this.contentSVC
      .onAddNewNotepad(this.newNotebookForm.value?.name !== null ? this.newNotebookForm.value : payload)
      .subscribe((res) => {
        this.filteredNotebookList.push(res['payload']);
        this.newNotebookForm.setValue({
          name: ''
        });
        this.selectedNotebookObj.id =  res['payload']['id'];
        this.selectedNotebookObj.name = res['payload']['name'];
        this.isNewNotebookFormVisible = false;
        this.onAssigntoNotebook();
        this.dialogRef.close(true);
      });
  }

  onGetNotebookList() {
    let payload = {
      searchKey: null
    };
    this.contentSVC.onGetNotepadList(payload).subscribe((res) => {
      this.notebookList = res['payload'];
      this.filteredNotebookList = res['payload'];
    });
  }

  setPosition(): void {
    const rect =
      this.chooseNotebookBtnTrigger.nativeElement.getBoundingClientRect();
    this.dropdownStyle.top = rect.top + window.scrollY;
    this.dropdownStyle.width = rect.width;
  }

}
