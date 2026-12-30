import { describe, expect, it } from 'vitest';
import { correct } from './correct';

describe('corrige errores típicos', () => {
  it.each([
    ['I have 25 years', 'I am 25 years old'],
    ['i have thirty two years old', 'I am thirty two years old'],
    ['I am agree with you', 'I agree with you'],
    ["I'm not agree", "I don't agree"],
    ['the people is nice', 'the people are nice'],
    ['she have a dog', 'she has a dog'],
    ["he don't like it", "he doesn't like it"],
    ['can you explain me the problem', 'can you explain to me the problem'],
    ['it depends of the weather', 'it depends on the weather'],
    ["I didn't went to work", "I didn't go to work"],
    ["I'm work in a bank", 'I work in a bank'],
    ["I'm engineer", "I'm an engineer"],
    ['I am data analyst', 'I am a data analyst'],
    ['this is more better', 'this is better'],
    ['can I make you a question', 'can I ask you a question'],
    ['I live here since three years', 'I have lived here for three years'],
    ['I want that you help me', 'I want you to help me'],
    ['I need more informations', 'I need more information'],
    ['is very important for me', 'It is very important for me'],
    ['I like it because is cheap', 'I like it because it is cheap'],
    ['I want go to London', 'I want to go to London'],
    ['I can to swim', 'I can swim'],
    ['we arrived to the hotel', 'we arrived at the hotel'],
    ['I listen music every day', 'I listen to music every day'],
    ['please wait me', 'please wait for me'],
  ])('%s', (input, output) => {
    const r = correct(input);
    expect(r.corrected).toBe(output);
    expect(r.corrections.length).toBeGreaterThan(0);
  });
});

describe('deja en paz lo que ya está bien', () => {
  it.each([
    'I am 25 years old', 'I have ten years of experience', 'I have 20 years of experience in sales', 'I agree with you',
    'Does she have a car', 'He can have mine', 'The number of people is growing', "I don't think so",
    'I have worked here since 2019', 'I moved here since a friend asked me', 'Is it good', 'Is this very important',
    'I want to go home', 'I am a student', "I'm studying data science", 'She explained the problem to me',
    'We listen to music', 'I would like a coffee please', 'I have lived here for three years', 'I need information',
    "I'm working from home", 'People are kind here', 'I would suggest that she have a rest', 'I need help',
  ])('%s', (input) => {
    expect(correct(input).corrections).toEqual([]);
    expect(correct(input).corrected).toBe(input);
  });
});
