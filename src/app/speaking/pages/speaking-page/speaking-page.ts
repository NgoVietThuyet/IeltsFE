import { ChangeDetectorRef, Component, OnDestroy, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { HttpErrorResponse } from '@angular/common/http';
import { finalize, timeout } from 'rxjs';
import { Question, SpeakingFeedback, SpeakingState, Topic } from '../../models';
import { SpeakingApiService } from '../../speaking-api.service';
import { TextToSpeechService } from '../../text-to-speech.service';
import { SpeechRecognitionService } from '../../speech-recognition.service';
import { RecorderService } from '../../recorder.service';

@Component({ selector: 'app-speaking-page', imports: [FormsModule], templateUrl: '../../../app.html', styleUrls: ['../../../app.css', './voice.css', './scoring.css'] })
export class SpeakingPage implements OnDestroy {
  private api = inject(SpeakingApiService); private speech = inject(SpeechRecognitionService); private recorder = inject(RecorderService); private cdr = inject(ChangeDetectorRef); readonly tts = inject(TextToSpeechService);
  parts = [1, 2, 3]; selectedPart = 1; topics: Topic[] = []; selectedTopicId = ''; questions: Question[] = [];
  currentQuestionIndex = 0; transcript = ''; feedback?: SpeakingFeedback; state: SpeakingState = 'selecting'; error = ''; elapsed = 0; loadingTopics = false; loadingQuestions = false; private timer?: ReturnType<typeof setInterval>; private audio?: Blob;
  constructor() { this.loadTopics(); }
  get currentQuestion(): Question | undefined { return this.questions[this.currentQuestionIndex]; }
  get speechSupported(): boolean { return this.speech.supported; }
  selectPart(part: number): void { if (this.selectedPart === part && this.topics.length) return; this.selectedPart = part; this.topics = []; this.selectedTopicId = ''; this.loadTopics(); }
  loadTopics(): void { this.resetPractice(); this.error = ''; this.loadingTopics = true; const requestedPart = this.selectedPart; this.api.getTopics(requestedPart).pipe(timeout(60000), finalize(() => { this.loadingTopics = false; this.cdr.markForCheck(); })).subscribe({ next: x => { if (this.selectedPart === requestedPart) this.topics = x.filter(topic => topic.part === requestedPart); }, error: () => { this.error = `Không tải được topics của Part ${requestedPart}. Render có thể đang khởi động, hãy thử lại.`; this.cdr.markForCheck(); } }); }
  loadQuestions(): void { if (!this.selectedTopicId) { this.resetPractice(); return; } this.error = ''; this.loadingQuestions = true; const requestedPart = this.selectedPart; const requestedTopic = this.selectedTopicId; this.api.getQuestions(requestedTopic, requestedPart).pipe(timeout(60000), finalize(() => { this.loadingQuestions = false; this.cdr.markForCheck(); })).subscribe({ next: x => { if (this.selectedPart !== requestedPart || this.selectedTopicId !== requestedTopic) return; this.questions = x; this.currentQuestionIndex = 0; this.state = 'question'; this.cdr.markForCheck(); setTimeout(() => this.listen(), 100); }, error: () => { this.error = `Không tải được câu hỏi Part ${requestedPart}. Render có thể đang khởi động, hãy thử lại.`; this.cdr.markForCheck(); } }); }
  listen(): void { if (this.currentQuestion) this.tts.speak(this.currentQuestion.text); }
  async startRecording(): Promise<void> { this.error = ''; this.transcript = ''; this.audio = undefined; try { await this.recorder.start(); this.speech.start(value => { this.transcript = value; this.cdr.markForCheck(); }, message => { this.error = message; this.cdr.markForCheck(); }); this.state = 'recording'; this.elapsed = 0; this.timer = setInterval(() => { this.elapsed++; this.cdr.markForCheck(); }, 1000); } catch (error) { this.recorder.cancel(); this.error = error instanceof Error ? error.message : 'Không thể bắt đầu ghi âm.'; } }
  async stopRecording(): Promise<void> { this.clearTimer(); this.speech.stop(); try { this.audio = await this.recorder.stop(); } catch { this.audio = undefined; } this.state = this.transcript.trim() ? 'ready-to-evaluate' : 'question'; if (!this.transcript.trim()) this.error = 'Chưa nhận diện được nội dung. Hãy thử lại hoặc nhập transcript thủ công.'; this.cdr.markForCheck(); }
  transcriptChanged(): void { if (this.transcript.trim() && this.state !== 'recording') this.state = 'ready-to-evaluate'; }
  evaluate(): void { if (!this.currentQuestion || !this.transcript.trim()) { this.error = 'Vui lòng nhập hoặc đọc câu trả lời.'; return; } this.state = 'evaluating'; this.feedback = undefined; this.error = ''; this.api.evaluate(this.currentQuestion, this.transcript.trim(), this.selectedPart, this.audio).subscribe({ next: x => { this.feedback = x; this.state = 'feedback'; this.cdr.detectChanges(); requestAnimationFrame(() => document.getElementById('feedback-panel')?.scrollIntoView({ behavior: 'smooth', block: 'start' })); }, error: (response: HttpErrorResponse) => { this.state = 'ready-to-evaluate'; this.error = response.error?.message || 'AI Mentor chưa thể chấm bài. Kiểm tra cấu hình AI và thử lại.'; this.cdr.markForCheck(); } }); }
  nextQuestion(): void { this.currentQuestionIndex++; this.transcript = ''; this.feedback = undefined; if (this.currentQuestionIndex >= this.questions.length) { this.state = 'completed'; return; } this.state = 'question'; setTimeout(() => this.listen(), 100); }
  restart(): void { this.selectedTopicId = ''; this.resetPractice(); }
  formatTime(): string { return `${String(Math.floor(this.elapsed / 60)).padStart(2, '0')}:${String(this.elapsed % 60).padStart(2, '0')}`; }
  ngOnDestroy(): void { this.clearTimer(); this.speech.stop(); this.recorder.cancel(); this.tts.stop(); }
  private resetPractice(): void { this.speech.stop(); this.clearTimer(); this.questions = []; this.currentQuestionIndex = 0; this.transcript = ''; this.feedback = undefined; this.state = 'selecting'; }
  private clearTimer(): void { if (this.timer) clearInterval(this.timer); this.timer = undefined; }
}
