import { Injectable } from '@angular/core';

type TranscriptHandler = (transcript: string) => void;
type ErrorHandler = (message: string) => void;

@Injectable({ providedIn: 'root' })
export class SpeechRecognitionService {
  private recognition?: any;
  private finalTranscript = '';

  get supported(): boolean {
    return typeof window !== 'undefined' && !!((window as any).SpeechRecognition || (window as any).webkitSpeechRecognition);
  }

  start(onTranscript: TranscriptHandler, onError: ErrorHandler): void {
    if (!this.supported) {
      throw new Error('Speech recognition is only supported in Chromium-based browsers such as Chrome or Edge.');
    }
    this.stop();
    const Recognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    this.recognition = new Recognition();
    this.finalTranscript = '';
    this.recognition.lang = 'en-GB';
    this.recognition.continuous = true;
    this.recognition.interimResults = true;
    this.recognition.maxAlternatives = 1;
    this.recognition.onresult = (event: any) => {
      let interim = '';
      for (let i = event.resultIndex; i < event.results.length; i++) {
        const text = event.results[i][0].transcript;
        if (event.results[i].isFinal) this.finalTranscript += `${text} `;
        else interim += text;
      }
      onTranscript(`${this.finalTranscript}${interim}`.trim());
    };
    this.recognition.onerror = (event: any) => {
      const messages: Record<string, string> = {
        'not-allowed': 'Microphone permission was denied. Allow microphone access in browser settings.',
        'audio-capture': 'No working microphone was found.',
        'network': 'Speech recognition needs an internet connection in this browser.',
        'no-speech': 'No speech was detected. Please speak closer to the microphone.'
      };
      if (event.error !== 'aborted') onError(messages[event.error] ?? `Speech recognition error: ${event.error}`);
    };
    this.recognition.start();
  }

  stop(): void {
    if (!this.recognition) return;
    try { this.recognition.stop(); } catch { /* already stopped */ }
    this.recognition = undefined;
  }
}
