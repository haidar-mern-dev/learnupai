import { Component, inject, Inject } from '@angular/core';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { LearningplanService } from '../../../http/learningplan.service';
import { NgxSkeletonLoaderModule } from 'ngx-skeleton-loader';
import { MatSnackBar } from '@angular/material/snack-bar';
import { CommonsnackbarComponent } from '../../toastr/commonsnackbar/commonsnackbar.component';
import { NgClass } from '@angular/common';
import posthog from 'posthog-js';

@Component({
  selector: 'app-quizdialog',
  imports: [NgxSkeletonLoaderModule, NgClass],
  templateUrl: './quizdialog.component.html',
  styleUrl: './quizdialog.component.scss',
})
export class QuizdialogComponent {
  private learningPlanSVC = inject(LearningplanService);

  public receivedData = null;
  public isQuizLoading = true;
  public mcqContentPayload = null;
  public mcqs = [];
  public selectedAnswers: { [question: string]: string } = {};
  public quizSubmitResponse = [];
  public hasIncorrectAnswers: boolean = false;

  constructor(
    private dialogRef: MatDialogRef<QuizdialogComponent>,
    @Inject(MAT_DIALOG_DATA) ReceivedData
  ) {
    if (ReceivedData !== null) {
      this.receivedData = ReceivedData;
      this.onGenerateQuiz();
    }
  }

  onCloseDialog(status: boolean) {
    this.dialogRef.close(status);
  }

  onGenerateQuiz() {
    this.isQuizLoading = true;
    this.selectedAnswers = {};
    this.quizSubmitResponse = [];
    this.hasIncorrectAnswers = false;
    this.mcqContentPayload = null;
    this.mcqs = [];
    let payload = {
      contentId: this.receivedData['contentId'],
    };
    this.learningPlanSVC.onGenerateQuiz(payload).subscribe({
      next: (res) => {
        this.mcqContentPayload = res['payload'];
        this.mcqs = this.mcqContentPayload.questions.map((question) => ({
          ...question,
          options: question.options.map((option) => {
            const [key, value] = option.split(': ');
            return { key, value };
          }),
        }));
        this.isQuizLoading = false;
      },
      error: () => {
        this.isQuizLoading = false;
      },
    });
  }

  selectOption(question: string, key: string) {
    this.selectedAnswers[question] = key; // Store the selected answer
  }

  submitAnswers() {
    this.isQuizLoading = true;
    const response = this.mcqs.map((mcq) => ({
      question: mcq.question,
      answer: this.selectedAnswers[mcq.question] || null, // Handle unanswered questions
    }));
    let payload = {
      id: this.mcqContentPayload.id,
      response,
    };
    this.learningPlanSVC.onSubmitQuiz(payload).subscribe({
      next: (res) => {
        this.handleBackendResponse(res);
        this.isQuizLoading = false;
      },
      error: () => (this.isQuizLoading = false),
    });
  }

  isAllAnswered(): boolean {
    return Object.keys(this.selectedAnswers).length === this.mcqs.length;
  }

  handleBackendResponse(response: any) {
    if (response.success && response.payload) {
      this.quizSubmitResponse = response.payload.response;
      this.hasIncorrectAnswers = this.quizSubmitResponse.some(
        (ans) => !ans.isCorrect
      );
      // PostHog: Track quiz_completed event
      const userInfo = JSON.parse(localStorage.getItem('userInfo'));
      const orgDetails = JSON.parse(
        localStorage.getItem('organisationDetails')
      );
      posthog.capture('quiz_completed', {
        user_id: userInfo?.payload?.user?.id,
        team_id: orgDetails?.id,
        quiz_id: this.mcqContentPayload?.id,
        org_id: orgDetails?.id,
        org_name: orgDetails?.name,
        score: this.quizSubmitResponse.filter((ans) => ans.isCorrect).length,
        total_questions: this.quizSubmitResponse.length,
        passed: !this.hasIncorrectAnswers,
      });
      if (!this.hasIncorrectAnswers) {
        this.onCloseDialog(true);
      }
    }
  }

  isAnswerIncorrect(question: string, selectedKey: string): boolean {
    const answerObj = this.quizSubmitResponse.find(
      (res) => res.question === question
    );
    return answerObj
      ? !answerObj.isCorrect && answerObj.answer === selectedKey
      : false;
  }
}
