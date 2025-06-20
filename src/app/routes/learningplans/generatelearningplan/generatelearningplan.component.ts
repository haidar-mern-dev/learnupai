import { isPlatformBrowser, NgClass } from '@angular/common';
import {
  Component,
  ElementRef,
  HostListener,
  inject,
  OnInit,
  PLATFORM_ID,
  QueryList,
  ViewChild,
  ViewChildren,
  AfterViewInit,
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
import { DragDropModule } from '@angular/cdk/drag-drop';

@Component({
  selector: 'app-generatelearningplan',
  imports: [NgClass, ReactiveFormsModule, MatExpansionModule, DragDropModule],
  templateUrl: './generatelearningplan.component.html',
  styleUrl: './generatelearningplan.component.scss',
})
export class GeneratelearningplanComponent implements OnInit, AfterViewInit {
  private platformId = inject(PLATFORM_ID);
  public utilitySVC = inject(UtilityService);
  private learningPlanSVC = inject(LearningplanService);
  private accountSVC = inject(AccountService);
  private router = inject(Router);
  private userTokenSVC = inject(UsertokenService);
  private snackBar = inject(MatSnackBar);

  // Add model selection properties
  public availableModels = [
    { id: 'GEMINI_2_5_FLASH', name: 'Gemini 2.5 Flash' },
    { id: 'GPT_4_1', name: 'GPT-4.1' },
    { id: 'O3', name: 'O3' },
    { id: 'CLAUDE_SONNET_4', name: 'Claude Sonnet 4' },
    { id: 'CLAUDE_OPUS_4', name: 'Claude Opus 4' },
    { id: 'GEMINI_2_5_PRO', name: 'Gemini 2.5 Pro' },
    { id: 'GROK_3_BETA', name: 'grok-3-beta' },
  ];
  public selectedModel = this.availableModels[0];
  public isModelDropdownOpen = false;

  // Reference to the dropdown element
  @ViewChild('modelDropdown') modelDropdown: ElementRef;

  // Reference to the textarea element
  @ViewChild('promptTextarea') promptTextarea: ElementRef;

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
    llmModelName: 'Gemini 2.5 Flash',
  };
  public createLearningPlanPayloadForFileUpload = {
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
    llmModelName: 'Gemini 2.5 Flash',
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

  // Track drag state for visual feedback
  isDragging = false;

  // New properties for paste content detection
  private readonly WORD_THRESHOLD = 300;
  public isProcessingPastedContent = false;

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
        this.handlePastedContent(clipboardData);
        this.utilitySVC.commandAction.next(null);
      }
    });
  }

  ngAfterViewInit() {
    // Set up auto-resize for textarea
    this.setupTextareaAutoResize();
    // Set up paste event listener
    this.setupPasteEventListener();
  }

  // Set up paste event listener for textarea
  setupPasteEventListener() {
    if (this.promptTextarea && this.promptTextarea.nativeElement) {
      const textarea = this.promptTextarea.nativeElement;

      textarea.addEventListener('paste', (event: ClipboardEvent) => {
        event.preventDefault(); // Prevent default paste behavior

        const pastedText = event.clipboardData?.getData('text') || '';
        this.handlePastedContent(pastedText);
      });
    }
  }

  // Handle pasted content and check word count
  handlePastedContent(pastedText: string) {
    if (!pastedText.trim()) {
      return;
    }

    const wordCount = this.countWords(pastedText);

    if (wordCount > this.WORD_THRESHOLD) {
      // Content exceeds threshold, convert to file
      this.convertContentToFile(pastedText);
    } else {
      // Content is under threshold, paste normally
      this.initialPromptForm.patchValue({
        prompt: pastedText,
      });

      // Adjust textarea height after pasting
      setTimeout(() => {
        if (this.promptTextarea && this.promptTextarea.nativeElement) {
          this.adjustTextareaHeight(this.promptTextarea.nativeElement);
        }
      }, 0);
    }
  }

  // Count words in text
  countWords(text: string): number {
    return text
      .trim()
      .split(/\s+/)
      .filter((word) => word.length > 0).length;
  }

  // Convert text content to file and add to uploaded files
  convertContentToFile(content: string) {
    this.isProcessingPastedContent = true;

    // Disable the form control instead of using template disabled attribute
    this.initialPromptForm.get('prompt')?.disable();

    try {
      // Generate filename with timestamp
      const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
      const filename = `pasted-content-${timestamp}.txt`;

      // Create blob and file from content
      const blob = new Blob([content], { type: 'text/plain' });
      const file = new File([blob], filename, { type: 'text/plain' });

      // Add to uploaded files
      this.uploadedFiles.push(file);
      this.fileUploaded = this.uploadedFiles.length > 0;

      // Clear the textarea
      this.initialPromptForm.patchValue({
        prompt: '',
      });

      // Show success notification
      this.snackBar.openFromComponent(CommonsnackbarComponent, {
        duration: 4000,
        horizontalPosition: 'center',
        verticalPosition: 'top',
        data: {
          message: `Large content (${this.countWords(
            content
          )} words) converted to file: ${filename}. Please provide a prompt to proceed.`,
          type: 'success',
        },
        panelClass: 'll-snackbar',
      });

      // Adjust textarea height
      setTimeout(() => {
        if (this.promptTextarea && this.promptTextarea.nativeElement) {
          this.adjustTextareaHeight(this.promptTextarea.nativeElement);
        }
      }, 0);
    } catch (error) {
      console.error('Error converting content to file:', error);

      // Show error notification
      this.snackBar.openFromComponent(CommonsnackbarComponent, {
        duration: 3000,
        horizontalPosition: 'center',
        verticalPosition: 'top',
        data: {
          message: 'Error processing pasted content. Please try again.',
          type: 'error',
        },
        panelClass: 'll-snackbar',
      });

      // Fallback: paste content normally
      this.initialPromptForm.patchValue({
        prompt: content,
      });
    } finally {
      this.isProcessingPastedContent = false;
      // Re-enable the form control
      this.initialPromptForm.get('prompt')?.enable();
    }
  }

  // Set up auto-resize for textarea
  setupTextareaAutoResize() {
    if (this.promptTextarea && this.promptTextarea.nativeElement) {
      const textarea = this.promptTextarea.nativeElement;

      // Initial adjustment
      this.adjustTextareaHeight(textarea);

      // Listen for form value changes
      this.initialPromptForm.get('prompt').valueChanges.subscribe((value) => {
        this.adjustTextareaHeight(textarea);
      });
    }
  }

  // Adjust textarea height based on content
  adjustTextareaHeight(textarea: HTMLTextAreaElement) {
    // Reset height to auto to get the correct scrollHeight
    textarea.style.height = 'auto';

    // Calculate new height (with minimum of 120px)
    const newHeight = Math.max(120, textarea.scrollHeight);

    // Set new height
    textarea.style.height = `${newHeight}px`;

    // Add bottom padding to ensure no overlap with model selector
    const bottomPadding = 60; // Adjust based on the height of your model selector
    textarea.style.paddingBottom = `${bottomPadding}px`;
  }

  onPrefillPromptFromSuggestion(prompt: string) {
    this.initialPromptForm.patchValue({
      prompt: prompt,
    });

    // Ensure textarea is resized after prefilling
    setTimeout(() => {
      if (this.promptTextarea && this.promptTextarea.nativeElement) {
        this.adjustTextareaHeight(this.promptTextarea.nativeElement);
      }
    }, 0);
  }

  onSubmitInitialPrompt() {
    if (
      this.initialPromptForm.get('prompt').value?.length > 7 ||
      this.fileUploaded
    ) {
      this.chatHistory.push({
        type: 'user',
        message:
          this.initialPromptForm.get('prompt').value ||
          'Create a learning plan based on my uploaded files',
        dataType: 'prompt',
      });

      const promptText =
        this.initialPromptForm.get('prompt').value ||
        'Create a learning plan based on uploaded files';
      this.createLearningPlanPayload.prompt = promptText;
      this.createLearningPlanPayloadForFileUpload.prompt = promptText;

      this.createLearningPlanPayloadForFileUpload.organizationId =
        this.organisationDetails.id;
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
            'Please provide a valid prompt or upload files to start generating the Learning Plan!',
          type: 'error',
        },
        panelClass: 'll-snackbar',
      });
    }
  }

  onSendBotMessage() {
    // Skip content kind and type selection if files are uploaded
    if (
      this.fileUploaded &&
      (this.predefinedQuestions[this.botMessageIndex].dataType === 'kind' ||
        this.predefinedQuestions[this.botMessageIndex].dataType ===
          'contentKind')
    ) {
      // If we're skipping the content kind question, add default content kinds
      if (
        this.predefinedQuestions[this.botMessageIndex - 1].dataType ===
        'contentKind'
      ) {
        // Set default content kinds for file uploads (use all available)
        this.createLearningPlanPayload.contentKind = [
          // 'ARTICLE',
          // 'VIDEO',
          // 'BLOG',
          'LEARNUP_AI_GENERATED_CONTENT',
        ];
        this.createLearningPlanPayloadForFileUpload.contentKind = [
          // 'ARTICLE',
          // 'VIDEO',
          // 'BLOG',
          'LEARNUP_AI_GENERATED_CONTENT',
        ];
      }
    }

    // Add the regular bot message
    let botMsgObj = {
      type: 'bot',
      message: this.predefinedQuestions[this.botMessageIndex].text,
      option: this.predefinedQuestions[this.botMessageIndex]?.options,
      dataType: this.predefinedQuestions[this.botMessageIndex].dataType,
      inputType: this.predefinedQuestions[this.botMessageIndex].inputType,
    };
    if (this.fileUploaded) {
      if (this.botMessageIndex === 1) {
        botMsgObj.option = [{ value: 'IMMEDIATE', isSelected: false }];
      }
      if (this.botMessageIndex === 7) {
        botMsgObj.option = [
          { value: 'LEARNUP_AI_GENERATED_CONTENT', isSelected: true },
        ];
        botMsgObj.dataType = 'contentKind';
      }
    }
    this.chatHistory.push(botMsgObj);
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

      // Update both payloads
      switch (this.botMessageIndex) {
        case 1:
          this.createLearningPlanPayload.title =
            this.chatForm.get('message')?.value;
          this.createLearningPlanPayloadForFileUpload.title =
            this.chatForm.get('message')?.value;
          break;
        case 4:
        case 5:
          this.createLearningPlanPayload.duration =
            this.chatForm.get('message')?.value;
          this.createLearningPlanPayloadForFileUpload.duration =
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

    if (this.chatHistory[mainIndex].inputType === 'checkbox') {
      option.isSelected = !option.isSelected;
    } else {
      switch (option.value) {
        case 'IMMEDIATE':
          this.createLearningPlanPayload.kind = option.value;
          this.createLearningPlanPayloadForFileUpload.kind = option.value;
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
          this.createLearningPlanPayloadForFileUpload.kind = option.value;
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
        case 'DAILY':
        case 'WEEKLY':
        case 'MONTHLY':
        case 'QUARTERLY':
          this.createLearningPlanPayload.frequency = option.value;
          this.createLearningPlanPayloadForFileUpload.frequency = option.value;
          this.selectedFreqForChat = this.utilitySVC.onGetFormattedLPFrequency(
            option.value
          );
          if (!option.isSelected) {
            this.botMessageIndex = 3;
            option.isSelected = true;
            this.chatHistory.push({
              type: 'user',
              message: option.value,
              inputType:
                this.predefinedQuestions[this.botMessageIndex].inputType,
              option: this.predefinedQuestions[this.botMessageIndex].options,
            });
            this.onSendBotMessage();
          }
          break;
        case 'Yes':
        case 'No':
          const isQuizRequired = option.value === 'Yes';
          this.createLearningPlanPayload.isQuizRequired = isQuizRequired;
          this.createLearningPlanPayloadForFileUpload.isQuizRequired =
            isQuizRequired;
          if (!option.isSelected) {
            this.botMessageIndex++;
            option.isSelected = true;
            this.chatHistory.push({
              type: 'user',
              message: option.value,
              inputType:
                this.predefinedQuestions[this.botMessageIndex].inputType,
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
          const approvalType =
            option.value === 'Manually approve content' ? 'MANUAL' : 'AUTO';
          this.createLearningPlanPayload.approvalType = approvalType;
          this.createLearningPlanPayloadForFileUpload.approvalType =
            approvalType;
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
    this.createLearningPlanPayloadForFileUpload.contentKind = contentTypes;

    this.botMessageIndex = 8;
    this.chatHistory.push({
      type: 'user',
      message: 'Proceed',
    });

    if (this.currentUser.payload.user.role === 'EMPLOYEE') {
      this.createLearningPlanPayload.approvalType = 'AUTO';
      this.createLearningPlanPayloadForFileUpload.approvalType = 'AUTO';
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
    // If files are uploaded, use the file upload payload
    if (this.fileUploaded && this.uploadedFiles.length > 0) {
      // Create FormData for multipart/form-data
      const formData = new FormData();

      // Add all the regular fields to the FormData
      let payload = { ...this.createLearningPlanPayloadForFileUpload };
      delete payload['planType'];
      delete payload['kind'];
      delete payload['frequency'];
      delete payload['contentKind'];

      // Add each field to the FormData
      Object.keys(payload).forEach((key) => {
        // Handle arrays (like contentKind)
        if (Array.isArray(payload[key])) {
          payload[key].forEach((value, index) => {
            formData.append(`${key}[${index}]`, value);
          });
        } else {
          formData.append(key, payload[key]);
        }
      });

      // Add each file to the FormData
      this.uploadedFiles.forEach((file, index) => {
        formData.append(`document`, file, file.name);
      });

      // Send the FormData to the server
      this.learningPlanSVC.onCreateLearningPlanWithFiles(formData).subscribe({
        next: (res) => {
          localStorage.setItem('canListenFirebase', 'true');
          this.router.navigate([
            `/learning-plans/details/${res['payload']['id']}`,
          ]);
        },
        error: (error) => {
          this.snackBar.openFromComponent(CommonsnackbarComponent, {
            duration: 3000,
            horizontalPosition: 'center',
            verticalPosition: 'top',
            data: {
              message:
                'Error creating learning plan: ' +
                (error.message || 'Unknown error'),
              type: 'error',
            },
            panelClass: 'll-snackbar',
          });
        },
      });
    } else {
      // Use the regular payload for non-file uploads
      let payload = this.createLearningPlanPayload;
      delete payload['planType'];

      this.learningPlanSVC.onCreateLearningPlan(payload).subscribe({
        next: (res) => {
          localStorage.setItem('canListenFirebase', 'true');
          this.router.navigate([
            `/learning-plans/details/${res['payload']['id']}`,
          ]);
        },
        error: (error) => {
          this.snackBar.openFromComponent(CommonsnackbarComponent, {
            duration: 3000,
            horizontalPosition: 'center',
            verticalPosition: 'top',
            data: {
              message:
                'Error creating learning plan: ' +
                (error.message || 'Unknown error'),
              type: 'error',
            },
            panelClass: 'll-snackbar',
          });
        },
      });
    }
  }

  onFileSelected(event: Event): void {
    const input = event.target as HTMLInputElement;

    if (input.files) {
      const newFiles = Array.from(input.files);
      this.uploadedFiles.push(...newFiles);
      this.fileUploaded = this.uploadedFiles.length > 0;

      // Clear the file input value to prevent the same file from being selected again
      input.value = '';
    }
    console.log(this.uploadedFiles);
  }

  removeFile(index: number): void {
    this.uploadedFiles.splice(index, 1);
    this.fileUploaded = this.uploadedFiles.length > 0;
  }

  // Handle file drop event
  onFileDrop(event: DragEvent) {
    event.preventDefault();
    this.isDragging = false;

    if (event.dataTransfer.files && event.dataTransfer.files.length > 0) {
      const newFiles = Array.from(event.dataTransfer.files);
      this.uploadedFiles.push(...newFiles);
      this.fileUploaded = this.uploadedFiles.length > 0;
    }
  }

  // Handle drag over event to prevent browser default behavior
  onDragOver(event: DragEvent) {
    event.preventDefault();
    this.isDragging = true;
  }

  // Handle drag leave event
  onDragLeave(event: DragEvent) {
    event.preventDefault();
    this.isDragging = false;
  }

  // Add method to toggle dropdown
  toggleModelDropdown(event: Event) {
    event.stopPropagation(); // Prevent the document click event from firing
    this.isModelDropdownOpen = !this.isModelDropdownOpen;
  }

  // Add method to select model
  selectModel(model: any, event: Event) {
    event.stopPropagation(); // Prevent the document click event from firing
    this.selectedModel = model;
    this.isModelDropdownOpen = false;
    this.createLearningPlanPayload.llmModelName = model.name;
    this.createLearningPlanPayloadForFileUpload.llmModelName = model.name;
  }

  // Add HostListener to detect clicks outside the dropdown
  @HostListener('document:click', ['$event'])
  onDocumentClick(event: MouseEvent) {
    // Check if dropdown is open and click is outside the dropdown
    if (this.isModelDropdownOpen) {
      const dropdownElement = this.modelDropdown?.nativeElement;
      if (dropdownElement && !dropdownElement.contains(event.target)) {
        this.isModelDropdownOpen = false;
      }
    }
  }
}
