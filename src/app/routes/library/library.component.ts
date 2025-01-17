import { Component } from '@angular/core';
import { ContentlistingComponent } from '../allcontentlisting/contentlisting/contentlisting.component';

@Component({
  selector: 'app-library',
  imports: [ContentlistingComponent],
  templateUrl: './library.component.html',
  styleUrl: './library.component.scss'
})
export class LibraryComponent {

}
