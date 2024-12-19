import { Component } from '@angular/core';
import { LlheaderComponent } from './shared/components/llheader/llheader.component';
import { RouterOutlet } from '@angular/router';
@Component({
  selector: 'app-root',
  imports: [LlheaderComponent, RouterOutlet],
  templateUrl: './app.component.html',
  styleUrl: './app.component.scss',
})
export class AppComponent {
  title = 'learnupai';
}
