/** One reference: a name and one line about what was built. */
export interface ReferenceItem {
  name: string;
  detail: string;
}

/** Texts of the references strip. Both languages share this shape. */
export interface ReferencesStripText {
  /** Accessible name of the strip (it has no heading). */
  label: string;
  caption: string;
  /** Add one item here and in the German file to show another reference. */
  items: readonly ReferenceItem[];
}

export const referencesStripEn: ReferencesStripText = {
  label: 'References',
  caption: 'In daily use',
  items: [
    { name: 'Zephir', detail: 'Quoting app for a bathroom renovation firm' },
    { name: 'HausVio', detail: 'Software for property managers' },
  ],
};
