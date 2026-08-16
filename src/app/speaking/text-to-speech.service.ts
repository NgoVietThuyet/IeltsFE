import { Injectable } from '@angular/core';
@Injectable({ providedIn: 'root' })
export class TextToSpeechService {
  get supported(): boolean { return 'speechSynthesis' in window; }
  speak(text: string): void { if (!this.supported) return; window.speechSynthesis.cancel(); const speech = new SpeechSynthesisUtterance(text); speech.lang = 'en-GB'; speech.rate = .9; window.speechSynthesis.speak(speech); }
  stop(): void { if (this.supported) window.speechSynthesis.cancel(); }
}
