import { CommonModule } from '@angular/common';
import { Component } from '@angular/core';
import { ListbookdetailsComponent } from '../listbookdetails/listbookdetails.component';

@Component({
  selector: 'app-listbook',
  imports: [CommonModule, ListbookdetailsComponent],
  templateUrl: './listbook.component.html',
  styleUrl: './listbook.component.scss'
})
export class ListbookComponent {

}
