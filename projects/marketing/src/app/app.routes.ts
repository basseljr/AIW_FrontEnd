import { Routes } from '@angular/router';
import { MarketingShellComponent } from './layout/shell/shell.component';

export const routes: Routes = [
  { path: '', pathMatch: 'full', redirectTo: 'en' },
  {
    path: ':lang',
    component: MarketingShellComponent,
    children: [
      { path: '', loadComponent: () => import('./pages/home/home.component').then(m => m.HomeComponent) },
      { path: 'features', loadComponent: () => import('./pages/features/features.component').then(m => m.FeaturesComponent) },
      { path: 'pricing', loadComponent: () => import('./pages/pricing/pricing.component').then(m => m.PricingComponent) },
      { path: 'templates', loadComponent: () => import('./pages/templates/templates-page.component').then(m => m.TemplatesPageComponent) },
      { path: 'about', loadComponent: () => import('./pages/about/about.component').then(m => m.AboutComponent) },
      { path: 'contact', loadComponent: () => import('./pages/contact/contact.component').then(m => m.ContactComponent) },
      { path: 'get-started', loadComponent: () => import('./pages/get-started/get-started.component').then(m => m.GetStartedComponent) },
    ],
  },
  { path: '**', redirectTo: 'en' },
];
