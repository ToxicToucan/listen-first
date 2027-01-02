/** Unit 8: what happened, how it was, and what will be. */

import { apart, remember, say, story, text, watch, why, words, type Unit } from './build';

export const past: Unit = {
  title: 'Yesterday and one day',
  about: 'What happened, how it was, and what will be',
  lessons: [
    {
      id: 'have-eaten',
      title: 'I have eaten',
      about: 'The past that people use when they talk',
      parts: [
        text(`To say what happened, take “to have” and the finished shape of the verb. English has the same
          pieces.`),
        apart('J’ | ai | mangé.', 'I | have | eaten.', 'I ate. Or: I’ve eaten.'),
        text(`For all verbs on -er, the finished shape ends in -é. It sounds just like the -er.`),
        words(`
          hier = yesterday
          mangé = eaten
          parlé = spoken
          regardé = looked at, watched
          travaillé = worked
          acheter = to buy
          acheté = bought
          un film = a film`),
        say(
          'Hier, | j’ | ai | regardé | un | film.',
          'Yesterday, | I | have | watched | a | film.',
          'I watched a film yesterday.',
        ),
        say('Elle | a | acheté | du | pain.', 'She | has | bought | some | bread.', 'She bought some bread.'),
        why(`You have it as something done, in your hands: I have it eaten. English uses this only when it still
          matters now. In French it has taken over the whole past in speech, so it is also “I ate”.`),
        text(`“Not” goes around the verb that changes, and here that is “have”.`),
        apart(
          'Je | n’ | ai | pas | mangé.',
          'I | not | have | not | eaten.',
          'I haven’t eaten. Or: I didn’t eat.',
        ),
        watch(
          `In English “I have eaten yesterday” is wrong. In French it is the normal way: *hier, j’ai mangé*.`,
        ),
        remember(`*J’ai mangé*: I have it, and it is eaten. Done.`),
      ],
    },
    {
      id: 'done-seen-taken',
      title: 'Done, seen, taken',
      about: 'The finished shapes that go their own way',
      parts: [
        text(`Verbs on -ir mostly end in -i, and many on -re in -u.`),
        words(`
          fini = finished
          dormi = slept
          attendu = waited`),
        text(`The verbs you use most are the ones that changed most, because they were worn down by use. English is
          the same: do, done, see, seen. Learn them by ear.`),
        words(`
          fait = done, made
          vu = seen
          pris = taken
          eu = had = just the sound of u
          été = been
          pu = been able to
          voulu = wanted
          dit = said
          lu = read
          mis = put`),
        apart('Tu | as | vu | mes | clés ?', 'You | have | seen | my | keys?', 'Have you seen my keys?'),
        say('J’ | ai | pris | le | bus.', 'I | have | taken | the | bus.', 'I took the bus.'),
        say(
          'Qu’ | est-ce que | tu | as | dit ?',
          'What | is it that | you | have | said?',
          'What did you say?',
        ),
        say('On | a | fait | un | gâteau.', 'One | has | made | a | cake.', 'We made a cake.'),
        why(`Look at *pris*. The s is quiet, but in “surprise” and “enterprise” you still hear it. Those English
          words came from *prendre*: a surprise is something that takes you over.`),
        watch(`*Eu* looks like two letters and is one sound, the *u* of *tu*. *J’ai eu* is “zhay ü”.`),
        words(`j’ai eu = I had`),
        say('J’ | ai | eu | peur.', 'I | have | had | fear.', 'I got scared.'),
        remember(`*Vu*, *lu*, *eu*, *pu*: seen, read, had, could. One little song on one vowel.`),
      ],
    },
    {
      id: 'am-gone',
      title: 'I am gone',
      about: 'The verbs that take “to be” in the past',
      parts: [
        text(`A small group uses “to be” in place of “to have”. Most of them are about moving from one place to
          another.`),
        apart('Je | suis | allé | à | Paris.', 'I | am | gone | to | Paris.', 'I went to Paris.'),
        words(`
          allé = gone
          venu = come
          arriver = to arrive
          arrivé = arrived
          parti = left
          entré = come in
          sortir = to go out
          sorti = gone out
          tombé = fallen
          resté = stayed
          né = born
          mort = died`),
        say('Le | train | est | parti.', 'The | train | is | left.', 'The train has left.'),
        why(`English had this too. “The guests are gone” is what is left of it. After you
          have gone, being gone is what you are, so it takes “to be”.`),
        text(`Because of that, the finished shape acts like a describing word and copies the person.`),
        words(`
          allée = gone = of a woman, and it sounds the same
          arrivés = arrived = of more than one
          morte = died = of a woman, and the t speaks`),
        say(
          'Elle | est | allée | au | cinéma.',
          'She | is | gone | to the | cinema.',
          'She went to the movies.',
        ),
        say('Ils | sont | arrivés | hier.', 'They | are | arrived | yesterday.', 'They arrived yesterday.'),
        text(`Everything you do to yourself is in this group as well.`),
        say('Je | me | suis | levé | tôt.', 'I | myself | am | raised | early.', 'I got up early.'),
        words(`levé = raised, got up`),
        watch(`*Rester* looks like “rest” and means to stay. *Je suis resté* is “I stayed”.`),
        remember(`Think of a house: you arrive, go in, stay, go out and leave. All of it with “to be”.`),
      ],
    },
    {
      id: 'used-to',
      title: 'How it was',
      about: 'The other past, for what went on',
      parts: [
        text(`French has a second past. The first says what happened. This one says how things were, or what someone
          used to do.`),
        words(`
          j’étais = I was
          tu étais = you were
          c’était = it was
          il était = he was
          ils étaient = they were = sounds like était
          j’avais = I had
          il y avait = there was, there were
          il faisait = he did, it was (the weather)`),
        apart('C’ | était | bien.', 'This | was | well.', 'It was good.'),
        words(`
          bien = well, good
          petit = small
          quand = when`),
        say(
          'Quand | j’ | étais | petit, | j’ | habitais | ici.',
          'When | I | was | small, | I | lived | here.',
          'When I was little, I lived here.',
        ),
        words(`
          j’habitais = I lived, I used to live
          je dormais = I was sleeping
          tu dormais = you were sleeping`),
        text(
          `For I, you, he and they, every verb has the same endings: -ais, -ais, -ait, -aient. All four sound alike.`,
        ),
        text(
          `Put both pasts together and you can tell a story. One paints the room, and the other walks in.`,
        ),
        apart(
          'Je | dormais | quand | tu | es | arrivé.',
          'I | was sleeping | when | you | are | arrived.',
          'I was sleeping when you arrived.',
        ),
        why(`English makes the same difference with other tools: “was sleeping” and “used to live” for what went on,
          “arrived” for what happened. If you can say “was …ing” or “used to”, take this one.`),
        say(
          'Il | faisait | froid | et | il y avait | du | vent.',
          'It | made | cold | and | there was | some | wind.',
          'It was cold and windy.',
        ),
        words(`
          le vent = the wind
          du vent = wind, some wind`),
        watch(`“I was” is mostly *j’étais*. *J’ai été* is rarer, for something that is over as a whole.`),
        remember(`*C’était*: that’s how it was, and it stayed that way for a while.`),
      ],
    },
    {
      id: 'will-be',
      title: 'One day it will be',
      about: 'The future in one word',
      parts: [
        text(`You know “I’m going to”. There is also a future in a single word, for promises, plans and the
          weather. For most verbs, put the ending on the whole verb.`),
        words(`
          je parlerai = I will speak
          tu parleras = you will speak
          il parlera = he will speak
          nous parlerons = we will speak
          vous parlerez = you will speak
          ils parleront = they will speak`),
        why(`Look at the endings: -ai, -as, -a, -ont. They are the verb *avoir*: j’ai, tu as, il a, ils ont.
          Long ago people said “to speak I have”, as in “I have to speak”, and it grew together.`),
        text(`Some common verbs have a shape of their own. The r is always there.`),
        words(`
          je serai = I will be
          ce sera = it will be
          j’aurai = I will have
          j’irai = I will go
          je ferai = I will do
          on verra = we will see
          il pleuvra = it will rain`),
        apart('On | verra.', 'One | will see.', 'We’ll see.'),
        say(
          'Demain, | il | fera | beau.',
          'Tomorrow, | it | will make | beautiful.',
          'It will be nice tomorrow.',
        ),
        words(`
          il fera = he will do, it will be (the weather)
          un jour = one day`),
        say(
          'Un | jour, | j’ | irai | au | Canada.',
          'One | day, | I | will go | to the | Canada.',
          'One day I’ll go to Canada.',
        ),
        text(`After *quand*, French also uses this future, where English has the present.`),
        words(`tu seras = you will be`),
        say(
          'Quand | tu | seras | là, | on | mangera.',
          'When | you | will be | there, | one | will eat.',
          'When you’re here, we’ll eat.',
        ),
        words(`on mangera = we will eat`),
        watch(`*Je parlerai* is “I will speak”. With an s at the end, *je parlerais*, it is “I would speak”, as in
          *je voudrais*.`),
        remember(`There is an r in every future: *sera*, *verra*, *ira*. It will roar.`),
      ],
    },
    {
      id: 'a-story',
      title: 'A whole story',
      about: 'Everything so far, in one small text',
      parts: [
        text(`You have all you need for this. First comes the whole story in French. Listen once without
          stopping. After it comes every sentence with its English. From here on, each unit ends with a story.`),
        words(`
          une histoire = a story
          le matin = the morning
          un marché = a market
          une pomme = an apple
          des pommes = apples
          un vieux monsieur = an old gentleman
          sous = under
          content = happy, pleased
          il a dit = he said
          elle a dit = she said
          elle a vu = she saw
          sa maison = her house, his house`),
        ...story(
          say(
            'C’ | était | un | matin | froid.',
            'This | was | a | morning | cold.',
            'It was a cold morning.',
          ),
          say(
            'Nina | est | allée | au | marché.',
            'Nina | is | gone | to the | market.',
            'Nina went to the market.',
          ),
          say(
            'Elle | voulait | acheter | des | pommes.',
            'She | wanted | to buy | some | apples.',
            'She wanted to buy apples.',
          ),
          say(
            'Sous | une | table, | elle | a | vu | un | petit | chat | noir.',
            'Under | a | table, | she | has | seen | a | small | cat | black.',
            'Under a table she saw a little black cat.',
          ),
          say(
            'Il | avait | froid, | et | il | avait | faim.',
            'He | had | cold, | and | he | had | hunger.',
            'He was cold, and he was hungry.',
          ),
          say(
            '« C’ | est | votre | chat, | monsieur ? »',
            '“This | is | your | cat, | sir?”',
            '“Is this your cat, sir?”',
          ),
          say(
            '« Non, | il | n’ | est | pas | à | moi. »',
            '“No, | he | not | is | not | to | me.”',
            '“No, he isn’t mine.”',
          ),
          say('« Je | peux | le | prendre ? »', '“I | can | him | to take?”', '“Can I take him?”'),
          say(
            'Le | vieux | monsieur | était | content.',
            'The | old | gentleman | was | pleased.',
            'The old man was pleased.',
          ),
          say(
            '« Oui. | Il | s’ | appelle | Minuit. »',
            '“Yes. | He | himself | calls | Midnight.”',
            '“Yes. His name is Midnight.”',
          ),
          say(
            'Nina | n’ | a | pas | acheté | de | pommes.',
            'Nina | not | has | not | bought | of | apples.',
            'Nina didn’t buy any apples.',
          ),
          say(
            'Mais | ce | soir, | Minuit | dort | chez | elle.',
            'But | this | evening, | Midnight | sleeps | at the place of | her.',
            'But tonight, Midnight is sleeping at her place.',
          ),
        ),
        words(`
          elle voulait = she wanted
          il avait = he had
          minuit = midnight
          il dort = he sleeps`),
        why(`Look at what each past does here. *Était*, *voulait* and *avait* paint how things were. *Est allée* and
          *a vu* move the story on.`),
        remember(`A story is *une histoire*, and so is history. In French, both are told.`),
      ],
    },
  ],
};
