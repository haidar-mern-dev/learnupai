import { RenderMode, ServerRoute } from '@angular/ssr';

export const serverRoutes: ServerRoute[] = [
  {
    path: 'learning-plans/details/:id',
    renderMode: RenderMode.Client,
  },
  {
    path: 'content/:id/:apiRouteName',
    renderMode: RenderMode.Client,
  },
  {
    path: 'use-case/:id',
    renderMode: RenderMode.Client,
  },
  {
    path: 'notepad/:id',
    renderMode: RenderMode.Client,
  },
  {
    path: '**',
    renderMode: RenderMode.Prerender,
  },
];
