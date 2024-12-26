import { Location } from '@angular/common';
import { Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-llheader',
  imports: [RouterLink],
  templateUrl: './llheader.component.html',
  styleUrl: './llheader.component.scss',
})
export class LlheaderComponent {
  public location = inject(Location);
}
