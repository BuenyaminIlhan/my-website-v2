import { describe, it, expect } from 'vitest';
import {
  EXAMPLE_SITE,
  MAX_DESCRIPTION_LENGTH,
  MAX_SITE_LENGTH,
  parseCheckInput,
} from './check-input';

describe('parseCheckInput', () => {
  describe('example', () => {
    it('turns an empty field into the example site', () => {
      expect(parseCheckInput('')).toEqual({ kind: 'example', site: EXAMPLE_SITE });
    });

    it('treats a field with only spaces as empty', () => {
      expect(parseCheckInput('   \t  ')).toEqual({ kind: 'example', site: 'muster-sanitaer.example' });
    });
  });

  describe('site', () => {
    it('keeps a plain domain', () => {
      expect(parseCheckInput('beispiel.de')).toEqual({ kind: 'site', site: 'beispiel.de' });
    });

    it('trims surrounding spaces', () => {
      expect(parseCheckInput('  beispiel.de  ')).toEqual({ kind: 'site', site: 'beispiel.de' });
    });

    it.each([
      ['https://beispiel.de', 'beispiel.de'],
      ['http://www.beispiel.de', 'www.beispiel.de'],
      ['HTTPS://Beispiel.de', 'beispiel.de'],
      ['ftp://beispiel.de', 'beispiel.de'],
      ['svn+ssh://beispiel.de', 'beispiel.de'],
    ])('strips the protocol of %s', (raw, site) => {
      expect(parseCheckInput(raw)).toEqual({ kind: 'site', site });
    });

    it('lowercases the host', () => {
      expect(parseCheckInput('WWW.Maler-Schmitz.DE')).toEqual({ kind: 'site', site: 'www.maler-schmitz.de' });
    });

    it.each([
      ['beispiel.de/leistungen/bad', 'beispiel.de'],
      ['beispiel.de?ref=google', 'beispiel.de'],
      ['beispiel.de#kontakt', 'beispiel.de'],
      ['https://beispiel.de/a?b=c#d', 'beispiel.de'],
      ['beispiel.de/', 'beispiel.de'],
    ])('drops path, query and fragment of %s', (raw, site) => {
      expect(parseCheckInput(raw)).toEqual({ kind: 'site', site });
    });

    it.each([
      ['müller-bäder.de', 'müller-bäder.de'],
      ['MÜLLER.de', 'müller.de'],
      ['schön.köln', 'schön.köln'],
      ['straße.de', 'straße.de'],
    ])('accepts the umlaut domain %s', (raw, site) => {
      expect(parseCheckInput(raw)).toEqual({ kind: 'site', site });
    });

    it('accepts digits and subdomains', () => {
      expect(parseCheckInput('shop.24-7-service.de')).toEqual({ kind: 'site', site: 'shop.24-7-service.de' });
    });

    it('drops one trailing dot of a fully qualified name', () => {
      expect(parseCheckInput('beispiel.de.')).toEqual({ kind: 'site', site: 'beispiel.de' });
    });

    it('cuts an over-long host at 60 characters', () => {
      const host = `${'a'.repeat(70)}.de`;
      const result = parseCheckInput(`https://${host}/pfad`);
      expect(result).toEqual({ kind: 'site', site: host.slice(0, MAX_SITE_LENGTH) });
      expect(MAX_SITE_LENGTH).toBe(60);
    });
  });

  describe('description', () => {
    it('treats input with spaces as a description', () => {
      expect(parseCheckInput('Sanitär in Siegburg')).toEqual({ kind: 'description', text: 'Sanitär in Siegburg' });
    });

    it('treats a domain followed by words as a description', () => {
      expect(parseCheckInput('beispiel.de ist meine Seite').kind).toBe('description');
    });

    it.each([
      'Malermeister',
      'localhost',
      'beispiel..de',
      'beispiel.de..',
      '.de',
      'beispiel.de:8080',
      'max@beispiel.de',
      'beispiel_firma.de',
      'https://',
      'javascript:alert(1)',
    ])('treats %s as a description because it is no domain', raw => {
      expect(parseCheckInput(raw)).toEqual({ kind: 'description', text: raw });
    });

    it('collapses runs of spaces inside the text', () => {
      expect(parseCheckInput('Bad   und Heizung')).toEqual({ kind: 'description', text: 'Bad und Heizung' });
    });

    it('caps an over-long description at 120 characters', () => {
      const result = parseCheckInput(`Dachdecker ${'x'.repeat(300)}`);
      expect(result.kind).toBe('description');
      expect(result.kind === 'description' && result.text.length).toBe(MAX_DESCRIPTION_LENGTH);
      expect(MAX_DESCRIPTION_LENGTH).toBe(120);
    });

    it('never cuts a description inside a character made of two code units', () => {
      const text = `${'a '.repeat(59)}b😀😀`;
      const result = parseCheckInput(text);
      expect(result).toEqual({ kind: 'description', text: `${'a '.repeat(59)}b😀` });
    });

    it('does not end a capped description with a space', () => {
      const result = parseCheckInput(`${'x'.repeat(119)} tail`);
      expect(result).toEqual({ kind: 'description', text: 'x'.repeat(119) });
    });

    it.each([
      '<script>alert(1)</script>',
      '<img src=x onerror=alert(1)>',
      '<b>Bad</b> & "Heizung"',
    ])('keeps markup-like input %s as plain text, unchanged', raw => {
      expect(parseCheckInput(raw)).toEqual({ kind: 'description', text: raw });
    });
  });

  describe('invalid', () => {
    it.each([
      ['a null character', 'beispiel\u0000.de'],
      ['an inner line break', 'Bad\nHeizung'],
      ['an inner tab', 'Bad\tHeizung'],
      ['an escape character', 'Bad \u001b[31m rot'],
      ['a delete character', 'beispiel.de\u007f'],
      ['a C1 control character', 'Bad \u0085 Heizung'],
      ['a right-to-left override', 'beispiel\u202E.de'],
      ['a bidi isolate', 'Bad \u2066Heizung\u2069'],
    ])('rejects input with %s', (_label, raw) => {
      expect(parseCheckInput(raw)).toEqual({ kind: 'invalid', reason: 'control-character' });
    });

    it('trims a trailing line break from pasting before checking', () => {
      expect(parseCheckInput('beispiel.de\r\n')).toEqual({ kind: 'site', site: 'beispiel.de' });
    });
  });
});
