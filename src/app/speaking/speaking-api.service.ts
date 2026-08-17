import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable, from, switchMap } from 'rxjs';
import { Question, SpeakingFeedback, Topic } from './models';
import { environment } from '../../environments/environment';
@Injectable({ providedIn: 'root' })
export class SpeakingApiService {
  private http = inject(HttpClient); private baseUrl = environment.apiUrl;
  getTopics(part: number): Observable<Topic[]> { return this.http.get<Topic[]>(`${this.baseUrl}/speaking/topics`, { params: new HttpParams().set('part', part) }); }
  getQuestions(topicId: string, part: number): Observable<Question[]> { return this.http.get<Question[]>(`${this.baseUrl}/speaking/topics/${encodeURIComponent(topicId)}/questions`, { params: new HttpParams().set('part', part) }); }
  evaluate(question: Question, transcript: string, part: number, audio?: Blob): Observable<SpeakingFeedback> {
    return from(this.toAudioPayload(audio)).pipe(switchMap(payload =>
      this.http.post<SpeakingFeedback>(`${this.baseUrl}/speaking/evaluate`, {
        questionId: question.id, question: question.text, transcript, part,
        hasAudio: !!payload, audioBase64: payload?.base64, audioMimeType: payload?.mimeType
      })));
  }

  private async toAudioPayload(audio?: Blob): Promise<{ base64: string; mimeType: string } | undefined> {
    if (!audio?.size) return undefined;
    const bytes = new Uint8Array(await audio.arrayBuffer());
    let binary = '';
    const chunkSize = 0x8000;
    for (let offset = 0; offset < bytes.length; offset += chunkSize) {
      binary += String.fromCharCode(...bytes.subarray(offset, offset + chunkSize));
    }
    return { base64: btoa(binary), mimeType: audio.type?.split(';')[0] || 'audio/webm' };
  }
}
