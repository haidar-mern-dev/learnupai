import { Component } from '@angular/core';
import { LlheaderComponent } from './shared/components/llheader/llheader.component';
@Component({
  selector: 'app-root',
  imports: [LlheaderComponent],
  templateUrl: './app.component.html',
  styleUrl: './app.component.scss',
})
export class AppComponent {
  title = 'learnupai';
}
