/** Unit 2: hello, you and I, and the verb to be. */

import { apart, remember, say, text, watch, why, words, type Unit } from './build';

export const firstWords: Unit = {
  title: 'First words',
  about: 'Hello, you and I, and “to be”',
  lessons: [
    {
      id: 'hello',
      title: 'Hello, taken apart',
      about: 'The polite words, and what is inside them',
      parts: [
        text(`The first words of French are made of smaller ones. Once you have seen the parts, you know those
          too.`),
        words(`
          bon = good
          un jour = a day
          bonjour = hello = good day
          le soir = evening
          bonsoir = good evening
          la nuit = night
          bonne nuit = good night = only to someone who goes to bed`),
        text(`Goodbye is *au revoir*. In it is *revoir*, to see again.`),
        apart('Au | revoir.', 'To the | seeing again.', 'Goodbye.'),
        text(`And please is a whole little sentence.`),
        apart('S’ | il | vous | plaît.', 'If | it | you | pleases.', 'Please.'),
        words(`
          merci = thank you
          oui = yes
          non = no
          s’il vous plaît = please
          salut = hi, or bye, between friends
          monsieur = sir, Mr.
          madame = madam, Mrs.`),
        say(
          'Bonjour | madame, | un café, | s’il vous plaît.',
          'Hello | madam, | a coffee, | if it you pleases.',
          'Hello, a coffee, please.',
        ),
        watch(`In France you say *bonjour* before anything else, also to the person in a shop. To start with the
          question sounds rude there, even with a please in it.`),
        remember(`*Au revoir*: until we see each other again. The *voir* in it is “to see”, as in “view”.`),
      ],
    },
    {
      id: 'tu-vous',
      title: 'Two words for you',
      about: 'When to say tu, and when vous',
      parts: [
        text(`English has one “you”. French has two. *Tu* is for one person you are close to: a friend, family,
          a child, an animal. *Vous* is for everyone else, and always for more than one person.`),
        words(`
          tu = you: one person, close
          vous = you: one person, polite
          vous = you: more than one, always`),
        why(`English had the same pair. “Thou” was for one person you knew, and “you” for many people or to show
          respect. English dropped “thou”. French kept both.`),
        text(`Please has both shapes as well, because there is a you inside it. *Te* is the shape that *tu* takes
          there.`),
        words(`
          s’il vous plaît = please = polite, or to several people
          s’il te plaît = please = to a friend`),
        say('Et | vous ?', 'And | you?', 'And you?'),
        say('Et | toi ?', 'And | you?', 'And you? (to a friend)'),
        text(`*Toi* is the strong shape of *tu*, for when it stands alone. *Moi*, me, is its partner.`),
        words(`
          moi = me
          toi = you = alone, to a friend`),
        watch(`When you aren’t sure, start with *vous*. People will tell you when they want *tu*. Going from *vous*
          to *tu* is friendly, and the other way round is awkward.`),
        remember(`*Vous* is for the many, and for those you treat as if they were many: with respect.`),
      ],
    },
    {
      id: 'i-am',
      title: 'I am, you are, he is',
      about: 'Say who and how you are',
      parts: [
        text(`The verb “to be” is *être*. Like in English, it changes its whole shape with the person: I am, you
          are, he is. That is as odd in English as it is in French, so you already know the idea.`),
        words(`
          être = to be
          je suis = I am
          tu es = you are = the s is quiet
          il est = he is, it is = the s and the t are quiet
          elle est = she is, it is`),
        apart('Je | suis | prêt.', 'I | am | ready.', 'I’m ready.'),
        say('Elle | est | fatiguée.', 'She | is | tired.', 'She’s tired.'),
        words(`
          prêt = ready = a man says this
          prête = ready = a woman says this, and the t speaks
          fatigué = tired
          fatiguée = tired = of a woman, and it sounds the same`),
        text(`For your work, French leaves out the “a”.`),
        apart('Je | suis | étudiant.', 'I | am | student.', 'I’m a student.'),
        words(`
          étudiant = student = a man
          étudiante = student = a woman
          professeur = teacher`),
        say('Il | est | professeur.', 'He | is | teacher.', 'He’s a teacher.'),
        why(`The job works like a word such as “tired” here. It says what you are like, not which one you are
          among many.`),
        watch(`There is no word of its own for “it” here. Every thing in French is a he or a she, so *il est* is
          “he is” or “it is”.`),
        remember(`*Je pense, donc je suis*: I think, therefore I am. The famous sentence of Descartes ends in your first
          verb.`),
      ],
    },
    {
      id: 'we-are',
      title: 'We are, they are, and on',
      about: 'The rest of “to be”, and the “we” people really say',
      parts: [
        words(`
          nous sommes = we are
          vous êtes = you are = with a z
          ils sont = they are
          elles sont = they are = when all of them are “she”
          on est = we are = this is what people mostly say`),
        text(`The s of *ils* and *elles* is quiet, so the word alone sounds like *il* and *elle*. Here the verb
          tells you that it is more than one.`),
        say('Ils | sont | ici.', 'They | are | here.', 'They’re here.'),
        say('Vous | êtes | prêts ?', 'You | are | ready?', 'Are you ready? (to several people)'),
        words(`
          ici = here
          là = there
          prêts = ready = of more than one
          ensemble = together`),
        text(`*On* looks like “one”, as in “one never knows”. In everyday French it mostly means “we”. Its verb
          is easy, because it always has the shape of *il*.`),
        apart('On | est | là.', 'One | is | there.', 'We’re here.'),
        say('On | est | ensemble.', 'One | is | together.', 'We’re together.'),
        why(`*Nous sommes* is right everywhere and a little formal. *On est* is shorter and quicker to say, so
          it won in conversation. Learn to hear both.`),
        watch(`A group with one man and nine women is *ils*. Only when everyone is “she” is it *elles*.`),
        remember(`*On est*: when one is with others, one is we.`),
      ],
    },
    {
      id: 'this-is',
      title: 'C’est, this is',
      about: 'Point at anything and say what it is',
      parts: [
        text(`*C’est* is *ce*, this or that, and *est*, is. With it you can talk about anything in front of you
          without knowing more grammar.`),
        apart('C’ | est | bon.', 'This | is | good.', 'It’s good.'),
        apart('C’ | est | moi.', 'This | is | me.', 'It’s me.'),
        words(`
          c’est = this is, that is, it is
          vrai = true
          facile = easy
          difficile = difficult
          beau = beautiful`),
        say('C’ | est | vrai ?', 'This | is | true?', 'Is that true?'),
        say('C’ | est | un | ami.', 'This | is | a | friend.', 'He’s a friend.'),
        words(`un ami = a friend`),
        text(`Notice the last one. English says “he is a friend”. Before a, the or a name, French says *c’est*, also
          about people.`),
        words(`ce sont = these are = for more than one, a little formal`),
        watch(`Use *il est* or *elle est* when you say what one known person or thing is like: *elle est
          fatiguée*. Use *c’est* for what is in front of you, or for a whole situation: *c’est facile*.`),
        remember(`Point your finger and say *c’est*. This is what it’s for.`),
      ],
    },
  ],
};
