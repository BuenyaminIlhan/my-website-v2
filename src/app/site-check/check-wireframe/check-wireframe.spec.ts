import { describe, it, expect, beforeEach, afterEach, vi, type Mock } from 'vitest';
import { TestBed, ComponentFixture } from '@angular/core/testing';
import { CheckWireframe } from './check-wireframe';
import { WIRE_DRAW_MS, WIRE_SHAPES, WIRE_SPOTS } from './wireframe-shapes';
import { REDUCED_MOTION } from '../../motion/reduced-motion';
import { host } from '../../../testing/fixture';

interface FakeAnimation {
  readonly target: Element;
  readonly keyframes: Keyframe[];
  readonly options: KeyframeAnimationOptions;
  readonly cancel: Mock;
}

/** jsdom has no element.animate; this one records each call. */
function stubAnimate(): FakeAnimation[] {
  const made: FakeAnimation[] = [];
  Object.defineProperty(Element.prototype, 'animate', {
    configurable: true,
    writable: true,
    value(this: Element, keyframes: Keyframe[], options: KeyframeAnimationOptions) {
      const animation: FakeAnimation = { target: this, keyframes, options, cancel: vi.fn() };
      made.push(animation);
      return animation;
    },
  });
  return made;
}

describe('CheckWireframe', () => {
  let reducedMotion: boolean;
  let fixture: ComponentFixture<CheckWireframe>;
  let el: HTMLElement;

  const render = (inputs: Record<string, unknown> = {}) => {
    TestBed.configureTestingModule({ providers: [{ provide: REDUCED_MOTION, useValue: () => reducedMotion }] });
    fixture = TestBed.createComponent(CheckWireframe);
    fixture.componentRef.setInput('address', 'muster-sanitaer.example');
    Object.entries(inputs).forEach(([name, value]) => fixture.componentRef.setInput(name, value));
    TestBed.tick();
    el = host(fixture);
  };
  const set = (name: string, value: unknown) => {
    fixture.componentRef.setInput(name, value);
    TestBed.tick();
  };
  const root = () => el.querySelector('.check-wireframe');
  const shapes = () => Array.from(el.querySelectorAll('.check-wireframe__shape'));
  const spots = () => Array.from(el.querySelectorAll('.check-wireframe__spot'));

  beforeEach(() => {
    reducedMotion = false;
  });

  afterEach(() => {
    fixture?.destroy();
    Reflect.deleteProperty(Element.prototype, 'animate');
    vi.restoreAllMocks();
  });

  it('renders every shape of the data in order, each measured as one unit', () => {
    render();
    expect(shapes()).toHaveLength(WIRE_SHAPES.length);
    shapes().forEach((shape, i) => {
      expect(shape.tagName.toLowerCase()).toBe(WIRE_SHAPES[i].kind);
      expect(shape.getAttribute('pathLength')).toBe('1');
      expect(shape.classList.contains('is-thin')).toBe(!!WIRE_SHAPES[i].thin);
    });
    expect(el.querySelector('.check-wireframe__shapes')?.children.length).toBe(WIRE_SHAPES.length);
  });

  it('places the four spots and shows the address it is given', () => {
    render();
    expect(spots().map(spot => spot.getAttribute('width'))).toEqual(WIRE_SPOTS.map(spot => String(spot.width)));
    expect(el.querySelector('.check-wireframe__url')?.textContent?.trim()).toBe('muster-sanitaer.example');
  });

  it('is hidden from assistive tech and holds nothing focusable', () => {
    render();
    const svg = el.querySelector('svg');
    expect(svg?.getAttribute('aria-hidden')).toBe('true');
    expect(svg?.getAttribute('focusable')).toBe('false');
    expect(el.querySelectorAll('a, button, input, [tabindex]')).toHaveLength(0);
  });

  it('turns its states into classes', () => {
    render();
    expect(root()?.className).toBe('check-wireframe');
    set('drawn', true);
    set('scanning', true);
    expect(root()?.classList.contains('is-drawn')).toBe(true);
    expect(root()?.classList.contains('is-scanning')).toBe(true);
    set('scanned', true);
    expect(root()?.classList.contains('is-scanned')).toBe(true);
    set('lit', [true, false, true, false]);
    expect(spots().map(spot => spot.classList.contains('is-on'))).toEqual([true, false, true, false]);
  });

  it('draws each shape with its own delay once drawn turns true', () => {
    const made = stubAnimate();
    render();
    expect(made).toHaveLength(0);
    set('drawn', true);
    expect(made).toHaveLength(WIRE_SHAPES.length);
    made.forEach((animation, i) => {
      expect(animation.target).toBe(shapes()[i]);
      expect(animation.options).toMatchObject({ duration: WIRE_DRAW_MS, delay: WIRE_SHAPES[i].delay, fill: 'backwards' });
      expect(animation.keyframes[0]).toMatchObject({ strokeDashoffset: 1, opacity: 0 });
      expect(animation.keyframes.at(-1)).toMatchObject({ strokeDashoffset: 0, opacity: 1 });
    });
    expect(el.querySelectorAll('[style]')).toHaveLength(0);
  });

  it('simply stands complete without element.animate', () => {
    render();
    expect(() => set('drawn', true)).not.toThrow();
    expect(root()?.classList.contains('is-drawn')).toBe(true);
  });

  it('does not animate when it starts out drawn', () => {
    const made = stubAnimate();
    render({ drawn: true });
    expect(root()?.classList.contains('is-drawn')).toBe(true);
    expect(made).toHaveLength(0);
  });

  it('does not animate with reduced motion', () => {
    const made = stubAnimate();
    reducedMotion = true;
    render();
    set('drawn', true);
    expect(made).toHaveLength(0);
  });

  it('cancels the drawing when destroyed or blanked again', () => {
    const made = stubAnimate();
    render();
    set('drawn', true);
    set('drawn', false);
    expect(made.every(animation => animation.cancel.mock.calls.length === 1)).toBe(true);
    set('drawn', true);
    const second = made.slice(WIRE_SHAPES.length);
    expect(second).toHaveLength(WIRE_SHAPES.length);
    fixture.destroy();
    expect(second.every(animation => animation.cancel.mock.calls.length === 1)).toBe(true);
  });

  it('reports where a spot sits on screen', () => {
    render();
    const rect = new DOMRect(10, 20, 30, 40);
    vi.spyOn(spots()[2], 'getBoundingClientRect').mockReturnValue(rect);
    expect(fixture.componentInstance.spotRect(2)).toBe(rect);
    expect(fixture.componentInstance.spotRect(9)).toBeNull();
  });
});
