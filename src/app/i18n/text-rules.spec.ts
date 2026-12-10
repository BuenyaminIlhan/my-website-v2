import {
  checkRule,
  checkText,
  configProblems,
  describeViolation,
  TEXT_RULE_CONFIG,
  TEXT_SCAN,
  type TextRuleConfig,
} from '../../testing/text-rules';
import {
  allowanceProblems,
  DASH_ALLOWANCES,
  EXISTING_COPY_EXCEPTIONS,
  EXISTING_COPY_FILES,
  maskPhrases,
  visibleHtmlText,
  type DashAllowance,
  type ExistingCopyFile,
} from '../../testing/existing-copy';

/**
 * The specs are typed without @types/node, so the Node modules are reached through
 * process.getBuiltinModule (Node 22.3+) and described by the little we use of them.
 */
interface NodeBuiltins {
  cwd(): string;
  getBuiltinModule(id: 'node:fs'): {
    existsSync(path: string): boolean;
    readdirSync(path: string): string[];
    readFileSync(path: string, encoding: 'utf8'): string;
  };
}
const nodeProcess = (globalThis as unknown as { process: NodeBuiltins }).process;
const fs = nodeProcess.getBuiltinModule('node:fs');

const EMPTY: TextRuleConfig = { exceptions: [], kiAllowlist: [] };

describe('text rules', () => {
  describe('dash', () => {
    it('fires on an em dash and on an en dash', () => {
      expect(checkRule('dash', 'ein Satz — mit Strich')).toHaveLength(1);
      expect(checkRule('dash', 'zeile eins\nvon 9–12 Uhr')).toEqual([
        { rule: 'dash', line: 2, match: '–' },
      ]);
    });
    it('passes a plain hyphen', () => {
      expect(checkRule('dash', 'Termin-Planer, 9-12 Uhr')).toEqual([]);
    });
  });

  describe('currency', () => {
    it.each(['Es kostet 5 €', 'Preis in EUR', 'ein Euro', 'ten euros'])('fires on %s', (text) => {
      expect(checkRule('currency', text)).toHaveLength(1);
    });
    it('passes text without money', () => {
      expect(checkRule('currency', 'Europa, Eurovision und Neurologie')).toEqual([]);
    });
    it('is honoured as an exception for a named file only', () => {
      const config: TextRuleConfig = {
        exceptions: [{ file: 'savings-calc.de.ts', rule: 'currency', reason: 'example' }],
        kiAllowlist: [],
      };
      expect(checkText('savings-calc.de.ts', '120 € im Monat', config)).toEqual([]);
      expect(checkText('hero.de.ts', '120 € im Monat', config)).toHaveLength(1);
    });
  });

  describe('ki', () => {
    it.each([
      'Der KI-Assistent hilft',
      'künstliche Intelligenz im Alltag',
      'Mit Künstlicher Intelligenz',
      'our AI helper',
      'artificial intelligence at work',
    ])('fires on %s', (text) => {
      expect(checkRule('ki', text).length).toBeGreaterThan(0);
    });
    it('passes words that merely contain the letters', () => {
      expect(checkRule('ki', 'Kinder, Kind, said, Kiosk, main')).toEqual([]);
    });
    it('is honoured for an allow-listed phrase in its file only', () => {
      const config: TextRuleConfig = {
        exceptions: [],
        kiAllowlist: [{ file: 'chat.de.ts', phrase: 'KI-Assistent', reason: 'product name' }],
      };
      expect(checkText('chat.de.ts', 'Der KI-Assistent hilft', config)).toEqual([]);
      expect(checkText('chat.de.ts', 'Der KI-Assistent und die KI', config)).toHaveLength(1);
      expect(checkText('hero.de.ts', 'Der KI-Assistent hilft', config)).toHaveLength(1);
    });
  });

  describe('owner', () => {
    it('fires on the owner name, also in disguise', () => {
      expect(checkRule('owner', 'Hallo, ich bin Bünyamin')).toHaveLength(1);
      expect(checkRule('owner', 'B&uuml;nyamin')).toHaveLength(1);
    });
    it('passes text without the name', () => {
      expect(checkRule('owner', 'Softlyx baut Websites')).toEqual([]);
    });
  });

  describe('checkText', () => {
    it('passes a clean example', () => {
      expect(checkText('hero.de.ts', "export const hero = 'Ihre Website, die Anfragen bringt.';", EMPTY)).toEqual([]);
    });
    it('reports file, line and rule', () => {
      const [violation] = checkText('hero.de.ts', 'a\nb — c', EMPTY);
      expect(describeViolation('hero.de.ts', violation)).toBe('hero.de.ts:2 [dash] —');
    });
  });

  describe('data', () => {
    it('gives every exception and allowance a reason', () => {
      expect(configProblems(TEXT_RULE_CONFIG)).toEqual([]);
    });
    it('notices an entry without a reason', () => {
      const bad: TextRuleConfig = {
        exceptions: [{ file: 'a.ts', rule: 'dash', reason: ' ' }],
        kiAllowlist: [{ file: 'a.ts', phrase: 'KI', reason: '' }],
      };
      expect(configProblems(bad)).toHaveLength(2);
    });
  });

  describe('real files', () => {
    const root = nodeProcess.cwd();
    for (const target of TEXT_SCAN) {
      it(`${target.dir} follows the text rules`, () => {
        const dir = `${root}/${target.dir}`;
        const files = fs.existsSync(dir)
          ? fs.readdirSync(dir).filter(
              (name: string) =>
                target.extensions.some((ext) => name.endsWith(ext)) &&
                !target.skipSuffixes.some((suffix) => name.endsWith(suffix)),
            )
          : [];
        const failures = files.flatMap((name) =>
          checkText(name, fs.readFileSync(`${dir}/${name}`, 'utf8'), TEXT_RULE_CONFIG).map((v) =>
            describeViolation(`${target.dir}/${name}`, v),
          ),
        );
        expect(failures).toEqual([]);
      });
    }
  });

  describe('existing copy', () => {
    const root = nodeProcess.cwd();
    const read = (path: string): string => fs.readFileSync(`${root}/${path}`, 'utf8');
    const config: TextRuleConfig = { exceptions: EXISTING_COPY_EXCEPTIONS, kiAllowlist: [] };
    /** Every rule but the dash runs as for the sections; the dash runs on the masked text. */
    const withoutDash = (file: string): TextRuleConfig => ({
      ...config,
      exceptions: [...config.exceptions, { file, rule: 'dash', reason: 'checked with the allowances' }],
    });

    const violationsOf = (file: ExistingCopyFile): string[] => {
      const raw = read(file.path);
      const text = file.html ? visibleHtmlText(raw) : raw;
      const allowed = DASH_ALLOWANCES.filter((a) => a.file === file.path).map((a) => a.phrase);
      // The dash is never switched off for a whole file here: only exact phrases may keep one.
      const found = [
        ...checkText(file.path, text, withoutDash(file.path)),
        ...checkRule('dash', maskPhrases(text, allowed)),
      ];
      return found.map((v) => describeViolation(file.path, v));
    };

    for (const file of EXISTING_COPY_FILES) {
      it(`${file.path} follows the text rules`, () => {
        expect(violationsOf(file)).toEqual([]);
      });
    }

    it('keeps every allowance and exception sound and in use', () => {
      expect(allowanceProblems(DASH_ALLOWANCES, read)).toEqual([]);
      expect(configProblems(config)).toEqual([]);
      const scanned = new Set(EXISTING_COPY_FILES.map((f) => f.path));
      for (const entry of [...DASH_ALLOWANCES, ...EXISTING_COPY_EXCEPTIONS]) {
        expect(scanned.has(entry.file), entry.file).toBe(true);
      }
    });

    it('reads only what the HTML shows, on the right line', () => {
      const html = '<head>\n<!-- a — comment -->\n<title>Ein — Titel</title>\n<meta name="description"\n content="Text – hier">';
      const text = visibleHtmlText(html);
      expect(text).not.toContain('comment');
      // An attribute counts on the line where its tag begins.
      expect(checkRule('dash', text).map((v) => v.line)).toEqual([3, 4]);
    });

    it('masks an allowed phrase only where it stands as a whole', () => {
      expect(checkRule('dash', maskPhrases('etwa 5–20 € im Monat', ['5–20 €']))).toEqual([]);
      expect(checkRule('dash', maskPhrases('etwa 5–20 € — oder mehr', ['5–20 €']))).toHaveLength(1);
    });

    it('notices an allowance without reason, without dash or without its phrase', () => {
      const bad: DashAllowance[] = [
        { file: 'a.ts', phrase: 'x — y', reason: ' ' },
        { file: 'a.ts', phrase: 'kein Strich', reason: 'r' },
        { file: 'a.ts', phrase: 'weg — da', reason: 'r' },
      ];
      expect(allowanceProblems(bad, () => 'x — y, kein Strich')).toHaveLength(3);
    });
  });
});
