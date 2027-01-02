/** Unit 6: what an ordinary day needs. Numbers, the clock, days, commands, places, family and shopping. */

import { apart, remember, say, story, text, watch, why, words, type Unit } from './build';

export const numbers: Unit = {
  title: 'Numbers, time and places',
  about: 'What an ordinary day needs',
  lessons: [
    {
      id: 'count-to-sixty',
      title: 'Counting to sixty',
      about: 'Learn sixteen words and build the rest',
      parts: [
        text(`The first sixteen numbers are words of their own. Say them in a row, like steps.`),
        words(`
          un = one
          deux = two
          trois = three
          quatre = four
          cinq = five
          six = six = the x is an s
          sept = seven = the p is quiet
          huit = eight = the h is quiet, the t isn’t
          neuf = nine
          dix = ten = the x is an s`),
        words(`
          onze = eleven
          douze = twelve
          treize = thirteen
          quatorze = fourteen
          quinze = fifteen
          seize = sixteen`),
        text(`From seventeen on, French only adds: ten-seven, ten-eight, ten-nine.`),
        words(`
          dix-sept = seventeen
          dix-huit = eighteen = the x is a z here
          dix-neuf = nineteen = the x is a z here`),
        why(`English does the same and hides it. “Seventeen” is seven and ten. French just leaves the two parts
          standing side by side.`),
        text(`The tens are new words, and the small numbers go behind them.`),
        words(`
          vingt = twenty
          vingt et un = twenty-one = with et, and the t links
          vingt-deux = twenty-two = now the t of vingt is heard
          trente = thirty
          quarante = forty
          cinquante = fifty
          soixante = sixty = the x is an s`),
        say('J’ | ai | trente | ans.', 'I | have | thirty | years.', 'I’m thirty.'),
        say(
          'Il y a | vingt-deux | enfants | ici.',
          'There is | twenty-two | children | here.',
          'There are twenty-two children here.',
        ),
        watch(`Before a consonant, *six*, *huit* and *dix* lose their last sound. So it is *six*, six, but the end
          is quiet in *six livres*, six books.`),
        words(`
          six livres = six books = the x is quiet
          six enfants = six children = the x is a z`),
        remember(`A dozen has *douze* in it: twelve. English took the word from French.`),
      ],
    },
    {
      id: 'seventy-and-more',
      title: 'Seventy is sixty-ten',
      about: 'The big numbers, and what things cost',
      parts: [
        text(`After sixty, French has no new word for seventy. It goes on counting: sixty-ten, sixty-eleven,
          sixty-twelve.`),
        words(`
          soixante-dix = seventy = sixty-ten
          soixante et onze = seventy-one = sixty and eleven
          soixante-quinze = seventy-five = sixty-fifteen`),
        text(`Eighty is four twenties. Ninety is four twenties and ten.`),
        words(`
          quatre-vingts = eighty = four twenties
          quatre-vingt-un = eighty-one = the t stays quiet
          quatre-vingt-dix = ninety = four twenties and ten
          quatre-vingt-dix-neuf = ninety-nine = four twenties, ten, nine`),
        why(`People once counted in twenties, on fingers and toes. English has a trace of that too: “four score and
          seven” is four twenties and seven. In Belgium and Switzerland people say *septante*, seventy, and
          *nonante*, ninety.`),
        words(`
          cent = a hundred
          deux cents = two hundred
          mille = a thousand
          un million = a million`),
        text(`Now you can ask for prices.`),
        words(`
          un euro = a euro
          coûter = to cost
          ça coûte = that costs
          cher = expensive`),
        apart('Ça | coûte | combien ?', 'That | costs | how much?', 'How much is it?'),
        say(
          'Ça | coûte | quatre-vingts | euros.',
          'That | costs | four twenties | euros.',
          'It’s eighty euros.',
        ),
        say('C’ | est | trop | cher.', 'This | is | too | dear.', 'It’s too expensive.'),
        watch(
          `When you hear *soixante* or *quatre-vingt*, don’t write it down yet. The number may not be finished.`,
        ),
        remember(`*Cent* is a hundred. There are a hundred cents in a dollar.`),
      ],
    },
    {
      id: 'clock',
      title: 'What time is it?',
      about: 'The clock, noon and midnight',
      parts: [
        text(`French counts the hours aloud. Where English says “three o’clock”, French says “it is three
          hours”.`),
        words(`
          une heure = one o’clock, an hour
          deux heures = two o’clock = the x is a z
          trois heures = three o’clock = the s is a z
          neuf heures = nine o’clock = the f is a v
          quelle heure = what time`),
        apart('Il | est | quelle | heure ?', 'It | is | which | hour?', 'What time is it?'),
        apart('Il | est | trois | heures.', 'It | is | three | hours.', 'It’s three o’clock.'),
        text(`Minutes just follow. For half and quarter there are words.`),
        words(`
          et demie = and a half, half past
          et quart = and a quarter, quarter past
          moins le quart = minus the quarter, quarter to
          midi = noon
          minuit = midnight`),
        say('Il | est | deux heures | et demie.', 'It | is | two hours | and half.', 'It’s half past two.'),
        say(
          'Il | est | huit | heures | moins | le | quart.',
          'It | is | eight | hours | minus | the | quarter.',
          'It’s a quarter to eight.',
        ),
        text(`“At” a time is *à*. Trains, movies and shops use the clock with twenty-four hours.`),
        say(
          'Le | train | part | à | quinze | heures | dix.',
          'The | train | leaves | at | fifteen | hours | ten.',
          'The train leaves at 3:10 pm.',
        ),
        words(`
          il part = he leaves
          du matin = in the morning
          du soir = in the evening, at night`),
        why(`*Heure* is “hour”. English has both “hour” and “o’clock”, which is short for “of the clock”. French
          kept one word for the two.`),
        watch(`In *midi et demi* there is no e at the end, because noon is a he. An hour is a she: *une heure et
          demie*. You can’t hear the difference.`),
        remember(`*Midi* is the middle of the day. *Minuit* is the middle of the night.`),
      ],
    },
    {
      id: 'days-and-dates',
      title: 'Days, months and dates',
      about: 'Monday is the day of the moon',
      parts: [
        text(`Most of the days end in -di, an old word for day. In front of it stands a planet.`),
        words(`
          lundi = Monday = the moon, la lune
          mardi = Tuesday = Mars
          mercredi = Wednesday = Mercury
          jeudi = Thursday = Jupiter
          vendredi = Friday = Venus
          samedi = Saturday = the sabbath
          dimanche = Sunday = the day of the Lord`),
        why(`The Romans named the days after the planets and their gods. English took the same idea and put its own
          gods in: Mars became Tiw, for Tuesday. Only the moon stayed in both.`),
        say('Lundi, | je | travaille.', 'Monday, | I | work.', 'I’m working on Monday.'),
        apart('Le | lundi, | je | travaille.', 'The | Monday, | I | work.', 'I work on Mondays.'),
        words(`
          je travaille = I work
          aujourd’hui = today
          la semaine = the week
          le mois = the month
          l’année = the year`),
        text(`The months look like English, with a small first letter. So do the days.`),
        words(`
          janvier = January
          février = February
          mars = March = you hear the s
          avril = April
          mai = May
          juin = June
          juillet = July
          août = August = “oot”, or “oo”
          septembre = September
          octobre = October
          novembre = November
          décembre = December`),
        text(`A date is the plain number: the five May. Only the first of a month is “the first”.`),
        apart('On | est | le | cinq | mai.', 'One | is | the | five | May.', 'It’s May fifth.'),
        words(`
          le premier = the first
          en mai = in May`),
        say(
          'Je | pars | le | premier | juin.',
          'I | leave | the | first | June.',
          'I’m leaving on June first.',
        ),
        words(`je pars = I leave`),
        watch(`*Lundi* is one Monday. *Le lundi* is every Monday. There is no word for “on”.`),
        remember(`*Lundi* belongs to *la lune*, the moon. Monday is moon day.`),
      ],
    },
    {
      id: 'commands',
      title: 'Come, wait, don’t go',
      about: 'Tell someone what to do',
      parts: [
        text(`To tell someone to do something, take the *tu* or *vous* shape and leave the person away. English
          does exactly that: “you come” becomes “come”.`),
        words(`
          viens ! = come! = to a friend
          venez ! = come! = to several people, or polite
          attends ! = wait!
          attendez ! = wait!
          regarde ! = look!
          écoutez ! = listen!`),
        apart('Viens | ici !', 'Come | here!', 'Come here!'),
        text(`Take the *nous* shape, and you are in it too: let’s.`),
        words(`
          allons-y = let’s go
          mangeons = let’s eat`),
        why(`Everybody can see who you are talking to, so the word for “you” has nothing to do. It is the one place
          where a French verb can stand without its person.`),
        text(`With “not”, the two slices go around it as always.`),
        apart('Ne | parle | pas | si | vite !', 'Not | speak | not | so | fast!', 'Don’t talk so fast!'),
        words(`
          si = so
          vite = fast
          ne parle pas = don’t talk`),
        text(`The small words me, it and him jump behind the verb and hold on with a line. *Me* becomes *moi*
          there, because now it has the last, strong beat.`),
        words(`
          donne-moi = give me
          regarde-le = look at it
          lève-toi = get up
          excusez-moi = excuse me`),
        say(
          'Donne | -moi | le | livre, | s’il te plaît.',
          'Give | -me | the | book, | if it you pleases.',
          'Give me the book, please.',
        ),
        watch(`In writing, -er verbs lose the s of *tu* here: *tu parles*, but *parle !* You can’t hear it.`),
        remember(`*Allez !* You hear it at every French game: go! It is only “you go” without the you.`),
      ],
    },
    {
      id: 'where-things-are',
      title: 'On, under, next to',
      about: 'Say where things are, and find your way',
      parts: [
        words(`
          sur = on
          sous = under
          devant = in front of
          derrière = behind
          entre = between
          dans = in
          ici = here
          là-bas = over there`),
        say(
          'Le | chat | est | sous | la | table.',
          'The | cat | is | under | the | table.',
          'The cat is under the table.',
        ),
        text(`Others need a *de* to hold on to the thing, just as English says “next to” or “far from”. That *de*
          melts with *le* and *les*, as you know.`),
        words(`
          à côté de = next to = at the side of
          près de = near
          loin de = far from
          en face de = across from = in the face of`),
        apart(
          'La | gare | est | à côté | du | cinéma.',
          'The | station | is | at side | of the | cinema.',
          'The station is next to the movie theater.',
        ),
        text(`And to send someone the right way:`),
        words(`
          à gauche = to the left
          à droite = to the right
          tout droit = straight ahead = the t at the end is quiet
          tourner = to turn
          la première rue = the first street`),
        say(
          'Tournez | à gauche, | puis | allez | tout droit.',
          'Turn | to left, | then | go | all straight.',
          'Turn left, then go straight ahead.',
        ),
        words(`puis = then`),
        say('C’ | est | loin | d’ | ici ?', 'This | is | far | from | here?', 'Is it far from here?'),
        why(`*Droit* is straight and right, as in “a right angle”. *À droite* is the side of the hand that most
          people find the right one. *Gauche* meant clumsy too, and English took only that: a gauche remark.`),
        watch(`*Tout droit* and *à droite* differ by one sound, the t. Listen for it, or you will turn when you
          should go straight on.`),
        remember(`*À droite*: there is a t you can hear, so turn. *Tout droit*: no t, so no turn.`),
      ],
    },
    {
      id: 'family',
      title: 'My family',
      about: 'The people around you, and how old they are',
      parts: [
        words(`
          la famille = the family
          les parents = the parents
          le père = the father
          la mère = the mother
          le frère = the brother
          la sœur = the sister
          le fils = the son = the l is quiet, the s isn’t
          la fille = the daughter, the girl
          le mari = the husband
          la femme = the wife, the woman`),
        text(`Grand- makes them one step older, and belle or beau makes them family by marriage.`),
        words(`
          la grand-mère = the grandmother
          le grand-père = the grandfather
          les grands-parents = the grandparents
          la belle-mère = the mother-in-law, the stepmother
          le beau-frère = the brother-in-law`),
        why(`“Beautiful mother” began as politeness. *Beau* and *belle* were what you called someone you respected,
          like “dear sir”. For once, French is kinder than English.`),
        say(
          'J’ | ai | un | frère | et | deux | sœurs.',
          'I | have | a | brother | and | two | sisters.',
          'I have a brother and two sisters.',
        ),
        say(
          'Mon | frère | a | dix-huit | ans.',
          'My | brother | has | eighteen | years.',
          'My brother is eighteen.',
        ),
        words(`
          aîné = older, oldest
          l’oncle = the uncle
          la tante = the aunt
          le cousin = the cousin
          la cousine = the cousin, a woman
          un bébé = a baby
          marié = married`),
        say(
          'Ma | sœur | est | mariée | avec | un | Anglais.',
          'My | sister | is | married | with | an | Englishman.',
          'My sister is married to an Englishman.',
        ),
        watch(`*Fille* is both girl and daughter, and *femme* is both woman and wife. *Ma* in front makes them yours:
          *ma fille* is my daughter, *ma femme* is my wife.`),
        remember(
          `*Une sœur* is what some sisters are called in a convent. “Sorority” comes from the same root.`,
        ),
      ],
    },
    {
      id: 'shopping',
      title: 'In a shop, at a table',
      about: 'Ask for things, and how much of them',
      parts: [
        text(`In a shop, three small sentences carry you a long way. The first is hello. The second says what you
          take.`),
        say(
          'Je | vais | prendre | un | kilo | de | pommes.',
          'I | go | to take | a | kilo | of | apples.',
          'I’ll take a kilo of apples.',
        ),
        words(`
          un kilo de = a kilo of
          une bouteille de = a bottle of
          un verre de = a glass of
          un morceau de = a piece of
          assez de = enough`),
        text(`The third answers what the seller asks at the end.`),
        apart('Et | avec | ça ?', 'And | with | that?', 'Anything else?'),
        say('C’ | est | tout, | merci.', 'This | is | all, | thank you.', 'That’s all, thanks.'),
        words(`
          le fromage = cheese
          le beurre = butter
          le sucre = sugar
          le sel = salt
          le poisson = fish
          le poulet = chicken
          les légumes = vegetables
          un fruit = a piece of fruit
          un œuf = an egg
          des œufs = eggs = the f is quiet`),
        text(`At a table it is the same verb, take.`),
        say(
          'Comme | entrée, | je | prends | la | salade.',
          'As | entrance, | I | take | the | salad.',
          'I’ll have the salad to start.',
        ),
        words(`
          comme = as, like
          une entrée = a starter
          un plat = a dish, a main course
          un dessert = a dessert
          la salade = the salad
          la carte = the menu, the card, the map
          payer = to pay
          par carte = by card`),
        say('Je | peux | payer | par | carte ?', 'I | can | to pay | by | card?', 'Can I pay by card?'),
        why(`An *entrée* is how you enter the meal, so in France it is the small dish at the start. In America the
          word slid to the main course.`),
        watch(`*Le menu* in France is a fixed meal for one price. What you read to choose from is *la carte*. So
          “à la carte” is: from the list, piece by piece.`),
        remember(`*Entrée* is the entrance. You wouldn’t start in the middle of the house.`),
      ],
    },
    {
      id: 'story-sunday',
      title: 'Story: Sunday at Grandma’s',
      about: 'A short story with the words of this unit',
      parts: [
        text(`First comes the whole story in French. Listen, or read, and don’t stop at a word you miss. After it
          comes every sentence with its English.`),
        words(`
          ouvrir = to open
          elle ouvre = she opens
          sonner = to ring
          la cuisine = the kitchen
          tout le monde = everybody = all the world
          chaque = each, every
          préparer = to prepare
          une place = a seat, a place`),
        ...story(
          say(
            'Chaque | dimanche, | la | famille | mange | chez | ma | grand-mère.',
            'Each | Sunday, | the | family | eats | at the place of | my | grandmother.',
            'Every Sunday, the family eats at my grandmother’s.',
          ),
          say(
            'Elle | habite | près de | la | gare, | au | numéro | vingt-deux.',
            'She | lives | near | the | station, | at the | number | twenty-two.',
            'She lives near the station, at number twenty-two.',
          ),
          say(
            'Il | est | midi | et | quart.',
            'It | is | noon | and | quarter.',
            'It’s a quarter past twelve.',
          ),
          say('Mon | frère | sonne.', 'My | brother | rings.', 'My brother rings the bell.'),
          say(
            'Ma | grand-mère | ouvre | la | porte.',
            'My | grandmother | opens | the | door.',
            'My grandmother opens the door.',
          ),
          say('« Entrez, | entrez ! »', '“Enter, | enter!”', '“Come in, come in!”'),
          say(
            'Dans | la | cuisine, | il y a | un | grand | poulet, | des | légumes | et | deux | gâteaux.',
            'In | the | kitchen, | there is | a | big | chicken, | some | vegetables | and | two | cakes.',
            'In the kitchen there’s a big chicken, vegetables and two cakes.',
          ),
          say(
            '« Mamie, | on | est | six ! | C’ | est | trop ! »',
            '“Grandma, | one | is | six! | This | is | too much!”',
            '“Grandma, there are six of us! It’s too much!”',
          ),
          say(
            '« Ce | n’ | est | jamais | trop », | dit | ma | grand-mère.',
            '“This | not | is | never | too much,” | says | my | grandmother.',
            '“It’s never too much,” says my grandmother.',
          ),
          say(
            'Tout le monde | est | à | table, | mais | il y a | une | place | entre | mon | frère | et | moi.',
            'All the world | is | at | table, | but | there is | a | seat | between | my | brother | and | me.',
            'Everybody is at the table, but there’s an empty seat between my brother and me.',
          ),
          say('« C’ | est | pour | qui ? »', '“This | is | for | who?”', '“Who is that for?”'),
          say(
            'Ma | grand-mère | regarde | sous | la | table.',
            'My | grandmother | looks | under | the | table.',
            'My grandmother looks under the table.',
          ),
          say(
            '« Viens, | Minuit ! | Le | poulet | est | prêt. »',
            '“Come, | Midnight! | The | chicken | is | ready.”',
            '“Come, Midnight! The chicken is ready.”',
          ),
        ),
        words(`
          mamie = Grandma
          elle dit = she says
          le numéro = the number`),
        remember(
          `*Tout le monde*, all the world, is only everybody. At Grandma’s table, that is the same thing.`,
        ),
      ],
    },
  ],
};
