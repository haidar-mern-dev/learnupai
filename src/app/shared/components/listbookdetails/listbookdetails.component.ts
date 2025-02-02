import { isPlatformBrowser, DatePipe, CommonModule } from '@angular/common';
import {
  ChangeDetectorRef,
  Component,
  ElementRef,
  HostListener,
  Inject,
  PLATFORM_ID,
  Renderer2,
  ViewChild,
} from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { HighlightService } from '../../services/highlight.service';
import {
  CdkDragDrop,
  moveItemInArray,
  CdkDrag,
  CdkDropList,
  DragDropModule,
  CdkDragStart,
} from '@angular/cdk/drag-drop';

@Component({
  selector: 'app-listbookdetails',
  imports: [DatePipe, CommonModule, DragDropModule],
  templateUrl: './listbookdetails.component.html',
  styleUrl: './listbookdetails.component.scss',
})
export class ListbookdetailsComponent {
  public notebookDetailsData = null;
  public notebookDetailsData1: any = {
    name: 'My Notebook',
    createdAt: new Date().toISOString(),
    notes: [
      {
        item_id: 'note1',
        item_type: 'scribble',
        tag: 'p',
        main: 'This is the first note.',
        style: '',
        comments: ['Great point!', 'Need more details.'],
      },
      {
        item_id: 'note2',
        item_type: 'scribble',
        tag: 'h2',
        main: 'Important Heading',
        style: 'font-weight: bold;',
        comments: ['Looks good!', 'Maybe change the font size.'],
      },
      {
        item_id: 'note3',
        item_type: 'scribble',
        tag: 'ul',
        main: 'Item 1\nItem 2\nItem 3',
        style: '',
        comments: ['Consider adding more items.', 'Nice formatting.'],
      },
      {
        item_id: 'note4',
        item_type: 'scribble',
        tag: 'ol',
        main: 'Step 1\nStep 2\nStep 3',
        style: '',
        comments: ['Make Step 2 clearer.', 'Good structure!'],
      },
      {
        item_id: 'note5',
        item_type: 'highlight',
        tag: 'p',
        main: 'Random paragraph text goes here.',
        style: '',
        comments: ['I like this!', 'Maybe rephrase the second sentence.'],
      },
    ],
  };
  public notebookId = null;
  tooltipVisible = false;
  tooltipPosition = {
    x: 0,
    y: 0,
  };
  isTooltipPositionSet;
  currentHighlightColor;
  colorPickerVisible;
  colorPickerPosition = {
    x: 0,
    y: 0,
  };
  currentSelectedNote;
  isColorPickerPositionSet;
  colors: string[] = [
    '#FFFBBF',
    '#FCBEFE',
    '#FFBFC0',
    '#FFD5BF',
    '#E6FFBF',
    '#BFF7FF',
    '#D9E2FF',
    '#E6E6E6',
  ];

  colors_note: string[] = [
    '#FFFDE5',
    '#FDE0FE',
    '#FFE5E6',
    '#FFEFE5',
    '#F5FFE5',
    '#E5FCFF',
    '#E5EBFF',
    '#FFFFFF',
  ];
  commentTooltipVisible;
  commentTooltipPosition = { x: 0, y: 0 };
  commentText;
  commentBottomVisible;
  noteColor: string = '#fff';
  dropdownOpen: boolean = false;
  noteText;
  addNoteShow = true;
  currentNoteColor = '#FFFFFF';
  isInputEnabled: boolean[][];
  isLink = false;
  editNote = false;
  currentEditNoteIndex: number | null = null;
  editIndex = null;
  @ViewChild('editInput', { static: false }) editInput!: ElementRef;
  public apiUrl;
  isMenuOpen: string | null = null; // Track which menu is open
  hoveredOption: string | null = null;
  hasContent = false;

  @HostListener('click', ['$event'])
  onClick(event: any) {
    if (
      this.tooltipVisible &&
      !(
        event.target?.classList.contains('notebook-tool') ||
        event.target?.classList.contains('material-icons') ||
        event.target?.classList.contains('color-display') ||
        event.target?.classList.contains('tooltip') ||
        event.target?.classList.contains('color-picker') ||
        event.target?.classList.contains('color-picker-option') ||
        event.target?.classList.contains('color-option') ||
        event.target?.classList.contains('add-notes') ||
        event.target?.classList.contains('comment-tooltip') ||
        event.target?.classList.contains('cancel-button') ||
        event.target?.classList.contains('comment-textarea') ||
        event.target?.classList.contains('add_notes')
      )
    ) {
      this.tooltipVisible = false;
      this.colorPickerVisible = false;
    }
  }
  @HostListener('window:scroll', [])
  onWindowScroll() {
    this.hideTooltipAll();
  }

  constructor(
    // private  contentSVC: ContentService,
    @Inject(PLATFORM_ID) private platformId: Object,
    private activatedRoute: ActivatedRoute,
    private el: ElementRef,
    private renderer: Renderer2,
    private highlightSVC: HighlightService,
    private cdr: ChangeDetectorRef,
    private router: Router,
    private cdRef: ChangeDetectorRef
  ) {
    if (isPlatformBrowser(this.platformId)) {
      this.apiUrl = window.location.origin;
      this.activatedRoute.params.subscribe((params) => {
        this.notebookId = params['id'];
        this.onGetNotebookDetails(this.notebookId);
      });
    }
  }

  onDragStart(event: any, note: any) {
    console.log('sdhdgg')
    // Get the root element of the dragged item
    const dragElement = event.source.getRootElement();
    // Modify the dragged element preview
    dragElement.innerHTML = note.main; // Set the content of the dragged element
    // Optionally style the drag preview element
    dragElement.style.backgroundColor = 'transparent';
    dragElement.style.border = 'none';
    dragElement.style.padding = '0';
    dragElement.style.fontSize = '16px';
    dragElement.style.color = '#000';
  }

  onDragMoved(event: any) {
    // Here you can handle any logic during the drag move
    // This is optional based on your requirements
  }

  onDragEnded(event: any) {
    // Here you can handle any logic after the drag has ended
    // This can include resetting any changes made during drag start
  }

  enableInput(noteIndex: number, subIndex: number): void {
    this.isInputEnabled[noteIndex][subIndex] = true;
    this.cdr.detectChanges();
  }

  updateNoteValue(
    noteIndex: number,
    subIndex: number,
    updatedValue: string
  ): void {
    if (
      this.notebookDetailsData?.notes[noteIndex].sub[subIndex].note ===
      updatedValue
    ) {
      this.isInputEnabled[noteIndex][subIndex] = false;
      return;
    } else {
      this.currentSelectedNote = this.notebookDetailsData.notes[noteIndex];
      const payload = {
        highlight_id: this.currentSelectedNote?.item_id,
        content_id: this.currentSelectedNote?.content_id,
        comment: updatedValue,
        comment_id: this.currentSelectedNote.sub[subIndex].id,
      };
      this.highlightSVC.addComment(payload).subscribe((res) => {
        this.notebookDetailsData.notes[noteIndex].sub[subIndex].main =
          updatedValue;
        this.isInputEnabled[noteIndex][subIndex] = false;
        this.cdr.detectChanges();
      });
    }
  }

  hideTooltipAll() {
    this.tooltipVisible = false;
    this.commentTooltipVisible = false;
    this.colorPickerVisible = false;
    this.currentSelectedNote = null;
  }

  onGetNotebookDetails(id) {
    // this.contentSVC.onGetNotebookDetails(id).subscribe((res) => {
    //   this.notebookDetailsData = res['payload'];
    //   if (this.notebookDetailsData) {
    //     this.notebookDetailsData.notes.forEach(note => {
    //       if (this.isValidUrl(note.main)) {
    //         note['isLink'] = true;
    //         if (note?.scribble_type === 'CONTENT') {
    //           note['link'] = this.apiUrl + '/content/' + note.artifact.ref_id + '/' + note.main;
    //         } else {
    //           note['link'] = note.main;
    //         }
    //       } else {
    //         note['isLink'] = false;
    //       }
    //     });
    //     this.isInputEnabled = Object.values(this.notebookDetailsData['notes']).map(note => {
    //       const subArray = Array.isArray(note?.['sub']) ? note?.['sub'] : [];
    //       return Array(subArray.length).fill(false);
    //     });
    //   }
    // });
  }

  isValidUrl(text: string): boolean {
    const urlPattern = new RegExp(
      '^(https?:\\/\\/)?([-a-zA-Z0-9@:%._\\+~#=]{1,256}\\.[a-zA-Z0-9()]{1,6})\\b([-a-zA-Z0-9()@:%_\\+.~#?&/=]*)$',
      'i'
    );
    return urlPattern.test(text);
  }

  formatLink(text: string): string {
    if (!/^https?:\/\//i.test(text)) {
      return 'http://' + text;
    }
    return text;
  }

  toggleMenu(noteId: string): void {
    this.isMenuOpen = this.isMenuOpen === noteId ? null : noteId;
  }

  hoverOption(option: string): void {
    this.hoveredOption = option;
  }

  changeTag(note: any, newTag: string): void {
    note.tag = newTag; // Change the tag dynamically
    this.isMenuOpen = null; // Close the menu after selecting an option
  }

  @HostListener('document:click', ['$event'])
  onDocumentClick(event: MouseEvent): void {
    const target = event.target as HTMLElement;

    // Check if the clicked element is outside the menu
    if (
      !target.closest('.context-menu') &&
      !target.closest('[cdkDragHandle]')
    ) {
      this.isMenuOpen = null; // Close the menu
      this.hoveredOption = null;
    }
  }

  updateNote(item_id, text, note) {
    this.noteText = text;
    this.notebookId = item_id;
    // this.save();
    const payload = {
      id: item_id,
      text: text,
      notebook_id: this.notebookId,
      style: {
        'background-color': note.style,
      },
      scribble_type: 'TEXT',
    };
  }

  handleKeydown(event: KeyboardEvent, note: any) {
    if (event.key === 'Enter') {
      event.preventDefault(); // Stop the default Enter behavior
      const selection = window.getSelection();
      const range = selection?.getRangeAt(0);
      // Check if the cursor is at the end of the text
      if (range && range.endOffset === note.main.length) {
        this.createNewNote(event, note.item_id); // Function to create a new note
      }
    }
  }

  createNewNote(event: KeyboardEvent,currentNoteId: string) {
    // Find index of the current note
    event.preventDefault();
    const currentIndex = this.notebookDetailsData.notes.findIndex(
      (note) => note.item_id === currentNoteId
    );

    if (currentIndex !== -1) {
      // Create a new blank note object
      const newNote = {
        item_id: this.generateUniqueId(), // Function to generate a unique ID
        item_type: 'scribble',
        tag: 'p', // Default to paragraph
        main: 'Type here to save...', // Empty content
        style: '',
        comments: [], // Empty comments array
      };

      // Insert the new note after the current note
      this.notebookDetailsData.notes.splice(currentIndex + 1, 0, newNote);

      // Delay focus to allow Angular to update the DOM
      setTimeout(() => {
        const newNoteElements = document.querySelectorAll(
          '.highlight-content .cdk-drag-disabled'
        );
        const newNoteElement = newNoteElements[currentIndex + 1] as HTMLElement; // Cast to HTMLElement
        if (newNoteElement) {
          newNoteElement.focus();
          const range = document.createRange();
        const selection = window.getSelection();
        range.selectNodeContents(newNoteElement);
        selection?.removeAllRanges();
        selection?.addRange(range);
        newNoteElement.addEventListener('keydown', (e: KeyboardEvent) => {
          if (e.key === 'Enter') {
            this.createNewNote(e, newNote.item_id);
          }
        });
        }
      }, 0);
    }
  }

  generateUniqueId(): string {
    return 'note-' + Math.random().toString(36).substr(2, 9);
  }

  addNote(content: string): void {
    if (content.trim()) {
      const newNote = {
        item_id: Date.now().toString(), // Unique ID
        main: content,
        style: '',
        tag: 'p', // Default to paragraph
      };
      this.notebookDetailsData.notes.push(newNote);
    }
  }

  goTo() {
    const currentDomain = window.location.origin;
    if (
      this.currentSelectedNote.isLink &&
      this.currentSelectedNote.link.startsWith(currentDomain)
    ) {
      const path = this.currentSelectedNote.link.replace(currentDomain, '');
      this.router.navigate([path]);
    } else if (this.currentSelectedNote.isLink) {
      window.open(this.currentSelectedNote.link, '_blank');
    }
  }

  changeHighlightColor(color) {
    if (this.currentSelectedNote?.item_type === 'scribble') {
      const payload = {
        id: this.currentSelectedNote?.item_id,
        text: this.currentSelectedNote.main,
        notebook_id: this.notebookId,
        style: {
          'background-color': color,
        },
        scribble_type:
          this.currentSelectedNote?.scribble_type === 'CONTENT'
            ? 'CONTENT'
            : 'TEXT',
      };
      if (this.currentSelectedNote?.scribble_type === 'CONTENT') {
        payload['artifact'] = {
          content_id: this.currentSelectedNote?.artifact?.content_id,
        };
      }
      // this.contentSVC.saveScribble(payload).subscribe(res => {
      //   const noteIndex = this.notebookDetailsData.notes.findIndex(note => note.item_id === this.currentSelectedNote['item_id']);
      //   if (noteIndex !== -1) {
      //     this.notebookDetailsData.notes[noteIndex].style = { 'background-color': color };
      //   }
      //   this.colorPickerVisible = false;
      //   this.currentNoteColor = color;
      //   this.currentHighlightColor = color;
      // })
    } else {
      const payload = {
        unique_id: this.currentSelectedNote['item_id'],
        content_id: this.currentSelectedNote['content_id'],
        style: {
          'background-color': color,
        },
      };
      this.highlightSVC.changeHighlightColor(payload).subscribe((res) => {
        const noteIndex = this.notebookDetailsData.notes.findIndex(
          (note) => note.item_id === this.currentSelectedNote['item_id']
        );
        if (noteIndex !== -1) {
          this.notebookDetailsData.notes[noteIndex].style = {
            'background-color': color,
          };
        }
        this.currentHighlightColor = color;
        this.currentNoteColor = color;
        this.colorPickerVisible = false;
      });
    }
  }

  showTooltip(event, note, index?) {
    if (note.item_type === 'scribble') {
      this.addNoteShow = false;
      this.editIndex = index;
    } else {
      this.addNoteShow = true;
    }
    const tooltipElem = this.el.nativeElement.querySelector('.notebook-tool');
    if (tooltipElem) {
      this.notebookDetailsData;
      this.currentSelectedNote = note;
      this.tooltipVisible = true;
      const targetElem = event.target as HTMLElement;
      const targetRect = targetElem.getBoundingClientRect();
      const tooltipRect = tooltipElem.getBoundingClientRect();
      this.tooltipPosition = {
        x:
          window.scrollX +
          targetRect.left +
          (targetRect.width - tooltipRect.width) / 2 +
          200,
        y: window.scrollY + targetRect.top - tooltipRect.height + 30,
      };
      this.currentNoteColor = note.style['background-color'];
      this.currentHighlightColor = note.style['background-color'];
    }
  }

  showCommentTooltilVisible() {
    const tooltipElem = this.el.nativeElement.querySelector('.notebook-tool');
    if (tooltipElem) {
      if (this.colorPickerVisible) this.colorPickerVisible = false;
      this.commentTooltipVisible = true;
      const targetElem = event.target as HTMLElement;
      const targetRect = targetElem.getBoundingClientRect();
      const tooltipRect = tooltipElem.getBoundingClientRect();
      this.commentTooltipPosition = {
        x:
          window.scrollX +
          targetRect.left +
          (targetRect.width - tooltipRect.width) / 2 +
          190,
        y: window.scrollY + targetRect.top - tooltipRect.height + 125,
      };
    }
  }

  editNoteAtIndex(index: number): void {
    this.currentEditNoteIndex = index;
    this.noteText = this.currentSelectedNote?.main;
    setTimeout(() => {
      this.editInput?.nativeElement.focus();
    }, 0);
  }

  stopEditingNote(): void {
    this.save();
  }

  hideCommentTooltip() {
    this.commentTooltipVisible = false;
  }

  saveComment() {
    const payload = {
      highlight_id: this.currentSelectedNote.item_id,
      content_id: this.currentSelectedNote.content_id,
      comment: this.commentText,
      comment_id: this.currentSelectedNote?.id || null,
    };
    this.highlightSVC.addComment(payload).subscribe((res) => {
      this.notebookDetailsData;
      const data = res['payload'];
      const noteIndex = this.notebookDetailsData.notes.findIndex(
        (note) => note.item_id === this.currentSelectedNote['item_id']
      );
      if (noteIndex !== -1) {
        const length = data.notes.length - 1;
        const push = {
          created_at: data.notes[length].commented_at,
          note: data.notes[length].comment,
        };
        this.notebookDetailsData.notes[noteIndex].sub.push(push);
      }
      this.commentTooltipVisible = false;
      this.commentText = '';
    });
  }

  commentBottom() {
    this.commentBottomVisible = true;
  }

  toggleDropdown() {
    this.dropdownOpen = !this.dropdownOpen;
  }

  selectColor(color: string) {
    this.noteColor = color;
    this.currentNoteColor = color;
    this.currentHighlightColor = color;
    this.dropdownOpen = false;
  }

  cancel() {
    this.commentBottomVisible = false;
  }

  save() {
    const payload = {
      id: null,
      text: this.noteText,
      notebook_id: this.notebookId,
      style: {
        'background-color': this.currentNoteColor,
      },
      scribble_type: 'TEXT',
    };
    if (this.currentEditNoteIndex >= 0 && this.currentEditNoteIndex !== null) {
      payload.id = this.currentSelectedNote?.item_id;
    }
    //   this.contentSVC.saveScribble(payload).subscribe((res) => {
    //     if (res) {
    //       this.commentBottomVisible = false;
    //       let d = res['payload']
    //       const data = {
    //         item_id: d._id,
    //         content_id: d.noteBook,
    //         main: d.text,
    //         created_at: d.createdAt,
    //         style: {
    //           'background-color': d.style['background-color']
    //         },
    //         item_type: 'scribble'
    //       }
    //       this.noteText = ''
    //       if (this.isValidUrl(d.text)) {
    //         data['isLink'] = true;
    //         data['link'] = d.text;
    //       } else {
    //         data['isLink'] = false;
    //       }
    //       if (this.currentEditNoteIndex >=0 && this.currentEditNoteIndex !== null) {
    //         const noteIndex = this.notebookDetailsData.notes.findIndex(note => note.item_id === data.item_id);
    //         if (noteIndex !== -1) {
    //           this.notebookDetailsData.notes[noteIndex] = { ...this.notebookDetailsData.notes[noteIndex], ...data };
    //         }
    //         this.currentEditNoteIndex = null;
    //       } else {
    //         this.notebookDetailsData.notes.push(data);
    //       }
    //       this.currentSelectedNote = null;
    //     }
    //   },
    // (error) => {
    //   console.log(error)
    // })
  }

  hideTooltip() {
    if (this.currentSelectedNote?.item_type === 'scribble') {
      // this.contentSVC.deleteScribble(this.currentSelectedNote?.item_id).subscribe((res) => {
      //   this.deleteAll();
      // });
    } else {
      const payload = {
        unique_id: this.currentSelectedNote?.item_id,
        content_id: this.currentSelectedNote?.content_id,
        notebook_id: this.notebookDetailsData['_id'],
      };
      // this.contentSVC.unlinkNotebook(payload).subscribe((res) => {
      //   this.deleteAll();
      // });
    }
  }

  deleteAll() {
    this.notebookDetailsData.notes = this.notebookDetailsData.notes.filter(
      (note) => !this.currentSelectedNote?.item_id?.includes(note?.item_id)
    );
    this.tooltipVisible = false;
    this.commentTooltipVisible = false;
    this.colorPickerVisible = false;
    this.currentSelectedNote = null;
  }

  showColorPicker() {
    const tooltipElem = this.el.nativeElement.querySelector('.notebook-tool');
    if (tooltipElem) {
      if (this.commentTooltipVisible) this.commentTooltipVisible = false;
      this.colorPickerVisible = true;
      const targetElem = event.target as HTMLElement;
      const targetRect = targetElem.getBoundingClientRect();
      const tooltipRect = tooltipElem.getBoundingClientRect();
      this.colorPickerPosition = {
        x:
          window.scrollX +
          targetRect.left +
          (targetRect.width - tooltipRect.width) / 2 +
          200,
        y: window.scrollY + targetRect.top - tooltipRect.height + 125,
      };
      this.isColorPickerPositionSet = true;
    }
  }

  drop(event: any): void {
    moveItemInArray(
      this.notebookDetailsData.notes,
      event.previousIndex,
      event.currentIndex
    );
    let payload = {
      id: this.notebookId,
      name: this.notebookDetailsData.name,
      archived: false,
      priority: this.notebookDetailsData.notes.map((item, index) => {
        return {
          item_id: item.item_id,
          priority: index + 1,
        };
      }),
    };
    // this.contentSVC.onUpdateNotebook(payload).subscribe((res) => {});
  }

  updateComment(noteId: string, commentIndex: number, text: string) {
    const note = this.notebookDetailsData.notes.find(
      (n) => n.item_id === noteId
    );
    if (note && text.trim() !== '') {
      note.comments[commentIndex] = text;
    }
  }

  // Save a new comment
  saveCommentn(noteId: string, text: string) {
    if (text.trim() !== '') {
      const note = this.notebookDetailsData.notes.find(
        (n) => n.item_id === noteId
      );
      if (note) {
        note.comments.push(text);
      }
    }
  }

  // Save new note when user types
  saveNewNote(text: string) {
    if (text.trim() !== '') {
      this.notebookDetailsData.notes.push({
        item_id: Date.now().toString(),
        item_type: 'scribble',
        main: text,
        comments: [],
        style: '',
      });
    }
  }

  // Clear placeholder text
  clearPlaceholder(event: any) {
    if (event.target.innerText === 'Start typing to add a note') {
      event.target.innerText = '';
    }
  }

  onKeyPress(event: any) {
    const noteText = (event.target as HTMLElement).innerText.trim();
    this.hasContent = noteText.length > 0; // Check if there's content as the user types
    this.cdRef.detectChanges();
  }
}
