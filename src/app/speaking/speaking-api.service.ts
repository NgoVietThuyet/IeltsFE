import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Question, SpeakingFeedback, Topic } from './models';
import { environment } from '../../environments/environment';
@Injectable({ providedIn: 'root' })
export class SpeakingApiService {
  private http = inject(HttpClient); private baseUrl = environment.apiUrl;
  getTopics(part: number): Observable<Topic[]> { return this.http.get<Topic[]>(`${this.baseUrl}/speaking/topics`, { params: new HttpParams().set('part', part) }); }
  getQuestions(topicId: string, part: number): Observable<Question[]> { return this.http.get<Question[]>(`${this.baseUrl}/speaking/topics/${encodeURIComponent(topicId)}/questions`, { params: new HttpParams().set('part', part) }); }
  evaluate(question: Question, transcript: string, part: number, hasAudio: boolean): Observable<SpeakingFeedback> {
    return this.http.post<SpeakingFeedback>(`${this.baseUrl}/speaking/evaluate`, { questionId: question.id, question: question.text, transcript, part, hasAudio });
  }
}
