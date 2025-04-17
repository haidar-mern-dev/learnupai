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
import { UtilityService } from '../../../shared/non-http/utility.service';
import { LearningplanService } from '../../../shared/http/learningplan.service';
import { MatExpansionModule } from '@angular/material/expansion';
import { AccountService } from '../../../shared/http/account.service';
import { Router } from '@angular/router';
import { UsertokenService } from '../../../shared/http/usertoken.service';
import { UserInfo } from '../../../shared/models/userinfo';
import { CommonsnackbarComponent } from '../../../shared/components/toastr/commonsnackbar/commonsnackbar.component';
import { MatSnackBar } from '@angular/material/snack-bar';

@Component({
  selector: 'app-generatelearningplan',
  imports: [NgClass, ReactiveFormsModule, MatExpansionModule],
  templateUrl: './generatelearningplan.component.html',
  styleUrl: './generatelearningplan.component.scss',
})
export class GeneratelearningplanComponent implements OnInit {
  private platformId = inject(PLATFORM_ID);
  public utilitySVC = inject(UtilityService);
  private learningPlanSVC = inject(LearningplanService);
  private accountSVC = inject(AccountService);
  private router = inject(Router);
  private userTokenSVC = inject(UsertokenService);
  private snackBar = inject(MatSnackBar);

  public predefinedPrompts = [
    'I want to learn about SEO Marketing',
    'LLMs and big AI Companies',
    'Latest updates and trends on Transformers',
  ];
  public currentUser: UserInfo;
  public availableSources = [
    'ARTICLE',
    'PDF',
    'VIDEO',
    'X_POST',
    'PODCAST',
    'BLOG',
    'LEARNUP_AI_GENERATED_CONTENT',
  ];
  public availableFrequencies = ['DAILY', 'WEEKLY', 'MONTHLY', 'QUARTERLY'];
  public predefinedQuestions = [
    {
      text: 'What do you want to name this Learning Plan?',
      inputType: 'text',
      options: [],
      dataType: 'title',
    },
    {
      text: 'Do you want this content generated immediately or on an ongoing basis?',
      inputType: 'radio',
      options: [
        { value: 'IMMEDIATE', isSelected: false },
        { value: 'ONGOING', isSelected: false },
      ],
      dataType: 'kind',
    },
    {
      text: 'How frequently you would like us to add content to your learning plan?',
      inputType: 'radio',
      options: [
        { value: 'DAILY', isSelected: false },
        { value: 'WEEKLY', isSelected: false },
        { value: 'MONTHLY', isSelected: false },
        { value: 'QUARTERLY', isSelected: false },
      ],
      dataType: 'frequency',
    },
    {
      text: 'How much time per week do you want your team to spend upskilling with this Learning Plan?',
      inputType: 'text',
      options: [],
      dataType: 'duration',
    },
    {
      text: 'How much time would you like to spend with this learning plan?',
      inputType: 'text',
      options: [],
      dataType: 'duration',
    },
    {
      text: 'Do you want AI Quizzes automatically generated for this learning plan?',
      inputType: 'radio',
      options: [
        { value: 'Yes', isSelected: false },
        { value: 'No', isSelected: false },
      ],
      dataType: 'isQuizRequired',
    },
    {
      text: 'How would you like to review and approve the Learning Plan?',
      inputType: 'radio',
      options: [
        { value: 'Auto approve content', isSelected: false },
        { value: 'Manually approve content', isSelected: false },
      ],
      dataType: 'approvalType',
    },
    // {
    //   text: 'What content types do you want the Learning Plan to consist of?',
    //   inputType: 'checkbox',
    //   options: [
    //     { value: 'ARTICLE', isSelected: true },
    //     { value: 'PDF', isSelected: true },
    //     { value: 'VIDEO', isSelected: true },
    //     { value: 'X_POST', isSelected: true },
    //     { value: 'PODCAST', isSelected: true },
    //     { value: 'BLOG', isSelected: true },
    //   ],
    //   dataType: 'contentKind',
    // },
    {
      text: 'What content types do you want the Learning Plan to consist of?',
      inputType: 'checkbox',
      options: [
        { value: 'ARTICLE', isSelected: true },
        { value: 'VIDEO', isSelected: true },
        { value: 'BLOG', isSelected: true },
        { value: 'LEARNUP_AI_GENERATED_CONTENT', isSelected: true },
      ],
      dataType: 'contentKind',
    },
    {
      text: 'How would you like to review and approve the Learning Plan?',
      inputType: 'radio',
      options: [
        { value: 'Auto approve content', isSelected: false },
        { value: 'Manually approve content', isSelected: false },
      ],
      dataType: 'approvalType',
    },
  ];
  public chatHistory: ChatHistoryModel[] = [];
  public botMessageIndex = 0;
  public isBotOptionsAvailable = false;
  public chatForm: FormGroup;
  @ViewChild('chatHistoryScrollArerad')
  private chatHistoryScrollArerad: ElementRef;
  @ViewChildren('chatElements')
  private chatElement: QueryList<ElementRef>;
  public chatActiveStep = 1;
  public initialPromptForm: FormGroup;
  public createLearningPlanPayload = {
    organizationId: null,
    prompt: '',
    title: '',
    description: 'NA',
    kind: '',
    frequency: null,
    duration: null,
    isQuizRequired: false,
    approvalType: '',
    contentKind: [],
    planType: '',
  };
  public canStartLearningPlanCreation = false;
  public organisationDetails = null;
  public getTeamMembersPayload = {
    organizationId: null,
    teamIds: [],
  };
  public learningPlanCandidates = [];
  public selectedUserIds: Set<any> = new Set();
  public selectedteamIds: Set<any> = new Set();
  public selectedFreqForChat = 'Week';

  @ViewChild('fileInput') fileInput: ElementRef;

  public selectedFiles: Array<{
    file: File;
    name: string;
    size: string;
  }> = [];
  uploadedFiles: File[] = [];
  fileUploaded: boolean = false;

  ngOnInit(): void {
    this.chatForm = new FormGroup({
      message: new FormControl(null, Validators.required),
    });
    this.initialPromptForm = new FormGroup({
      prompt: new FormControl(null, Validators.required),
    });
    if (isPlatformBrowser(this.platformId)) {
      this.userTokenSVC.currentUser.subscribe((x) => {
        this.currentUser = x;
      });
      this.organisationDetails = JSON.parse(
        localStorage.getItem('organisationDetails')
      );
      this.createLearningPlanPayload.organizationId =
        this.organisationDetails.id;
      this.getTeamMembersPayload.organizationId = this.organisationDetails.id;
      // if (this.currentUser.payload.user.role !== 'SUPER_ADMIN') {
      //   this.onGetOrgHierarchy();
      // } else {
      //   this.getTeamMembersPayload.teamIds = [
      //     localStorage.getItem('selectedTeamIdForLPGenerationForAdmins'),
      //   ];
      //   this.onGetLearningPlanCandidates();
      // }
    }
    this.utilitySVC.commandAction.subscribe(async (res) => {
      if (res === 'pastec') {
        const clipboardData = await navigator.clipboard.readText();
        this.initialPromptForm.get('prompt').setValue(clipboardData);
        this.utilitySVC.commandAction.next(null);
      }
    });
  }

  onPrefillPromptFromSuggestion(prompt: string) {
    this.initialPromptForm.patchValue({
      prompt: prompt,
    });
  }

  onSubmitInitialPrompt() {
    if (this.initialPromptForm.get('prompt').value.length > 7) {
      this.chatHistory.push({
        type: 'user',
        message: this.initialPromptForm.get('prompt').value,
        dataType: 'prompt',
      });
      this.createLearningPlanPayload.prompt =
        this.initialPromptForm.get('prompt').value;
      this.chatActiveStep = 2;
      setTimeout(() => {
        this.onSendBotMessage();
      }, 100);
    } else {
      this.snackBar.openFromComponent(CommonsnackbarComponent, {
        duration: 3000,
        horizontalPosition: 'center',
        verticalPosition: 'top',
        data: {
          message:
            'Please provide a valid prompt for start generating the Learning Plan contents!',
          type: 'error',
        },
        panelClass: 'll-snackbar',
      });
    }
  }

  onSendBotMessage() {
    if(this.fileUploaded&&(this.predefinedQuestions[this.botMessageIndex].dataType=='kind'||this.predefinedQuestions[this.botMessageIndex].dataType=='contentKind'))
      this.botMessageIndex++;
    this.chatHistory.push({
      type: 'bot',
      message: this.predefinedQuestions[this.botMessageIndex].text,
      option: this.predefinedQuestions[this.botMessageIndex]?.options,
      dataType: this.predefinedQuestions[this.botMessageIndex].dataType,
      inputType: this.predefinedQuestions[this.botMessageIndex].inputType,
    });
    this.isBotOptionsAvailable =
      this.predefinedQuestions[this.botMessageIndex].options.length > 1;
    this.botMessageIndex++;
    this.scrollToLatestMessage();
  }

  onUserSendResponse() {
    if (this.chatForm.valid) {
      this.chatHistory.push({
        type: 'user',
        message: this.chatForm.get('message')?.value,
        option: this.predefinedQuestions[this.botMessageIndex]?.options,
        inputType: this.predefinedQuestions[this.botMessageIndex].inputType,
      });
      switch (this.botMessageIndex) {
        case 1:
          this.createLearningPlanPayload.title =
            this.chatForm.get('message')?.value;
          break;
        case 4:
        case 5:
          this.createLearningPlanPayload.duration =
            this.chatForm.get('message')?.value;
          break;
        default:
          break;
      }
      this.chatForm.reset();
      this.onSendBotMessage();
    }
  }

  private scrollToLatestMessage() {
    setTimeout(() => {
      const lastMessageElement = this.chatElement.last.nativeElement;
      lastMessageElement.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, 200);
  }

  onSelectOption(option: any, mainIndex: number) {
    let isOptionAlreadySelected =
      this.chatHistory[mainIndex].option.filter(
        (data) => data.isSelected === true
      ).length > 0;
    if (
      isOptionAlreadySelected &&
      this.chatHistory[mainIndex].inputType === 'radio'
    ) {
      return;
    }
    if (this.availableFrequencies.includes(option.value)) {
      option.isSelected = true;
      this.botMessageIndex = 4;
      let selectedFreq = 'week';
      this.selectedFreqForChat = 'Weekly';
      switch (option.value) {
        case 'DAILY':
          selectedFreq = 'day';
          this.selectedFreqForChat = 'Daily';
          break;
        case 'WEEKLY':
          selectedFreq = 'week';
          this.selectedFreqForChat = 'Weekly';
          break;
        case 'MONTHLY':
          selectedFreq = 'month';
          this.selectedFreqForChat = 'Monthly';
          break;
        case 'QUARTERLY':
          selectedFreq = 'quarter';
          this.selectedFreqForChat = 'Quaterly';
          break;
        default:
          selectedFreq = 'week';
          this.selectedFreqForChat = 'Weekly';
          break;
      }
      this.predefinedQuestions[
        this.botMessageIndex
      ].text = `How much time per ${selectedFreq} do you want your team to spend upskilling with this Learning Plan?`;
      this.chatHistory.push({
        type: 'user',
        message: this.selectedFreqForChat,
        inputType: this.predefinedQuestions[this.botMessageIndex].inputType,
        // option: this.predefinedQuestions[this.botMessageIndex].options,
      });
      this.createLearningPlanPayload.frequency = option.value;
      this.onSendBotMessage();
    } else if (this.availableSources.includes(option.value)) {
      option.isSelected = !option.isSelected;
    } else {
      switch (option.value) {
        case 'IMMEDIATE':
          this.createLearningPlanPayload.kind = option.value;
          if (!option.isSelected) {
            this.botMessageIndex = 4;
            option.isSelected = true;
            this.chatHistory.push({
              type: 'user',
              message: 'Immediate',
              inputType:
                this.predefinedQuestions[this.botMessageIndex].inputType,
              option: this.predefinedQuestions[this.botMessageIndex].options,
            });
            this.onSendBotMessage();
          }
          break;
        case 'ONGOING':
          this.createLearningPlanPayload.kind = option.value;
          if (!option.isSelected) {
            this.botMessageIndex = 2;
            option.isSelected = true;
            this.chatHistory.push({
              type: 'user',
              message: 'Ongoing',
              inputType:
                this.predefinedQuestions[this.botMessageIndex].inputType,
              option: this.predefinedQuestions[this.botMessageIndex].options,
            });
            this.onSendBotMessage();
          }
          break;
        case 'Yes':
        case 'No':
          if (option.value === 'Yes') {
            this.createLearningPlanPayload.isQuizRequired = true;
          } else {
            this.createLearningPlanPayload.isQuizRequired = false;
          }
          if (!option.isSelected) {
            this.botMessageIndex++;
            option.isSelected = true;
            this.chatHistory.push({
              type: 'user',
              message: option.value,
              inputType:
                this.predefinedQuestions[this.botMessageIndex].inputType,
              // option: this.predefinedQuestions[this.botMessageIndex].options,
            });
            this.onSendBotMessage();
          }
          break;
        case 'Auto approve content':
        case 'Manually approve content':
          option.isSelected = true;
          this.chatHistory.push({
            type: 'user',
            message: option.value,
          });
          this.createLearningPlanPayload.approvalType =
            option.value === 'Manually approve content' ? 'MANUAL' : 'AUTO';
          this.canStartLearningPlanCreation = true;
          this.scrollToLatestMessage();
          break;
        default:
          break;
      }
    }
  }

  onProceedWithSelectedContentTypes(mainIndex: number) {
    let contentTypes = this.chatHistory[mainIndex].option
      .filter((item) => item.isSelected)
      .map((item) => item.value);
    this.createLearningPlanPayload.contentKind = contentTypes;
    this.botMessageIndex = 8;
    this.chatHistory.push({
      type: 'user',
      message: 'Proceed',
    });
    if (this.currentUser.payload.user.role === 'EMPLOYEE') {
      this.createLearningPlanPayload.approvalType = 'AUTO';
      this.canStartLearningPlanCreation = true;
      this.scrollToLatestMessage();
    } else {
      this.onSendBotMessage();
    }
  }

  onCheckCanProceed(mainIndex: number) {
    return (
      this.chatHistory[mainIndex].option.filter((item) => item.isSelected)
        .length === 0
    );
  }

  onGetOrgHierarchy() {
    this.accountSVC.onGetOrgHierarchy().subscribe({
      next: (res) => {
        if (res['payload'] !== null) {
          this.getTeamMembersPayload.teamIds = res['payload']['teams'].map(
            (id) => id._id
          );
          this.onGetLearningPlanCandidates();
        }
      },
    });
  }

  onGetLearningPlanCandidates() {
    this.learningPlanSVC
      .onGetLearningPlanCandidates(this.getTeamMembersPayload)
      .subscribe({
        next: (res) => {
          this.learningPlanCandidates = res['payload'];
        },
      });
  }

  isUserSelected(user: any): boolean {
    return this.selectedUserIds.has(user.id);
  }

  onContinueFromUserSelection() {
    this.chatActiveStep = 3;
    setTimeout(() => {
      this.onSendBotMessage();
    }, 100);
  }

  onStartCreatingLearningPlan() {
    let payload = this.createLearningPlanPayload;
    delete payload['planType'];
    this.learningPlanSVC
      .onCreateLearningPlan(this.createLearningPlanPayload)
      .subscribe({
        next: (res) => {
          localStorage.setItem('canListenFirebase', 'true');
          this.router.navigate([
            `/learning-plans/details/${res['payload']['id']}`,
          ]);
        },
      });
  }

  onFileSelected(event: Event): void {
  const input = event.target as HTMLInputElement;

  if (input.files) {
    const newFiles = Array.from(input.files);
    this.uploadedFiles.push(...newFiles);
    this.fileUploaded = this.uploadedFiles.length > 0;
  }
  console.log(this.uploadedFiles);
  
}

removeFile(index: number): void {
  this.uploadedFiles.splice(index, 1);
  this.fileUploaded = this.uploadedFiles.length > 0;
}

}