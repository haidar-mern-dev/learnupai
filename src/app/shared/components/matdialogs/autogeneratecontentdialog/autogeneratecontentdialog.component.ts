import { Component, inject, Inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import {
  MatDialogModule,
  MatDialogRef,
  MAT_DIALOG_DATA,
} from '@angular/material/dialog';
import { LearningplanService } from '../../../http/learningplan.service';
import { of } from 'rxjs';
import { catchError, finalize } from 'rxjs/operators';

@Component({
  selector: 'app-autogeneratecontentdialog',
  standalone: true,
  imports: [CommonModule, MatDialogModule],
  templateUrl: './autogeneratecontentdialog.component.html',
  styleUrls: ['./autogeneratecontentdialog.component.scss'],
})
export class AutogeneratecontentdialogComponent {
  private learningPlanSVC = inject(LearningplanService);

  public isGenerating = false;
  public totalContents = 0;
  public processedContents = 0;
  public successfulGenerations = 0;
  public failedGenerations = 0;
  public generationResults: any[] = [];

  constructor(
    public dialogRef: MatDialogRef<AutogeneratecontentdialogComponent>,
    @Inject(MAT_DIALOG_DATA) public data: any
  ) {
    console.log(data);
    this.totalContents = this.data?.contents?.length || 0;
  }

  onClose(): void {
    if (!this.isGenerating) {
      this.dialogRef.close();
    }
  }

  onConfirmAutoGeneration(): void {
    if (this.totalContents === 0) {
      this.dialogRef.close(false);
      return;
    }

    this.startAutoGeneration();
  }

  private startAutoGeneration(): void {
    this.isGenerating = true;
    this.processedContents = 0;
    this.successfulGenerations = 0;
    this.failedGenerations = 0;
    this.generationResults = [];

    if (this.data.contents.length === 0) {
      this.isGenerating = false;
      this.onGenerationComplete();
      return;
    }

    // Process contents one by one
    this.processNextContent(0);
  }

  private processNextContent(index: number): void {
    if (index >= this.data.contents.length) {
      // All contents processed
      this.isGenerating = false;
      this.onGenerationComplete();
      return;
    }

    const content = this.data.contents[index];
    const payload = {
      id: content.id,
      title: content.title,
      description: content.description,
      kind: 'TEXT',
      estimatedDurationInMinutes: 10,
      externalLinks: [],
    };

    this.learningPlanSVC
      .onGenerateLearningPlanContent(payload, 'TEXT')
      .pipe(
        catchError((error) => {
          console.error(
            `Failed to generate content for item ${index + 1}:`,
            error
          );
          this.failedGenerations++;
          return of({
            error: true,
            contentId: content.id,
            message: error.message || 'Generation failed',
          });
        }),
        finalize(() => {
          this.processedContents++;
          // Process next content after current one completes
          this.processNextContent(index + 1);
        })
      )
      .subscribe({
        next: (result: any) => {
          if (!result.error) {
            this.successfulGenerations++;
          }
          this.generationResults.push(result);
          console.log(`Content ${index + 1} generation completed:`, result);
        },
        error: (error) => {
          console.error('Error in content generation process:', error);
        },
      });
  }

  private onGenerationComplete(): void {
    // Close dialog with results after a brief delay to show final state
    setTimeout(() => {
      this.dialogRef.close({
        success: true,
        totalContents: this.totalContents,
        successfulGenerations: this.successfulGenerations,
        failedGenerations: this.failedGenerations,
        results: this.generationResults,
      });
    }, 2000);
  }

  getProgressPercentage(): number {
    if (this.totalContents === 0) return 0;
    return Math.round((this.processedContents / this.totalContents) * 100);
  }
}
