import { NgModule } from '@angular/core';
import { provideHttpClient } from '@angular/common/http';
import { BrowserModule } from '@angular/platform-browser';
import { BrowserAnimationsModule } from '@angular/platform-browser/animations';

import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatChipsModule } from '@angular/material/chips';
import { MatIconModule } from '@angular/material/icon';
import { MatToolbarModule } from '@angular/material/toolbar';

import { AppRoutingModule } from './app-routing.module';
import { AppComponent } from './app.component';
import { AboutPageComponent } from './features/about/pages/about-page/about-page.component';
import { HomePageComponent } from './features/home/pages/home-page/home-page.component';
import { MudrasPageComponent } from './features/mudras/pages/mudras-page/mudras-page.component';
import { RecognitionPageComponent } from './features/recognition/pages/recognition-page/recognition-page.component';
import { OptimizedImageComponent } from './shared/components/optimized-image/optimized-image.component';

@NgModule({
  declarations: [
    AppComponent,
    HomePageComponent,
    RecognitionPageComponent,
    MudrasPageComponent,
    AboutPageComponent,
    OptimizedImageComponent,
  ],
  imports: [
    BrowserModule,
    BrowserAnimationsModule,
    AppRoutingModule,
    MatButtonModule,
    MatCardModule,
    MatChipsModule,
    MatIconModule,
    MatToolbarModule,
  ],
  providers: [provideHttpClient()],
  bootstrap: [AppComponent],
})
export class AppModule {}
