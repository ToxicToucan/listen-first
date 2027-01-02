/** Unit 20: time with finer lines, and the past that only books use. The start of B2. */

import { apart, remember, say, story, text, watch, why, words, type Unit } from './build';

export const finer: Unit = {
  title: 'Time, with finer lines',
  about: 'Just now, as soon as, by then, and the past of books',
  lessons: [
    {
      id: 'just-now',
      title: 'Just now, right now, about to',
      about: 'Three ways to stand close to a moment',
      parts: [
        text(`Welcome to the last stretch. There are few big rules left. What comes now are finer lines, and the first ones are around a single
          moment: a little before it, in it, a little after it.`),
        apart('Je | viens | de | manger.', 'I | come | from | to eat.', 'I’ve just eaten.'),
        say(
          'Je | suis | en train de | manger.',
          'I | am | in the course of | to eat.',
          'I’m eating right now.',
        ),
        say(
          'Je | suis | sur le point de | manger.',
          'I | am | on the point of | to eat.',
          'I’m about to eat.',
        ),
        words(`
          je viens de manger = I’ve just eaten
          être en train de = to be in the middle of
          être sur le point de = to be about to
          venir de faire = to have just done`),
        why(`*Je vais manger* is I am going to it. So *je viens de manger* is I am coming from it. French walks past the meal: first towards it,
          then away from it.`),
        text(
          `All three can be moved into the past. Then you need the shape with *-ais*, because they describe where you stood.`,
        ),
        say(
          'Je | venais | de | sortir | quand | il | a | appelé.',
          'I | came | from | to go out | when | he | has | called.',
          'I had just gone out when he called.',
        ),
        say(
          'On | était | sur le point de | partir.',
          'One | was | on the point of | to leave.',
          'We were about to leave.',
        ),
        words(`
          je venais de sortir = I had just gone out
          appelé = called`),
        watch(`*Je mange* is “I eat” and “I’m eating” already. Take *en train de* only when the moment matters: not now, can’t you see what I’m
          doing?`),
        remember(
          `It has nothing to do with trains. But you can’t get off in the middle, and that is just what *en train de* tells people.`,
        ),
      ],
    },
    {
      id: 'will-have-done',
      title: 'I will have finished',
      about: 'Stand in the future and look back',
      parts: [
        text(`“At eight I’ll have finished.” You jump to eight o’clock and look back from there. French builds it like English: “will have” and
          the finished shape.`),
        words(`
          j’aurai fini = I will have finished
          tu auras mangé = you will have eaten
          il aura oublié = he will have forgotten
          on aura trouvé = we will have found
          je serai parti = I will have left = with être, as before
          elle sera arrivée = she will have arrived`),
        apart(
          'À | huit | heures, | j’ | aurai | fini.',
          'At | eight | hours, | I | will have | finished.',
          'By eight, I’ll have finished.',
        ),
        text(`You will meet it most after *quand*.`),
        say(
          'Je | te | rappellerai | quand | j’ | aurai | mangé.',
          'I | you | will call back | when | I | will have | eaten.',
          'I’ll call you back when I’ve eaten.',
        ),
        words(`
          rappeler = to call back
          je te rappellerai = I will call you back = -ll- where the e opens`),
        why(`English says “when I’ve eaten”, as if it were done. But nobody has eaten yet, and French won’t pretend. Both things are in the
          future, and one of them comes first. So: a future, and a future that is finished.`),
        watch(
          `The same holds for the plain one: *quand tu viendras*, when you come. Only *si* keeps the present: *si tu viens*.`,
        ),
        words(`quand tu viendras = when you come`),
        text(`It can also be a guess about the past. Somebody isn’t here, and you look for the reason.`),
        say('Il | aura | oublié.', 'He | will have | forgotten.', 'He must have forgotten.'),
        remember(
          `*Quand j’aurai fini*: you can hear the future in it, *-rai*, and the end, *fini*. First the one, then the other.`,
        ),
      ],
    },
    {
      id: 'as-soon-as',
      title: 'As soon as, as long as, once',
      about: 'Tie two moments together',
      parts: [
        text(`Here are the knots that tie one moment to another. All of them take normal shapes, no subjunctive, because what they speak of
          really happens.`),
        words(`
          dès que = as soon as
          une fois que = once
          tant que = as long as
          au moment où = at the moment when
          chaque fois que = every time
          au fur et à mesure = bit by bit, as you go`),
        apart(
          'Dès que | tu | arriveras, | on | mangera.',
          'As soon as | you | will arrive, | one | will eat.',
          'We’ll eat as soon as you get here.',
        ),
        say(
          'Une fois que | tu | auras | compris, | ce | sera | facile.',
          'One time that | you | will have | understood, | this | will be | easy.',
          'Once you’ve understood it, it’ll be easy.',
        ),
        say(
          'Tant que | tu | as | de la | fièvre, | tu | restes | au | lit.',
          'So much that | you | have | some | fever, | you | stay | in the | bed.',
          'As long as you have a fever, you stay in bed.',
        ),
        say(
          'Chaque fois que | je | le | vois, | il | rit.',
          'Each time that | I | him | see, | he | laughs.',
          'Every time I see him, he laughs.',
        ),
        words(`
          tu arriveras = you will arrive
          il rit = he laughs
          dès demain = starting tomorrow, no later
          dès le matin = from the morning on`),
        why(`*Dès* alone means: from this point on, and early. *Dès demain*, from tomorrow. So *dès que tu arriveras* is from the very moment
          you arrive.`),
        text(`*Au fur et à mesure* needs no verb of its own. It says that two things grow side by side.`),
        say(
          'On | apprend | au fur et à mesure.',
          'One | learns | in step and measure.',
          'You learn as you go along.',
        ),
        watch(`*Pendant que* and *tant que* look alike in English. *Pendant que tu dors* is while you sleep. *Tant que tu dors* is only as long as
          you do, and then it ends.`),
        words(`tant que tu dors = as long as you’re asleep`),
        remember(
          `*Fur* lives in this one phrase and nowhere else. It is an old word for a price. So you pay as you go: *au fur et à mesure*.`,
        ),
      ],
    },
    {
      id: 'how-often',
      title: 'Every other day, by Monday',
      about: 'How often, until when, from when',
      parts: [
        text(`You know *tous les jours*. Put a number in it, and you have every rhythm there is.`),
        words(`
          tous les deux jours = every other day
          toutes les dix minutes = every ten minutes
          un jour sur deux = one day out of two
          une fois par semaine = once a week
          de temps en temps = from time to time
          à partir de = from … on
          d’ici lundi = by Monday
          jusqu’à = until
          au bout de = after, at the end of
          au cours de = in the course of
          dans les années soixante = in the sixties`),
        apart(
          'Il | y | a | un | bus | toutes | les | dix | minutes.',
          'It | there | has | a | bus | all | the | ten | minutes.',
          'There’s a bus every ten minutes.',
        ),
        say(
          'Je | travaille | un | samedi | sur | deux.',
          'I | work | one | Saturday | on | two.',
          'I work every other Saturday.',
        ),
        why(
          `*Un sur deux* is a fraction that you can see: one on top of two, ½. So one Saturday on two is half of them.`,
        ),
        say(
          'À partir de | lundi, | le | musée | est | fermé.',
          'To leave from | Monday, | the | museum | is | closed.',
          'The museum is closed from Monday on.',
        ),
        say(
          'D’ici | lundi, | j’ | aurai | tout | lu.',
          'From here | Monday, | I | will have | all | read.',
          'By Monday I’ll have read everything.',
        ),
        say(
          'Au bout de | deux | heures, | il | s’ | est | endormi.',
          'At the end of | two | hours, | he | himself | is | fallen asleep.',
          'After two hours, he fell asleep.',
        ),
        words(`endormi = asleep, fallen asleep`),
        watch(
          `“By Monday” has no *par* in it. You look from here to there: *d’ici lundi*. *Par* is for the rhythm: *une fois par semaine*.`,
        ),
        remember(`*D’ici lundi* is a road. You stand at one end, *ici*, and Monday stands at the other.`),
      ],
    },
    {
      id: 'past-of-books',
      title: 'The past that only books use',
      about: 'Read il parla and il vint without a stumble',
      parts: [
        text(`Open any novel and you meet a past nobody has shown you. *Il entra, il parla, il sortit.* It means the same as *il est entré, il a
          parlé, il est sorti*. You only need to know it when you see it.`),
        words(`
          il parla = he spoke = verbs on -er: -a
          elle entra = she went in
          ils parlèrent = they spoke = -èrent
          il sortit = he went out = many others: -it
          elle répondit = she answered
          ils sortirent = they went out = -irent
          il voulut = he wanted = some: -ut
          ils voulurent = they wanted = -urent`),
        apart(
          'Le | roi | ouvrit | la | porte | et | entra.',
          'The | king | opened | the | door | and | entered.',
          'The king opened the door and went in.',
        ),
        words(`
          un roi = a king
          il ouvrit = he opened
          une reine = a queen`),
        say(
          'Elle | le | regarda | et | ne | répondit | pas.',
          'She | him | looked at | and | not | answered | not.',
          'She looked at him and didn’t answer.',
        ),
        words(`elle regarda = she looked`),
        why(`This is the old one-word past, straight from Latin. In speech, *j’ai parlé* pushed it out, because it only takes two verbs you know
          already. Books kept it. It gives a story a frame around it: this is over, and I am telling it.`),
        text(
          `The other past stays as it was. *Était* and *avait* still paint the scene, and the past of books is for the events.`,
        ),
        say(
          'Il | pleuvait. | Un | homme | arriva.',
          'It | was raining. | A | man | arrived.',
          'It was raining. A man arrived.',
        ),
        words(`il arriva = he arrived`),
        watch(`*Il finit* and *il dit* can be now or then. The verbs around it tell you. And don’t speak this past. It would sound like “he
          spake”.`),
        remember(
          `*Il parla* lacks only its little *a*: it has moved from the front to the end. *Il a parlé*, *il parla*.`,
        ),
      ],
    },
    {
      id: 'once-upon',
      title: 'Once upon a time',
      about: 'The odd ones, and how a fairy tale goes',
      parts: [
        text(
          `As always, the verbs used most go their own way. In books you meet these on every page, so it pays to know them at sight.`,
        ),
        words(`
          il fut = he was
          ils furent = they were
          il eut = he had = sounds like the u in tu, nothing else
          ils eurent = they had
          il fit = he did, he made
          il vit = he saw = also: he lives
          il prit = he took
          il mit = he put
          il vint = he came
          il put = he could
          il naquit = he was born
          il mourut = he died
          ils vécurent = they lived`),
        text(`Every fairy tale starts with the same four words, and ends with the same line.`),
        apart(
          'Il | était | une | fois | un | roi.',
          'It | was | one | time | a | king.',
          'Once upon a time there was a king.',
        ),
        apart(
          'Ils | vécurent | heureux | et | eurent | beaucoup d’ | enfants.',
          'They | lived | happy | and | had | many | children.',
          'They lived happily ever after.',
        ),
        why(`English says “ever after”. French says what comes of it: children. And look at the first line: *était* paints the scene. Only when
          something happens, the other past steps in.`),
        say(
          'Il | prit | son | chapeau | et | fit | le | tour | du | jardin.',
          'He | took | his | hat | and | made | the | turn | of the | garden.',
          'He took his hat and walked around the garden.',
        ),
        say(
          'Elle | vit | la | mer | et | fut | heureuse.',
          'She | saw | the | sea | and | was | happy.',
          'She saw the sea and was happy.',
        ),
        watch(
          `*Il vit* has two lives: he lives, now, and he saw, back then. *Il vit à Paris*. *Il vit Paris*. The small *à* decides.`,
        ),
        words(`
          il vit à Paris = he lives in Paris
          il vit Paris = he saw Paris`),
        remember(
          `Short and quick, one beat each: *fut, eut, fit, vit, prit, mit*. They go by like posts beside a road.`,
        ),
      ],
    },
    {
      id: 'story-king',
      title: 'Story: The king who couldn’t sleep',
      about: 'A fairy tale in the past of books',
      parts: [
        text(`A tale the way a book tells it. Watch the two pasts take turns: one paints, the other acts.`),
        words(`
          une noix = a walnut
          des noix = walnuts
          une souris = a mouse
          un soldat = a soldier
          l’or = gold
          une pièce d’or = a gold coin
          chasser = to hunt, to drive out
          elle vivait = she was living
          elle mangeait = she was eating
          il appela = he called
          ils cherchèrent = they searched
          il promit = he promised
          il demanda = he asked
          elle demanda = she asked
          il cria = he shouted
          il trouva = he found
          elle rit = she laughed, she laughs
          il dormit = he slept`),
        ...story(
          say(
            'Il | était | une | fois | un | roi | qui | ne | dormait | jamais.',
            'It | was | one | time | a | king | who | not | slept | never.',
            'Once upon a time there was a king who never slept.',
          ),
          say(
            'Chaque | nuit, | il | entendait | un | petit | bruit | près de | son | lit.',
            'Each | night, | he | heard | a | little | noise | near | his | bed.',
            'Every night, he heard a little noise near his bed.',
          ),
          say(
            'Il | appela | un | médecin, | qui | ne | trouva | rien.',
            'He | called | a | doctor, | who | not | found | nothing.',
            'He called a doctor, who found nothing.',
          ),
          say(
            'Il | appela | ses | soldats, | qui | cherchèrent | partout.',
            'He | called | his | soldiers, | who | searched | everywhere.',
            'He called his soldiers, who searched everywhere.',
          ),
          say(
            'Il | promit | cent | pièces | d’ | or | à | celui | qui | trouverait | le | bruit.',
            'He | promised | hundred | coins | of | gold | to | the one | who | would find | the | noise.',
            'He promised a hundred gold coins to whoever found the noise.',
          ),
          say('Une | petite | fille | entra.', 'A | little | girl | entered.', 'A little girl came in.'),
          say(
            '« Qu’est-ce que | vous | mangez | avant de | dormir ? », | demanda-t-elle.',
            '“What is it that | you | eat | before | to sleep?” | asked she.',
            '“What do you eat before you sleep?” she asked.',
          ),
          say(
            '« Des | noix », | répondit | le | roi.',
            '“Some | walnuts,” | answered | the | king.',
            '“Walnuts,” answered the king.',
          ),
          say(
            'Elle | regarda | sous | le | lit | et | rit.',
            'She | looked | under | the | bed | and | laughed.',
            'She looked under the bed and laughed.',
          ),
          say(
            'Une | souris | y | vivait | depuis | un | an, | et | elle | mangeait | les | noix | du | roi.',
            'A | mouse | there | lived | since | one | year, | and | she | ate | the | walnuts | of the | king.',
            'A mouse had been living there for a year, eating the king’s walnuts.',
          ),
          say(
            '« Il | faut | la | chasser ! », | cria | un | soldat.',
            '“It | is necessary | her | to drive out!” | shouted | a | soldier.',
            '“We have to drive it out!” shouted a soldier.',
          ),
          say(
            '« Surtout | pas ! », | dit | le | roi.',
            '“Above all | not!” | said | the | king.',
            '“Don’t you dare!” said the king.',
          ),
          say(
            '« Cela | fait | des | années | que | je | mange | seul. »',
            '“That | makes | some | years | that | I | eat | alone.”',
            '“I’ve been eating alone for years.”',
          ),
          say(
            'Ils | vécurent | heureux, | et | le | roi | dormit | très | bien.',
            'They | lived | happy, | and | the | king | slept | very | well.',
            'They lived happily ever after, and the king slept very well.',
          ),
        ),
        words(`
          cela = that = what ça is short for
          cela fait des années que = it has been years that
          surtout pas = by no means
          on trouverait = one would find`),
        why(`After a line of speech, the verb comes before its person: *dit le roi*. You know that from *dit-il*. Where two vowels would meet, a
          t steps in: *demanda-t-elle*.`),
        remember(
          `*Il était une fois*: it was one time. All the others are forgotten, and this one is being told.`,
        ),
      ],
    },
  ],
};
