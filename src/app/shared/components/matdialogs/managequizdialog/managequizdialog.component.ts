import { Component, inject, Inject } from '@angular/core';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { NgClass } from '@angular/common';

interface QuestionType {
  id: string;
  label: string;
  description?: string;
}

@Component({
  selector: 'app-managequizdialog',
  imports: [NgClass],
  templateUrl: './managequizdialog.component.html',
  styleUrl: './managequizdialog.component.scss',
})
export class ManagequizdialogComponent {
  public receivedData = null;
  public currentStep = 1;
  public selectedQuestionType: string = '';
  public numberOfQuestions = 5;
  public minQuestions = 2;
  public maxQuestions = 10;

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
    }
  }

  increaseQuestions() {
    if (this.numberOfQuestions < this.maxQuestions) {
      this.numberOfQuestions++;
    }
  }

  nextStep() {
    if (this.currentStep === 1 && this.selectedQuestionType) {
      this.currentStep = 2;
    } else if (this.currentStep === 2) {
      // Proceed to content selection or final step
      this.onCloseDialog(true);
    }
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
