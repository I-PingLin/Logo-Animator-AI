import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { firstValueFrom } from 'rxjs';
import { GoogleGenAI } from '@google/genai';

@Injectable({
  providedIn: 'root',
})
export class GeminiService {
  private ai: GoogleGenAI;
  private httpClient = inject(HttpClient);

  constructor() {
    const apiKey = (window as any).process?.env?.API_KEY ?? '';
    if (!apiKey) {
      console.error("API Key not found. Please ensure the API_KEY environment variable is set.");
    }
    this.ai = new GoogleGenAI({ apiKey });
  }

  async generateLogo(prompt: string, aspectRatio: '1:1' | '16:9' | '9:16'): Promise<string> {
    try {
      const response = await this.ai.models.generateImages({
        model: 'imagen-4.0-generate-001',
        prompt: `A modern, professional logo for a company. The logo concept is: "${prompt}". The logo should be vector style, clean, on a solid background, suitable for branding.`,
        config: {
          numberOfImages: 1,
          outputMimeType: 'image/png',
          aspectRatio: aspectRatio,
        },
      });

      if (response.generatedImages && response.generatedImages.length > 0) {
        return response.generatedImages[0].image.imageBytes;
      }
      throw new Error('No images were generated.');
    } catch (error) {
      console.error('Error generating logo:', error);
      throw new Error('Failed to generate logo. Please check the console for details.');
    }
  }

  async animateImage(
    prompt: string,
    imageBase64: string,
    aspectRatio: '16:9' | '9:16',
    statusCallback: (message: string) => void
  ): Promise<string> {
    try {
      statusCallback('Starting video generation...');
      
      let operation = await this.ai.models.generateVideos({
        model: 'veo-2.0-generate-001',
        prompt: `Animate this image. Animation concept: "${prompt}".`,
        image: {
          imageBytes: imageBase64,
          mimeType: 'image/png',
        },
        config: {
          numberOfVideos: 1,
          aspectRatio: aspectRatio
        }
      });
      
      statusCallback('Video generation in progress... this can take a few minutes.');

      while (!operation.done) {
        statusCallback('Checking progress... please wait.');
        await new Promise(resolve => setTimeout(resolve, 10000)); // Poll every 10 seconds
        operation = await this.ai.operations.getVideosOperation({ operation: operation });
      }

      statusCallback('Finalizing video...');

      const downloadLink = operation.response?.generatedVideos?.[0]?.video?.uri;
      if (!downloadLink) {
        throw new Error('Video generation finished, but no download link was found.');
      }

      const apiKey = (window as any).process?.env?.API_KEY ?? '';
      const finalUrl = `${downloadLink}&key=${apiKey}`;
      
      statusCallback('Downloading video...');

      const videoBlob = await firstValueFrom(
          this.httpClient.get(finalUrl, { responseType: 'blob' })
      );

      statusCallback('Video ready!');
      return URL.createObjectURL(videoBlob);

    } catch (error) {
      console.error('Error animating image:', error);
      statusCallback('An error occurred during video generation.');
      throw new Error('Failed to animate image. Please check the console for details.');
    }
  }
}
