import { Injectable } from '@angular/core';
@Injectable({ providedIn: 'root' })
export class RecorderService {
  private recorder?: MediaRecorder; private stream?: MediaStream; private chunks: Blob[] = [];
  get supported(): boolean { return !!navigator.mediaDevices?.getUserMedia && 'MediaRecorder' in window; }
  async start(): Promise<void> { if (!this.supported) throw new Error(); this.stream = await navigator.mediaDevices.getUserMedia({ audio: true }); this.chunks = []; this.recorder = new MediaRecorder(this.stream); this.recorder.ondataavailable = e => { if (e.data.size) this.chunks.push(e.data); }; this.recorder.start(); }
  stop(): Promise<Blob> { return new Promise((resolve, reject) => { if (!this.recorder) return reject(new Error()); this.recorder.onstop = () => { const blob = new Blob(this.chunks, { type: this.recorder?.mimeType || 'audio/webm' }); this.cleanup(); resolve(blob); }; this.recorder.stop(); }); }
  cancel(): void { if (this.recorder?.state === 'recording') this.recorder.stop(); this.cleanup(); }
  private cleanup(): void { this.stream?.getTracks().forEach(track => track.stop()); this.stream = undefined; this.recorder = undefined; }
}
