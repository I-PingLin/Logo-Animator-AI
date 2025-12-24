import { Component, ChangeDetectionStrategy, signal } from '@angular/core';
import { LogoGeneratorComponent } from './components/logo-generator/logo-generator.component';
import { VideoAnimatorComponent } from './components/video-animator/video-animator.component';

@Component({
  selector: 'app-root',
  templateUrl: './app.component.html',
  standalone: true,
  imports: [LogoGeneratorComponent, VideoAnimatorComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AppComponent {
  title = 'Logo Animator AI';
  generatedLogo = signal<string | null>(null);

  onLogoGenerated(logoDataUrl: string) {
    this.generatedLogo.set(logoDataUrl);
  }
}
