import {
  Component,
  EventEmitter,
  inject,
  Input,
  OnInit,
  Output,
  PLATFORM_ID,
  SimpleChanges,
} from '@angular/core';
import { Router } from '@angular/router';
import { UtilityService } from '../../non-http/utility.service';
import { LearningplanService } from '../../http/learningplan.service';
import { UserInfo } from '../../models/userinfo';
import { UsertokenService } from '../../http/usertoken.service';
import { DatePipe, isPlatformBrowser, NgClass, NgStyle } from '@angular/common';
import { MatTooltipModule } from '@angular/material/tooltip';
import { MatDialog, MatDialogConfig } from '@angular/material/dialog';
import { ImprovecontentdialogComponent } from '../matdialogs/improvecontentdialog/improvecontentdialog.component';
import { DuedatedialogComponent } from '../matdialogs/duedatedialog/duedatedialog.component';
import { MatMenuModule } from '@angular/material/menu';
import { DuplicatelpdialogComponent } from '../matdialogs/duplicatelpdialog/duplicatelpdialog.component';
import { ManagequizdialogComponent } from '../matdialogs/managequizdialog/managequizdialog.component';
import { QuizpreviewdialogComponent } from '../matdialogs/quizpreviewdialog/quizpreviewdialog.component';
import { GeneratecontentdialogComponent } from '../matdialogs/generatecontentdialog/generatecontentdialog.component';
import { MatSnackBar } from '@angular/material/snack-bar';
import { CommonsnackbarComponent } from '../toastr/commonsnackbar/commonsnackbar.component';
import { LPCONTENTKIND } from '../../constants/lpContentKind';

@Component({
  selector: 'app-learning-plan-content-list-card',
  imports: [NgClass, DatePipe, MatTooltipModule, MatMenuModule, NgStyle],
  templateUrl: './learning-plan-content-list-card.component.html',
  styleUrl: './learning-plan-content-list-card.component.scss',
})
export class LearningPlanContentListCardComponent implements OnInit {
  private router = inject(Router);
  public utilitySVC = inject(UtilityService);
  private learningPlanSVC = inject(LearningplanService);
  private userTokenSVC = inject(UsertokenService);
  private platformId = inject(PLATFORM_ID);
  private dialog = inject(MatDialog);
  private snackBar = inject(MatSnackBar);

  @Input() index: number = 0;
  @Output() delete = new EventEmitter<void>();
  @Input() learningPlanDetails = null;
  @Input() content = null;
  @Output() contentSelectionChanged = new EventEmitter<{
    content: any;
    selected: boolean;
  }>();
  public currentUser: UserInfo;
  public isHovered = false;
  public isSelected = false;
  @Input() resetCounter = 0;
  @Input() creationType = 'outline';
  public contentTypes = [];

  public selectedContentType: string;
  public flashcardCount = 3;
  public flashcardOptions = [
    { value: 3, label: 'Default: 3 cards' },
    { value: 5, label: '5 cards' },
    { value: 10, label: '10 cards' },
    { value: 15, label: '15 cards' },
    { value: 20, label: '20 cards' },
  ];

  ngOnInit(): void {
    if (isPlatformBrowser(this.platformId)) {
      this.userTokenSVC.currentUser.subscribe((x) => {
        this.currentUser = x;
      });
      this.updateContentTypes();
    }
  }

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['resetCounter']) {
      this.isSelected = false;
    }
    if (changes['content']) {
      this.updateContentTypes();
    }
  }

  private updateContentTypes(): void {
    this.contentTypes = LPCONTENTKIND.map((item) => ({
      ...item,
      isSelected: this.content?.kind === item.value,
    }));

    // Set the selected content type based on current content kind
    this.selectedContentType = this.content?.kind || 'TEXT';
  }

  getContentKindLabel(kind: string): string {
    const contentType = LPCONTENTKIND.find((item) => item.value === kind);
    return contentType ? contentType.label : kind;
  }

  toggleHover(state: boolean) {
    this.isHovered = state;
  }

  // Check if learning plan is approved
  get isLearningPlanApproved(): boolean {
    return this.learningPlanDetails?.status === 'APPROVED';
  }

  // Get minimum date (today + 1 day)
  get minDate(): Date {
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    return tomorrow;
  }

  // Get maximum date (content's due date)
  get maxDate(): Date {
    return this.learningPlanDetails?.dueDate
      ? new Date(this.learningPlanDetails.dueDate)
      : null;
  }

  onRouteToExtractionPage(title: string, refId: string) {
    let receivedTitle = title
      .toLowerCase()
      .replaceAll(' ', '-')
      .replace(/[^\w\-]/g, '');
    let receivedRefId = refId;
    if (
      this.currentUser.payload.user.role === 'EMPLOYEE' &&
      !this.learningPlanDetails.isPersonalPlan
    ) {
      this.router.navigate([`/content/${this.content.id}/${receivedTitle}`], {
        queryParams: {
          learningplanid: this.learningPlanDetails.id,
        },
      });
    } else {
      if (this.learningPlanDetails.approvalType === 'MANUAL') {
        this.router.navigate([`/content/${receivedRefId}/${receivedTitle}`], {
          queryParams: {
            isApproved: this.content.isApproved,
            approvalType: this.learningPlanDetails.approvalType,
            lpId: this.learningPlanDetails.id,
            lpContentId: this.content.learningPlanContentId,
          },
        });
      } else {
        this.router.navigate([`/content/${receivedRefId}/${receivedTitle}`]);
      }
    }
  }

  onRemoveContent(event) {
    event.stopPropagation();
    let payload = {
      learningPlanId: this.learningPlanDetails.id,
      contentIds: [this.content.id],
    };
    this.learningPlanSVC.onDeleteLearningPlanContents(payload).subscribe({
      next: (res) => {
        window.location.reload();
      },
    });
  }

  onRejectReplaceLearningPlanContent(event, content) {
    event.stopPropagation();
    let payload = {
      learningPlanContentId: content.learningPlanContentId,
    };
    this.learningPlanSVC.onRejectReplaceLearningPlanContent(payload).subscribe({
      next: (res) => {
        window.location.reload();
      },
    });
  }

  onImproveContent(event, contentId: string) {
    event.stopPropagation();
    const dialogRef = this.dialog.open(ImprovecontentdialogComponent, {
      width: '50%',
      panelClass: 'improve-content-dialog',
      data: {
        contentId: contentId,
      },
    });

    dialogRef.afterClosed().subscribe((result) => {
      if (result) {
        window.location.reload();
      }
    });
  }

  onOpenDuplicateLPDialog(contentId: string) {
    const dialogConfig = new MatDialogConfig();
    dialogConfig.panelClass = 'duplicate-lp-dialog';
    dialogConfig.data = {
      learningPlanId: this.learningPlanDetails.id,
      contentIds: [contentId],
    };
    const dialogRef = this.dialog.open(
      DuplicatelpdialogComponent,
      dialogConfig
    );
    dialogRef.afterClosed().subscribe((payload) => {
      if (payload) {
        this.snackBar.openFromComponent(CommonsnackbarComponent, {
          duration: 3000,
          horizontalPosition: 'center',
          verticalPosition: 'top',
          data: {
            message: 'Duplicated learning plan created, please check draft',
            type: 'success',
          },
          panelClass: 'll-snackbar',
        });
        this.router.navigate(['/learning-plans/list']);
      }
    });
  }

  onAddQuiz(event) {
    event.stopPropagation();
    const dialogRef = this.dialog.open(ManagequizdialogComponent, {
      panelClass: 'manage-quiz-dialog',
      data: {
        contentId: this.content.learningPlanContentId,
      },
    });

    dialogRef.afterClosed().subscribe((result) => {
      if (result) {
        window.location.reload();
      }
    });
  }

  onPreviewQuiz(event) {
    event.stopPropagation();
    const dialogRef = this.dialog.open(QuizpreviewdialogComponent, {
      panelClass: 'quiz-preview-dialog',
      data: {
        contentId: this.content.learningPlanContentId,
        contentTitle: this.content.title,
      },
    });

    dialogRef.afterClosed().subscribe((result) => {
      if (result) {
        // Quiz preview was closed successfully
        console.log('Quiz preview closed');
      }
    });
  }

  onAddDueDate(event) {
    event.stopPropagation();
    const dialogRef = this.dialog.open(DuedatedialogComponent, {
      width: '400px',
      panelClass: 'due-date-dialog',
      data: {
        minDate: this.minDate,
        maxDate: this.maxDate,
        contentId: this.content.id,
        learningPlanId: this.learningPlanDetails.id,
      },
    });

    dialogRef.afterClosed().subscribe((selectedDate) => {
      if (selectedDate) {
        this.setDueDate(selectedDate);
      }
    });
  }

  private setDueDate(dueDate: Date) {
    const payload = {
      contentId: this.content.id,
      learningPlanId: this.learningPlanDetails.id,
      dueDate: dueDate.toISOString(),
    };

    // Placeholder for API call
    this.learningPlanSVC.onSetDueDateToLPContent(payload).subscribe({
      next: (res) => {
        window.location.reload();
      },
      error: (err) => {
        console.error('Error setting due date:', err);
      },
    });
  }

  onSelectContent(event: Event) {
    event.stopPropagation();
    this.isSelected = !this.isSelected;
    this.contentSelectionChanged.emit({
      content: this.content,
      selected: this.isSelected,
    });
  }

  onGenerateLearningPlanContent(event: any, newContentKind?: string) {
    event.stopPropagation();

    // Create a copy of the content with the new kind if provided
    const contentData = newContentKind
      ? { ...this.content, kind: newContentKind }
      : this.content;

    const dialogRef = this.dialog.open(GeneratecontentdialogComponent, {
      panelClass: 'generate-content-dialog-overlay',
      data: {
        content: contentData,
        learningPlanId: this.learningPlanDetails?.id,
        isContentKindChange: !!newContentKind, // Flag to indicate this is a content kind change
      },
    });

    dialogRef.afterClosed().subscribe((result) => {
      if (result === true) {
        // Content generated successfully
        window.location.reload();
      } else if (result?.addMoreContext) {
        // Handle add more context flow if needed
        console.log('Add more context requested');
      }
    });
  }

  onContentTypeChange(contentType: any) {
    // Update all content types selection state
    this.contentTypes.forEach((type) => {
      type.isSelected = type.value === contentType.value;
    });

    // Update selected content type
    this.selectedContentType = contentType.value;

    // Reset flashcard count if switching away from flashcard
    if (contentType.value !== 'FLASH_CARD') {
      this.flashcardCount = 3;
    }

    // If the content type is different from the current content kind, trigger generation
    if (contentType.value !== this.content.kind) {
      // Open the generate content dialog with the new content type
      this.onGenerateLearningPlanContent(
        { stopPropagation: () => {} },
        contentType.value
      );
    }
  }

  onContentTypeSelect(contentType: any, event: Event) {
    event.stopPropagation();

    // Update all content types selection state
    this.contentTypes.forEach((type) => {
      type.isSelected = type.value === contentType.value;
    });

    // Update selected content type
    this.selectedContentType = contentType.value;

    // Reset flashcard count if switching away from flashcard
    if (contentType.value !== 'FLASH_CARD') {
      this.flashcardCount = 3;
    }
  }

  onFlashcardCountSelect(count: number, event: Event) {
    event.stopPropagation();
    this.flashcardCount = count;
  }
}
