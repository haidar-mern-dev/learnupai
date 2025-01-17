import { Component, Input } from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-contentlisting',
  imports: [RouterLink,ReactiveFormsModule],
  templateUrl: './contentlisting.component.html',
  styleUrl: './contentlisting.component.scss'
})
export class ContentlistingComponent {
  @Input() triggerFrom = null;
  isHovered:boolean = false;
  platform='windows'
  urlForm = new FormGroup({
    uri: new FormControl(null, Validators.required),
  });


  toggleHover(state: boolean) {
    this.isHovered = state;
  }
}
