import { bootstrapApplication } from '@angular/platform-browser';
import { provideClientHydration } from '@angular/platform-browser';
import { mergeApplicationConfig } from '@angular/core';
import { AppComponent } from './app/app.component';
import { appConfig } from './app/app.config';

const browserConfig = mergeApplicationConfig(appConfig, {
  providers: [provideClientHydration()],
});

bootstrapApplication(AppComponent, browserConfig).catch((err) => console.error(err));
