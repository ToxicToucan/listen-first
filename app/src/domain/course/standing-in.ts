/** Unit 6: the little words that stand in for people and things, and words that join sentences. */

import { apart, remember, say, text, watch, why, words, type Unit } from './build';

export const standingIn: Unit = {
  title: 'Little words that stand in',
  about: 'Him, her, it, there, and who',
  lessons: [
    {
      id: 'see-it',
      title: 'I it see',
      about: 'Why him, her and it go before the verb',
      parts: [
        text(`When you have named a thing once, you say “it” from then on. French uses *le*, *la* and *les* for this,
          the same words as “the”. And it puts them before the verb.`),
        apart('Je | le | vois.', 'I | it | see.', 'I see it. Or: I see him.'),
        words(`
          je vois = I see = vwa
          tu vois = you see
          je le vois = I see him, I see it
          je la vois = I see her, I see it
          je les vois = I see them
          je l’aime = I love him, her, it`),
        say('La | clé ? | Je | la | prends.', 'The | key? | I | it | take.', 'The key? I’ll take it.'),
        why(`The little word is light and already known, so French leans it on the verb and keeps the end of the
          sentence for what is new. In speech the two become one: *je le vois* is “zhuhl-vwa”.`),
        text(`With “not”, the little word stays glued to its verb, and the two slices go around both.`),
        apart('Je | ne | le | vois | pas.', 'I | not | it | see | not.', 'I don’t see it.'),
        text(`With two verbs, it goes before the one it belongs to.`),
        apart('Je | vais | le | voir.', 'I | go | him | to see.', 'I’m going to see him.'),
        say('Tu | peux | la | prendre.', 'You | can | it | to take.', 'You can take it.'),
        watch(`English ears wait for the end: I see it. In French, it is over by then. Listen for the small word
          right before the verb.`),
        remember(`*Je l’aime*: in French, love comes last. I, her, love.`),
      ],
    },
    {
      id: 'me-you-him',
      title: 'Me, you, to him',
      about: 'Me, te, lui and the rest',
      parts: [
        text(`The others go in the same place, before the verb.`),
        words(`
          me = me, to me
          te = you, to you
          nous = us, to us
          vous = you, to you`),
        apart('Je | t’ | aime.', 'I | you | love.', 'I love you.'),
        say('Tu | me | vois ?', 'You | me | see?', 'Do you see me?'),
        text(`For him, her and them, French asks one more thing: do you see him, or do you give something to him?
          “To him” and “to her” are both *lui*. “To them” is *leur*.`),
        words(`
          lui = to him, to her = lwee
          leur = to them
          donner = to give
          je donne = I give
          parler à = to speak to
          téléphoner à = to phone = literally: to phone to`),
        apart('Je | lui | donne | le | livre.', 'I | to him | give | the | book.', 'I give him the book.'),
        say('Je | leur | parle.', 'I | to them | speak.', 'I’m talking to them.'),
        why(`*Lui* stands for *à* and a person: *je parle à Marie*, and then *je lui parle*. If the verb takes *à*,
          use *lui*. If it doesn’t, use *le* or *la*.`),
        say('Je | parle | à | Marie.', 'I | speak | to | Marie.', 'I’m talking to Marie.'),
        watch(`Some verbs take *à* where English has no “to”. You phone to someone: *je lui téléphone*. And some
          lack it where English has one: *j’écoute la radio*, I listen to the radio.`),
        words(`
          je téléphone = I phone
          écouter = to listen to
          j’écoute = I listen to
          la radio = the radio`),
        remember(`*Je t’aime*: I, you, love. Nothing stands between you two.`),
      ],
    },
    {
      id: 'oneself',
      title: 'I call myself',
      about: 'Se, and what you do to yourself',
      parts: [
        text(`Some things you do to yourself, and French says so each time. Your name is one of them.`),
        apart('Je | m’ | appelle | Léo.', 'I | myself | call | Léo.', 'My name is Léo.'),
        words(`
          s’appeler = to be called
          je m’appelle = my name is
          tu t’appelles = your name is = to a friend
          il s’appelle = his name is
          vous vous appelez = your name is = polite`),
        say('Comment | tu | t’ | appelles ?', 'How | you | yourself | call?', 'What’s your name?'),
        text(`Much of the morning works like this. In English you wash. In French you wash yourself.`),
        words(`
          se lever = to get up
          je me lève = I get up
          se laver = to wash
          je me lave = I wash
          se coucher = to go to bed
          elle se couche = she goes to bed
          tôt = early
          tard = late`),
        say('Je | me | lève | tôt.', 'I | myself | raise | early.', 'I get up early.'),
        say('Elle | se | couche | tard.', 'She | herself | lays down | late.', 'She goes to bed late.'),
        why(`*Lever* means to raise, and you can raise many things: a hand, a glass. French wants to know what you
          raise. If it is you, it says so.`),
        text(`With more than one person, it can also mean “each other”.`),
        words(`on se voit = we see each other`),
        say('On | se | voit | demain ?', 'One | each other | sees | tomorrow?', 'See you tomorrow?'),
        watch(`*Je lave* alone leaves a question open: wash what? *Je me lave* answers it.`),
        remember(`*Je me lève*: I lift myself out of bed. A lever lifts as well.`),
      ],
    },
    {
      id: 'strong-words',
      title: 'Me, I like it',
      about: 'Moi, toi, lui: the words that can stand alone',
      parts: [
        text(`*Je* and *me* can’t stand alone. They need a verb to lean on. When a person stands alone, or has to be
          loud, French has a strong set.`),
        words(`
          moi = me
          toi = you
          lui = him
          elle = her
          nous = us
          vous = you
          eux = them = uh, with round lips
          elles = them = when all are “she”`),
        text(`You need them after small words such as with, for and at the home of.`),
        words(`
          avec moi = with me
          pour toi = for you
          chez eux = at their place = shay-zuh`),
        say('Tu | viens | avec | nous ?', 'You | come | with | us?', 'Are you coming with us?'),
        say('C’ | est | pour | toi.', 'This | is | for | you.', 'It’s for you.'),
        text(`And you need them to put weight on someone. English just says the word louder. French can’t, because its
          beat is even, so it adds a word.`),
        apart('Moi, | j’ | aime | le | thé.', 'Me, | I | like | the | tea.', 'I like tea. (As for me.)'),
        why(`This is what the even beat from the first unit leads to. You can’t lean on *je*, so you put *moi* in
          front, and lean on that.`),
        words(`
          moi aussi = me too
          moi non plus = me neither`),
        say('Moi | aussi.', 'Me | also.', 'Me too.'),
        watch(
          `*Lui* has two jobs. Before a verb it is “to him” or “to her”. Standing alone it is only “him”.`,
        ),
        words(`aussi = also, too`),
        remember(`*Moi*, *toi*: strong words that can stand on their own feet.`),
      ],
    },
    {
      id: 'who-which-that',
      title: 'The man who, the book that',
      about: 'Join two sentences with qui and que',
      parts: [
        text(`With *qui* and *que* you can hang a second sentence on a thing and say more about it.`),
        apart(
          'L’ | homme | qui | parle | est | mon | père.',
          'The | man | who | speaks | is | my | father.',
          'The man who’s talking is my father.',
        ),
        apart(
          'Le | livre | que | je | lis | est | bon.',
          'The | book | that | I | read | is | good.',
          'The book I’m reading is good.',
        ),
        words(`
          lire = to read
          je lis = I read = the s is quiet
          qui = who, that = a verb follows
          que = whom, that = a person follows, and then the verb`),
        text(`It isn’t about people and things. Look at what comes next. If it is the verb, take *qui*. If someone
          else comes in first, take *que*.`),
        say(
          'C’ | est | un | train | qui | va | à | Paris.',
          'This | is | a | train | that | goes | to | Paris.',
          'It’s a train that goes to Paris.',
        ),
        why(`*Qui* is the one who does it: the man talks, the train goes. *Que* is what it is done to: I read the
          book. English had the same with “who” and “whom”.`),
        watch(`English often leaves it out: the book I’m reading. French never does: *le livre que je lis*.`),
        text(`*Que* also joins whole thoughts, and there too it can’t be left out.`),
        words(`je pense = I think`),
        say(
          'Je | pense | que | c’ | est | vrai.',
          'I | think | that | this | is | true.',
          'I think it’s true.',
        ),
        text(`For a place or a time, it is *où*.`),
        say('La | ville | où | j’ | habite.', 'The | town | where | I | live.', 'The town where I live.'),
        words(`la ville = the town, the city`),
        remember(`*Qui* does it. *Que* gets it.`),
      ],
    },
    {
      id: 'y-and-en',
      title: 'Y and en',
      about: 'Two tiny words for “there” and “of it”',
      parts: [
        text(`*Y* stands for a place you have named already. You met it in *il y a*.`),
        apart('J’ | y | vais.', 'I | there | go.', 'I’m going there. Or: I’m off.'),
        say('On | y | va !', 'One | there | goes!', 'Let’s go!'),
        text(`*En* stands for *de* and a thing: of it, of them, some.`),
        apart('J’ | en | veux.', 'I | of it | want.', 'I want some.'),
        say('J’ | en | ai | deux.', 'I | of them | have | two.', 'I have two.'),
        words(`
          j’y vais = I’m going there = zhee vay
          on y va = let’s go = ohn-nee-va
          j’en ai = I have some = zhahn-nay
          j’en veux = I want some`),
        why(`French doesn’t like to leave a hole. In English you say “I have two”, and everyone knows two of what.
          French fills the hole with *en*: of them, I have two.`),
        say(
          'Du | café ? | Je | n’ | en | veux | pas.',
          'Some | coffee? | I | not | of it | want | not.',
          'Coffee? I don’t want any.',
        ),
        text(`Both go before the verb, like all the little words.`),
        watch(`*J’ai deux* alone sounds cut off in French. It needs the *en*: *j’en ai deux*.`),
        remember(`*Y* is a fork in the road that points there. *En* is some, taken from what there is.`),
      ],
    },
  ],
};
