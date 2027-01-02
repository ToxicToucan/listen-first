/** Unit 3: things, the small words before them, and what they are like. */

import { apart, remember, say, text, watch, why, words, type Unit } from './build';

export const things: Unit = {
  title: 'Things',
  about: 'A, the, this and my, and what things are like',
  lessons: [
    {
      id: 'un-une',
      title: 'Every thing is a he or a she',
      about: 'Un and une, and why there are two',
      parts: [
        text(`In French each thing belongs to one of two groups, called masculine and feminine. A book is in the
          first and a table in the second. It has nothing to do with the thing itself. It is about the word.`),
        words(`
          un livre = a book
          une table = a table
          un lit = a bed
          une porte = a door
          une voiture = a car
          une clé = a key`),
        text(`So “a” has two shapes: *un* for the first group and *une* for the second.`),
        apart('C’ | est | une | clé.', 'This | is | a | key.', 'It’s a key.'),
        why(`Latin, which French comes from, sorted its words into three groups. French kept two. English had
          three as well, a thousand years ago, and lost them. The groups help the ear: after *une* you already
          know which kind of word is coming.`),
        say('C’ | est | un | livre.', 'This | is | a | book.', 'It’s a book.'),
        watch(`Never learn *table*. Learn *une table*, as if it were one word. The small word in front is the
          only sure sign of the group, and many other words will follow it.`),
        text(`For people it mostly goes the way you expect.`),
        words(`
          un homme = a man
          une femme = a woman, a wife = fam, with an a
          un ami = a friend
          une amie = a friend, a woman = sounds the same as ami`),
        remember(`Keep the word and its *un* or *une* together, like a key on its ring: *une clé*.`),
      ],
    },
    {
      id: 'the',
      title: 'Le, la, l’ and les',
      about: 'All the ways to say “the”',
      parts: [
        words(`
          le livre = the book = first group
          la table = the table = second group
          l’ami = the friend = before a vowel, for both groups
          les livres = the books = more than one, for both groups`),
        apart('La | porte | est | ouverte.', 'The | door | is | open.', 'The door is open.'),
        say('Les | livres | sont | ici.', 'The | books | are | here.', 'The books are here.'),
        words(`
          ouverte = open = for the second group
          froid = cold
          la vie = life
          belle = beautiful = the second shape of beau`),
        text(`French uses “the” more than English does. When you mean a thing in general, English says nothing in
          front of it. French says “the”.`),
        apart('La | vie | est | belle.', 'The | life | is | beautiful.', 'Life is beautiful.'),
        why(`A French noun hardly ever stands alone. The small word in front shows its group and if it is one or
          many, and the noun itself often can’t, because its endings are quiet.`),
        say('Le | café | est | froid.', 'The | coffee | is | cold.', 'The coffee is cold.'),
        watch(`*L’ami* hides the group. That is why it is better to learn such words with *un* or *une*.`),
        remember(`*La vie est belle*: life is beautiful, and it is a she.`),
      ],
    },
    {
      id: 'guess-the-group',
      title: 'Guess the group from the end',
      about: 'Endings that tell you un or une',
      parts: [
        text(`You don’t have to learn every group by heart. The end of a word often gives it away. These endings
          are right about nine times out of ten or better.`),
        text(`These are mostly *une*.`),
        words(`
          une question = a question = -tion
          une décision = a decision = -sion
          la liberté = liberty, freedom = -té
          une différence = a difference = -ence, -ance
          une boulangerie = a bakery = -ie`),
        text(`And these are mostly *un*.`),
        words(`
          un moment = a moment = -ment
          un bateau = a boat = -eau
          un restaurant = a restaurant = -ant
          un jardin = a garden = -in
          un billet = a ticket = -et`),
        why(`Most words on -tion came from one Latin pattern, and that pattern was feminine. The whole family
          kept its group. It is also why you know these words already: “question”, “nation” and “action” are the
          same in both languages, except for the sound.`),
        words(`
          une nation = a nation = na-syohn
          une action = an action = ak-syohn`),
        say(
          'C’ | est | une | bonne | question.',
          'This | is | a | good | question.',
          'That’s a good question.',
        ),
        watch(`There are always some that don’t listen. *L’eau*, water, ends in -eau and is a she. *L’été*, summer,
          ends in -té and is a he.`),
        remember(`“Liberty” holds a torch in New York, and she is a lady: *la liberté*.`),
      ],
    },
    {
      id: 'more-than-one',
      title: 'More than one',
      about: 'Hear the plural, although you can’t hear the s',
      parts: [
        text(`In writing you add an s, like in English. But that s is quiet. So you hear “more than one” at the
          start, in the small word.`),
        words(`
          le livre = the book
          les livres = the books = lay
          un livre = a book
          des livres = books, some books = day`),
        text(`English has no word for *des*. It is the plural of *un* and *une*, as if there were a word for
          “ones”.`),
        apart('Ce | sont | des | amis.', 'These | are | some | friends.', 'They’re friends.'),
        words(`
          des amis = friends = day-zamee, with a z
          les enfants = the children = lay-zahnfahn
          des clés = keys`),
        say('Les | enfants | sont | fatigués.', 'The | children | are | tired.', 'The children are tired.'),
        words(`fatigués = tired = of more than one, and it sounds the same`),
        why(`When the last letters went quiet long ago, the plural lost its sound. The small words took over the
          job. That is one more reason why French never likes to leave them out.`),
        text(`Some words take an x in place of the s, and it is just as quiet. Words on -al change to -aux, and
          that you can hear.`),
        words(`
          un bateau = a boat
          des bateaux = boats = the x is quiet
          un animal = an animal
          des animaux = animals = the end is “oh”`),
        watch(`Don’t leave *des* out because English has nothing there. “Books” alone is *des livres*.`),
        remember(`Listen to the front, not the end: *le* is one, *les* is more.`),
      ],
    },
    {
      id: 'what-it-is-like',
      title: 'A cat black',
      about: 'Where describing words go, and how they change',
      parts: [
        text(`In French you name the thing first and then say what it is like. So a black cat is “a cat
          black”.`),
        apart('Un | chat | noir.', 'A | cat | black.', 'A black cat.'),
        apart('Une | voiture | noire.', 'A | car | black.', 'A black car.'),
        text(`The describing word copies the group of its thing. For the second group it gets an e. Here you can’t
          hear the difference, but with many others you can.`),
        words(`
          noir = black
          noire = black = sounds the same
          vert = green
          verte = green = the t speaks
          blanc = white
          blanche = white = a shape of its own
          rouge = red = has its e already, so nothing changes`),
        why(`The copying ties the two words together. In a long sentence you can always tell which thing is the
          green one.`),
        text(`A handful of short and very common ones go in front, as in English.`),
        words(`
          petit = small
          grand = big
          bon = good
          beau = beautiful
          jeune = young
          vieux = old
          vieille = old = for the second group
          nouveau = new
          nouvelle = new = for the second group`),
        say('Une | petite | maison | blanche.', 'A | small | house | white.', 'A small white house.'),
        say('C’ | est | un | bon | livre.', 'This | is | a | good | book.', 'It’s a good book.'),
        text(`For more than one, add the quiet s as well.`),
        say('Des | chats | noirs.', 'Some | cats | black.', 'Black cats.'),
        words(`
          noirs = black = of more than one
          des chats = cats`),
        watch(
          `The place can change the meaning. *Un grand homme* is a great man. A tall one is *un homme grand*.`,
        ),
        remember(`First the thing, then the paint: *un chat*, and then *noir*.`),
      ],
    },
    {
      id: 'this-that',
      title: 'This cat, that house',
      about: 'Ce, cet, cette and ces',
      parts: [
        words(`
          ce livre = this book, that book
          cette maison = this house, that house
          cet homme = this man = before a vowel sound
          ces livres = these books, those books`),
        apart('Cette | maison | est | vieille.', 'This | house | is | old.', 'This house is old.'),
        text(`French doesn’t care if it is “this” or “that”. Most of the time it is clear. When it matters, put a
          little *-ci*, from *ici*, or *-là* behind the thing.`),
        words(`
          ce livre-ci = this book here
          ce livre-là = that book there`),
        why(`*Cet* and *cette* sound exactly the same. *Cet* is there for the ear: *ce homme* would make two vowels
          bump, so a t steps in between.`),
        say(
          'Cet | hôtel | est | très | beau.',
          'This | hotel | is | very | beautiful.',
          'This hotel is very beautiful.',
        ),
        say('Ces | enfants | sont | petits.', 'These | children | are | small.', 'These children are small.'),
        words(`
          cet hôtel = this hotel
          ces enfants = these children = say-zahnfahn
          petits = small = of more than one`),
        watch(
          `In *c’est* there is a *ce* too, but there it stands alone, without a thing behind it: this is.`,
        ),
        text(`The day has it too. Tonight is “this evening”.`),
        words(`
          ce soir = tonight
          ce matin = this morning`),
        remember(`*Ce soir*: say it this evening, and it is tonight.`),
      ],
    },
    {
      id: 'my-your',
      title: 'My, your, his and her',
      about: 'Say whose it is',
      parts: [
        text(`“My” copies the thing that is owned, like all the small words.`),
        words(`
          mon père = my father
          ma mère = my mother
          mes parents = my parents
          ton livre = your book = of a friend
          ta clé = your key
          tes amis = your friends
          son chien = his dog, her dog
          sa voiture = his car, her car
          ses enfants = his children, her children`),
        apart('C’ | est | sa | voiture.', 'This | is | his or her | car.', 'It’s her car. Or: it’s his car.'),
        why(`English looks at the owner: his or her. French looks at the thing: *voiture* is a she, so it is *sa*,
          no matter who drives it. Who the owner is comes from the rest of the talk.`),
        text(`For we, you and they there are only two shapes each, one for one thing and one for more.`),
        words(`
          notre maison = our house
          nos clés = our keys
          votre nom = your name
          vos clés = your keys
          leur chat = their cat
          leurs chats = their cats = sounds the same`),
        say('Votre | nom, | s’il vous plaît ?', 'Your | name, | if it you pleases?', 'Your name, please?'),
        say('Mes | parents | sont | là.', 'My | parents | are | there.', 'My parents are here.'),
        watch(`Before a vowel, *ma*, *ta* and *sa* become *mon*, *ton* and *son*, also for a she. So a woman friend is
          *mon amie*. Again it is only for the ear.`),
        words(`mon amie = my friend = a woman`),
        remember(`*Mon*, *ton*, *son*: my, your, his, in the order I, you, he. They even rhyme.`),
      ],
    },
  ],
};
