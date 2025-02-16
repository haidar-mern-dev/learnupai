import { CommonModule } from '@angular/common';
import { Component, TemplateRef, ViewChild } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { MatDialog } from '@angular/material/dialog';

interface Command {
  name: string;
  key: string;
  icon: string;
}

interface Commands {
  action: string;
  payload?: any;
}

@Component({
  selector: 'app-shortcut',
  imports: [CommonModule, FormsModule],
  templateUrl: './shortcut.component.html',
  styleUrl: './shortcut.component.scss'
})
export class ShortcutComponent {

  commands: Command[] = [
    { name: 'Mark Done', key: 'E', icon: 'check_circle' },
    { name: 'Share', key: 'S', icon: 'ios_share' },
    {
      name: 'Send to Library',
      key: 'L',
      icon: '../../../assets/images/library-1.png',
    },
    {
      name: 'Paste',
      key: 'Ctrl + V',
      icon: '../../../assets/images/paste.png',
    },
    { name: 'Play Summary Audio', key: 'X', icon: 'play_circle' },
    { name: 'Undo', key: 'Z', icon: 'undo' },
    { name: 'Settings', key: '', icon: 'settings' },
    { name: 'Shortcuts', key: '', icon: 'app_shortcut' },
    { name: 'Theme Change', key: '', icon: 'dark_mode' },
    { name: 'LearnLater AI Chat', key: 'A', icon: 'psychology' },
    { name: 'Pause Audio', key: 'SPACE', icon: 'pause_circle' },
    { name: 'Content Fullscreen', key: 'Q', icon: 'fullscreen' },
    { name: 'Summary Fullscreen', key: 'W', icon: 'fullscreen' },
    { name: 'Back to Inbox', key: 'ESC', icon: 'arrow_back_ios' },
    { name: 'Next Article', key: 'J', icon: 'arrow_circle_right' },
    { name: 'Previous Article', key: 'P', icon: 'arrow_circle_left' },
    { name: 'Font Size Big', key: '', icon: 'text_increase' },
    { name: 'Font Size Small', key: '', icon: 'text_decrease' },
    { name: 'Volume +', key: '', icon: 'volume_up' },
    { name: 'Volume -', key: '', icon: 'volume_mute' },
    { name: 'Sort by Date', key: '', icon: 'sort' },
    { name: 'Add category', key: '', icon: 'category' },
  ];
  filteredCommands: Command[] = this.commands;
  @ViewChild('commandPopup') commandPopup!: TemplateRef<any>;
  platform;
  inputValue;
  hover;

  constructor(
    private dialog: MatDialog
  ) {}

  ngOnInit(): void {
    this.platform = navigator.userAgent.toLowerCase()?.includes('mac')
      ? 'mac'
      : 'windows';
    this.commands.forEach((command) => {
      if (command.name === 'Paste') {
        command.key = this.platform === 'mac' ? '⌘ V' : 'CTRL V';
      }
    });
    this.filteredCommands = this.commands;
  }

  closeCommand() {
    this.dialog.closeAll();
  }

  filterCommands() {
    this.filteredCommands = this.commands.filter(command =>
      command.name.toLowerCase().includes(this.inputValue.toLowerCase())
    );
  }

}
