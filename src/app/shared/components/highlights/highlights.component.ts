import {
  Component,
  ElementRef,
  EventEmitter,
  Input,
  Output,
  Renderer2,
  SimpleChanges,
  ViewChild,
} from '@angular/core';
import { SafeHtml, DomSanitizer } from '@angular/platform-browser';
import { Subject, takeUntil } from 'rxjs';
import { HighlightService } from '../../services/highlight.service';
import { v4 as uuidv4 } from 'uuid';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { SelectcreatenotebookComponent } from '../selectcreatenotebook/selectcreatenotebook.component';
import { MatDialog, MatDialogConfig } from '@angular/material/dialog';

@Component({
  selector: 'app-highlights',
  imports: [CommonModule, FormsModule],
  templateUrl: './highlights.component.html',
  styleUrl: './highlights.component.scss',
})
export class HighlightsComponent {
  @Input() content;
  @Input() recivedContent;
  @Input() id;
  @Input() isSummary = false;
  @Input() isExtractedFullscreen = false;
  @Input() isSummaryFullscreen = false;
  @Input() parentClickEvent: Subject<any>;
  @Output() newContent: EventEmitter<any> = new EventEmitter();
  mainContent: SafeHtml;
  tooltipVisible: boolean = false;
  tooltipPosition: { x: number; y: number } = { x: 0, y: 0 };
  selectedText: string = '';
  selectedRange: Range | null = null;
  hoveredHighlight: boolean = false;
  hoveredElement: HTMLElement | null = null;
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
  colorPickerVisible: boolean = false;
  colorPickerPosition: { x: number; y: number } = { x: 0, y: 0 };
  commentTooltipPosition: { x: number; y: number } = { x: 0, y: 0 };
  currentHighlightColor: string = '';
  highlightCounter;
  currentHighlightId: string = '';
  commentText;
  @ViewChild('tooltip', { static: false }) tooltipRef: ElementRef | null = null;
  @ViewChild('colorpicker', { static: false })
  colorPickerRef: ElementRef | null = null;
  @ViewChild('comment', { static: false }) commentRef: ElementRef | null = null;
  isTooltipPositionSet: boolean = false;
  isColorPickerPositionSet: boolean = false;
  commentTooltipVisible: boolean = false;
  commentsMap: {
    [id: string]: { text: string; commentAdded: boolean; id?: string };
  } = {};
  commentAdded: boolean = false;
  currentCommentID;
  isNotebookVisible: boolean = false;
  availableNotebook = [];
  elementTooltipVisible = false;
  elementTooltipText = '';
  elementTooltipPosition = { x: 0, y: 0 };
  isHighlightGettingAdded = false;
  private unsubscribe$ = new Subject<void>();

  constructor(
    private renderer: Renderer2,
    private elementRef: ElementRef,
    private sanitizer: DomSanitizer,
    private highlight: HighlightService,
    private dialog: MatDialog
  ) {}

  ngOnInit(): void {
    this.updateMainContent();
    this.currentHighlightColor = this.colors[6];
    this.parentClickEvent
      .pipe(takeUntil(this.unsubscribe$))
      .subscribe((event: any) => {
        if (event == 'MouseScroll') {
          this.hideTooltip();
          this.hideColorPicker();
          this.hideCommentTooltip();
        } else if (
          this.tooltipVisible &&
          !(
            event.target?.classList.contains('highlight') ||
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
            event.target?.classList.contains('add-to-list') ||
            event.target?.classList.contains('add_notes')
          ) &&
          window.getSelection().toString().length == 0
        ) {
          this.tooltipVisible = false;
        }
      });
  }

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['content']) {
      // this.updateMainContent();
    }
  }

  private updateMainContent(): void {
    const tempDiv = this.renderer.createElement('div');
    tempDiv.innerHTML = this.content;
    const styleTags = tempDiv.querySelectorAll('style');
    styleTags.forEach((styleTag) => {
      styleTag.remove();
    });
    this.mainContent = this.sanitizer.bypassSecurityTrustHtml(
      tempDiv.innerHTML
    );
  }

  ngAfterViewInit(): void {
    if (!this.isExtractedFullscreen && !this.isSummaryFullscreen) {
      return;
    }
    if (
      this.recivedContent?.highlight_count > 0 &&
      this.recivedContent?.highlights?.length > 0
    ) {
      setTimeout(() => {
        this.recivedContent.highlights.forEach((highlight) => {
          const highlightElements = document.querySelectorAll(
            `[id="${highlight.unique_id}"], [data-unique-id="${highlight.unique_id}"]`
          );
          highlightElements.forEach((highlightElement) => {
            if (highlightElement instanceof HTMLElement) {
              this.renderer.setStyle(
                highlightElement,
                'background-color',
                highlight.style['background-color']
              );
              this.renderer.setStyle(highlightElement, 'cursor', 'pointer');
              // if (highlightElement.querySelector('.chat-icon')) {
              //   this.removeChatIcon(highlightElement)
              // }
              setTimeout(() => {
                if (
                  highlight.noteCatalogue &&
                  !highlightElement.querySelector('.chat-icon')
                ) {
                  this.commentsMap[highlight.unique_id] = {
                    text: '',
                    commentAdded: true,
                  };
                  this.addChatIcon(highlightElement);
                }
              }, 0);
            }
          });
        });
      }, 1000);
    }
  }

  showTooltip(event: MouseEvent, index?): void {
    const selection = window.getSelection();
    if (selection && selection.toString().length > 0) {
      this.selectedRange = selection.getRangeAt(0);
      this.selectedText = selection.toString();

      // Determine the start and end indices
      const startContainer = this.selectedRange.startContainer;
      const endContainer = this.selectedRange.endContainer;
      const startOffset = this.selectedRange.startOffset;
      const endOffset = this.selectedRange.endOffset;

      let startIndex = 0;
      let endIndex = 0;

      if (startContainer === endContainer) {
        // If selection is within the same container
        startIndex = startOffset;
        endIndex = endOffset;
      } else {
        // If selection spans multiple containers
        if (
          startContainer.nodeType === Node.TEXT_NODE &&
          endContainer.nodeType === Node.TEXT_NODE
        ) {
          const parentElement = this.selectedRange.commonAncestorContainer;

          const textContentBeforeStart = Array.from(parentElement.childNodes)
            .slice(
              0,
              Array.from(parentElement.childNodes).indexOf(
                startContainer as ChildNode
              )
            ) // Explicit type assertion
            .map((node) => (node.textContent || '').length)
            .reduce((acc, length) => acc + length, 0);

          const textContentBeforeEnd = Array.from(parentElement.childNodes)
            .slice(
              0,
              Array.from(parentElement.childNodes).indexOf(
                endContainer as ChildNode
              )
            ) // Explicit type assertion
            .map((node) => (node.textContent || '').length)
            .reduce((acc, length) => acc + length, 0);

          startIndex = textContentBeforeStart + startOffset;
          endIndex = textContentBeforeEnd + endOffset;
        }
      }

      console.log('Selected text:', this.selectedText);
      console.log('Start index:', startIndex);
      console.log('End index:', endIndex);

      // Existing tooltip positioning logic
      const rect = this.selectedRange.getBoundingClientRect();
      this.tooltipVisible = true;
      setTimeout(() => {
        if (this.tooltipRef && this.tooltipRef.nativeElement) {
          const tooltipElement = this.tooltipRef.nativeElement as HTMLElement;
          const tooltipHeight = tooltipElement.offsetHeight;
          const tooltipWidth = tooltipElement.offsetWidth;
          let top = rect.top + window.scrollY - tooltipHeight - 210;
          let left =
            rect.left +
            window.scrollX +
            rect.width / 2 -
            tooltipWidth / 2 -
            300;
          this.tooltipPosition = {
            x: left,
            y: top,
          };
          this.isTooltipPositionSet = true;
          this.tooltipVisible = true;
          this.hoveredHighlight = false;
        }
      }, 50);
      this.hoveredHighlight = false;
    } else if (
      event.target instanceof HTMLElement &&
      event.target.classList.contains('highlight')
    ) {
      // Highlight hover logic (unchanged)
      this.hoveredHighlight = true;
      this.tooltipVisible = true;
      const rect = (event.target as HTMLElement).getBoundingClientRect();
      setTimeout(() => {
        const tooltipElement = this.tooltipRef.nativeElement as HTMLElement;
        const tooltipHeight = tooltipElement.offsetHeight;
        const tooltipWidth = tooltipElement.offsetWidth;
        let top = rect.top + window.scrollY - tooltipHeight - 210;
        let left =
          rect.left + window.scrollX + rect.width / 2 - tooltipWidth / 2 - 300;
        this.tooltipPosition = { x: left, y: top };
        this.commentTooltipPosition = { x: left, y: top + 40 };
        this.isTooltipPositionSet = true;
        this.hoveredElement = event.target as HTMLElement;
      }, 50);
      this.hoveredElement = event.target as HTMLElement;
      this.currentHighlightColor =
        this.rgbToHex(event.target.style.backgroundColor) ||
        this.currentHighlightColor ||
        '#D9E2FF';
      this.tooltipVisible = true;
    } else {
      this.tooltipVisible = false;
      this.colorPickerVisible = false;
      this.commentTooltipVisible = false;
      this.currentCommentID = null;
    }
  }

  // showTooltip(event: MouseEvent, index?): void {
  //   const selection = window.getSelection();
  //   if (selection && selection.toString().length > 0) {
  //     this.selectedRange = selection.getRangeAt(0);
  //     this.selectedText = selection.toString();
  //     const rect = this.selectedRange.getBoundingClientRect();
  //     this.tooltipVisible = true;
  //     setTimeout(() => {
  //       if (this.tooltipRef && this.tooltipRef.nativeElement) {
  //         const tooltipElement = this.tooltipRef.nativeElement as HTMLElement;
  //         const tooltipHeight = tooltipElement.offsetHeight;
  //         const tooltipWidth = tooltipElement.offsetWidth;
  //         let top = rect.top + window.scrollY - tooltipHeight - 210;
  //         let left =
  //           rect.left +
  //           window.scrollX +
  //           rect.width / 2 -
  //           tooltipWidth / 2 -
  //           300;
  //         this.tooltipPosition = {
  //           x: left,
  //           y: top,
  //         };
  //         this.isTooltipPositionSet = true;
  //         this.tooltipVisible = true;
  //         this.hoveredHighlight = false;
  //       }
  //     }, 50);
  //     this.hoveredHighlight = false;
  //   } else if (
  //     event.target instanceof HTMLElement &&
  //     event.target.classList.contains('highlight')
  //   ) {
  //     this.hoveredHighlight = true;
  //     this.tooltipVisible = true;
  //     const rect = (event.target as HTMLElement).getBoundingClientRect();
  //     setTimeout(() => {
  //       const tooltipElement = this.tooltipRef.nativeElement as HTMLElement;
  //       const tooltipHeight = tooltipElement.offsetHeight;
  //       const tooltipWidth = tooltipElement.offsetWidth;
  //       let top = rect.top + window.scrollY - tooltipHeight - 210;
  //       let left =
  //         rect.left + window.scrollX + rect.width / 2 - tooltipWidth / 2 - 300;
  //       this.tooltipPosition = { x: left, y: top };
  //       this.commentTooltipPosition = { x: left, y: top + 40 };
  //       this.isTooltipPositionSet = true;
  //       this.hoveredElement = event.target as HTMLElement;
  //     }, 50);
  //     this.hoveredElement = event.target as HTMLElement;
  //     this.currentHighlightColor =
  //       this.rgbToHex(event.target.style.backgroundColor) ||
  //       this.currentHighlightColor ||
  //       '#D9E2FF';
  //     this.tooltipVisible = true;
  //   } else {
  //     this.tooltipVisible = false;
  //     this.colorPickerVisible = false;
  //     this.commentTooltipVisible = false;
  //     this.currentCommentID = null;
  //   }
  // }

  showElementTooltip(type: string) {
    switch (type) {
      case 'highlight':
        this.elementTooltipText = 'Highlight';
        break;
      case 'color-picker':
        this.elementTooltipText = 'Change color';
        break;
      case 'comment':
        this.elementTooltipText = 'Add note';
        break;
      case 'delete-highlight':
        this.elementTooltipText = 'Remove highlight';
        break;
      case 'add-notebook':
        this.elementTooltipText = 'Add to a list';
        break;
      case 'close':
        this.elementTooltipText = 'Close';
        break;
      case 'more':
        this.elementTooltipText = 'More options';
        break;
      case 'delete-note':
        this.elementTooltipText = 'Delete Note';
        break;
      default:
        break;
    }

    this.elementTooltipVisible = true;
    this.elementTooltipPosition = {
      x: this.tooltipPosition.x + 50,
      y: this.tooltipPosition.y - 29,
    };
  }

  hideElementTooltip() {
    this.elementTooltipVisible = false;
    this.elementTooltipText = '';
  }

  addHighlight(): void {
    if (this.selectedRange) {
      // Generate unique ID for the highlight
      this.highlightCounter = uuidv4();
      this.currentHighlightId = 'h' + this.highlightCounter;

      // Extract the parent element and full text content
      const parentElement =
        this.selectedRange.commonAncestorContainer.parentElement;
      if (!parentElement) return;

      const fullText = parentElement.textContent || '';
      const startIndex = this.selectedRange.startOffset;
      const endIndex = this.selectedRange.endOffset;

      // Validate indices
      if (
        startIndex < 0 ||
        endIndex > fullText.length ||
        startIndex >= endIndex
      ) {
        console.error('Invalid start or end index.');
        return;
      }

      // Split the text into parts: before, highlight, after
      const beforeHighlight = fullText.slice(0, startIndex);
      const highlightText = fullText.slice(startIndex, endIndex);
      const afterHighlight = fullText.slice(endIndex);

      // Create the highlight span with unique ID and style
      const highlightSpan = `<span id="${
        this.currentHighlightId
      }" class="highlight" style="background-color: ${
        this.currentHighlightColor || '#D9E2FF'
      };">${highlightText}</span>`;

      // Update the parent element's content
      parentElement.innerHTML = `${beforeHighlight}${highlightSpan}${afterHighlight}`;

      // Save the highlight details for future reference
      this.saveHighlight(
        this.currentHighlightId,
        highlightText,
        this.currentHighlightColor || '#D9E2FF'
      );

      // Reset selection and tooltip
      this.selectedRange = null;
      this.hideTooltip();
    }
  }

  addnotebook() {
    if (this.hoveredElement) {
      const highlightId = this.hoveredElement.id;
      const dialogConfig = new MatDialogConfig();
      dialogConfig.data = {
        notebooks: this.availableNotebook,
        contentId: this.recivedContent['_id'],
        isNotebookAlreadyAssigned: this.recivedContent['category']
          ? true
          : false,
        isNotebook: true,
        unique_id: highlightId,
      };
      dialogConfig.panelClass = 'assign-category-holder';
      dialogConfig.width = '614px';
      dialogConfig.height = '308px';
      const dialogRef = this.dialog.open(
        SelectcreatenotebookComponent,
        dialogConfig
      );
      dialogRef.afterClosed().subscribe((result) => {
        this.hideTooltip();
        if (result) {
          let payload = {
            id: this.recivedContent['_id'],
            category: result['categoryId'],
          };
          // this.contentSVC.onUpdateContent(payload).subscribe((res) => {
          //   this.snackBar.openFromComponent(CommonsnackbarComponent, {
          //     duration: 3000,
          //     horizontalPosition: 'center',
          //     verticalPosition: 'top',
          //     data: {
          //       message: 'Note assigned to content succesfully!',
          //       type: 'success',
          //     },
          //     panelClass: 'll-snackbar',
          //   });
          // });
        }
      });
    }
  }

  // addHighlight(): void {
  //   if (this.selectedRange) {
  //     this.highlightCounter = uuidv4();
  //     this.currentHighlightId = 'h' + this.highlightCounter;
  //     const startContainer = this.selectedRange.startContainer;
  //     const endContainer = this.selectedRange.endContainer;
  //     const highlightedText = this.selectedText;
  //     if (startContainer === endContainer) {
  //       this.highlightRange(
  //         this.selectedRange,
  //         '#D9E2FF',
  //         this.currentHighlightId
  //       );
  //     } else {
  //       this.highlightMultiRange(
  //         startContainer,
  //         endContainer,
  //         this.selectedRange
  //       );
  //     }
  //     this.isHighlightGettingAdded = true;
  //     this.saveHighlight(
  //       this.currentHighlightId,
  //       highlightedText,
  //       this.currentHighlightColor || '#D9E2FF'
  //     );
  //     this.selectedRange = null;
  //     this.hideTooltip();
  //   }
  // }

  saveHighlight(uniqueId, text, color) {
    this.hideTooltip();
    this.hideCommentTooltip();
    this.hideColorPicker();
    setTimeout(() => {
      const element = this.elementRef.nativeElement.querySelector(
        `#${uniqueId}`
      );
      const updatedSourceContent = this.extractSourceContent();
      const payload = {
        unique_id: uniqueId,
        text: text,
        content_id: this.recivedContent['_id'],
        source_content: updatedSourceContent,
        style: {
          'background-color': color,
        },
        source_content_type: this.isSummary ? 'summary' : 'source_content',
      };
      this.highlight.addHighlight(payload).subscribe(
        (res) => {
          this.isHighlightGettingAdded = false;
          this.recivedContent = res['payload'];
          this.newContent.emit(this.recivedContent);
          this.hideTooltip();
        },
        (error) => {
          this.isHighlightGettingAdded = false;
        }
      );
    }, 500);
  }

  extractSourceContent() {
    let type;
    if (this.isSummary) {
      type = '.summary-high';
    } else {
      type = '.received-content';
    }
    const content = document.querySelector(type);
    if (content) {
      const clonedEl = content.cloneNode(true) as HTMLElement;
      this.removeInlineStyles(clonedEl);
      const spansToRemove = clonedEl.querySelectorAll('span.chat-icon');
      spansToRemove.forEach((span) => span.remove());
      return clonedEl.innerHTML;
    }
    return '';
  }

  removeInlineStyles(element: HTMLElement): void {
    element.removeAttribute('style');
    Array.from(element.children).forEach((child) => {
      this.removeInlineStyles(child as HTMLElement);
    });
  }

  highlightRange(range: Range, color: string, id: string): void {
    const span = this.renderer.createElement('span');
    this.renderer.addClass(span, 'highlight');
    this.renderer.setStyle(span, 'background-color', color);
    this.renderer.setAttribute(span, 'id', id);
    range.surroundContents(span);
  }

  highlightElement(
    element: HTMLElement,
    color: string,
    id: string
  ): DocumentFragment {
    const fragment = document.createDocumentFragment();
    Array.from(element.childNodes).forEach((childNode) => {
      if (childNode.nodeType === Node.TEXT_NODE) {
        const span = this.renderer.createElement('span');
        this.renderer.addClass(span, 'highlight');
        this.renderer.setStyle(span, 'background-color', color);
        this.renderer.setAttribute(span, 'id', id);
        span.textContent = childNode.textContent;
        fragment.appendChild(span);
      } else if (childNode.nodeType === Node.ELEMENT_NODE) {
        const childFragment = this.highlightElement(
          childNode as HTMLElement,
          color,
          id
        );
        fragment.appendChild(childFragment);
      }
    });
    return fragment;
  }

  highlightMultiRange(
    startContainer: Node,
    endContainer: Node,
    range: Range
  ): void {
    const startRange = document.createRange();
    startRange.setStart(startContainer, range.startOffset);
    startRange.setEnd(startContainer, startContainer.textContent?.length || 0);
    const endRange = document.createRange();
    endRange.setStart(endContainer, 0);
    endRange.setEnd(endContainer, range.endOffset);
    this.highlightRange(startRange, '#D9E2FF', this.currentHighlightId);
    this.highlightRange(endRange, '#D9E2FF', this.currentHighlightId);
    let currentNode: Node | null = startContainer.parentNode?.nextSibling;
    while (currentNode && currentNode !== endContainer.parentNode) {
      if (currentNode.nodeType === Node.ELEMENT_NODE) {
        const middleRange = document.createRange();
        middleRange.selectNodeContents(currentNode);
        this.highlightRange(middleRange, '#D9E2FF', this.currentHighlightId);
      }
      currentNode = (currentNode as ChildNode).nextSibling;
    }
  }

  wrapContentsInHighlight(
    fragment: DocumentFragment | HTMLElement,
    color: string,
    id: string
  ): void {
    const nodes = Array.from(fragment.childNodes);

    nodes.forEach((node) => {
      if (node.nodeType === Node.TEXT_NODE && node.textContent?.trim()) {
        const span = this.renderer.createElement('span');
        this.renderer.addClass(span, 'highlight');
        this.renderer.setStyle(span, 'background-color', color);
        this.renderer.setAttribute(span, 'id', id);
        span.textContent = node.textContent;
        fragment.replaceChild(span, node);
      } else if (node.nodeType === Node.ELEMENT_NODE) {
        this.wrapContentsInHighlight(node as HTMLElement, color, id);
      }
    });
  }

  deleteNote(): void {
    if (this.hoveredElement) {
      const highlightId = this.hoveredElement.id;
      if (this.commentsMap[highlightId]) {
        setTimeout(() => {
          const payload = {
            content_id: this.recivedContent['_id'],
            highlight_id: highlightId,
            comment_id: this.commentsMap[highlightId].id || null,
          };
          this.highlight.deleteComment(payload).subscribe((res) => {
            if (res) {
              this.recivedContent['notes'] = res['payload']['notes'];
              this.newContent.emit(this.recivedContent);
              delete this.commentsMap[highlightId];
              this.removeChatIcon(this.hoveredElement);
            }
          });
        }, 1000);
        this.hideCommentTooltip();
      }
    }
  }

  deletApiHighlight(id) {
    this.hideTooltip();
    this.hideCommentTooltip();
    this.hideColorPicker();
    this.isHighlightGettingAdded = true;
    setTimeout(() => {
      const content = this.extractSourceContent();
      const payload = {
        content_id: this.id,
        unique_id: id,
        source_content: content,
        source_content_type: this.isSummary ? 'summary' : 'source_content',
      };
      this.highlight.deleteHighlight(payload).subscribe(
        (res) => {
          this.isHighlightGettingAdded = false;
          this.recivedContent = res['payload'];
          this.newContent.emit(this.recivedContent);
          this.hideTooltip();
        },
        (error) => {
          this.isHighlightGettingAdded = false;
        }
      );
    }, 1000);
  }

  removeChatIcon(highlightElement: HTMLElement): void {
    const chatIcon = highlightElement.querySelector('.chat-icon');
    if (chatIcon) {
      this.renderer.removeChild(highlightElement, chatIcon);
    }
  }

  deleteHighlight(index?): void {
    if (this.hoveredElement) {
      const highlightId = this.hoveredElement.id;
      this.removeChatIcon(this.hoveredElement);
      delete this.commentsMap[highlightId];
      const highlights = this.elementRef.nativeElement.querySelectorAll(
        `#${highlightId}`
      );
      highlights.forEach((highlight: HTMLElement) => {
        const parent = highlight.parentNode;
        while (highlight.firstChild) {
          parent.insertBefore(highlight.firstChild, highlight);
        }
        parent.removeChild(highlight);
      });
      this.hoveredElement = null;
      this.hideTooltip();
      this.deletApiHighlight(highlightId);
    }
  }

  showColorPicker(): void {
    if (this.hoveredElement) {
      const rect = this.hoveredElement.getBoundingClientRect();
      this.colorPickerVisible = true;
      if (this.commentTooltipVisible) this.commentTooltipVisible = false;
      setTimeout(() => {
        if (this.colorPickerRef && this.colorPickerRef.nativeElement) {
          const colorPickerElement = this.colorPickerRef
            .nativeElement as HTMLElement;
          const colorPickerHeight = colorPickerElement.offsetHeight;
          const colorPickerWidth = colorPickerElement.offsetWidth;
          const top = rect.top + window.scrollY - colorPickerHeight - 100;
          const left =
            rect.left +
            window.scrollX +
            rect.width / 2 -
            colorPickerWidth / 2 -
            300;
          this.colorPickerPosition = {
            x: left,
            y: top,
          };
          this.isColorPickerPositionSet = true;
          this.colorPickerVisible = true;
        }
      }, 50);
    }
  }

  changeHighlightColor(color: string): void {
    if (this.hoveredElement) {
      const highlightId = this.hoveredElement.id;
      const highlights = this.elementRef.nativeElement.querySelectorAll(
        `#${highlightId}`
      );
      highlights.forEach((highlight: HTMLElement) => {
        this.renderer.setStyle(highlight, 'background-color', color);
        this.selectedText = this.selectedText + highlight.innerHTML;
      });
      this.saveHighlight(highlightId, this.selectedText, color);
      this.selectedText = '';
      this.hideColorPicker();
      this.currentHighlightColor = color;
    }
  }

  showCommentTooltilVisible() {
    if (this.hoveredElement) {
      if (this.colorPickerVisible) this.colorPickerVisible = false;
      const rect = this.hoveredElement.getBoundingClientRect();
      this.commentTooltipVisible = true;
      setTimeout(() => {
        if (this.commentRef && this.commentRef.nativeElement) {
          const commentElement = this.commentRef.nativeElement as HTMLElement;
          const commentHeight = commentElement.offsetHeight;
          const commentWidth = commentElement.offsetWidth;
          const top = rect.top + window.scrollY - commentHeight - 150;
          const left =
            rect.left +
            window.scrollX +
            rect.width / 2 -
            commentWidth / 2 -
            300;
          // this.commentTooltipPosition = {
          //   x: left,
          //   y: top,
          // };
          this.commentTooltipVisible = true;
          const highlightId = this.hoveredElement.id;
          if (!this.commentsMap[highlightId]) {
            this.commentText = '';
          }
        }
      }, 50);
    }
  }

  addComment(text: string) {
    if (this.hoveredElement && text) {
      const highlightId = this.hoveredElement.id;
      const selection = window.getSelection();
      if (selection && selection.rangeCount > 0) {
        const range = selection.getRangeAt(0);
        this.addChatIcon(this.hoveredElement, range);
      }
      const payload = {
        highlight_id: highlightId,
        content_id: this.recivedContent['_id'],
        comment: text,
        comment_id: this.currentCommentID || null,
      };
      this.highlight.addComment(payload).subscribe(
        (res) => {
          this.currentCommentID = null;
          this.commentsMap[highlightId] = {
            text: res['payload']['notes'][0]['comment'],
            commentAdded: true,
            id: res['payload']['notes'][0]['note_id'],
          };
          this.recivedContent['notes'] = res['payload']['notes'];
          this.recivedContent['highlights'].forEach((highlight) => {
            if (
              highlight['unique_id'] === highlightId &&
              !highlight?.noteCatalogue
            ) {
              highlight.noteCatalogue = res['payload']['_id'];
            }
          });
          this.newContent.emit(this.recivedContent);
        },
        (error) => {
          this.currentCommentID = null;
          this.removeChatIcon(this.hoveredElement);
        }
      );
      this.hideCommentTooltip();
    }
  }

  addChatIcon(highlightElement, range?: Range): void {
    const highlightId = highlightElement.id;
    const highlights = Array.from(
      this.elementRef.nativeElement.querySelectorAll(
        `span[id="${highlightId}"]`
      )
    );
    if (highlights.length > 0) {
      const lastHighlight = highlights[highlights.length - 1] as HTMLElement;
      if (!lastHighlight.querySelector('.chat-icon')) {
        const chatIcon = this.renderer.createElement('span');
        this.renderer.addClass(chatIcon, 'chat-icon');
        chatIcon.innerHTML = `<svg width="18" height="18" viewBox="0 0 18 18" fill="none" xmlns="http://www.w3.org/2000/svg">
          <g clip-path="url(#clip0_2098_15112)">
          <path d="M8.99995 0.750001C7.5442 0.749349 6.11421 1.13408 4.85532 1.8651C3.59642 2.59612 2.55347 3.64737 1.83247 4.91203C1.11146 6.17669 0.738086 7.60968 0.75029 9.06538C0.762494 10.5211 1.15984 11.9476 1.90195 13.2L0.795698 16.2435C0.754479 16.3568 0.741161 16.4783 0.756874 16.5978C0.772587 16.7173 0.816867 16.8312 0.885963 16.93C0.95506 17.0287 1.04694 17.1094 1.15382 17.1651C1.26069 17.2208 1.37942 17.2499 1.49995 17.25C1.58739 17.2498 1.67415 17.2346 1.75645 17.205L4.79995 16.098C5.89223 16.7451 7.11912 17.1313 8.38509 17.2267C9.65106 17.3221 10.922 17.124 12.0989 16.6478C13.2758 16.1717 14.3269 15.4304 15.1704 14.4816C16.014 13.5328 16.6271 12.4021 16.9622 11.1776C17.2973 9.95302 17.3453 8.66767 17.1024 7.42156C16.8595 6.17546 16.3323 5.00222 15.5618 3.99319C14.7913 2.98416 13.7984 2.16656 12.6602 1.60404C11.5221 1.04152 10.2695 0.749253 8.99995 0.750001Z" fill="#242D34"/>
          </g>
          <defs>
          <clipPath id="clip0_2098_15112">
          <rect width="18" height="18" fill="white"/>
          </clipPath>
          </defs>
          </svg>
          `;
        chatIcon.addEventListener('click', () => {
          this.hoveredElement = lastHighlight;
          this.showComment(lastHighlight);
        });
        this.renderer.appendChild(lastHighlight, chatIcon);
      }
    }
  }

  showComment(highlightElement: HTMLElement): void {
    const highlightId = highlightElement.id;
    let note_id;
    this.recivedContent.highlights.forEach((high) => {
      if (high.unique_id === highlightId) {
        note_id = high.noteCatalogue;
      }
    });
    if (note_id) {
      this.highlight.fetchComment(note_id).subscribe((res) => {
        if (res) {
          this.commentsMap[highlightId] = {
            text: res['payload']['notes'][0]['comment'],
            commentAdded: true,
            id: res['payload']['notes'][0]['note_id'],
          };
          this.currentCommentID = res['payload']['notes'][0]['note_id'];
          if (this.commentsMap[highlightId]) {
            this.commentText = this.commentsMap[highlightId]?.text || '';
          } else {
            this.commentText = '';
          }
          const rect = highlightElement.getBoundingClientRect();
          this.commentTooltipVisible = true;
          setTimeout(() => {
            const tooltipElement = this.commentRef.nativeElement as HTMLElement;
            const tooltipHeight = tooltipElement.offsetHeight;
            const tooltipWidth = tooltipElement.offsetWidth;
            let top = rect.top + window.scrollY - tooltipHeight - 70;
            let left =
              rect.left +
              window.scrollX +
              rect.width / 2 -
              tooltipWidth / 2 -
              235;
            this.commentTooltipPosition = {
              x: left,
              y: top,
            };
          }, 50);
        }
      });
    }
  }

  saveComment(): void {
    if (this.hoveredElement) {
      const highlightId = this.hoveredElement.id;
      if (this.commentsMap[highlightId] && highlightId) {
        this.commentsMap[highlightId].text = this.commentText;
        const payload = {
          highlight_id: highlightId,
          content_id: this.recivedContent['_id'],
          comment: this.commentText,
          comment_id: this.currentCommentID || null,
        };
        this.highlight.addComment(payload).subscribe(
          (res) => {
            this.currentCommentID = null;
            this.commentsMap[highlightId] = {
              text: res['payload']['notes'][0]['comment'],
              commentAdded: true,
              id: res['payload']['notes'][0]['note_id'],
            };
            this.recivedContent['notes'] = res['payload']['notes'];
            this.recivedContent['highlights'].forEach((highlight) => {
              if (
                highlight['unique_id'] === highlightId &&
                !highlight?.noteCatalogue
              ) {
                highlight.noteCatalogue = res['payload']['_id'];
              }
            });
            this.newContent.emit(this.recivedContent);
            this.commentText = '';
          },
          (error) => {
            this.currentCommentID = null;
          }
        );
      } else {
        this.addComment(this.commentText);
      }
      this.commentText = '';
      this.commentTooltipVisible = false;
      this.tooltipVisible = false;
    }
  }

  hideCommentTooltip() {
    this.elementTooltipVisible = false;
    this.commentTooltipVisible = false;
    this.currentCommentID = null;
  }

  hideColorPicker(): void {
    this.elementTooltipVisible = false;
    this.colorPickerVisible = false;
    this.isColorPickerPositionSet = false;
  }

  hideTooltip(): void {
    this.elementTooltipVisible = false;
    this.tooltipVisible = false;
    this.hoveredHighlight = false;
    this.isTooltipPositionSet = false;
    this.hoveredElement = null;
  }
  rgbToHex(rgb: string): string {
    const [r, g, b] = rgb.match(/\d+/g)!.map(Number);
    const hexR = r.toString(16).padStart(2, '0').toUpperCase();
    const hexG = g.toString(16).padStart(2, '0').toUpperCase();
    const hexB = b.toString(16).padStart(2, '0').toUpperCase();
    return `#${hexR}${hexG}${hexB}`;
  }
  ngOnDestroy() {
    this.unsubscribe$.next();
    this.unsubscribe$.complete();
  }
}
