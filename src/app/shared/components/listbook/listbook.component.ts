import { CommonModule } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { ListbookdetailsComponent } from '../listbookdetails/listbookdetails.component';
import { ContentService } from '../../http/content.service';
import { ContentlistingComponent } from '../../../routes/allcontentlisting/contentlisting/contentlisting.component';

@Component({
  selector: 'app-listbook',
  imports: [CommonModule, ContentlistingComponent],
  templateUrl: './listbook.component.html',
  styleUrl: './listbook.component.scss'
})
export class ListbookComponent implements OnInit {

  constructor(
    private contentSVC: ContentService
  ) {}

  ngOnInit(): void {
    this.getNotepad(null);
  }

  getNotepad(searchkey) {
    const payload = {
      searchKey: searchkey
    }
    this.contentSVC.onGetNotepadList(payload).subscribe((res) => {
      console.log(res)
    });
  }

}
