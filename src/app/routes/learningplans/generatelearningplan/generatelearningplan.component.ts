import { isPlatformBrowser, NgClass } from '@angular/common';
import {
  Component,
  ElementRef,
  inject,
  OnInit,
  PLATFORM_ID,
  QueryList,
  ViewChild,
  ViewChildren,
} from '@angular/core';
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
  public availableSources = ['Articles', 'PDFs', 'Videos', 'Podcasts', 'Blogs'];
  public predefinedQuestions = [
    {
      text: 'What do you want to name this Learning Plan?',
      inputType: 'text',
      options: [],
    },
    {
      text: 'Do you want this content immediately or an ongoing Learning Plan?',
      inputType: 'radio',
      options: [
        { value: 'Immediate', isSelected: false },
        { value: 'Ongoing', isSelected: false },
      ],
    },
    {
      text: 'How frequently you would like us to add content to your learning plan?',
      inputType: 'radio',
      options: [
        { value: 'Daily', isSelected: false },
        { value: 'Weekly', isSelected: false },
        { value: 'Monthly', isSelected: false },
        { value: 'Quarterly', isSelected: false },
      ],
    },
    {
      text: 'How much time per week do you want your team to spend upskilling with this Learning Plan?',
      inputType: 'text',
      options: [],
    },
    {
      text: 'Do you want AI Quizzes automatically generated for this learning plan?',
      inputType: 'radio',
      options: [
        { value: 'Yes', isSelected: false },
        { value: 'No', isSelected: false },
      ],
    },
    {
      text: 'How would you like to review and approve the Learning Plan?',
      inputType: 'radio',
      options: [
        { value: 'Auto approve content', isSelected: false },
        { value: 'Manually approve content', isSelected: false },
      ],
    },
    {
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
  @ViewChild('chatHistoryScrollArerad')
  private chatHistoryScrollArerad: ElementRef;
  @ViewChildren('chatElements')
  private chatElement: QueryList<ElementRef>;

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

  private scrollToLatestMessage() {
    setTimeout(() => {
      const lastMessageElement = this.chatElement.last.nativeElement;
      lastMessageElement.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, 1000);
  }

  onSelectOption(option: any, mainIndex: number) {
    console.log(mainIndex);
    if (this.availableSources.includes(option.value)) {
      option.isSelected = !option.isSelected;
    } else {
      switch (option.value) {
        case 'Immediate':
          if (!option.isSelected) {
            this.botMessageIndex = 4;
            option.isSelected = true;
            this.chatHistory.push({
              type: 'user',
              message: option.value,
              option: this.predefinedQuestions[this.botMessageIndex].options,
            });
            this.onSendBotMessage();
          }
          break;
        case 'Ongoing':
          if (!option.isSelected) {
            this.botMessageIndex = 2;
            option.isSelected = true;
            this.chatHistory.push({
              type: 'user',
              message: option.value,
              option: this.predefinedQuestions[this.botMessageIndex].options,
            });
            this.onSendBotMessage();
          }
          break;
        case 'Yes':
        case 'No':
          if (!option.isSelected) {
            this.botMessageIndex++;
            option.isSelected = true;
            this.chatHistory.push({
              type: 'user',
              message: option.value,
              option: this.predefinedQuestions[this.botMessageIndex].options,
            });
            this.onSendBotMessage();
          }
          break;
        default:
          break;
      }
    }
  }
}
