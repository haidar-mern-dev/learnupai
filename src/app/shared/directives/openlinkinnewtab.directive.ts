import { AfterViewInit, Directive, ElementRef, Renderer2 } from '@angular/core';

@Directive({
  selector: '[appOpenlinkinnewtab]',
  standalone: true,
})
export class OpenlinkinnewtabDirective implements AfterViewInit {
  constructor(private el: ElementRef, private renderer: Renderer2) {}

  ngAfterViewInit(): void {
    const aTags = this.el.nativeElement.querySelectorAll('a');
    aTags.forEach((aTag: HTMLAnchorElement) => {
      this.renderer.setAttribute(aTag, 'target', '_blank');
    });
  }
}
