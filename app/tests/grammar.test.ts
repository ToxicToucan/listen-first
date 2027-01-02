import { genderNames, kindNames, type Entry } from '@/domain/dictionary';
import { labelsOf, termOf } from '@/domain/grammar';

const entry = (kind: string, gender = ''): Entry => ({ base: 'x', kind, gender, meanings: [] });

test('every label has an explanation with an example', () => {
  for (const name of [...Object.values(kindNames), ...Object.values(genderNames)])
    expect(termOf(name)).toMatchObject({ french: expect.stringMatching(/\.$/) });
});

test('one kind stands at the top, and more of them say that it depends', () => {
  expect(labelsOf([entry('n', 'f'), entry('n', 'f')])).toEqual({
    labels: [{ kind: 'noun', genders: ['feminine'] }],
    isMixed: false,
  });
  // "Un tour" and "une tour".
  expect(labelsOf([entry('n', 'm'), entry('n', 'f')])).toEqual({
    labels: [{ kind: 'noun', genders: ['masculine', 'feminine'] }],
    isMixed: true,
  });
  // "Un enfant" and "une enfant" mean the same.
  expect(labelsOf([entry('n', 'b')]).isMixed).toBe(false);
  expect(labelsOf([entry('n', 'f'), entry('v')]).labels.map(({ kind }) => kind)).toEqual(['noun', 'verb']);
});
