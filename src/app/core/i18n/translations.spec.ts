import { TRANSLATIONS } from './translations';
describe('translation resources', () => {
  it('ships an English fallback and Arabic and Hindi authentication strings', () => {
    const keys = Object.keys(TRANSLATIONS['en'] ?? {}).sort();
    expect(keys.length).toBeGreaterThan(1000);
    const welcome = 'ui.1c9089485a36';
    expect(TRANSLATIONS['ar'][welcome]).toBe('مرحبًا بعودتك');
    expect(TRANSLATIONS['hi'][welcome]).toBe('वापसी पर स्वागत है');
  });
  it('contains no blank translations or raw-key values', () => {
    for (const pack of Object.values(TRANSLATIONS))
      for (const [key, value] of Object.entries(pack)) {
        expect(value.trim()).not.toBe('');
        expect(value).not.toBe(key);
      }
  });
  it('contains a unique English source label for every generated key', () => {
    const values = Object.values(TRANSLATIONS['en']);
    expect(new Set(values).size).toBe(values.length);
  });
  it('preserves representative Unicode labels without mojibake', () => {
    const values = Object.values(TRANSLATIONS['en']);
    for (const expected of ['Creating…', 'Updating…', 'Saving…', '₹', '×', '·', '→'])
      expect(values).toContain(expected);
    expect(values).toContain('View your organization’s configured support contacts.');
  });
});
