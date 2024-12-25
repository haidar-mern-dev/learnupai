import { Component, inject } from '@angular/core';
import { LlheaderComponent } from './shared/components/llheader/llheader.component';
import { RouterOutlet } from '@angular/router';
import { Location } from '@angular/common';
@Component({
  selector: 'app-root',
  imports: [LlheaderComponent, RouterOutlet],
  templateUrl: './app.component.html',
  styleUrl: './app.component.scss',
})
export class AppComponent {
  public location = inject(Location);
}
