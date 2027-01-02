/** Unit 26: regret, doubt, weight and shade: saying things the way you mean them. The end of B2. */

import { apart, remember, say, story, text, watch, why, words, type Unit } from './build';

export const ownVoice: Unit = {
  title: 'In your own voice',
  about: 'Regret, hesitate, insist, sum up, and find words you never learned',
  lessons: [
    {
      id: 'regrets',
      title: 'If only I had listened',
      about: 'Be sorry, blame yourself, and apologize well',
      parts: [
        words(`
          si seulement = if only
          regretter = to regret, to miss
          j’aurais mieux fait de = I should rather have
          c’est de ma faute = it’s my fault = in writing, without the de
          je m’en veux = I blame myself
          je suis navré = I’m terribly sorry
          s’excuser = to apologize
          pardonner = to forgive
          faire exprès = to do it on purpose
          ce n’est pas grave = it doesn’t matter
          tant pis = too bad, never mind
          tant mieux = so much the better`),
        text(`*Si seulement* dreams against what is so. It takes the same shapes as *si*: *-ais* for now, *avais* and the finished shape for
          what is over.`),
        say(
          'Si seulement | j’ | avais | le | temps !',
          'If only | I | had | the | time!',
          'If only I had the time!',
        ),
        apart(
          'Si seulement | je | l’ | avais | écouté !',
          'If only | I | him | had | listened to!',
          'If only I had listened to him!',
        ),
        say(
          'J’ | aurais | mieux | fait | de | me taire.',
          'I | would have | better | done | of | to silence myself.',
          'I should have kept my mouth shut.',
        ),
        words(`se taire = to be silent, to stop talking`),
        say(
          'Je | ne | l’ | ai | pas | fait | exprès.',
          'I | not | it | have | not | done | on purpose.',
          'I didn’t do it on purpose.',
        ),
        why(`*Je m’en veux* is *en vouloir à* with yourself at the end of it: I hold it against me. French lets you be cross with yourself in
          three short words.`),
        text(`To say sorry, French has steps: *pardon* when you step on a foot, *je suis désolé* when you are late, *je suis navré* when it is
          really bad.`),
        words(`pardon = sorry, excuse me`),
        watch(`*Je m’excuse* is what people say, and some will smile: strictly it says “I excuse myself”, and that is for the other one to do.
          *Excusez-moi* asks for it.`),
        words(`je m’excuse = I apologize`),
        remember(
          `*Tant pis, tant mieux*: so much the worse, so much the better. A shrug, and a shrug with a smile.`,
        ),
      ],
    },
    {
      id: 'enough',
      title: 'That was all we needed',
      about: 'Be annoyed, in the right dose',
      parts: [
        words(`
          ça suffit = that’s enough
          j’en ai assez = I’ve had enough
          insupportable = unbearable
          supporter = to put up with
          il ne manquait plus que ça = that was all we needed
          tu aurais pu me prévenir = you could have told me
          prévenir = to warn, to let know
          se moquer de = to make fun of
          se fâcher = to get angry
          fâché = angry
          arrête de = stop doing
          se calmer = to calm down
          ce n’est pas la peine de = there’s no need to
          franchement = frankly`),
        text(
          `The shape for “would have” makes a fine reproach. It only says what would have been possible, and the rest is silence.`,
        ),
        apart(
          'Tu | aurais | pu | me | prévenir !',
          'You | would have | been able | me | to warn!',
          'You could have told me!',
        ),
        say(
          'Je | ne | supporte | plus | ce | bruit.',
          'I | not | stand | no more | this | noise.',
          'I can’t stand that noise any more.',
        ),
        watch(`*Supporter* is to bear, not to support. But for a soccer team it is just what the English word means: *supporter une équipe*. In both
          cases you suffer.`),
        words(`une équipe = a team`),
        say(
          'Il ne manquait plus que | ça !',
          'It not lacked no more than | that!',
          'That was all we needed!',
        ),
        say('Tu | te | moques | de | moi ?', 'You | yourself | mock | of | me?', 'Are you kidding me?'),
        why(`*Il ne manquait plus que ça*: only that was still missing. So now the disaster is complete. A list of troubles, and you tick off
          the last one.`),
        say(
          'Arrête | de | crier, | calme-toi !',
          'Stop | of | to shout, | calm yourself!',
          'Stop shouting, calm down!',
        ),
        words(`calme-toi = calm down`),
        text(
          `French people grumble with pleasure, and it is rarely the end of a friendship. It is often the start of a talk.`,
        ),
        remember(`*Ça suffit* is short and has two hard beats. You can hear the foot come down.`),
      ],
    },
    {
      id: 'well-you-see',
      title: 'Well, how shall I put it',
      about: 'Win time, and hesitate like a native',
      parts: [
        text(`Nobody speaks without stopping. The trick is to stop in French. These win you two seconds, and nobody notices that you are
          looking for a word.`),
        words(`
          comment dire = how shall I put it
          disons que = let’s say that
          tu vois = you see
          enfin = well, I mean
          à la limite = at a pinch, if need be
          je n’arrive pas à me décider = I can’t make up my mind
          se décider = to make up one’s mind
          j’hésite entre = I can’t decide between
          si tu préfères = if you like
          c’est-à-dire que = the thing is
          attends = wait, hang on
          comment ça s’appelle = what’s it called`),
        say(
          'C’ | est | un peu… | comment dire… | original.',
          'This | is | a little… | how to say… | original.',
          'It’s a bit… how shall I put it… unusual.',
        ),
        words(`original = original, unusual`),
        apart(
          'Disons que | ce | n’ | était | pas | mon | meilleur | jour.',
          'Let’s say that | this | not | was | not | my | best | day.',
          'Let’s say it wasn’t my best day.',
        ),
        say(
          'J’ | hésite | entre | le | poisson | et | le | poulet.',
          'I | hesitate | between | the | fish | and | the | chicken.',
          'I can’t decide between the fish and the chicken.',
        ),
        why(
          `Silence makes people finish your sentence for you. A *comment dire* holds your place, as a bag holds a seat.`,
        ),
        text(`When somebody starts an answer with *c’est-à-dire que*, get ready. What follows is an excuse.`),
        say(
          'Tu | viens ? | C’est-à-dire que… | j’ | ai | un | rendez-vous.',
          'You | come? | That is to say that… | I | have | an | appointment.',
          'Are you coming? Well, the thing is, I have an appointment.',
        ),
        watch(
          `*Enfin* is “at last” in a story. In talk it mostly takes back what was just said: *il est riche, enfin, il a une belle voiture*.`,
        ),
        remember(
          `The best word when you don’t have the word: *comment ça s’appelle*. Ask it aloud, and somebody will hand it to you.`,
        ),
      ],
    },
    {
      id: 'insisting',
      title: 'I really mean it',
      about: 'Put your weight on what matters',
      parts: [
        text(`English leans on a word with the voice. French keeps its even beat, so it needs other tools. It moves things, or it adds
          something.`),
        words(`
          ce qui compte = what counts
          justement = exactly, as it happens
          je tiens à = I insist on, I care about
          tenir à quelqu’un = to care about someone
          souligner = to underline, to stress
          il est hors de question que = it is out of the question that
          absolument = absolutely
          bel et bien = well and truly
          moi-même = myself
          lui-même = himself
          en personne = in person
          d’autant plus que = all the more so since
          je vous assure = I assure you`),
        apart(
          'Ce | qui | compte, | c’ | est | le | résultat.',
          'That | which | counts, | this | is | the | result.',
          'What counts is the result.',
        ),
        words(`un résultat = a result`),
        say(
          'Je | tiens | à | vous | remercier.',
          'I | hold | to | you | to thank.',
          'I really want to thank you.',
        ),
        say('Il | l’ | a | fait | lui-même.', 'He | it | has | done | himself.', 'He did it himself.'),
        say(
          'Il est hors de question que | tu | paies.',
          'It is out of question that | you | pay.',
          'There’s no way you’re paying.',
        ),
        words(`que tu paies = that you pay`),
        why(`Every French word group has its weight at the end. So the trick is to get the thing that matters to the end of a group. *Ce qui
          compte* ends one group, and *c’est le résultat* carries the blow.`),
        say(
          'Justement, | je | voulais | t’ | en | parler.',
          'Justly, | I | wanted | to you | of it | to speak.',
          'As a matter of fact, I wanted to talk to you about it.',
        ),
        watch(
          `*Je tiens à toi* is not “I hold you”. It is one step from love, and quieter: I care about you.`,
        ),
        words(`je tiens à toi = I care about you`),
        remember(`*Tenir à* is to hold on to. What you hold on to is what you would hate to lose.`),
      ],
    },
    {
      id: 'shades',
      title: 'More or less, in a way',
      about: 'Say it a little less, or a little more exactly',
      parts: [
        text(
          `Much of B2 is this: to stop painting in black and white. These words turn a claim down by a shade, and make it truer.`,
        ),
        words(`
          en quelque sorte = in a way
          plus ou moins = more or less
          à peu près = roughly
          dans une certaine mesure = to a certain extent
          en général = in general
          en principe = in principle, normally
          pour ainsi dire = so to speak
          légèrement = slightly
          à première vue = at first sight
          jusqu’à un certain point = up to a point
          une nuance = a shade
          on a tort de = it is wrong to
          ce n’est pas si simple = it isn’t that simple
          simple = simple`),
        say(
          'C’ | est | en quelque sorte | ma | deuxième | mère.',
          'This | is | in some sort | my | second | mother.',
          'She’s a second mother to me, in a way.',
        ),
        apart(
          'À première vue, | c’ | est | facile.',
          'At first sight, | this | is | easy.',
          'At first sight, it’s easy.',
        ),
        say(
          'En principe, | le | bus | passe | à | huit | heures.',
          'In principle, | the | bus | passes | at | eight | hours.',
          'The bus is supposed to come at eight.',
        ),
        why(`*En principe* should be solid, and it is the softest of all. It says how things are meant to be, and leaves room for how they are.
          So if someone tells you *en principe, oui*, have a plan B.`),
        say(
          'Tu | as | raison, | jusqu’à un certain point.',
          'You | have | reason, | until a certain point.',
          'You’re right, up to a point.',
        ),
        watch(
          `*Certain* in front is “a certain”, some. Behind, it is “sure”: *une chose certaine* is a thing that nobody doubts.`,
        ),
        words(`
          une certaine chose = a certain thing
          une chose certaine = a sure thing
          une chose = a thing`),
        remember(
          `*Nuance* comes from *nue*, an old word for a cloud. A shade is what a cloud does to a field.`,
        ),
      ],
    },
    {
      id: 'summing-up',
      title: 'In other words',
      about: 'Say in short what someone else said at length',
      parts: [
        text(`At B2 you can read an article and tell a friend what was in it, without its own sentences. For that you need verbs that say what an
          author is doing.`),
        words(`
          il s’agit d’un article sur = it is an article about
          le texte porte sur = the text deals with
          un texte = a text
          l’auteur = the author
          affirmer = to state
          soutenir que = to maintain that
          constater = to note, to find
          démontrer = to demonstrate
          remettre en question = to call into question
          en d’autres termes = in other words
          autrement dit = put differently
          résumer = to sum up
          en résumé = to sum up
          l’essentiel = the main thing`),
        say(
          'Le | texte | porte | sur | la | vie | en | ville.',
          'The | text | bears | on | the | life | in | town.',
          'The text is about city life.',
        ),
        apart(
          'L’ | auteur | soutient | que | les | villes | sont | trop | bruyantes.',
          'The | author | maintains | that | the | cities | are | too | noisy.',
          'The author maintains that cities are too noisy.',
        ),
        words(`il soutient = he maintains`),
        say(
          'Autrement dit, | il | faudrait | moins | de | voitures.',
          'Otherwise said, | it | would be necessary | less | of | cars.',
          'In other words, there should be fewer cars.',
        ),
        why(`*Dire* is only the sound of it. *Affirmer* is to plant a flag. *Constater* is to look and find it so. *Soutenir* is to hold a
          thing up while others push. With the right verb, you don’t need to add what you think of it.`),
        text(
          `A good summary answers three questions: what is it about, what does the author want, and what is it built on. Then stop.`,
        ),
        say(
          'En résumé, | l’ | essentiel | est | de | commencer.',
          'In summary, | the | essential | is | of | to begin.',
          'To sum up, the main thing is to begin.',
        ),
        watch(
          `*Résumer* is to sum up. “To resume” is *reprendre*. They look like twins and aren’t even cousins.`,
        ),
        words(`reprendre = to take up again, to resume`),
        remember(
          `*Autrement dit*: said otherwise. If you can do that with a sentence, you have understood it.`,
        ),
      ],
    },
    {
      id: 'let-me-finish',
      title: 'Let me finish',
      about: 'Hold your own in a discussion',
      parts: [
        words(`
          prendre la parole = to take the floor
          la parole = speech, the right to speak
          couper la parole = to interrupt
          laissez-moi finir = let me finish
          si je comprends bien = if I understand correctly
          vous voulez dire que = you mean that
          vouloir dire = to mean
          revenons à = let’s get back to
          admettons = let’s suppose, granted
          c’est un fait = it’s a fact
          là-dessus = on that
          je vous l’accorde = I grant you that
          changer de sujet = to change the subject
          un sujet = a subject`),
        text(
          `In a French discussion people interrupt. It is often a sign that they are awake. But you can hold on to your turn.`,
        ),
        say(
          'Laissez-moi | finir, | s’il vous plaît.',
          'Let me | to finish, | if it you pleases.',
          'Let me finish, please.',
        ),
        say(
          'Si je comprends bien, | vous | êtes | contre.',
          'If I understand well, | you | are | against.',
          'If I understand you correctly, you’re against it.',
        ),
        apart(
          'Je | vous | l’ | accorde, | mais | revenons | à | la | question.',
          'I | to you | it | grant, | but | let’s come back | to | the | question.',
          'I grant you that, but let’s get back to the question.',
        ),
        say(
          'Qu’est-ce que | ça | veut | dire ?',
          'What is it that | that | wants | to say?',
          'What does that mean?',
        ),
        why(`*Vouloir dire* is “to want to say”. A word, a look, a sentence: all of them want to tell you something, and that is what they
          mean.`),
        say(
          'Là-dessus, | je | ne | suis | pas | d’accord | avec | vous.',
          'There on top, | I | not | am | not | of accord | with | you.',
          'On that, I don’t agree with you.',
        ),
        watch(
          `*Couper la parole* is to cut somebody’s speech. In France it is a habit, in a job interview it is a mistake.`,
        ),
        remember(
          `*La parole* is passed around the table like bread. You take it, you give it, and sometimes somebody cuts it.`,
        ),
      ],
    },
    {
      id: 'false-friends',
      title: 'False friends',
      about: 'Words that lie to English speakers',
      parts: [
        text(`Half of English came from French, and that helps you every day. But some words moved on after the crossing. Learn these, because they
          lie with a straight face.`),
        words(`
          actuellement = at the moment = not “actually”
          éventuellement = possibly = not “eventually”
          assister à = to attend = not “to assist”
          une librairie = a bookstore = not a library
          une bibliothèque = a library
          une déception = a disappointment = not a deception
          sensible = sensitive = not “sensible”
          raisonnable = sensible
          une location = a rental = not a location
          la monnaie = change = not money
          une journée = a whole day = not a journey
          attendre = to wait = not “to attend”
          rester = to stay = not “to rest”
          un collège = a middle school = not a college`),
        apart(
          'Actuellement, | elle | habite | à | Paris.',
          'At the moment, | she | lives | at | Paris.',
          'She’s living in Paris at the moment.',
        ),
        say(
          'J’ | ai | assisté | à | leur | mariage.',
          'I | have | attended | at | their | wedding.',
          'I was at their wedding.',
        ),
        say(
          'Il | est | très | sensible, | ne | te | moque | pas | de | lui.',
          'He | is | very | sensitive, | not | yourself | mock | not | of | him.',
          'He’s very sensitive, don’t make fun of him.',
        ),
        say('Quelle | déception !', 'What a | disappointment!', 'What a disappointment!'),
        why(`These pairs had one meaning once. “Library” and *librairie* both come from the Latin for a book. In England it became the place to
          read them, in France the place to buy them. Nobody lied. They just stopped writing to each other.`),
        say(
          'On | pourrait | éventuellement | y | aller | demain.',
          'One | could | possibly | there | to go | tomorrow.',
          'We could perhaps go there tomorrow.',
        ),
        watch(
          `If *éventuellement* is in an answer, it isn’t a promise. It is only a door that hasn’t been closed.`,
        ),
        remember(
          `*Actuellement* is what is on now. It is the same word as *l’actualité*, and you have never mistaken that one for the truth.`,
        ),
      ],
    },
    {
      id: 'words-from-words',
      title: 'Words nobody taught you',
      about: 'Guess a word from its parts',
      parts: [
        text(`At this level you will meet new words every day. You can look each one up. Or you can take it apart first, and you will be right more
          often than you think.`),
        words(`
          refaire = to do again = from faire
          défaire = to undo = from faire
          croyable = believable = from croire
          incroyable = unbelievable
          mécontent = displeased = from content
          lisible = readable = from lire
          illisible = unreadable
          une fillette = a little girl = from fille
          un vendeur = a salesman = from vendre
          un pommier = an apple tree = from pomme
          jaune = yellow
          jaunir = to turn yellow`),
        text(`In front, re- is again, dé- undoes, in- and mé- say no. Behind, -able is what can be done, -eur who does it, -ier the tree or the
          trade, -ette something small.`),
        apart(
          'Son | écriture | est | illisible.',
          'His | writing | is | unreadable.',
          'His handwriting is illegible.',
        ),
        words(`une écriture = handwriting, writing`),
        say(
          'C’ | est | incroyable, | mais | vrai.',
          'This | is | unbelievable, | but | true.',
          'It’s unbelievable but true.',
        ),
        why(`The hat on a vowel is a grave. An s lies under it, and English often still has it: *hôpital* hospital, *forêt* forest, *île* isle,
          *bête* beast, *fête* feast. Put the s back, and the word comes back to life.`),
        words(`
          une île = an island
          la hâte = haste
          un hôte = a host, a guest`),
        text(
          `An é at the start can hide one too: *étudiant* student, *école* school, *état* state, *épice* spice.`,
        ),
        words(`
          un état = a state
          une épice = a spice
          étranger = foreign, strange`),
        say(
          'Cette | île | est | pleine | d’ | épices.',
          'This | island | is | full | of | spices.',
          'This island is full of spices.',
        ),
        words(`
          plein = full
          pleine = full, of a she`),
        watch(`*Un hôte* is the one who invites and the one who is invited. Both sit at the same table, and French didn’t see why it should need
          two words.`),
        remember(
          `Take off the front, take off the end, give the hat its s. What is left, you probably know.`,
        ),
      ],
    },
    {
      id: 'story-toujours',
      title: 'Story: The word that stayed',
      about: 'The last story, with almost everything in it',
      parts: [
        text(`For the last one, back to Grandma’s kitchen. All the pasts are in it, a dream, a wish, a regret and a “would have”. You have met every
          one of them.`),
        words(`
          un tiroir = a drawer
          ranger = to tidy up
          une feuille = a leaf, a sheet of paper
          jauni = yellowed
          jaunie = yellowed, of a she
          amoureux = in love
          plier = to fold
          plié = folded
          pliée = folded, of a she
          le facteur = the mailman`),
        ...story(
          say(
            'Un | dimanche, | Nina | aidait | Mamie | à | ranger | la | cuisine.',
            'One | Sunday, | Nina | helped | Grandma | to | to tidy up | the | kitchen.',
            'One Sunday, Nina was helping Grandma tidy up the kitchen.',
          ),
          say(
            'Au fond d’ | un | tiroir, | elle | a | trouvé | une | feuille | jaunie, | pliée | en | quatre.',
            'At the bottom of | a | drawer, | she | has | found | a | sheet | yellowed, | folded | in | four.',
            'At the bottom of a drawer, she found a yellowed sheet of paper, folded in four.',
          ),
          say(
            'Il | n’ | y | avait | qu’ | un | seul | mot : | « Toujours ».',
            'It | not | there | had | but | one | only | word: | “Always.”',
            'There was only one word on it: “Always.”',
          ),
          say(
            '« Qui | est-ce qui | t’ | a | écrit | ça ? », | a | demandé | Nina.',
            '“Who | is it who | to you | has | written | that?” | has | asked | Nina.',
            '“Who wrote you that?” asked Nina.',
          ),
          say(
            '« Un | garçon | dont | j’ | étais | amoureuse, | a | dit | Mamie. | J’ | avais | vingt | ans. »',
            '“A | boy | of whom | I | was | in love, | has | said | Grandma. | I | had | twenty | years.”',
            '“A boy I was in love with,” said Grandma. “I was twenty.”',
          ),
          say(
            '« Avant qu’ | il | parte | en | mer, | je | lui | avais | demandé | s’ | il | m’ | aimerait | encore | à | son | retour. »',
            '“Before that | he | leave | in | sea, | I | to him | had | asked | if | he | me | would love | still | at | his | return.”',
            '“Before he went to sea, I had asked him if he would still love me when he came back.”',
          ),
          say(
            '« Si | le | facteur | avait | été | plus | rapide, | je | l’ | aurais | attendu. »',
            '“If | the | mailman | had | been | more | quick, | I | him | would have | waited for.”',
            '“If the mailman had been quicker, I would have waited for him.”',
          ),
          say(
            '« Mais | la | lettre | est | arrivée | deux | ans | trop | tard, | et | j’ | étais | déjà | mariée. »',
            '“But | the | letter | is | arrived | two | years | too | late, | and | I | was | already | married.”',
            '“But the letter arrived two years too late, and I was already married.”',
          ),
          say(
            '« Tu | regrettes | de | ne | pas | avoir | attendu ? »',
            '“You | regret | of | not | not | to have | waited?”',
            '“Are you sorry you didn’t wait?”',
          ),
          say(
            'Mamie | a | regardé | par | la | fenêtre, | où | quelqu’un | arrosait | des | tomates.',
            'Grandma | has | looked | through | the | window, | where | someone | watered | some | tomatoes.',
            'Grandma looked out of the window, where somebody was watering tomatoes.',
          ),
          say(
            '« Pas du tout. | C’ | est | le | facteur | que | j’ | ai | épousé. »',
            '“Not at all. | This | is | the | mailman | that | I | have | married.”',
            '“Not at all. It was the mailman I married.”',
          ),
        ),
        words(`
          au fond de = at the bottom of, at the back of
          amoureuse = in love, a she
          amoureuse de = in love with
          un retour = a return
          qu’il parte = that he leaves
          rapide = fast
          il m’aimerait = he would love me
          épouser = to marry someone
          épousé = married
          il arrosait = he was watering
          qui est-ce qui = who, as the one who does it`),
        why(`Look at *c’est le facteur que j’ai épousé*. French puts him in the light with *c’est … que*, and keeps him for the very end. Told in
          another order, there would be no joke.`),
        text(`That was the last lesson. With this the grammar of B2 is behind you: you can read a novel, follow the news, argue, joke and say
          what you regret. What is left no course can give you, because it isn’t rules. It is words, and hours. So read what you love, listen
          to people who talk too fast, and say things wrong until you say them right.`),
        remember(
          `*Toujours* is *tous les jours*, grown together: all the days. That is also how one learns a language.`,
        ),
      ],
    },
  ],
};
