import { Component, Inject } from '@angular/core';
import {
  MAT_SNACK_BAR_DATA,
  MatSnackBarModule,
} from '@angular/material/snack-bar';

@Component({
  selector: 'app-commonsnackbar',
  standalone: true,
  imports: [MatSnackBarModule],
  templateUrl: './commonsnackbar.component.html',
  styleUrl: './commonsnackbar.component.scss',
})
export class CommonsnackbarComponent {
  constructor(@Inject(MAT_SNACK_BAR_DATA) public receivedData: string) {}
}
