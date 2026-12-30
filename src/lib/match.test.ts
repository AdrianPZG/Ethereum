import { describe, expect, it } from 'vitest';
import { matchPhrase, soundsLike } from './match';

const status = (target: string, ...heard: string[]) => matchPhrase(target, heard).words.map((w) => w.status);

describe('matchPhrase', () => {
  it('acepta la frase exacta, con contracciones y números distintos', () => {
    expect(matchPhrase("I'm here at 7:30.", ['i am here at seven thirty']).score).toBe(1);
  });
  it('entiende una palabra mal pronunciada sin darla por fallada', () => {
    const r = matchPhrase('I can see a sheep', ['I can see a ship']);
    expect(r.understood).toBe(true);
    expect(r.words.at(-1)).toMatchObject({ status: 'near', heard: 'ship' });
    expect(r.words.at(-1)?.tip).toBeTruthy();
  });
  it('usa las alternativas del reconocedor', () => {
    expect(status('a cup of tea', 'a cup of dog', 'a cup of tea').at(-1)).toBe('near');
  });
  it('no da por buena una frase distinta', () => {
    const r = matchPhrase('Could I have the bill, please?', ['my brother lives in Mexico']);
    expect(r.understood).toBe(false);
  });
  it('señala la palabra que faltó sin castigar las demás', () => {
    expect(status('I would like a coffee', 'I would like coffee')).toEqual(['clear', 'clear', 'clear', 'missed', 'clear']);
  });
  it('no confunde can con can not', () => {
    expect(status("I can't come", 'I can come')).toContain('missed');
  });
  it('sin audio, nada se entiende', () => {
    expect(matchPhrase('Hello there', []).understood).toBe(false);
  });
});

describe('soundsLike', () => {
  it.each([['ship', 'sheep'], ['very', 'berry'], ['think', 'sink'], ['three', 'tree'], ['yes', 'jes'], ['bad', 'bed'], ['live', 'leave']])(
    '%s y %s se parecen', (a, b) => expect(soundsLike(a, b)).toBe(true));
  it.each([['coffee', 'water'], ['the', 'to'], ['work', 'home'], ['i', 'a']])(
    '%s y %s no', (a, b) => expect(soundsLike(a, b)).toBe(false));
});
