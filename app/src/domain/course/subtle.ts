/** Unit 21: the subjunctive once more, with its finer uses, and the small words that carry a condition. */

import { apart, remember, say, story, text, watch, why, words, type Unit } from './build';

export const subtle: Unit = {
  title: 'Wishes, with finer lines',
  about: 'Unless, whatever, the best ever, and a “not” that isn’t one',
  lessons: [
    {
      id: 'same-person',
      title: 'Before I leave, before you leave',
      about: 'When one plain verb is enough',
      parts: [
        text(`Many small words come as a pair: one with *de* and a plain verb, and one with *que* and a subjunctive. Which one you take depends
          on a single question. Is it the same person on both sides?`),
        words(`
          avant de partir = before leaving
          avant que tu partes = before you leave
          pour comprendre = in order to understand
          pour que tu comprennes = so that you understand
          sans le dire = without saying it
          sans qu’il le dise = without him saying it
          de peur de = for fear of
          de peur que = for fear that`),
        apart('Je | mange | avant de | partir.', 'I | eat | before | to leave.', 'I eat before I leave.'),
        apart(
          'Je | mange | avant que | tu | partes.',
          'I | eat | before that | you | leave.',
          'I eat before you leave.',
        ),
        why(`A plain verb has no person in it. So French takes it to be the one who is already there. Only when somebody new does the second
          thing do you need *que*, because then you have to say who.`),
        say(
          'Il | parle | tout | bas | de peur de | la | réveiller.',
          'He | speaks | all | low | of fear of | her | to wake.',
          'He speaks softly for fear of waking her.',
        ),
        say(
          'Il | parle | tout | bas | de peur qu’ | elle | se | réveille.',
          'He | speaks | all | low | of fear that | she | herself | wakes.',
          'He speaks softly for fear that she’ll wake up.',
        ),
        words(`
          bas = low
          tout bas = very softly, under one’s breath
          réveiller = to wake someone
          elle se réveille = she wakes up`),
        watch(`English uses “before I leave” for one person too. French hears a second person in it. *Je mange avant que je parte* is what gives
          an English speaker away.`),
        remember(
          `One person, one plain verb. A second person needs a door to come in by, and the door is *que*.`,
        ),
      ],
    },
    {
      id: 'wanted-you-to',
      title: 'I wanted you to come',
      about: 'The subjunctive when the past comes in',
      parts: [
        text(`Put the wish into the past. What happens to the second verb? Nothing at all.`),
        apart('Je | veux | que | tu | viennes.', 'I | want | that | you | come.', 'I want you to come.'),
        apart(
          'Je | voulais | que | tu | viennes.',
          'I | wanted | that | you | come.',
          'I wanted you to come.',
        ),
        why(`The subjunctive doesn’t tell when. It tells that something is in somebody’s head, and the first verb has the time already. So one
          shape serves for now, for later and for back then.`),
        text(`Only if the second thing was finished before the first, you need a past. It is made as always: *avoir* or *être*, now in their own
          subjunctive, and the finished shape.`),
        words(`
          que j’aie fini = that I have finished
          que tu aies menti = that you lied
          qu’il ait compris = that he understood
          que tu sois venu = that you came
          qu’elle soit partie = that she has left
          qu’ils se soient vus = that they saw each other
          mentir = to lie`),
        apart(
          'Je | suis | content | que | tu | sois | venu.',
          'I | am | glad | that | you | be | come.',
          'I’m glad you came.',
        ),
        say(
          'Je | ne | crois | pas | qu’ | il | ait | menti.',
          'I | not | believe | not | that | he | have | lied.',
          'I don’t think he lied.',
        ),
        say(
          'Il | faut | que | j’ | aie | fini | avant | midi.',
          'It | is necessary | that | I | have | finished | before | noon.',
          'I have to be done before noon.',
        ),
        watch(`Two lines that differ only in time: *je suis content que tu viennes*, you are coming. *Je suis content que tu sois venu*, you are here
          already, or you were.`),
        remember(`The heart has no clock. Only what is over and done gets *aie* or *sois* in front.`),
      ],
    },
    {
      id: 'best-ever',
      title: 'The best film I’ve ever seen',
      about: 'The shape after “the best”, “the only” and “the first”',
      parts: [
        text(`After *le meilleur*, *le plus beau*, *le seul*, *le premier* and *le dernier*, a *que* or a *qui* often brings the
          subjunctive with it.`),
        apart(
          'C’ | est | le | meilleur | film | que | j’ | aie | jamais | vu.',
          'This | is | the | best | film | that | I | have | ever | seen.',
          'It’s the best film I’ve ever seen.',
        ),
        words(`
          jamais = ever, when there is no ne
          que j’aie jamais vu = that I have ever seen
          le seul = the only one
          la seule = the only one, a she
          le dernier = the last
          la dernière = the last, a she`),
        say(
          'Tu | es | la | seule | personne | qui | me | comprenne.',
          'You | are | the | only | person | who | me | understand.',
          'You’re the only person who understands me.',
        ),
        words(`
          qui me comprenne = who understands me
          une personne = a person = a she, also for a man`),
        why(`“The best” can’t be proven. It is a feeling in the shape of a fact. French lets the verb admit it: for me it is so. When you only
          count, and nothing is felt, the normal shape is right.`),
        say(
          'C’ | est | le | dernier | train | qui | part | ce | soir.',
          'This | is | the | last | train | that | leaves | this | evening.',
          'It’s the last train that leaves tonight.',
        ),
        text(
          `Here *jamais* stands without *ne*, and then it means “ever”. That was its first meaning. The “no” came from *ne*.`,
        ),
        say(
          'Si | jamais | tu | passes | à | Paris, | appelle-moi !',
          'If | ever | you | pass | at | Paris, | call me!',
          'If you’re ever in Paris, call me!',
        ),
        words(`
          si jamais = if ever, in case
          appelle-moi ! = call me!`),
        remember(
          `*La meilleure* is always somebody’s favorite. So the verb behind it speaks from the heart.`,
        ),
      ],
    },
    {
      id: 'someone-who-can',
      title: 'Someone who can fix a bike',
      about: 'Looking for it, or already having it',
      parts: [
        text(`Two ads, and one letter of difference. In the first, you know somebody. In the second, you hope that somebody like that
          exists.`),
        apart(
          'Je | connais | quelqu’un | qui | sait | réparer | un | vélo.',
          'I | know | someone | who | knows | to repair | a | bike.',
          'I know someone who can fix a bike.',
        ),
        apart(
          'Je | cherche | quelqu’un | qui | sache | réparer | un | vélo.',
          'I | look for | someone | who | know | to repair | a | bike.',
          'I’m looking for someone who can fix a bike.',
        ),
        why(`The first person is real, with a name and a phone number. The second is only an idea so far. You know the rule: what is still in
          the head takes the other shape. Here it works without any *il faut* or *je veux*. The searching is enough.`),
        words(`
          quelqu’un qui sache = someone who would know how
          qui soit = that would be
          qui ait = that would have
          qui fasse = that would do
          calme = calm, quiet
          clair = light, clear`),
        say(
          'On | cherche | un | appartement | qui | soit | calme | et | clair.',
          'One | looks for | an | apartment | that | be | calm | and | light.',
          'We’re looking for an apartment that’s quiet and light.',
        ),
        say(
          'Il | n’ | y | a | personne | qui | puisse | m’ | aider.',
          'It | not | there | has | nobody | who | can | me | to help.',
          'There’s nobody who can help me.',
        ),
        text(`After “nobody” and “nothing” it is the same. Who isn’t there can’t be a fact.`),
        watch(`In everyday talk, many people say *je cherche quelqu’un qui sait*. Nobody will mind. But when you hear *qui sache*, you know that
          the search is still on.`),
        remember(`*Qui sait*: found. *Qui sache*: still searching.`),
      ],
    },
    {
      id: 'unless',
      title: 'Unless, provided, just in case',
      about: 'All the ways to put a condition',
      parts: [
        text(
          `*Si* does most of the work. These do the rest, and each has its own shape of verb behind it. So learn them in threes.`,
        ),
        text(`First, those that call for the subjunctive.`),
        words(`
          à moins que = unless
          pourvu que = provided that, let’s hope that
          à condition que = on condition that
          à supposer que = supposing that`),
        say(
          'On | y | va, | à moins que | tu | sois | fatigué.',
          'One | there | goes, | at less that | you | be | tired.',
          'Let’s go, unless you’re tired.',
        ),
        text(`*Pourvu que* alone, at the start of a sentence, is a wish with crossed fingers.`),
        apart(
          'Pourvu qu’ | il | fasse | beau !',
          'Provided that | it | make | beautiful!',
          'Let’s hope the weather’s nice!',
        ),
        text(`Then, one with the shape for “would”.`),
        words(`
          au cas où = in case
          au cas où il pleuvrait = in case it rains`),
        say(
          'Prends | un | parapluie | au cas où | il | pleuvrait.',
          'Take | an | umbrella | in the case where | it | would rain.',
          'Take an umbrella in case it rains.',
        ),
        text(`And some that keep the plain shape.`),
        words(`
          sauf = except
          sauf si = except if
          tant que = as long as
          selon que = depending on whether`),
        say(
          'On | y | va, | sauf | s’ | il | pleut.',
          'One | there | goes, | except | if | it | rains.',
          'We’re going, unless it rains.',
        ),
        why(`*Au cas où* is “in the case where”. It opens a door to a world that may never come, and what happens in such a world is told with
          *-rais*.`),
        watch(
          `Never *si* and *-rais* together, you know that. With *au cas où* it is the other way around: it can’t be without it.`,
        ),
        remember(`*Pourvu que* is a small prayer. People say it while they look at the sky.`),
      ],
    },
    {
      id: 'empty-ne',
      title: 'A “ne” that says nothing',
      about: 'When ne stands alone and doesn’t mean not',
      parts: [
        text(`Now and then, in writing and in careful speech, you meet a *ne* without a *pas*. Before you turn the sentence upside down, look
          at what stands in front of it.`),
        apart(
          'J’ | ai | peur | qu’ | il | ne | soit | malade.',
          'I | have | fear | that | he | (ne) | be | sick.',
          'I’m afraid he’s sick.',
        ),
        text(
          `It does not mean that he isn’t sick. This *ne* is empty. You may leave it out, and nothing changes.`,
        ),
        words(`
          avant qu’il ne parte = before he leaves
          à moins qu’il ne pleuve = unless it rains
          j’ai peur qu’il ne tombe = I’m afraid he’ll fall
          plus que je ne pensais = more than I thought`),
        say(
          'Parle | -lui | avant qu’ | il | ne | parte.',
          'Speak | to him | before that | he | (ne) | leave.',
          'Talk to him before he leaves.',
        ),
        say(
          'C’ | est | plus | loin | que | je | ne | pensais.',
          'This | is | more | far | than | I | (ne) | thought.',
          'It’s farther than I thought.',
        ),
        why(`There is a small “no” hidden in each of them. I am afraid: I want it not to happen. Before he leaves: he has not left yet. Farther
          than I thought: I did not think so. The *ne* is the shadow of that thought.`),
        text(
          `There is a second lonely *ne*, and that one does mean “not”. A few old verbs can do without *pas*, in writing above all.`,
        ),
        words(`
          je ne sais = I don’t know
          je ne peux = I can’t
          oser = to dare
          il n’ose = he doesn’t dare
          cesser de = to cease, to stop
          il ne cesse de = he keeps on`),
        say(
          'Il | ne | cesse | de | pleuvoir.',
          'It | not | ceases | of | to rain.',
          'It won’t stop raining.',
        ),
        watch(
          `If the *pas* is there, it is a real no: *j’ai peur qu’il ne vienne pas*, I’m afraid he won’t come.`,
        ),
        words(`qu’il ne vienne pas = that he won’t come`),
        remember(`A *ne* alone after fear is only a shiver. It makes no difference, it just trembles.`),
      ],
    },
    {
      id: 'whatever',
      title: 'Whatever you say, wherever you go',
      about: 'Quoi que, où que, and n’importe',
      parts: [
        text(
          `English hangs “ever” on a question word. French puts *que* behind it, and then the subjunctive.`,
        ),
        words(`
          quoi que tu dises = whatever you say
          où que tu ailles = wherever you go
          qui que tu sois = whoever you are
          quoi qu’il arrive = whatever happens
          quoi que ce soit = anything at all
          qui que ce soit = anyone at all`),
        apart(
          'Où | que | tu | ailles, | je | viens | avec | toi.',
          'Where | that | you | go, | I | come | with | you.',
          'Wherever you go, I’m coming with you.',
        ),
        say(
          'Quoi | que | tu | dises, | il | ne | changera | pas | d’avis.',
          'What | that | you | say, | he | not | will change | not | of opinion.',
          'Whatever you say, he won’t change his mind.',
        ),
        text(`With a thing it is *quel que soit*, and *quel* copies the thing.`),
        words(`
          quel que soit le prix = whatever the price
          quelle que soit la raison = whatever the reason
          il changera = he will change`),
        say(
          'Je | le | prends, | quel | que | soit | le | prix.',
          'I | it | take, | which | that | be | the | price.',
          'I’ll take it, whatever it costs.',
        ),
        why(
          `You leave every possible answer open, all of them at once. None of them is a fact. So it is the other shape again.`,
        ),
        text(`Then there is a phrase that needs no verb: *n’importe*. It doesn’t matter which.`),
        words(`
          n’importe qui = anybody
          n’importe quoi = anything, nonsense
          n’importe où = anywhere
          n’importe quand = any time
          n’importe comment = any old way
          peu importe = it doesn’t matter`),
        say(
          'Tu | peux | m’ | appeler | n’importe quand.',
          'You | can | me | to call | no matter when.',
          'You can call me any time.',
        ),
        say('Tu | dis | n’importe quoi !', 'You | say | no matter what!', 'You’re talking nonsense!'),
        watch(`*Quoi que* in two words is “whatever”. *Quoique* in one word is “although”, a brother of *bien que*. You can’t hear which is
          which.`),
        words(`quoique = although`),
        remember(
          `*N’importe quoi* is no matter what. And what someone says without caring what is, of course, nonsense.`,
        ),
      ],
    },
    {
      id: 'story-room',
      title: 'Story: A room for Léo',
      about: 'He looks for a place that may not exist',
      parts: [
        text(`Léo is looking for a room. As long as he only looks, the verbs dream with him.`),
        words(`
          parfait = perfect
          parfaite = perfect, of a she
          visiter = to visit, a place
          visité = visited
          vide = empty
          autre chose que = something other than
          cuisiner = to cook
          il cherchait = he was looking for
          qu’on rentre = that one comes home
          que vous prépariez = that you prepare
          que tu m’apprennes = that you teach me`),
        ...story(
          say(
            'Léo | cherchait | une | chambre | qui | soit | calme, | claire | et | pas | chère.',
            'Léo | was looking for | a | room | that | be | calm, | light | and | not | dear.',
            'Léo was looking for a room that was quiet, light and not expensive.',
          ),
          say(
            'La | première | était | la | plus | petite | qu’ | il | ait | jamais | vue.',
            'The | first | was | the | most | small | that | he | have | ever | seen.',
            'The first was the smallest he had ever seen.',
          ),
          say(
            'Pour | la | deuxième, | il | fallait | qu’ | on | rentre | avant | neuf | heures.',
            'For | the | second, | it | was necessary | that | one | come home | before | nine | hours.',
            'For the second, you had to be home before nine.',
          ),
          say(
            'La | troisième | était | parfaite, | à condition qu’ | on | aime | les | trains.',
            'The | third | was | perfect, | on condition that | one | like | the | trains.',
            'The third was perfect, provided you liked trains.',
          ),
          say(
            'Il | avait | peur | que | la | chambre | de | ses | rêves | n’ | existe | pas.',
            'He | had | fear | that | the | room | of | his | dreams | not | exist | not.',
            'He was afraid that the room of his dreams didn’t exist.',
          ),
          say(
            'Un | soir, | il | a | visité | une | vieille | maison | avec | un | jardin.',
            'One | evening, | he | has | visited | an | old | house | with | a | garden.',
            'One evening, he looked at an old house with a garden.',
          ),
          say(
            '« Je | la | prends, | quel | que | soit | le | prix », | a-t-il | dit.',
            '“I | it | take, | which | that | be | the | price,” | has he | said.',
            '“I’ll take it, whatever the price,” he said.',
          ),
          say(
            '« Elle | est | gratuite, | a | répondu | la | vieille | dame, | à condition que | vous | prépariez | le | dîner. »',
            '“It | is | free, | has | answered | the | old | lady, | on condition that | you | prepare | the | dinner.”',
            '“It’s free,” the old lady answered, “on condition that you make dinner.”',
          ),
          say(
            '« Je | cherche | quelqu’un | qui | sache | cuisiner. »',
            '“I | look for | someone | who | know | to cook.”',
            '“I’m looking for someone who can cook.”',
          ),
          say(
            '« Vous | l’ | avez | trouvé », | a | dit | Léo | sans | rougir.',
            '“You | him | have | found,” | has | said | Léo | without | to blush.',
            '“You’ve found him,” said Léo without blushing.',
          ),
          say(
            'Puis | il | a | appelé | Nina | tout | bas.',
            'Then | he | has | called | Nina | all | low.',
            'Then he called Nina and whispered.',
          ),
          say(
            '« Il | faut | que | tu | m’ | apprennes | à | faire | autre | chose | que | des | œufs, | et | avant | demain ! »',
            '“It | is necessary | that | you | me | teach | to | to make | other | thing | than | some | eggs, | and | before | tomorrow!”',
            '“You have to teach me to make something other than eggs, and before tomorrow!”',
          ),
        ),
        words(`
          un rêve = a dream
          exister = to exist
          il fallait = it was necessary
          une dame = a lady
          le dîner = dinner
          rougir = to blush, to turn red`),
        why(`*La plus petite qu’il ait jamais vue*: two lessons in one line. The best and the smallest call for the other shape, and *vue* has its
          e because the room came before the verb.`),
        remember(
          `*Un château en Espagne* is what the French call such a dream: a castle in Spain. English puts it in the air.`,
        ),
      ],
    },
  ],
};
