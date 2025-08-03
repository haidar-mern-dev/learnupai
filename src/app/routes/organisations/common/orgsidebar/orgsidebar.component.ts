import { Component, Input } from '@angular/core';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-orgsidebar',
  imports: [RouterLink],
  templateUrl: './orgsidebar.component.html',
  styleUrl: './orgsidebar.component.scss',
})
export class OrgsidebarComponent {
  @Input() organisationDetails: any;
}
