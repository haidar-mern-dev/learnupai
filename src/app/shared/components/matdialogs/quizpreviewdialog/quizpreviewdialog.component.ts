import { Component, inject, Inject } from '@angular/core';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { NgClass } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { LearningplanService } from '../../../http/learningplan.service';

interface QuizQuestion {
  id: string;
  question: string;
  options: QuizOption[];
  questionType: string;
}

interface QuizOption {
  id: string;
  text: string;
  isCorrect: boolean;
}

@Component({
  selector: 'app-quizpreviewdialog',
  imports: [FormsModule],
  templateUrl: './quizpreviewdialog.component.html',
  styleUrl: './quizpreviewdialog.component.scss',
})
export class QuizpreviewdialogComponent {
  private learningPlanSVC = inject(LearningplanService);

  public receivedData = null;
  public isLoading = false;
  public quizData: any = null;
  public questions: QuizQuestion[] = [];
  public contentTitle: string = '';
  public currentQuestionIndex: number = 0;
  public totalQuestions: number = 0;
  public showSuccessMessage: boolean = false;
  public successMessage: string = '';

  constructor(
    private dialogRef: MatDialogRef<QuizpreviewdialogComponent>,
    @Inject(MAT_DIALOG_DATA) ReceivedData
  ) {
    if (ReceivedData !== null) {
      this.receivedData = ReceivedData;
      this.loadQuizData();
    }
  }

  onCloseDialog(status: boolean) {
    this.dialogRef.close(status);
  }

  private loadQuizData() {
    this.isLoading = true;

    this.learningPlanSVC.onPreviewQuiz(this.receivedData?.contentId).subscribe({
      next: (response: any) => {
        this.isLoading = false;
        if (response && response.payload) {
          this.quizData = response.payload;
          this.contentTitle =
            this.receivedData?.contentTitle || 'Content Title';
          this.questions = this.parseQuestions(
            response.payload.questions || []
          );
          this.totalQuestions = this.questions.length;
        }
      },
      error: (error) => {
        this.isLoading = false;
        console.error('Error loading quiz data:', error);
      },
    });
  }

  private parseQuestions(rawQuestions: any[]): QuizQuestion[] {
    return rawQuestions.map((q, index) => ({
      id: q.id || `question-${index}`,
      question: q.question || `Question ${index + 1}`,
      questionType: q.questionType || 'MULTIPLE_CHOICE',
      options: this.parseOptions(
        q.options || [],
        q.questionType || 'MULTIPLE_CHOICE'
      ),
    }));
  }

  private parseOptions(rawOptions: any[], questionType: string): QuizOption[] {
    if (questionType === 'MULTIPLE_CHOICE') {
      return rawOptions.map((opt, index) => {
        const [key, value] = opt.split(': ');
        return {
          id: key || `option-${index}`,
          text: value || opt,
          isCorrect: false, // This would be determined by the backend
        };
      });
    } else if (questionType === 'TRUE_OR_FALSE') {
      return [
        { id: 'true', text: 'True', isCorrect: false },
        { id: 'false', text: 'False', isCorrect: false },
      ];
    } else if (questionType === 'SHORT_ANSWER') {
      return [
        { id: 'answer', text: 'Type your answer here...', isCorrect: false },
      ];
    } else if (questionType === 'FILL_IN_THE_BLANK') {
      return [{ id: 'blank', text: 'Fill in the blank...', isCorrect: false }];
    }

    return [];
  }

  onEditQuestion(questionIndex: number) {
    // Handle question editing - could open another dialog or inline edit
    console.log('Edit question:', questionIndex);
  }

  onDeleteQuiz() {
    if (confirm('Are you sure you want to delete this quiz?')) {
      this.isLoading = true;

      // TODO: Implement quiz deletion API call when available
      // For now, just show success message
      setTimeout(() => {
        this.isLoading = false;
        this.showSuccessMessage = true;
        this.successMessage = 'Quiz deleted successfully';
        setTimeout(() => {
          this.onCloseDialog(true);
        }, 1500);
      }, 1000);
    }
  }

  onChangeQuestionsType() {
    // This would open the manage quiz dialog to change question types
    this.onCloseDialog(false);
    // You might want to emit an event to parent to open the manage quiz dialog
  }

  getCurrentQuestion(): QuizQuestion | null {
    return this.questions[this.currentQuestionIndex] || null;
  }

  getQuestionTypeLabel(questionType: string): string {
    const typeMap = {
      MULTIPLE_CHOICE: 'Multiple Choice (single-answer)',
      MULTIPLE_SELECT: 'Multiple Choice (multiple-select)',
      TRUE_OR_FALSE: 'True/False Choice',
      SHORT_ANSWER: 'Short Answers',
      FILL_IN_THE_BLANK: 'Fill In the blanks',
    };
    return typeMap[questionType] || questionType;
  }
}
