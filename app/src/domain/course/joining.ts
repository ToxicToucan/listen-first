/** Unit 17: longer sentences that say nothing twice. Dont, ce qui, lequel, celui, and two small words in a row. */

import { apart, remember, say, story, text, watch, why, words, type Unit } from './build';

export const joining: Unit = {
  title: 'Say it once',
  about: 'Hang sentences together, and point without repeating',
  lessons: [
    {
      id: 'of-which',
      title: 'The film I told you about',
      about: 'Dont, the word that swallows a de',
      parts: [
        text(`You have *qui* for the one who does it, and *que* for what it is done to. The third of the family is *dont*. It
          stands for *de* and the thing.`),
        text(
          `To talk about a film is *parler d’un film*. Hang that on the film, and the *de* goes into *dont*.`,
        ),
        apart(
          'Le | film | dont | je | t’ | ai | parlé.',
          'The | film | of which | I | to you | have | spoken.',
          'The film I told you about.',
        ),
        words(`
          dont = of which, of whom, whose
          parler de = to talk about
          avoir besoin de = to need
          se souvenir de = to remember
          être fier de = to be proud of`),
        say(
          'C’ | est | le | livre | dont | j’ | ai | besoin.',
          'This | is | the | book | of which | I | have | need.',
          'That’s the book I need.',
        ),
        why(`English leaves the little word behind at the end: “told you about”. French never leaves one dangling. It takes the
          *de* along to the front, and there it melts into *dont*.`),
        text(`*Dont* is also “whose”.`),
        say(
          'Une | femme | dont | le | fils | est | médecin.',
          'A | woman | of whom | the | son | is | doctor.',
          'A woman whose son is a doctor.',
        ),
        text(`And with a number it picks some out of many.`),
        say(
          'J’ | ai | trois | frères, | dont | un | à | Paris.',
          'I | have | three | brothers, | of whom | one | at | Paris.',
          'I have three brothers, one of them in Paris.',
        ),
        watch(
          `After *dont* the thing keeps its *le* or *la*. English says “whose son”, and French says “of whom the son”.`,
        ),
        remember(`Check the verb. If it wants a *de*, the thing wants a *dont*.`),
      ],
    },
    {
      id: 'that-which',
      title: 'What I want',
      about: 'Ce qui, ce que and ce dont',
      parts: [
        text(`“I know what I want.” That “what” isn’t a question. It is “the thing that”. French says it piece by piece: *ce*, that,
          and *que*, which.`),
        apart('Je | sais | ce que | je | veux.', 'I | know | that which | I | want.', 'I know what I want.'),
        words(`
          ce qui = what = it does something
          ce que = what = something is done to it
          ce dont = what = with a verb that takes de
          tout ce que = everything that`),
        say(
          'Ce qui | m’ | énerve, | c’ | est | le | bruit.',
          'That which | me | annoys, | this | is | the | noise.',
          'What annoys me is the noise.',
        ),
        words(`
          énerver = to annoy
          il m’énerve = he annoys me`),
        say(
          'C’ | est | exactement | ce dont | j’ | ai | besoin.',
          'This | is | exactly | that of which | I | have | need.',
          'That’s exactly what I need.',
        ),
        words(`
          exactement = exactly
          se passer = to happen
          ce qui se passe = what is happening
          qu’est-ce qui se passe ? = what’s going on?`),
        why(`It is the same choice as in *le livre que je lis*. Only the book is missing, and *ce* stands in its place. So you ask
          the same thing: does a verb come next, or a person?`),
        say(
          'Tu | peux | prendre | tout | ce que | tu | veux.',
          'You | can | to take | all | that which | you | want.',
          'You can take whatever you want.',
        ),
        text(`Put it first, and you make people wait for the point. French does that a lot when it talks.`),
        say(
          'Ce que | j’ | aime | ici, | c’ | est | la | mer.',
          'That which | I | love | here, | this | is | the | sea.',
          'What I love here is the sea.',
        ),
        watch(`In a question it is *qu’est-ce que*. Inside a sentence it is *ce que*: *je ne sais pas ce que tu veux*, and not *je ne
          sais pas qu’est-ce que tu veux*.`),
        remember(`*Ce que je veux*: that which I want. In old English you would say it just like that.`),
      ],
    },
    {
      id: 'which-one',
      title: 'Which one, and on which',
      about: 'Lequel, alone and after small words',
      parts: [
        text(`*Quel* needs its thing: *quel livre*. If the thing is clear, put the right “the” in front, and you have “which
          one”.`),
        words(`
          lequel = which one = le and quel
          laquelle = which one = la and quelle
          lesquels = which ones
          lesquelles = which ones`),
        say(
          'Il y a | deux | chambres. | Laquelle | tu | préfères ?',
          'There is | two | rooms. | Which one | you | prefer?',
          'There are two rooms. Which one do you prefer?',
        ),
        words(`tu préfères = you prefer`),
        text(
          `The same word hangs on behind *sur*, *avec*, *dans*, *pour* and the others, when it is about a thing.`,
        ),
        apart(
          'La | chaise | sur | laquelle | tu | es | assis.',
          'The | chair | on | which | you | are | seated.',
          'The chair you’re sitting on.',
        ),
        words(`
          une chaise = a chair
          sur laquelle = on which
          avec lequel = with which
          dans laquelle = in which
          la raison pour laquelle = the reason why`),
        say(
          'C’ | est | la | raison | pour | laquelle | je | suis | là.',
          'This | is | the | reason | for | which | I | am | there.',
          'That’s the reason why I’m here.',
        ),
        why(`A French small word never stands at the end without its thing. “The chair you’re sitting on” ends in an “on” that holds
          on to nothing. So the *sur* walks to the front and takes *laquelle* by the hand.`),
        text(`With people it is easier. There *qui* does it all.`),
        say(
          'L’ | ami | avec | qui | j’ | habite.',
          'The | friend | with | whom | I | live.',
          'The friend I live with.',
        ),
        text(`And *à* melts with it, as it does with *le* and *les*.`),
        words(`
          auquel = to which = à and lequel
          à laquelle = to which
          auxquels = to which = of more than one`),
        say(
          'C’ | est | une | question | à | laquelle | je | ne | peux | pas | répondre.',
          'This | is | a | question | to | which | I | not | can | not | to answer.',
          'That’s a question I can’t answer.',
        ),
        watch(`For a place, *où* is shorter and more usual than *dans laquelle*: *la maison où j’habite*.`),
        remember(
          `*Lequel* is *le* and *quel* grown together: the-which. Change the first half and the second follows.`,
        ),
      ],
    },
    {
      id: 'this-one',
      title: 'This one, my sister’s, mine',
      about: 'Celui, and le mien',
      parts: [
        text(
          `To say “the one”, take *ce* and put the strong *lui*, *elle*, *eux* or *elles* behind it. That is all it is.`,
        ),
        words(`
          celui = the one
          celle = the one = of a she
          ceux = the ones = ce and eux
          celles = the ones = when all are “she”`),
        text(`But it can’t stand alone. It needs something to lean on: *-ci* or *-là*, a *de*, or a *qui*.`),
        words(`
          celui-ci = this one
          celui-là = that one
          celle-là = that one = of a she
          celui de = the one of
          celui qui = the one who`),
        say('Je | voudrais | celui-là.', 'I | would like | that one.', 'I’d like that one.'),
        apart(
          'C’ | est | celle | de | ma | sœur.',
          'This | is | the one | of | my | sister.',
          'It’s my sister’s.',
        ),
        say(
          'Ceux | qui | ont | faim | peuvent | manger.',
          'The ones | who | have | hunger | can | to eat.',
          'Those who are hungry can eat.',
        ),
        words(`ils peuvent = they can`),
        why(`English has “one” for this, and hangs an ’s on the sister. French has no ’s, so it needs a word that says: the thing we
          are talking about, and then *de ma sœur*.`),
        text(`For mine and yours there is a shorter way. It has the group of the thing in it.`),
        words(`
          le mien = mine
          la mienne = mine = of a she
          le tien = yours
          la tienne = yours = of a she
          le sien = his, hers
          le nôtre = ours
          le vôtre = yours
          le leur = theirs`),
        say(
          'Ce | n’ | est | pas | ton | verre, | c’ | est | le | mien.',
          'This | not | is | not | your | glass, | this | is | the | mine.',
          'That’s not your glass, it’s mine.',
        ),
        words(`un verre = a glass`),
        watch(
          `*Le sien* is his and hers. As with *son* and *sa*, French looks at the thing and not at the owner.`,
        ),
        remember(
          `*À la tienne !* is how friends clink glasses: to yours! Your health, *la santé*, is a she.`,
        ),
      ],
    },
    {
      id: 'it-is-me-who',
      title: 'It’s me who paid',
      about: 'Put the weight where you want it',
      parts: [
        text(`In English you can lean on any word: “I paid”, with a loud “I”. The French beat is even, so leaning doesn’t work. French builds a small
          frame and puts the important one inside.`),
        apart(
          'C’ | est | moi | qui | ai | payé.',
          'This | is | me | who | have | paid.',
          'I’m the one who paid.',
        ),
        words(`
          payé = paid
          c’est moi qui = I’m the one who
          c’est toi qui = you’re the one who
          c’est … que = it is … that`),
        say(
          'C’ | est | lui | que | je | cherche.',
          'This | is | him | that | I | look for.',
          'He’s the one I’m looking for.',
        ),
        say(
          'C’ | est | demain | que | je | pars.',
          'This | is | tomorrow | that | I | leave.',
          'It’s tomorrow that I’m leaving.',
        ),
        why(`The frame has two halves, *c’est* and *qui* or *que*. Whatever stands between them gets the light. The rest of the
          sentence waits in the dark, because everybody knows it already.`),
        text(`When you talk, you can also name the thing first, or last, and use the small word as well. It sounds double. It is very
          French.`),
        say(
          'Ton | frère, | je | le | connais.',
          'Your | brother, | I | him | know.',
          'Your brother? I know him.',
        ),
        say(
          'Elle | est | belle, | ta | maison !',
          'She | is | beautiful, | your | house!',
          'Your house is beautiful!',
        ),
        watch(`After *c’est moi qui* the verb goes with *moi*: *c’est moi qui ai*, *c’est toi qui as*. English says “it’s me who has”.
          French doesn’t forget who it is.`),
        say(
          'C’ | est | toi | qui | as | raison.',
          'This | is | you | who | have | reason.',
          'You’re the one who’s right.',
        ),
        remember(`*C’est moi qui*: a picture frame around *moi*. Nobody looks at the wall any more.`),
      ],
    },
    {
      id: 'it-to-him',
      title: 'I it to him give',
      about: 'Two small words in a row',
      parts: [
        text(`“I give it to him” has two small words. Both go in front of the verb, and they have a fixed order. It looks hard on paper.
          In the mouth it becomes one piece.`),
        apart('Je | te | le | donne.', 'I | to you | it | give.', 'I’m giving it to you.'),
        apart('Je | le | lui | donne.', 'I | it | to him | give.', 'I’m giving it to him.'),
        words(`
          je te le donne = I’m giving it to you
          tu me le dis = you tell me it
          il nous les montre = he shows them to us
          je le lui dis = I tell him it
          je la leur montre = I show it to them
          montrer = to show`),
        text(
          `First come *me*, *te*, *nous* and *vous*. Then *le*, *la* and *les*. Then *lui* and *leur*. And last *y* and *en*.`,
        ),
        why(`You and I come first, because we are the ones talking. The thing comes next. Someone far away, him or them, has to wait
          behind the thing.`),
        say(
          'Tu | me | l’ | as | déjà | dit.',
          'You | to me | it | have | already | said.',
          'You already told me that.',
        ),
        say('Il | m’ | en | a | parlé.', 'He | to me | of it | has | spoken.', 'He told me about it.'),
        say(
          'Je | ne | le | lui | ai | pas | dit.',
          'I | not | it | to him | have | not | said.',
          'I didn’t tell him.',
        ),
        text(`In a command they go behind, and then it is always the thing first, as in English.`),
        words(`
          donne-le-moi = give it to me
          dis-le-lui = tell him
          ne me le dis pas = don’t tell me`),
        watch(`When people talk, *je le lui ai dit* often shrinks to *je lui ai dit*. The “it” is understood. You don’t need it to be
          polite, only to be exact.`),
        remember(
          `*Je te le dis*: I, you, it. *Je le lui dis*: I, it, him. Near people first, far people last.`,
        ),
      ],
    },
    {
      id: 'story-thing',
      title: 'Story: The thing',
      about: 'A grandmother who has forgotten a word',
      parts: [
        text(`If you don’t know a word, this story shows you the way out. All you need is *le truc qui*, *que*, *dont* and *avec
          lequel*.`),
        words(`
          apporter = to bring
          il apporte = he brings
          apporte ! = bring!
          une lampe = a lamp
          ça s’appelle = it’s called
          commencer à = to begin to
          il commence = he begins
          la tête = the head
          ah = oh, ah
          les voilà ! = there they are!`),
        ...story(
          say(
            '« Léo, | apporte | -moi | le | truc | qui | est | sur | la | table », | dit | sa | grand-mère.',
            '“Léo, | bring | -me | the | thing | that | is | on | the | table,” | says | his | grandmother.',
            '“Léo, bring me the thing that’s on the table,” says his grandmother.',
          ),
          say(
            'Sur | la | table, | il y a | dix | trucs. | « Lequel ? »',
            'On | the | table, | there is | ten | things. | “Which one?”',
            'There are ten things on the table. “Which one?”',
          ),
          say(
            '« Celui | dont | j’ | ai | besoin | pour | lire ! »',
            '“The one | of which | I | have | need | for | to read!”',
            '“The one I need for reading!”',
          ),
          say(
            'Il | lui | apporte | un | livre.',
            'He | to her | brings | a | book.',
            'He brings her a book.',
          ),
          say(
            '« Mais | non ! | Ce que | je | veux, | c’ | est | le | truc | avec | lequel | je | vois. »',
            '“But | no! | That which | I | want, | this | is | the | thing | with | which | I | see.”',
            '“No! What I want is the thing I see with.”',
          ),
          say(
            'Il | lui | apporte | une | lampe.',
            'He | to her | brings | a | lamp.',
            'He brings her a lamp.',
          ),
          say(
            '« Mamie, | dis | -moi | comment | ça | s’ | appelle. »',
            '“Grandma, | tell | -me | how | that | itself | calls.”',
            '“Grandma, tell me what it’s called.”',
          ),
          say(
            '« Si | je | le | savais, | je | te | le | dirais ! »',
            '“If | I | it | knew, | I | to you | it | would say!”',
            '“If I knew, I’d tell you!”',
          ),
          say(
            'Léo | la | regarde, | et | il | commence | à | rire.',
            'Léo | her | looks at, | and | he | begins | to | to laugh.',
            'Léo looks at her, and he starts to laugh.',
          ),
          say(
            '« Tes | lunettes ? | Elles | sont | sur | ta | tête. »',
            '“Your | glasses? | They | are | on | your | head.”',
            '“Your glasses? They’re on your head.”',
          ),
          say(
            '« Ah, | les voilà ! | C’ | est | toi | qui | les | as | mises | là ? »',
            '“Ah, | there they are! | This | is | you | who | them | have | put | there?”',
            '“Ah, there they are! Was it you who put them there?”',
          ),
        ),
        words(`
          je te le dirais = I would tell you
          mises = put = of several things that are “she”`),
        why(`This is more than a joke. When a word is missing, don’t stop. Say what the thing does, where it is, or what you need it
          for. Everyone will help you, and then you will know the word.`),
        remember(`*Un truc* was first a trick. Everything you can’t name has some trick to it.`),
      ],
    },
  ],
};
