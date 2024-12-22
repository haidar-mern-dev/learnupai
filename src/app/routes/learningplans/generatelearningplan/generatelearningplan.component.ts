import { isPlatformBrowser, NgClass } from '@angular/common';
import { Component, inject, OnInit, PLATFORM_ID } from '@angular/core';
import {
  FormControl,
  FormGroup,
  ReactiveFormsModule,
  Validators,
} from '@angular/forms';
import { ChatHistoryModel } from '../../../shared/models/chathistorymodel';

@Component({
  selector: 'app-generatelearningplan',
  imports: [NgClass, ReactiveFormsModule],
  templateUrl: './generatelearningplan.component.html',
  styleUrl: './generatelearningplan.component.scss',
})
export class GeneratelearningplanComponent implements OnInit {
  public predefinedQuestions = [
    {
      id: 1,
      text: 'What do you want to name this Learning Plan?',
      inputType: 'text',
      options: [],
    },
    {
      id: 2,
      text: 'Do you want this content immediately or an ongoing Learning Plan?',
      inputType: 'radio',
      options: [
        { value: 'Immediate', isSelected: false },
        { value: 'Ongoing', isSelected: false },
      ],
    },
    {
      id: 3,
      text: 'If user selected "ongoing" above: How frequently you would like us to add content to your learning plan?',
      inputType: 'radio',
      options: [
        { value: 'Daily', isSelected: false },
        { value: 'Weekly', isSelected: false },
        { value: 'Monthly', isSelected: false },
        { value: 'Quarterly', isSelected: false },
      ],
    },
    {
      id: 4,
      text: 'How much time per week do you want your team to spend upskilling with this Learning Plan?',
      inputType: 'text',
      options: [],
    },
    {
      id: 5,
      text: 'What content types do you want the Learning Plan to consist of?',
      inputType: 'checkbox',
      options: [
        { value: 'Articles', isSelected: false },
        { value: 'PDFs', isSelected: false },
        { value: 'Videos', isSelected: false },
        { value: 'Podcasts', isSelected: false },
        { value: 'Blogs', isSelected: false },
      ],
    },
    {
      id: 6,
      text: 'Do you want AI Quizzes automatically generated for this learning plan?',
      inputType: 'radio',
      options: [
        { value: 'Yes', isSelected: false },
        { value: 'No', isSelected: false },
      ],
    },
    {
      id: 7,
      text: 'How would you like to review and approve the Learning Plan?',
      inputType: 'radio',
      options: [
        { value: 'Auto approve content', isSelected: false },
        { value: 'Manually approve content', isSelected: false },
      ],
    },
  ];
  public chatHistory: ChatHistoryModel[] = [
    {
      type: 'user',
      message: 'I want to learn more about SEO and Digital marketing',
    },
  ];
  public botMessageIndex = 0;
  public isBotOptionsAvailable = false;
  public chatForm: FormGroup;

  private platformId = inject(PLATFORM_ID);

  ngOnInit(): void {
    this.chatForm = new FormGroup({
      message: new FormControl(null, Validators.required),
    });
    setTimeout(() => {
      this.onSendBotMessage();
    }, 2000);
  }

  onSendBotMessage() {
    this.chatHistory.push({
      type: 'bot',
      message: this.predefinedQuestions[this.botMessageIndex].text,
      option: this.predefinedQuestions[this.botMessageIndex].options,
    });
    this.isBotOptionsAvailable =
      this.predefinedQuestions[this.botMessageIndex].options.length > 1;
    this.botMessageIndex++;
  }

  onUserSendResponse() {
    if (this.chatForm.valid) {
      this.chatHistory.push({
        type: 'user',
        message: this.chatForm.get('message')?.value,
        option: this.predefinedQuestions[this.botMessageIndex].options,
      });
      this.chatForm.reset();
      this.onSendBotMessage();
    }
  }

  onSelectOption(option: any) {
    option.isSelected = true;
    switch (option.value) {
      case 'Immediate':
        this.chatHistory.push({
          type: 'user',
          message: option.value,
          option: this.predefinedQuestions[this.botMessageIndex].options,
        });
        this.botMessageIndex++;
        this.onSendBotMessage();
        break;
      default:
        break;
    }
  }
}
