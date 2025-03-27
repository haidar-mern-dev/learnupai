import { isPlatformBrowser, DatePipe, CommonModule } from '@angular/common';
import {
  ChangeDetectorRef,
  Component,
  ElementRef,
  HostListener,
  Inject,
  OnInit,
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
import { ContentService } from '../../http/content.service';
import { NotepadService } from '../../http/notepad.service';

@Component({
  selector: 'app-listbookdetails',
  imports: [DatePipe, CommonModule, DragDropModule],
  templateUrl: './listbookdetails.component.html',
  styleUrl: './listbookdetails.component.scss',
})
export class ListbookdetailsComponent implements OnInit {
  public notebookDetailsData = null;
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
    private cdRef: ChangeDetectorRef,
    private content: ContentService,
    private notepad: NotepadService
  ) {
    if (isPlatformBrowser(this.platformId)) {
      this.apiUrl = window.location.origin;
      this.activatedRoute.params.subscribe((params) => {
        this.notebookId = params['id'];
        this.onGetNotebookDetails(this.notebookId);
      });
    }
  }

  ngOnInit(): void {
    
  }

  onDragStart(event: any, note: any) {
    const dragElement = event.source.getRootElement();
    dragElement.innerHTML = note.main; // Set the content of the dragged element
    dragElement.style.backgroundColor = 'transparent';
    dragElement.style.border = 'none';
    dragElement.style.padding = '0';
    dragElement.style.fontSize = '16px';
    dragElement.style.color = '#000';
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
    this.content.onGetNotepadDetails(id).subscribe((response: any) => {
      this.notebookDetailsData = response.payload;
      if (response.success && response.payload) {
        const notebook = {
          name: response.payload[0].notePad.name, // Set default or fetch from metadata
          createdAt: response.payload[0].notePad.createdAt,
          notes: [],
          originalPayload: response.payload
        };
        response.payload.forEach(item => {
          const elements = this.splitHtmlElements(item.source, item.id, item.type);
          notebook.notes.push(...elements);
        });

        this.notebookDetailsData = notebook;
      }
    });
  }

  splitHtmlElements(html: string, parentId: string, type) {
    const tempDiv = document.createElement('div');
    tempDiv.innerHTML = html.trim();
    const elements = [];
    let index = 0;
    Array.from(tempDiv.children).forEach(element => {
      const tag = element.tagName.toLowerCase();
      let content = '';
      if (tag === 'ul' || tag === 'ol') {
        content = Array.from(element.querySelectorAll('li'))
          .map(li => li.textContent || '')
          .join('\n');
      } else {
        content = element.innerHTML;
      }
      elements.push({
        item_id: `${parentId}`,
        parent_id: parentId,
        type: 'STANDARD',
        tag: tag,
        main: content,
        comments: [],
        originalIndex: index,
      });
      index++;
    });
    return elements;
  }

  combineElementsToHtml(elements): string {
    let html = '';
    const sortedElements = [...elements].sort((a, b) => a.originalIndex - b.originalIndex);
    sortedElements.forEach(element => {
      if (element.tag === 'ul' || element.tag === 'ol') {
        html += `<${element.tag}>`;
        const items = element.main.split('\n');
        items.forEach(item => {
          if (item.trim()) {
            html += `<li>${item.trim()}</li>`;
          }
        });
        html += `</${element.tag}>`;
      } else {
        html += `<${element.tag}>${element.main}</${element.tag}>`;
      }
    });
    return html;
  }

  parseHtmlSource(html: string): { tag: string, content: string } {
    const tempDiv = document.createElement('div');
    tempDiv.innerHTML = html.trim();
    const firstChild = tempDiv.firstElementChild;
    if (!firstChild) {
      return { tag: 'p', content: html }; // Default to paragraph if parsing fails
    }
    const tag = firstChild.tagName.toLowerCase();
    if (tag === 'ul' || tag === 'ol') {
      const items = Array.from(firstChild.querySelectorAll('li'))
        .map(li => li.textContent || '')
        .join('\n');
      return { tag, content: items };
    } else {
      return { tag, content: firstChild.innerHTML };
    }
  }

  generateHtmlSource(note: any): string {
    let html = '';
    if (note.tag === 'ul' || note.tag === 'ol') {
      html = `<${note.tag}>`;
      const items = note.main.split('\n');
      items.forEach(item => {
        if (item.trim()) {
          html += `<li>${item.trim()}</li>`;
        }
      });
      html += `</${note.tag}>`;
    } else {
      html = `<${note.tag}>${note.main}</${note.tag}>`;
    }
    return html;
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
    note.source = this.generateHtmlSource(note)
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
    if (text === note.main) return;
    this.noteText = text;
    this.notebookId = item_id;
    note.main = text;
    // this.save();
    const relatedNotes = this.notebookDetailsData.notes.filter(
      n => n.parent_id === note.parent_id
    );
    const updatedHtml = this.combineElementsToHtml(relatedNotes);
    const payload = {
      id: note.parent_id,
      source: updatedHtml
    }
    this.notepad.updateNote(payload).subscribe();
  }

  handleKeydown(event: KeyboardEvent, note) {
    if (event.key === 'Enter') {
      event.preventDefault(); // Prevent default Enter behavior
      const selection = window.getSelection();
      const range = selection?.getRangeAt(0);
      if (range && range.endOffset === (note.main ? note.main.length : 0)) {
        this.createNewNote(event, note.item_id, (event.target as HTMLElement).innerText);
      }
    }
  }

  createNewNote(event: KeyboardEvent, currentNoteId, text) {
    event.preventDefault();
    const currentIndex = this.notebookDetailsData.notes.findIndex(
      (note) => note.item_id === currentNoteId
    );

    if (currentIndex !== -1) {
      const newNote = {
        source: `<p>'Type here to save...'</p>`,
        type: 'STANDARD',
        notePadId: this.notebookId,
        item_id: '',
        tag: 'p',
        main: 'Type here to save...',
        comments: [],
        originalIndex: this.notebookDetailsData.notes.length,
        isNew: true
      };

      this.notebookDetailsData.notes.splice(currentIndex + 1, 0, newNote);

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
            this.createNewNote(e, newNote.item_id, (e.target as HTMLElement).innerText);
          }
        });
        }
      }, 0);
    }
  }

  updateNoteTitle(event) {
    const payload = {
      id: this.notebookId,
      name: (event.target as HTMLElement).innerText,
      description: 'Update Title'
    }
    this.content.onUpdateNotepad(payload).subscribe((res: any) => {
      this.notebookDetailsData.name = res.payload.notePad.name;
    });
  }

  handleNoteBlur(event: any, note) {
    const text = (event.target as HTMLElement).innerText;
    if (note.isNew) {
      if (text.trim() !== '') {
        note.main = text;
        this.saveNewNote(text, event);
        note.isNew = false; // Prevent further new note creation on blur
      }
    } else {
      this.updateNote(note.parent_id, text, note);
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
      this.highlightSVC.updateHighlight(payload).subscribe((res) => {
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
  saveNewNote(text: string, event) {
    if (text.trim() !== '') {
      // this.notebookDetailsData.notes.push({
      //   item_id: Date.now().toString(),
      //   item_type: 'scribble',
      //   main: text,
      //   comments: [],
      //   style: '',
      // });
      const payload = {
        source: `<p>${text}</p>`,
        type: 'STANDARD',
        notePadId: this.notebookId
      };
      event.preventDefault();
      this.notepad.createNewNote(payload).subscribe((res: any) => {
        (event.target as HTMLElement).innerHTML = '';
        this.hasContent = false;
        console.log(res)
        const newNote = {
          item_id: res.payload.id,
          parent_id: res.payload.id,
          type: 'STANDARD',
          tag: 'p',
          main: text,
          comments: [],
          originalIndex: this.notebookDetailsData.notes.length
        };
        this.notebookDetailsData.notes.push(newNote);
      })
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
