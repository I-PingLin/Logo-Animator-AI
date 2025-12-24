import { Component, ChangeDetectionStrategy, signal, inject, output } from '@angular/core';
import { GeminiService } from '../../services/gemini.service';
import { FormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-logo-generator',
  templateUrl: './logo-generator.component.html',
  standalone: true,
  imports: [FormsModule, CommonModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class LogoGeneratorComponent {
  private geminiService = inject(GeminiService);

  description = signal('');
  aspectRatio = signal<'1:1' | '16:9' | '9:16'>('1:1');
  isLoading = signal(false);
  generatedImage = signal<string | null>(null);
  error = signal<string | null>(null);

  logoGenerated = output<string>();

  aspectRatios: { value: '1:1' | '16:9' | '9:16'; label: string }[] = [
    { value: '1:1', label: 'Square' },
    { value: '16:9', label: 'Landscape' },
    { value: '9:16', label: 'Portrait' },
  ];

  async generateLogo() {
    if (!this.description().trim()) {
      this.error.set('Please enter a description for your logo.');
      return;
    }
    this.isLoading.set(true);
    this.generatedImage.set(null);
    this.error.set(null);

    try {
      const imageBytes = await this.geminiService.generateLogo(this.description(), this.aspectRatio());
      const imageUrl = `data:image/png;base64,${imageBytes}`;
      this.generatedImage.set(imageUrl);
      this.logoGenerated.emit(imageUrl);
    } catch (e: any) {
      this.error.set(e.message || 'An unknown error occurred.');
    } finally {
      this.isLoading.set(false);
    }
  }
}
