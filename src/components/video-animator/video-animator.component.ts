import { Component, ChangeDetectionStrategy, signal, input, inject, effect } from '@angular/core';
import { GeminiService } from '../../services/gemini.service';
import { FormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-video-animator',
  templateUrl: './video-animator.component.html',
  standalone: true,
  imports: [FormsModule, CommonModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class VideoAnimatorComponent {
  private geminiService = inject(GeminiService);

  imageFromGenerator = input<string | null>(null);

  imageForAnimation = signal<string | null>(null);
  animationPrompt = signal('');
  videoAspectRatio = signal<'16:9' | '9:16'>('16:9');
  isGenerating = signal(false);
  statusMessage = signal('');
  generatedVideoUrl = signal<string | null>(null);
  error = signal<string | null>(null);

  constructor() {
    effect(() => {
      if (this.imageFromGenerator()) {
        this.imageForAnimation.set(this.imageFromGenerator());
        this.generatedVideoUrl.set(null); 
      }
    });
  }

  handleFileInput(event: Event): void {
    const input = event.target as HTMLInputElement;
    if (input.files && input.files[0]) {
      const file = input.files[0];
      const reader = new FileReader();
      reader.onload = (e: any) => {
        this.imageForAnimation.set(e.target.result);
        this.generatedVideoUrl.set(null);
      };
      reader.readAsDataURL(file);
    }
  }

  async generateAnimation() {
    if (!this.imageForAnimation()) {
      this.error.set('Please generate or upload an image to animate.');
      return;
    }
    if (!this.animationPrompt().trim()) {
      this.error.set('Please enter a prompt for the animation.');
      return;
    }

    this.isGenerating.set(true);
    this.generatedVideoUrl.set(null);
    this.error.set(null);

    const base64Data = this.imageForAnimation()!.split(',')[1];

    try {
      const videoUrl = await this.geminiService.animateImage(
        this.animationPrompt(),
        base64Data,
        this.videoAspectRatio(),
        (message: string) => this.statusMessage.set(message)
      );
      this.generatedVideoUrl.set(videoUrl);
    } catch (e: any) {
      this.error.set(e.message || 'An unknown error occurred during animation.');
    } finally {
      this.isGenerating.set(false);
      this.statusMessage.set('');
    }
  }
}
