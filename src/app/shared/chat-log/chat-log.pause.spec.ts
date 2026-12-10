import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { TestBed, ComponentFixture } from '@angular/core/testing';
import { CHAT_TYPE_STEP_MS, ChatLabels, ChatLog, ChatPending } from './chat-log';
import { MOTION_ATTRIBUTE, MotionPause } from '../../motion/motion-pause';
import { host } from '../../../testing/fixture';

const LABELS: ChatLabels = { visitor: 'Du', assistant: 'Assistent', log: 'Gespräch' };
const ANSWER: ChatPending = { id: 'm2', text: 'Das hängt vom Umfang ab, und davon, was schon da ist.' };

/** The footer switch pauses motion while an answer plays: the answer stands there at once. */
describe('ChatLog paused by the visitor', () => {
  let fixture: ComponentFixture<ChatLog>;
  let done: string[];

  const el = () => host(fixture);
  const shown = () => Array.from(el().querySelectorAll('.chat-log__text')).map(node => node.textContent);
  const pause = () => {
    TestBed.inject(MotionPause).toggle();
    fixture.detectChanges();
  };

  beforeEach(() => {
    vi.useFakeTimers();
    fixture = TestBed.createComponent(ChatLog);
    done = [];
    fixture.componentInstance.answerDone.subscribe(id => done.push(id));
    fixture.componentRef.setInput('labels', LABELS);
    fixture.detectChanges();
  });

  afterEach(() => {
    vi.useRealTimers();
    document.documentElement.removeAttribute(MOTION_ATTRIBUTE);
  });

  it('ends the typing dots and shows the whole answer', () => {
    fixture.componentRef.setInput('pending', ANSWER);
    fixture.detectChanges();
    expect(el().querySelector('.chat-log__typing')).not.toBeNull();
    pause();
    expect(el().querySelector('.chat-log__typing')).toBeNull();
    expect(shown()).toEqual([ANSWER.text]);
    expect(done).toEqual([ANSWER.id]);
    expect(vi.getTimerCount()).toBe(0);
  });

  it('finishes an answer halfway typed', () => {
    fixture.componentRef.setInput('pending', ANSWER);
    fixture.detectChanges();
    vi.advanceTimersByTime(900 + CHAT_TYPE_STEP_MS);
    fixture.detectChanges();
    expect(shown()[0]?.length).toBeLessThan(ANSWER.text.length);
    pause();
    expect(shown()).toEqual([ANSWER.text]);
    expect(done).toEqual([ANSWER.id]);
    expect(vi.getTimerCount()).toBe(0);
  });

  it('shows the next answer at once while paused', () => {
    pause();
    fixture.componentRef.setInput('pending', ANSWER);
    fixture.detectChanges();
    expect(el().querySelector('.chat-log__typing')).toBeNull();
    expect(shown()).toEqual([ANSWER.text]);
  });
});
