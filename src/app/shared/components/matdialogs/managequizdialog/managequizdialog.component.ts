import { Component, inject, Inject } from '@angular/core';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { NgClass } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { LearningplanService } from '../../../http/learningplan.service';

interface QuestionType {
  id: string;
  label: string;
  description?: string;
}

@Component({
  selector: 'app-managequizdialog',
  imports: [NgClass, FormsModule],
  templateUrl: './managequizdialog.component.html',
  styleUrl: './managequizdialog.component.scss',
})
export class ManagequizdialogComponent {
  private learningPlanSVC = inject(LearningplanService);

  public receivedData = null;
  public currentStep = 1;
  public selectedQuestionType: string = '';
  public numberOfQuestions = 5;
  public minQuestions = 1;
  public passScore: number = 3;
  public isLoading = false;

  public questionTypes: QuestionType[] = [
    { id: 'MULTIPLE_CHOICE', label: 'Multiple Choice (single-answer)' },
    { id: 'TRUE_OR_FALSE', label: 'True/False Choice' },
    { id: 'SHORT_ANSWER', label: 'Short Answers' },
    { id: 'FILL_IN_THE_BLANK', label: 'Fill In the blanks' },
  ];

  constructor(
    private dialogRef: MatDialogRef<ManagequizdialogComponent>,
    @Inject(MAT_DIALOG_DATA) ReceivedData
  ) {
    if (ReceivedData !== null) {
      this.receivedData = ReceivedData;
    }
  }

  onCloseDialog(status: boolean) {
    this.dialogRef.close(status);
  }

  selectQuestionType(typeId: string) {
    this.selectedQuestionType = typeId;
  }

  decreaseQuestions() {
    if (this.numberOfQuestions > this.minQuestions) {
      this.numberOfQuestions--;
      // Adjust pass score if it exceeds the new number of questions
      if (this.passScore > this.numberOfQuestions) {
        this.passScore = this.numberOfQuestions;
      }
    }
  }

  increaseQuestions() {
    this.numberOfQuestions++;
    // Adjust pass score if it exceeds the new number of questions
    if (this.passScore > this.numberOfQuestions) {
      this.passScore = this.numberOfQuestions;
    }
  }

  onPassScoreChange(event: any) {
    const value = parseInt(event.target.value);

    // Ensure the value is within valid range
    if (value < 1) {
      this.passScore = 1;
    } else if (value > this.numberOfQuestions) {
      this.passScore = this.numberOfQuestions;
    } else {
      this.passScore = value;
    }
  }

  nextStep() {
    if (this.currentStep === 1 && this.selectedQuestionType) {
      this.currentStep = 2;
    } else if (this.currentStep === 2) {
      // Generate quiz with API call
      this.generateQuiz();
    }
  }

  private generateQuiz() {
    this.isLoading = true;

    // Calculate pass percentage from pass score and number of questions
    const passPercentage = Math.round(
      (this.passScore / this.numberOfQuestions) * 100
    );

    const payload = {
      learningPlanContentId: this.receivedData?.contentId,
      quizKind: this.selectedQuestionType,
      numberOfQuestions: this.numberOfQuestions,
      passPercentage: passPercentage,
      llmModelName: 'Gemini 2.5 Flash',
    };

    this.learningPlanSVC.onGenerateQuiz(payload).subscribe({
      next: (response) => {
        this.isLoading = false;
        this.onCloseDialog(true);
      },
      error: (error) => {
        this.isLoading = false;
        console.error('Error generating quiz:', error);
      },
    });
  }

  previousStep() {
    if (this.currentStep === 2) {
      this.currentStep = 1;
    }
  }

  canProceed(): boolean {
    if (this.currentStep === 1) {
      return this.selectedQuestionType !== '';
    }
    return true;
  }

  getStepTitle(): string {
    return this.currentStep === 1
      ? 'Choose what type of questions'
      : 'Choose how many questions';
  }

  getStepDescription(): string {
    if (this.currentStep === 1) {
      return 'Choose the type of questions you want from list below';
    }
    return 'How many questions do you want to add to this Quiz?';
  }
}
