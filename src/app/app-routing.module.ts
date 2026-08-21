import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';

import { AboutPageComponent } from './features/about/pages/about-page/about-page.component';
import { HomePageComponent } from './features/home/pages/home-page/home-page.component';
import { MudrasPageComponent } from './features/mudras/pages/mudras-page/mudras-page.component';
import { RecognitionPageComponent } from './features/recognition/pages/recognition-page/recognition-page.component';

const routes: Routes = [
  { path: '', pathMatch: 'full', redirectTo: 'home' },
  { path: 'home', component: HomePageComponent },
  { path: 'recognition', component: RecognitionPageComponent },
  { path: 'mudras', component: MudrasPageComponent },
  { path: 'about', component: AboutPageComponent },
  { path: '**', redirectTo: 'home' },
];

@NgModule({
  imports: [RouterModule.forRoot(routes, { scrollPositionRestoration: 'enabled' })],
  exports: [RouterModule],
})
export class AppRoutingModule {}
