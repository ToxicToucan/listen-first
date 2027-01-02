/** Unit 5: questions, going places, and what you want. */

import { apart, remember, say, text, watch, why, words, type Unit } from './build';

export const asking: Unit = {
  title: 'Asking and going',
  about: 'Questions, places, and what you want to do',
  lessons: [
    {
      id: 'questions',
      title: 'Three ways to ask',
      about: 'Turn any sentence into a question',
      parts: [
        text(`The easy way is the one people use most when they talk: say the sentence and let your voice go up at
          the end.`),
        say('Tu | parles | anglais ?', 'You | speak | English?', 'Do you speak English?'),
        text(`The second way puts *est-ce que* in front and changes nothing else. It looks long, but it is one
          short sound, “ess-kuh”. Think of it as a spoken question mark.`),
        apart(
          'Est-ce que | tu | parles | anglais ?',
          'Is it that | you | speak | English?',
          'Do you speak English?',
        ),
        apart('Est | -ce | que', 'Is | it | that', 'The parts of est-ce que'),
        text(`The third way turns the verb and the person around, like English does with “are you”. It is polite
          and a little formal, and you read it more than you hear it.`),
        apart('Parlez | -vous | anglais ?', 'Speak | you | English?', 'Do you speak English?'),
        why(`English once asked like this with every verb: “Speak you English?” Then “do” took over. French never
          got a “do”, so it kept turning the words, and made *est-ce que* for when that is clumsy.`),
        say(
          'Est-ce que | vous | avez | du | pain ?',
          'Is it that | you | have | some | bread?',
          'Do you have any bread?',
        ),
        words(`
          est-ce que = makes a question = ess-kuh
          est-ce qu’il = the same before a vowel = ess-keel
          du pain = bread, some bread`),
        say('Est-ce qu’ | il | est | là ?', 'Is it that | he | is | there?', 'Is he here?'),
        watch(`Don’t look for a word for “do” or “does”. There is none.`),
        remember(`*Est-ce que*: is it that you want to ask something? Then start with this.`),
      ],
    },
    {
      id: 'question-words',
      title: 'Who, what, where, when',
      about: 'The words that ask for something',
      parts: [
        words(`
          qui = who = kee
          quoi = what = when it stands alone or last
          où = where
          quand = when = the d is quiet
          comment = how
          pourquoi = why = for what
          combien = how much, how many`),
        text(`When people talk, the question word often just sits at the end, where the answer would be.`),
        apart('Tu | habites | où ?', 'You | live | where?', 'Where do you live?'),
        say('C’ | est | combien ?', 'This | is | how much?', 'How much is it?'),
        text(`You can also put it in front, and then *est-ce que* follows.`),
        say('Où | est-ce que | tu | habites ?', 'Where | is it that | you | live?', 'Where do you live?'),
        words(`tu habites = you live`),
        text(`“What” in front becomes *qu’*. This is the one question you will use every day.`),
        apart('Qu’ | est-ce que | c’ | est ?', 'What | is it that | this | is?', 'What is it?'),
        words(`
          qu’est-ce que = what = kess-kuh
          qu’est-ce que c’est = what is it = kess-kuh-say`),
        say('Pourquoi | pas ?', 'Why | not?', 'Why not?'),
        why(`*Pourquoi* is *pour*, for, and *quoi*, what. English has the same in “what for?” And the answer
          starts with *parce que*: by this, that.`),
        words(`
          pour = for
          parce que = because`),
        say('Parce que | j’ | ai | faim.', 'Because | I | have | hunger.', 'Because I’m hungry.'),
        watch(`“How are you?” doesn’t use “to be”. It uses “to go”: *comment ça va ?* The next lesson is about that
          verb.`),
        words(`ça va = it’s going well, I’m fine`),
        say('Comment | ça | va ?', 'How | that | goes?', 'How are you?'),
        remember(`*Pourquoi*: for what? That is why.`),
      ],
    },
    {
      id: 'going',
      title: 'Going to places',
      about: 'The verb aller, and à, au, aux',
      parts: [
        words(`
          aller = to go = ah-lay
          je vais = I go = vay
          tu vas = you go = the s is quiet
          il va = he goes
          on va = we go
          nous allons = we go = noo-zalohn
          vous allez = you go = voo-zalay
          ils vont = they go`),
        text(`To a place, and at a place, is *à*. French doesn’t tell those two apart. The verb does.`),
        apart('Je | vais | à | la | gare.', 'I | go | to | the | station.', 'I’m going to the station.'),
        say('Je | suis | à | la | gare.', 'I | am | at | the | station.', 'I’m at the station.'),
        text(`When *à* meets *le*, the two melt into *au*. With *les* they become *aux*. With *la* and *l’* nothing
          happens.`),
        words(`
          au cinéma = to the movies = à and le
          à la gare = to the station
          à l’hôtel = to the hotel
          aux toilettes = to the restroom = à and les`),
        say('On | va | au | cinéma ?', 'One | goes | to the | cinema?', 'Shall we go to the movies?'),
        words(`
          la gare = the station
          le cinéma = the movies, the movie theater
          les toilettes = the restroom = always more than one in France`),
        why(`*À le* was said so often that it ran together, the way “going to” becomes “gonna”. In French, *au* is
          the only right way, also in writing.`),
        text(`Countries have their own habit. Most that are a she take *en*, and most that are a he take
          *au*.`),
        words(`
          en France = in France, to France
          au Canada = in Canada, to Canada
          aux États-Unis = in the United States = oh-zay-tah-zoo-nee`),
        say('Nous | allons | en | France.', 'We | go | in | France.', 'We’re going to France.'),
        watch(`To a person you don’t go *à*, but *chez*: at the home of.`),
        words(`
          chez moi = at my place, home
          chez le médecin = at the doctor’s`),
        say(
          'Je | vais | chez | le | médecin.',
          'I | go | to the place of | the | doctor.',
          'I’m going to the doctor’s.',
        ),
        remember(`*Au* is *à* and *le* in a hurry, on the way to the movies.`),
      ],
    },
    {
      id: 'of-and-from',
      title: 'Of and from',
      about: 'De, du and des, and whose cat it is',
      parts: [
        text(`*De* is “of” and “from”. Before a vowel it is *d’*.`),
        apart('Le | chat | de | Marie.', 'The | cat | of | Marie.', 'Marie’s cat.'),
        text(`There is no ’s in French. You always go the long way: the cat of Marie, the car of my father.`),
        say(
          'C’ | est | la | voiture | de | mon | père.',
          'This | is | the | car | of | my | father.',
          'It’s my father’s car.',
        ),
        text(`*De* melts as well. With *le* it becomes *du*, and with *les* it becomes *des*.`),
        words(`
          du cinéma = of the movie theater, from it = de and le
          de la gare = from the station
          de l’hôtel = from the hotel
          des enfants = of the children = de and les`),
        say(
          'La | porte | du | cinéma | est | ouverte.',
          'The | door | of the | cinema | is | open.',
          'The door of the movie theater is open.',
        ),
        text(`Coming from somewhere is *venir de*.`),
        words(`
          venir = to come
          je viens = I come = vyehn, through the nose
          tu viens = you come
          il vient = he comes
          nous venons = we come
          vous venez = you come
          ils viennent = they come = the n speaks`),
        say(
          'Je | viens | des | États-Unis.',
          'I | come | from the | United States.',
          'I’m from the United States.',
        ),
        words(`
          les États-Unis = the United States
          d’où = from where`),
        say('Tu | viens | d’ | où ?', 'You | come | from | where?', 'Where are you from?'),
        why(`*De* ties two things together, and the second explains the first. That is how French makes words that
          English makes by putting two side by side: an apple juice is “a juice of apple”.`),
        words(`
          un jus de pomme = an apple juice
          une salle de bain = a bathroom = a room of bath`),
        watch(`In such a pair, only the first word is the thing. *Un verre de vin* is a glass, with wine in it.
          *Un verre à vin* is a wine glass, and it may be empty.`),
        remember(`*De* is the thread “of” a chain: the door of the house of my father.`),
      ],
    },
    {
      id: 'some',
      title: 'Some bread, some water',
      about: 'How French talks about a part of something',
      parts: [
        text(`You can count books, but not water or bread. For a part of something like that, French says “of
          the”. English says “some”, or nothing.`),
        apart('Je | mange | du | pain.', 'I | eat | of the | bread.', 'I’m eating bread.'),
        words(`
          du pain = bread, some bread = for a he
          de la viande = meat, some meat = for a she
          de l’eau = water, some water = before a vowel
          du café = coffee, some coffee`),
        say('Il y a | de l’ | eau ?', 'There is | of the | water?', 'Is there any water?'),
        why(`There is all the bread in the world, and you take a part of the bread. So *du pain* says: from
          bread as a whole, some.`),
        text(`Compare the three ways to talk about coffee.`),
        words(`
          un café = a coffee = one cup
          du café = some coffee = a part of it
          le café = coffee = all of it, in general`),
        say('J’ | aime | le | café.', 'I | like | the | coffee.', 'I like coffee.'),
        say('Je | prends | du | café.', 'I | take | of the | coffee.', 'I’m having some coffee.'),
        text(`After *pas*, all of these shrink to *de*, as you know already.`),
        say('Je | ne | mange | pas | de | viande.', 'I | not | eat | not | of | meat.', 'I don’t eat meat.'),
        watch(`After like, love and hate comes *le* or *la*, because you mean all of it. *J’aime du café* sounds as
          if you loved only some of it.`),
        remember(`*Du pain*: a piece of the bread. You never eat all there is.`),
      ],
    },
    {
      id: 'going-to-do',
      title: 'What you’re going to do',
      about: 'The easy future',
      parts: [
        text(`You have this one almost for free, because English does the same. Take “to go”, and put the next verb
          behind it, unchanged.`),
        apart('Je | vais | manger.', 'I | go | to eat.', 'I’m going to eat.'),
        say(
          'On | va | prendre | le | train.',
          'One | goes | to take | the | train.',
          'We’re going to take the train.',
        ),
        words(`
          demain = tomorrow
          voir = to see
          partir = to leave
          dormir = to sleep
          travailler = to work = tra-va-yay`),
        say(
          'Demain, | je | vais | travailler.',
          'Tomorrow, | I | go | to work.',
          'I’m going to work tomorrow.',
        ),
        say(
          'Ils | vont | partir | ce | soir.',
          'They | go | to leave | this | evening.',
          'They’re going to leave tonight.',
        ),
        why(`You are on your way to doing it. Both languages came to the same picture: what you walk toward is what
          comes next.`),
        text(`The two words for “not” go around the first verb, because that is the one that changes.`),
        apart('Je | ne | vais | pas | dormir.', 'I | not | go | not | to sleep.', 'I’m not going to sleep.'),
        text(`The mirror of it is *venir de*: to come from doing something. That is how French says “just”.`),
        apart('Je | viens | de | manger.', 'I | come | from | to eat.', 'I’ve just eaten.'),
        watch(`The second verb never changes, however many people there are: *ils vont manger*.`),
        words(`ils vont manger = they’re going to eat`),
        remember(`You go to it, and it is ahead. You come from it, and it is just behind you.`),
      ],
    },
    {
      id: 'want-can-must',
      title: 'Want, can, must',
      about: 'Three verbs that carry another one',
      parts: [
        text(`These three work like “going to”: they change, and the verb behind them stays as it is.`),
        words(`
          je veux = I want = vuh
          tu veux = you want
          il veut = he wants
          nous voulons = we want
          vous voulez = you want
          ils veulent = they want = the l speaks`),
        words(`
          je peux = I can = puh
          tu peux = you can
          on peut = we can
          nous pouvons = we can
          vous pouvez = you can
          ils peuvent = they can = the v speaks`),
        words(`
          je dois = I must, I have to = dwa
          tu dois = you must
          il doit = he must
          vous devez = you must
          ils doivent = they must = the v speaks`),
        apart('Tu | veux | manger | quoi ?', 'You | want | to eat | what?', 'What do you want to eat?'),
        say('Je | dois | partir.', 'I | must | to leave.', 'I have to leave.'),
        say('On | peut | entrer ?', 'One | can | to enter?', 'Can we come in?'),
        words(`entrer = to enter, to come in`),
        text(`“I want” sounds as blunt as in English. To ask for something, use the soft shape.`),
        words(`
          je voudrais = I would like = voo-dreh
          l’addition = the check, in a restaurant`),
        apart(
          'Je | voudrais | l’ | addition, | s’il vous plaît.',
          'I | would like | the | check, | if it you pleases.',
          'I’d like the check, please.',
        ),
        why(`Look at the shapes: *veux* and *veut*, but *voulons*. The strong beat used to fall on different parts
          of the verb, and the vowel under it changed. It is the same as in *je viens* and *nous venons*.`),
        watch(`“I can swim” is *je sais nager*: I know how to. *Je peux nager* says that nothing stops you
          today.`),
        words(`
          nager = to swim
          je sais nager = I can swim, I know how to`),
        remember(`*Je voudrais* has a “would” in it: I would, if I may.`),
      ],
    },
  ],
};
