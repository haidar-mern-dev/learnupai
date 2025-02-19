import { CommonModule, isPlatformBrowser, Location } from '@angular/common';
import {
  Component,
  ElementRef,
  HostListener,
  Inject,
  OnDestroy,
  OnInit,
  PLATFORM_ID,
  TemplateRef,
  ViewChild,
} from '@angular/core';
import { FormGroup, FormBuilder, FormsModule } from '@angular/forms';
import { MatDialog } from '@angular/material/dialog';
import { MatSnackBar } from '@angular/material/snack-bar';
import { DomSanitizer, SafeHtml } from '@angular/platform-browser';
import { NavigationEnd, Router } from '@angular/router';
import { UserInfo } from 'os';
import { Subscription, filter } from 'rxjs';
import { ContentService } from '../../http/content.service';
import { UtilityService } from '../../non-http/utility.service';
import { CommonsnackbarComponent } from '../toastr/commonsnackbar/commonsnackbar.component';
import { HotkeysService } from '@ngneat/hotkeys';
import { ShortcutComponent } from '../shortcut/shortcut.component';

interface Command {
  name: string;
  key: string;
  icon: string;
  type: string;
  pages: String[];
}

interface Commands {
  action: string; // Action type like 'add', 'delete', etc.
  payload?: any; // Data associated with the action to revert the changes
}

@Component({
  selector: 'app-commands',
  imports: [CommonModule, FormsModule],
  templateUrl: './commands.component.html',
  styleUrl: './commands.component.scss',
})
export class CommandsComponent implements OnInit, OnDestroy {
  private subscriptions: Subscription[] = [];
  windowVisible = false;
  @ViewChild('commandModule') commandModule!: TemplateRef<any>;
  @ViewChild('top') top!: ElementRef;
  form: FormGroup;
  commands: Command[] = [
    // { name: 'Mark as Completed', key: 'E', icon: 'check_circle', type: 'done', pages: ['Inbox'] },
    { name: 'Share', key: 'S', icon: 'ios_share', type: 'share', pages: ['ContentPage'] },
    { name: 'Create New Learning Plan', key: '', icon: 'edit', type: 'create', pages: ['Everywhere'] },
    { name: 'See assigned members', key: '', icon: 'person_2', type: 'seea', pages: ['Everywhere'] },
    { name: 'Add Member', key: '', icon: 'person_add', type: 'addp', pages: ['LearningPlanPage'] },
    { name: 'Paste', key: 'Ctrl V', icon: `<svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 18 18" fill="none">
  <g clip-path="url(#clip0_3562_187)">
    <path d="M7.46208 13.7195L5.34106 15.8405C4.46172 16.7198 3.03771 16.7198 2.15912 15.8407C1.28035 14.9619 1.28035 13.5377 2.15894 12.6591L6.40173 8.41636C7.28032 7.53773 8.70447 7.53773 9.58307 8.41636C9.87596 8.70925 10.3509 8.70925 10.6437 8.41636C10.9366 8.12347 10.9366 7.64858 10.6437 7.35569C9.17933 5.89128 6.80546 5.89128 5.34106 7.35569L1.09831 11.5984C-0.366102 13.0628 -0.366102 15.4367 1.09831 16.9011C2.56254 18.3663 4.93658 18.3663 6.40176 16.9011L8.52279 14.7801C8.81567 14.4872 8.81567 14.0123 8.52279 13.7194C8.2299 13.4265 7.75497 13.4266 7.46208 13.7195Z" fill="#E0E0E0"/>
    <path d="M16.9013 1.09831C15.4369 -0.366102 13.0622 -0.366102 11.5978 1.09831L9.05306 3.64307C8.76017 3.93596 8.76017 4.41085 9.05306 4.70374C9.34595 4.99663 9.82084 4.99663 10.1137 4.70374L12.6585 2.15898C13.5371 1.28035 14.962 1.28035 15.8406 2.15898C16.7192 3.03757 16.7192 4.46172 15.8406 5.34032L11.1741 10.0069C10.2955 10.8855 8.87133 10.8855 7.99274 10.0069C7.69985 9.71399 7.22496 9.71399 6.93207 10.0069C6.63918 10.2998 6.63918 10.7747 6.93207 11.0676C8.39648 12.532 10.7703 12.532 12.2348 11.0676L16.9013 6.40102C18.3657 4.93662 18.3657 2.56271 16.9013 1.09831Z" fill="#E0E0E0"/>
  </g>
  <defs>
    <clipPath id="clip0_3562_187">
      <rect width="18" height="18" fill="#E0E0E0"/>
    </clipPath>
  </defs>
</svg>`, type: 'paste', pages: ['LearningPlanPage', 'Inbox'] },
    { name: 'AI Chat', key: 'A', icon: 'psychology', type: 'ai', pages: ['Everywhere'] },
    { name: 'Shortcuts', key: '', icon: 'app_shortcut', type: 'short', pages: ['Everywhere'] },
    // { name: 'Theme Change', key: '', icon: 'dark_mode', type: 'theme', pages: ['Everywhere'] },
    // { name: 'Send to Calendar', key: '', icon: 'schedule', type: 'calendar', pages: ['ContentPage', 'LearningPlanPage'] },
    { name: 'Volume +', key: '', icon: 'volume_up', type: 'volu', pages: ['ContentPage'] },
    { name: 'Volume -', key: '', icon: 'volume_mute', type: 'vold', pages: ['ContentPage'] },
    { name: 'Speed +', key: '', icon: 'speed', type: 'speedi', pages: ['ContentPage'] },
    { name: 'Speed -', key: '', icon: 'speed', type: 'speedd', pages: ['ContentPage'] },
    { name: 'Play Summary Audio', key: 'X', icon: 'play_circle', type: 'play', pages: ['ContentPage'] },
    { name: 'Play Content Audio', key: '', icon: 'play_circle', type: 'playc', pages: ['ContentPage'] },
    // { name: 'Add to notes', key: '', icon: 'library_books', type: 'notes', pages: ['Inbox'] },
    // { name: 'Font Size Big', key: '', icon: 'text_increase', type: 'fonti', pages: ['ContentPage', 'Notes'] },
    // { name: 'Font Size Small', key: '', icon: 'text_decrease', type: 'fontd', pages: ['ContentPage', 'Notes'] },
    { name: 'Pause Audio', key: 'SPACE', icon: 'pause_circle', type: 'pause', pages: ['ContentPage'] },
    { name: 'Content Fullscreen', key: 'Q', icon: 'fullscreen', type: 'cfull', pages: ['ContentPage'] },
    { name: 'Summary Fullscreen', key: 'W', icon: 'fullscreen', type: 'sfull', pages: ['ContentPage'] },
    { name: 'Back to Inbox', key: 'ESC', icon: 'arrow_back_ios', type: 'bi', pages: ['Everywhere'] },
    // { name: 'Next Article', key: 'J', icon: 'arrow_circle_right', type: 'nexta', pages: ['ContentPage'] },
    // { name: 'Previous Article', key: 'P', icon: 'arrow_circle_left', type: 'nextp', pages: ['ContentPage'] },
  ];
  private commandHistory: Commands[] = [];
  inputValue;
  filteredCommands = this.commands;
  hover;
  currentUser;
  platform;
  showNotesSubmenu = false;
  filteredNotes;
  subMenuText;
  selectedCommandIndex: number | null = null;
  routerEvents;
  data;
  currentPage;

  constructor(
    private hotkeys: HotkeysService,
    private util: UtilityService,
    public dialog: MatDialog,
    private fb: FormBuilder,
    @Inject(PLATFORM_ID) private platformId: Object,
    public location: Location,
    private sanitizer: DomSanitizer,
    private route: Router,
    private contentSVC: ContentService,
    private snackBar: MatSnackBar
  ) {
    this.form = this.fb.group({
      search: [''],
    });
  }
  @HostListener('window:keydown', ['$event'])
  handleKeyDown(event: KeyboardEvent) {
    if (this.filteredCommands?.length) {
      if (event.key === 'ArrowDown') {
        event.preventDefault();
        this.navigate('down');
      } else if (event.key === 'ArrowUp') {
        event.preventDefault();
        this.navigate('up');
      } else if (event.key === 'Enter' && this.selectedCommandIndex !== null) {
        event.preventDefault();
        this.action(this.filteredCommands[this.selectedCommandIndex]);
      }
    }
  }
  navigate(direction: string) {
    if (direction === 'down') {
      if (this.selectedCommandIndex === null) {
        this.selectedCommandIndex = 0;
      } else {
        this.selectedCommandIndex = Math.min(
          this.selectedCommandIndex + 1,
          this.filteredCommands.length - 1
        );
      }
    } else if (direction === 'up') {
      if (this.selectedCommandIndex === 0) {
        this.selectedCommandIndex = null;
        this.focusSearchBar();
      } else if (this.selectedCommandIndex !== null) {
        this.selectedCommandIndex = Math.max(this.selectedCommandIndex - 1, 0);
      }
    }

    this.scrollIntoView();
  }

  filterCommandsByPage(commands: Command[], page: string): Command[] {
    return commands.filter(command => command.pages.includes('Everywhere') || command.pages.includes(page));
  }

  focusSearchBar() {
    if (this.top) {
      this.top.nativeElement.scrollIntoView({
        behavior: 'smooth',
      });
    }
  }

  scrollIntoView() {
    const container = document.querySelector('.below-content');
    if (this.selectedCommandIndex !== null && container) {
      const selectedElement =
        container.querySelectorAll('.inner-command')[this.selectedCommandIndex];
      if (selectedElement) {
        selectedElement.scrollIntoView({
          behavior: 'smooth',
          block: 'nearest',
        });
      }
    }
  }

  ngOnInit(): void {
    if (isPlatformBrowser(this.platformId)) {
      this.route.events
      .pipe(filter((event) => event instanceof NavigationEnd))
      .subscribe((event: NavigationEnd) => {
        this.currentPage = this.getPageFromUrl(event.url);
        this.filteredCommands = this.filteredCommandsonRoute();
      });
      const timezone = Intl.DateTimeFormat().resolvedOptions().timeZone;
      this.platform = navigator?.userAgent?.toLowerCase()?.includes('mac')
        ? 'mac'
        : 'windows';
      this.commands.forEach((command) => {
        if (command.name === 'Paste') {
          command.key = this.platform === 'mac' ? '⌘ V' : 'CTRL V';
        }
      });
      this.filteredCommands = this.filteredCommandsonRoute();
      this.currentUser = JSON.parse(localStorage.getItem('userInfo'));
      this.filteredCommands.map((res) => {
        if (res?.type === 'theme') {
          res.name =
            this.currentUser?.payload?.user?.preference?.theme?.name?.toLowerCase() ===
            'dark'
              ? 'Light Theme'
              : 'Dark Theme';
        }
      });
      // this.routerEvents = this.route.events
      //   .pipe(filter((event) => event instanceof NavigationEnd))
      //   .subscribe((res) => {
      //     if (res?.['url']) {
      //       if (
      //         res?.['url']?.includes('/inbox') ||
      //         res?.['url']?.includes('/notebook') ||
      //         res?.['url']?.includes('/chat')
      //       ) {
      //         this.filteredCommands = this.commands.slice(0, -16);
      //       } else if (res?.['url']?.includes('/library')) {
      //         this.filteredCommands = this.commands.slice(0, -13);
      //       } else {
      //         this.filteredCommands = this.commands.filter(
      //           (res) =>
      //             res.type !== 'paste' &&
      //             res.type !== 'undo' &&
      //             res.type !== 'sort'
      //         );
      //         this.util.retrivedContentData.subscribe((res: any) => {
      //           this.data = res;
      //           if (res?.web_content_type === 'X_THREAD') {
      //             this.filteredCommands = this.filteredCommands.filter(
      //               (res) => res.type !== 'play'
      //             );
      //           }
      //         });
      //       }
      //     }
      //   });
      this.util.commandActionKey.subscribe((res) => {
        if (res === 'content') {
          const existingShortcuts = this.hotkeys.getShortcuts();
          const shortcutExists = existingShortcuts.some(
            (shortcut) => shortcut?.['options']?.keys === this.commands?.keys
          );
          this.hotkeys
            .addShortcut({ keys: 'l' })
            .subscribe((event: KeyboardEvent) => {
              if (event?.type === 'keydown') {
                this.saveToLibraryInbox();
              }
            });
          // this.hotkeys
          //   .addShortcut({ keys: 'e' })
          //   .subscribe((event: KeyboardEvent) => {
          //     if (event?.type === 'keydown') {
          //       this.saveToLibraryInbox();
          //     }
          //   });
        }
        if (res === 'contentl') {
          const existingShortcuts = this.hotkeys.getShortcuts();
          const shortcutExists = existingShortcuts.some(
            (shortcut) => shortcut?.['options']?.keys === this.commands?.keys
          );
          this.hotkeys
            .addShortcut({ keys: 'i' })
            .subscribe((event: KeyboardEvent) => {
              if (
                event?.type === 'keydown' &&
                !this.location?.path()?.includes('/inbox')
              ) {
                this.goToInbox();
              }
            });
        }
        if (res === 'extract') {
          const existingShortcuts = this.hotkeys.getShortcuts();
          const shortcutExists = existingShortcuts.some(
            (shortcut) => shortcut?.['hotkeys']?.keys === this.commands?.keys
          );
          this.hotkeys
            .addShortcut({ keys: 'l' })
            .subscribe((event: KeyboardEvent) => {
              if (event?.type === 'keydown') {
                this.saveToLibrary();
              }
            });
          // this.hotkeys
          //   .addShortcut({ keys: 'e' })
          //   .subscribe((event: KeyboardEvent) => {
          //     if (event?.type === 'keydown') {
          //       this.saveToLibrary();
          //     }
          //   });
          // this.hotkeys
          //   .addShortcut({ keys: 'j' })
          //   .subscribe((event: KeyboardEvent) => {
          //     if (event?.type === 'keydown') {
          //       this.nextArticle();
          //     }
          //   });
          // this.hotkeys
          //   .addShortcut({ keys: 'p' })
          //   .subscribe((event: KeyboardEvent) => {
          //     if (event?.type === 'keydown') {
          //       this.previousArticle();
          //     }
          //   });
          this.hotkeys
            .addShortcut({ keys: 'x' })
            .subscribe((event: KeyboardEvent) => {
              if (event?.type === 'keydown') {
                this.openAudio();
              }
            });
          this.hotkeys
            .addShortcut({ keys: 'space', preventDefault: true })
            .subscribe((event: KeyboardEvent) => {
              if (event?.type === 'keydown') {
                this.pauseAudio();
                this.pauseAudioc();
              }
            });
          this.hotkeys
            .addShortcut({ keys: 'q' })
            .subscribe((event: KeyboardEvent) => {
              if (event?.type === 'keydown') {
                this.openExtractionView();
              }
            });
          this.hotkeys
            .addShortcut({ keys: 'w' })
            .subscribe((event: KeyboardEvent) => {
              if (event?.type === 'keydown') {
                this.openSummaryView();
              }
            });
          this.hotkeys
            .addShortcut({ keys: 's' })
            .subscribe((event: KeyboardEvent) => {
              if (event?.type === 'keydown') {
                this.share();
              }
            });
        }
        this.hotkeys.setSequenceDebounce(2000);
      });
      this.hotkeys
        .addShortcut({ keys: 'escape' })
        .subscribe((event: KeyboardEvent) => {
          if (
            event &&
            event?.type == 'keydown' &&
            !this.location.path()?.includes('inbox')
          ) {
            this.goToInbox();
          }
        });
      this.hotkeys
        .addShortcut({ keys: 'a' })
        .subscribe((event: KeyboardEvent) => {
          if (event?.type === 'keydown') {
            this.openLearnLater();
          }
        });
      this.hotkeys
        .addShortcut({ keys: 'z' })
        .subscribe((event: KeyboardEvent) => {
          if (event?.type === 'keydown') {
            this.undo();
          }
        });
      if (
        this.location?.path()?.includes('/inbox') ||
        this.location?.path()?.includes('/library') ||
        this.location?.path()?.includes('/notebook') ||
        this.location?.path()?.includes('/chat') ||
        this.location?.path()?.includes('learning-plans')
      ) {
        this.hotkeys
          .addShortcut({ keys: 'control.v' })
          .subscribe((event: KeyboardEvent) => {
            if (event?.type === 'keydown') {
              this.util.commandAction.next('pastec');
            }
          });
      }
      if (this.platform === 'mac') {
        this.hotkeys
          .addShortcut({ keys: 'meta.k', preventDefault: true })
          .subscribe((event: KeyboardEvent) => {
            if (event?.type === 'keydown') {
              this.openCommand();
            }
          });
      } else {
        this.hotkeys
          .addShortcut({ keys: 'control.k', preventDefault: true })
          .subscribe((event: KeyboardEvent) => {
            if (event?.type === 'keydown') {
              this.openCommand();
            }
          });
      }
    }
    // this.util.commandHistory.subscribe((res) => {
    //   this.commandHistory.push(res);
    // });
    this.util.retrivedContentData.subscribe((res) => {
      if (res?.category?.name) {
        this.commands.forEach((item) => {
          if (item?.type === 'category') {
            item.name = 'Change category';
          }
        });
      } else {
        this.commands.forEach((item) => {
          if (item?.type === 'category') {
            item.name = 'Assign a category';
          }
        });
      }
    });
  }

  filteredCommandsonRoute() {
  return this.commands.filter(command => {
    // Exclude "See assigned members" (type 'seea') for EMPLOYEEs
    if (command.type === 'seea' && this.currentUser?.payload?.user?.role === 'EMPLOYEE') {
      return false;
    }
    // Otherwise, include if it matches the current page or is set for 'Everywhere'
    return command.pages.includes('Everywhere') || command.pages.includes(this.currentPage);
  });
}


  getPageFromUrl(url: string) {
    const path = url.split('?')[0].split('/')[1]; // Ignore query params
    switch (path) {
      case 'inbox': return 'Inbox';
      case 'content': return 'ContentPage';
      case 'notes': return 'Notes';
      case 'learning-plan': return 'LearningPlanPage';
      case 'learning-plans': return 'LearningPlanPage';
      default: return 'Everywhere';
    }
  }

  getSanitizedSvg(svgContent: string): SafeHtml {
    return this.sanitizer.bypassSecurityTrustHtml(svgContent);
  }

  filterCommands(): void {
    if (!this.showNotesSubmenu) {
      if (this.inputValue.trim() !== '') {
        this.filteredCommands = this.commands.filter((command) =>
          command.name.toLowerCase().includes(this.inputValue.toLowerCase())
        );
      } else {
          this.filteredCommands = this.commands.filter(
            (res) =>
              res.type !== 'paste' && res.type !== 'undo' && res.type !== 'sort'
          );
      }
      if (this.filteredCommands?.length > 0) {
        this.selectedCommandIndex = 0;
      } else {
        this.selectedCommandIndex = null;
      }
    } else {
      this.filteredNotes = this.filteredNotes.filter((notes) =>
        notes.name.toLowerCase().includes(this.inputValue.toLowerCase())
      );
    }
  }

  onKeyDown(event) {
    if (event.key === 'Enter' && this.selectedCommandIndex !== null) {
      const selectedCommand = this.filteredCommands[this.selectedCommandIndex];
      this.action(selectedCommand);
    }
  }

  goBackToMainMenu() {
    this.showNotesSubmenu = false;
    this.inputValue = '';
    this.filteredCommands = this.commands.filter(command => command.pages.includes('Everywhere') || command.pages.includes(this.currentPage));
  }

  onGetNotebookList() {
    let payload = {
      include_archived: false,
    };
    // this.contentSVC.onGetNotebookList(payload).subscribe((res) => {
    //   this.filteredNotes = res['payload'];
    // });
  }

  categoryList() {
    let payload = {
      include_archived: false,
    };
    // this.contentSVC.onGetAvailableCategories(payload).subscribe((res) => {
    //   this.filteredNotes = res['payload'];
    // });
  }

  addNotes(notes) {
    if (this.subMenuText?.includes('category')) {
      let payload = {
        id: sessionStorage.getItem('activeContentId'),
        target: ['INBOX'],
      };
      // this.contentSVC.onAddContentToTarget(payload).subscribe((res) => {
      //   this.dialog.closeAll();
      // });
    } else {
      const payload = {
        id: null,
        text: window.location.href.match(/\/\d+\/(.+)/)?.[1],
        notebook_id: notes['_id'],
        style: {
          'background-color': '#FFFFFF',
        },
        scribble_type: 'CONTENT',
        artifact: {
          content_id: this.data?.['_id'],
        },
      };
      // this.contentSVC.saveScribble(payload).subscribe((res) => {
      //   this.dialog.closeAll();
      //   this.snackBar.openFromComponent(CommonsnackbarComponent, {
      //     duration: 6000,
      //     horizontalPosition: 'center',
      //     verticalPosition: 'top',
      //     data: {
      //       message: 'Successfully added to the notes',
      //       type: 'success',
      //     },
      //     panelClass: 'll-snackbar',
      //   });
      // });
    }
  }

  onAddNewNotebook(value) {
    // this.contentSVC.onCreateNotebook(value).subscribe((res) => {
    //   this.addNotes(value);
    // });
  }

  closeDialog(): void {
    this.dialog.closeAll();
  }

  previousArticle() {
    this.util.commandAction.next('preva');
  }

  saveToLibraryInbox() {
    this.util.commandAction.next('ilibrary');
    this.commandHistoryPush('ilibrary');
  }

  pauseAudio() {
    this.util.commandAction.next('paudio');
  }

  pauseAudioc() {
    this.util.commandAction.next('paudioc');
  }
  openExtractionView() {
    this.util.commandAction.next('extractf');
  }
  openSummaryView() {
    this.util.commandAction.next('summaryf');
  }
  saveToLibrary() {
    this.util.commandAction.next('library');
    this.commandHistoryPush('library');
  }
  nextArticle() {
    this.util.commandAction.next('ilibrary');
    this.util.commandAction.next('nexta');
  }
  openLearnLater() {
    this.util.commandAction.next('aiopen');
  }
  openAudio() {
    this.util.commandAction.next('oaudio');
  }

  openAudioc() {
    this.util.commandAction.next('oaudioc');
  }

  share() {
    this.util.commandAction.next('share');
  }
  goToInbox() {
    this.util.commandAction.next('binbox');
  }
  undo() {
    this.util.commandAction.next('undo');
    this.commandHistory.pop();
  }

  openCommand() {
    const diaglogRef = this.dialog.open(this.commandModule, {
      width: '614px',
      height: '408px',
      panelClass: 'commandModule',
      backdropClass: 'commandModuleBack',
    });
    diaglogRef.afterClosed().subscribe((result) => {
      this.showNotesSubmenu = false;
      this.subMenuText = '';
      this.inputValue = '';
      this.selectedCommandIndex = null;
        this.filteredCommands = this.commands.filter(command => command.pages.includes('Everywhere') || command.pages.includes(this.currentPage));
        // this.util.retrivedContentData.subscribe((res: any) => {
        //   if (res?.web_content_type === 'X_THREAD') {
        //     this.filteredCommands = this.filteredCommands.filter(
        //       (res) => res.type !== 'play'
        //     );
        //   }
        // });
    });
  }

  commandHistoryPush(action) {
    const pay = {
      action: action,
      payload: {
        undo: 'action undo',
      },
    };
    this.commandHistory.push(pay);
  }

  action(command) {
    switch (command?.type) {
      case 'bi':
        this.goToInbox();
        break;
      case 'addp':
        this.dialog.closeAll();
        this.route.navigate(['manage-organisation/users']);
        this.util.commandAction.next('addp');
        break;
      case 'share':
        if (
          this.location?.path()?.includes('/inbox') ||
          this.location?.path()?.includes('/library') ||
          this.location?.path()?.includes('/notebook') ||
          this.location?.path()?.includes('/chat')
        ) {
          this.util.commandAction.next('sharei');
          this.dialog.closeAll();
        } else {
          this.share();
          this.dialog.closeAll();
        }
        break;
      case 'create':
        this.dialog.closeAll();
        this.route.navigate(['/learning-plans/generate']);
        break;
      case 'library':
        if (
          this.location?.path()?.includes('/inbox') ||
          this.location?.path()?.includes('/library') ||
          this.location?.path()?.includes('/notebook') ||
          this.location?.path()?.includes('/chat')
        ) {
          this.util.commandAction.next('libraryci');
        } else {
          this.saveToLibrary();
          this.dialog.closeAll();
        }
        break;
      case 'done':
        if (
          this.location?.path()?.includes('/inbox') ||
          this.location?.path()?.includes('/library') ||
          this.location?.path()?.includes('/notebook') ||
          this.location?.path()?.includes('/chat')
        ) {
          this.util.commandAction.next('libraryci');
        } else {
          this.saveToLibrary();
          this.dialog.closeAll();
        }
        break;
      case 'undo':
        if (
          this.location?.path()?.includes('/inbox') ||
          this.location?.path()?.includes('/library') ||
          this.location?.path()?.includes('/notebook') ||
          this.location?.path()?.includes('/chat')
        ) {
          this.undo();
        }
        break;
      case 'ai':
        this.openLearnLater();
        this.dialog.closeAll();
        break;
      case 'play':
        this.openAudio();
        this.dialog.closeAll();
        break;
        case 'playc':
          this.openAudioc();
          this.dialog.closeAll();
          break;
      case 'pause':
        this.pauseAudio();
        this.dialog.closeAll();
        break;
      case 'pausec':
        this.pauseAudioc();
        this.dialog.closeAll();
        break;
      case 'cfull':
        this.openExtractionView();
        this.dialog.closeAll();
        break;
      case 'sfull':
        this.openSummaryView();
        this.dialog.closeAll();
        break;
      case 'nexta':
        this.nextArticle();
        this.dialog.closeAll();
        break;
      case 'paste':
        this.util.commandAction.next('pastec');
        this.dialog.closeAll();
        break;
      case 'short':
        this.dialog.closeAll();
        setTimeout(() => {
          this.dialog.open(ShortcutComponent, {
            width: '614px',
            height: '500px',
            panelClass: 'shortcutP',
            backdropClass: 'shortcutB',
          });
        }, 100);
        break;
      case 'settings':
        this.route.navigate(['/settings']);
        this.dialog.closeAll();
        break;
      case 'theme':
        let theme =
          this.currentUser?.payload?.user?.preference?.theme?.name?.toLowerCase() ===
          'dark'
            ? 'Light'
            : 'Dark';
        this.util.commandAction.next(theme);
        this.dialog.closeAll();
        break;
      case 'nextp':
        this.previousArticle();
        this.dialog.closeAll();
        break;
      case 'fonti':
        this.util.commandAction.next('fonti');
        this.dialog.closeAll();
        break;
      case 'fontd':
        this.util.commandAction.next('fontd');
        this.dialog.closeAll();
        break;
      case 'volu':
        this.util.commandAction.next('volu');
        this.dialog.closeAll();
        break;
      case 'vold':
        this.util.commandAction.next('vold');
        this.dialog.closeAll();
        break;
      case 'speedi':
        this.util.commandAction.next('speedi');
        this.dialog.closeAll();
        break;
      case 'speedd':
        this.util.commandAction.next('speedd');
        this.dialog.closeAll();
        break;
      case 'sort':
        this.util.commandAction.next('sort');
        this.dialog.closeAll();
        break;
      case 'notes':
        this.inputValue = '';
        this.onGetNotebookList();
        this.subMenuText = 'Add to notebook';
        this.showNotesSubmenu = true;
        break;
      case 'category':
        this.dialog.closeAll();
        // this.util.addCategory.next('category');
        break;
      case 'mi':
        this.util.commandAction.next('moveToInbox');
        this.dialog.closeAll();
        break;
      case 'calendar':
        this.dialog.closeAll();
        this.util.commandAction.next('calendar');
        break;
      case 'edit_title':
        this.dialog.closeAll();
        this.util.commandAction.next('edit_title');
        break;
      case 'seea':
        this.dialog.closeAll();
        this.route.navigate(['manage-organisation/users']);
        break;
      default:
        break;
    }
  }

  ngOnDestroy(): void {
    this.subscriptions.forEach((subscription) => subscription.unsubscribe());
  }
}
