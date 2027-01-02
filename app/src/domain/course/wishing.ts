/** Unit 11: would, should and if, reasons, opinions, and how you feel. */

import { apart, remember, say, story, text, watch, why, words, type Unit } from './build';

export const wishing: Unit = {
  title: 'Would, should and because',
  about: 'Wishes, advice, reasons and opinions',
  lessons: [
    {
      id: 'would',
      title: 'I would like',
      about: 'One shape for would, could and should',
      parts: [
        text(`You have said *je voudrais* since the unit on asking. Here is how it is made, and then you can do it
          with every verb. Take the stem of the future, and give it the endings of *était*.`),
        words(`
          je voudrais = I would like
          tu voudrais = you would like
          il voudrait = he would like
          nous voudrions = we would like
          vous voudriez = you would like
          ils voudraient = they would like`),
        why(`“Would” is the past of “will”. French builds it the same way: half future, half past. It is a future
          seen from a step back, so it sounds less sure, and more polite.`),
        words(`
          j’aimerais = I would like, I would love
          je pourrais = I could
          tu pourrais = you could
          je devrais = I should
          tu devrais = you should
          ce serait = that would be
          j’irais = I would go`),
        apart('Tu | pourrais | m’ | aider ?', 'You | could | me | to help?', 'Could you help me?'),
        words(`aider = to help`),
        apart('Tu | devrais | dormir.', 'You | should | to sleep.', 'You should sleep.'),
        why(`“Should” has no verb of its own in French. It is *devoir*, must, in this softer shape: you would have
          to.`),
        say(
          'J’ | aimerais | habiter | en | France.',
          'I | would like | to live | in | France.',
          'I’d like to live in France.',
        ),
        say('Ce | serait | bien.', 'That | would be | well.', 'That would be nice.'),
        watch(`*Je parlerai* is I will, *je parlerais* is I would. Many people say them the same. The rest of the
          sentence tells you which it is.`),
        remember(`The r is the future, and the -ais is the past. Between the two lies what would be.`),
      ],
    },
    {
      id: 'have-to',
      title: 'It is necessary',
      about: 'Il faut, and giving advice',
      parts: [
        text(`The French say what has to be done without saying who. *Il faut* is “it is necessary”, and it only
          has this one shape.`),
        apart('Il | faut | manger.', 'It | is necessary | to eat.', 'You have to eat. Or: we have to eat.'),
        words(`
          il faut = it is necessary, you have to
          il ne faut pas = you must not
          il faudrait = one ought to
          avoir besoin de = to need = to have need of
          j’ai besoin de = I need
          avoir envie de = to feel like
          j’ai envie de = I feel like`),
        say(
          'Il | faut | partir | maintenant.',
          'It | is necessary | to leave | now.',
          'We have to leave now.',
        ),
        words(`maintenant = now = while holding it in your hand`),
        watch(`*Il ne faut pas* isn’t “you don’t have to”. It is “you must not”. For “you don’t have to”, say *tu n’es
          pas obligé*.`),
        words(`obligé = obliged, forced`),
        text(`It also works with a thing: what is needed.`),
        say(
          'Il | faut | deux | œufs | et | du | lait.',
          'It | is necessary | two | eggs | and | some | milk.',
          'You need two eggs and some milk.',
        ),
        text(`For what you yourself need or feel like, French has hunger’s old friend, to have.`),
        apart('J’ | ai | besoin | de | dormir.', 'I | have | need | of | to sleep.', 'I need to sleep.'),
        say(
          'J’ | ai | envie | d’ | un | café.',
          'I | have | desire | of | a | coffee.',
          'I feel like a coffee.',
        ),
        why(`*Falloir* and “to fail” come from one Latin word. What is failing is missing, and what is missing is
          needed. So *il faut du lait* was once: milk is missing.`),
        remember(`*Maintenant* is *main* and *tenant*: hand and holding. Now is what you hold in your hand.`),
      ],
    },
    {
      id: 'if',
      title: 'If it rains',
      about: 'Say what you will do if',
      parts: [
        text(`“If” is *si*. Before *il* and *ils*, and only there, it loses its vowel.`),
        words(`
          si = if
          s’il = if he, if it
          si tu veux = if you want
          s’il pleut = if it rains
          sinon = otherwise = if not
          quand même = anyway, all the same`),
        apart(
          'S’ | il | pleut, | je | reste | à | la | maison.',
          'If | it | rains, | I | stay | at | the | house.',
          'If it rains, I’m staying home.',
        ),
        words(`
          je reste = I stay
          à la maison = at home`),
        text(
          `The *si* part is in the present. The other part can be in the present, the future, or a command.`,
        ),
        say(
          'Si | tu | as | le | temps, | on | ira | au | cinéma.',
          'If | you | have | the | time, | one | will go | to the | cinema.',
          'If you have time, we’ll go to the movies.',
        ),
        words(`on ira = we will go`),
        say(
          'Si | tu | as | froid, | prends | mon | manteau.',
          'If | you | have | cold, | take | my | coat.',
          'If you’re cold, take my coat.',
        ),
        why(`English does exactly this: “if it rains”, and not “if it will rain”. After *si* there is never a
          future and never a “would”. French children learn it as a rhyme: *les si n’aiment pas les -rais*.`),
        text(`With *était* in the first part and “would” in the second, you are dreaming. You will use this a lot
          later on. For now, know it when you hear it.`),
        apart(
          'Si | j’ | étais | riche, | j’ | achèterais | un | bateau.',
          'If | I | was | rich, | I | would buy | a | boat.',
          'If I were rich, I would buy a boat.',
        ),
        words(`
          riche = rich
          j’achèterais = I would buy`),
        watch(`*Quand* is not *si*. *Quand il arrivera*, when he comes, is sure. And there French does use the
          future: when he will come.`),
        words(`il arrivera = he will arrive`),
        remember(`*S’il vous plaît* is an “if” too: if it pleases you. You have been saying *si* since your first
          coffee.`),
      ],
    },
    {
      id: 'because-and-so',
      title: 'Because, so, but, to',
      about: 'Join your thoughts together',
      parts: [
        text(`With these, short sentences grow into a thought. Here are the reasons.`),
        words(`
          parce que = because
          à cause de = because of = at the cause of
          grâce à = thanks to
          comme = since, as
          car = for, because = mostly in writing`),
        apart(
          'À cause | de | la | pluie, | je | suis | en retard.',
          'At cause | of | the | rain, | I | am | in lateness.',
          'Because of the rain, I’m late.',
        ),
        why(`*Parce que* needs a whole sentence behind it, with a verb. *À cause de* needs only a thing. English makes
          the same cut: because it rains, because of the rain.`),
        text(`What comes out of it:`),
        words(`
          donc = so, therefore
          alors = so, then
          c’est pour ça que = that’s why
          du coup = so, as a result = all day long in talk`),
        say(
          'Je | suis | malade, | donc | je | reste | au | lit.',
          'I | am | sick, | so | I | stay | in the | bed.',
          'I’m sick, so I’m staying in bed.',
        ),
        words(`malade = sick`),
        text(`What goes against it:`),
        words(`
          mais = but
          pourtant = and yet
          par contre = on the other hand
          même si = even if`),
        say(
          'Il | pleut, | et | pourtant | il | fait | chaud.',
          'It | rains, | and | yet | it | makes | hot.',
          'It’s raining, and yet it’s warm.',
        ),
        text(`And what you do it for. *Pour* with a plain verb is “in order to”.`),
        apart(
          'J’ | apprends | le | français | pour | parler | avec | mes | amis.',
          'I | learn | the | French | for | to speak | with | my | friends.',
          'I’m learning French to talk with my friends.',
        ),
        words(`
          j’apprends = I learn
          pour parler = in order to speak`),
        watch(
          `In English “to” does this alone: I came to see you. French needs the *pour* to say what it is for.`,
        ),
        remember(`*Grâce à* is for good things: by the grace of. For bad things it is *à cause de*.`),
      ],
    },
    {
      id: 'opinions',
      title: 'I think, I find, I agree',
      about: 'Say what you think, and what you feel',
      parts: [
        text(`Three verbs for an opinion. After each comes *que*, which can’t be left out.`),
        words(`
          je pense que = I think that
          je crois que = I believe that
          je trouve que = I find that
          à mon avis = in my opinion
          j’espère que = I hope that`),
        apart(
          'Je | trouve | que | c’ | est | trop | cher.',
          'I | find | that | this | is | too | dear.',
          'I think it’s too expensive.',
        ),
        why(`*Je pense* is from the head. *Je trouve* is from what you have seen or tasted yourself: you went there,
          and that is what you found.`),
        words(`
          je suis d’accord = I agree
          tu as raison = you’re right
          tu as tort = you’re wrong
          ça dépend = it depends
          bien sûr = of course
          je suis sûr = I’m sure`),
        say(
          'Je | ne | suis | pas | d’accord | avec | toi.',
          'I | not | am | not | of accord | with | you.',
          'I don’t agree with you.',
        ),
        text(`And how you feel about it:`),
        words(`
          je suis content = I’m pleased
          je suis désolé = I’m sorry
          je suis en colère = I’m angry = in anger
          ça m’intéresse = that interests me
          ça m’énerve = that gets on my nerves
          ça m’est égal = I don’t mind = it is equal to me`),
        say(
          'Ça | m’ | est | égal, | choisis !',
          'That | to me | is | equal, | choose!',
          'I don’t mind, you choose!',
        ),
        words(`choisis ! = choose!`),
        watch(`*Je suis d’accord* has *être*, and right and wrong have *avoir*. You have reason, and you are of
          accord.`),
        remember(`*D’accord*: our strings are tuned alike. A chord and an accord both sound good together.`),
      ],
    },
    {
      id: 'it-hurts',
      title: 'Where does it hurt?',
      about: 'The body, and what to say at the doctor’s',
      parts: [
        text(`Pain is something you have, and it sits at a place. So it is to have bad, at the head.`),
        words(`
          la tête = the head
          le ventre = the belly
          le dos = the back
          la gorge = the throat
          la main = the hand
          le bras = the arm
          la jambe = the leg
          le pied = the foot
          les dents = the teeth
          le cœur = the heart`),
        apart('J’ | ai | mal | à | la | tête.', 'I | have | bad | at | the | head.', 'I have a headache.'),
        say('Elle | a | mal | au | dos.', 'She | has | bad | at the | back.', 'Her back hurts.'),
        why(`It is *la tête*, the head, and not “my head”. You are the one who has the pain, so everyone knows whose
          head it is. It works like the blue eyes.`),
        words(`
          un rhume = a cold
          la fièvre = the fever
          tousser = to cough
          un médicament = a medicine
          une pharmacie = a pharmacy
          une ordonnance = a prescription
          un rendez-vous = an appointment, a date`),
        say(
          'Je | tousse | depuis | trois | jours.',
          'I | cough | since | three | days.',
          'I’ve been coughing for three days.',
        ),
        say(
          'Je | voudrais | prendre | rendez-vous.',
          'I | would like | to take | appointment.',
          'I’d like to make an appointment.',
        ),
        words(`
          je tousse = I cough
          aïe ! = ouch!
          se sentir = to feel
          je me sens bien = I feel well
          se casser = to break
          je me suis cassé le bras = I broke my arm`),
        watch(`*Je suis malade* is I’m sick. *J’ai mal* is it hurts. And *je suis mal* isn’t what you want to
          say.`),
        remember(`*Rendez-vous*: bring yourselves there. It is an order that became an appointment.`),
      ],
    },
    {
      id: 'story-plan',
      title: 'Story: A plan for Saturday',
      about: 'If, would, because and so, between two friends',
      parts: [
        text(`Nina has a wish and Léo has an idea. Listen for every *si*, and for what follows it.`),
        words(`
          la mer = the sea
          la plage = the beach
          la voiture est en panne = the car has broken down
          proposer = to suggest
          une idée = an idea
          chez nous = at our place`),
        ...story(
          say(
            '« Samedi, | j’ | aimerais | aller | à | la | mer », | dit | Nina.',
            '“Saturday, | I | would like | to go | to | the | sea,” | says | Nina.',
            '“On Saturday I’d like to go to the sea,” says Nina.',
          ),
          say(
            '« Bonne | idée ! | On | pourrait | prendre | ma | voiture », | répond | Léo.',
            '“Good | idea! | One | could | to take | my | car,” | answers | Léo.',
            '“Good idea! We could take my car,” Léo answers.',
          ),
          say(
            '« Mais | ta | voiture | est | en panne | depuis | un | mois ! »',
            '“But | your | car | is | in breakdown | since | a | month!”',
            '“But your car has been broken down for a month!”',
          ),
          say(
            '« C’ | est | vrai. | Alors | il | faut | prendre | le | train. »',
            '“This | is | true. | So | it | is necessary | to take | the | train.”',
            '“That’s true. Then we have to take the train.”',
          ),
          say(
            '« S’ | il | fait | beau, | on | mangera | sur | la | plage. »',
            '“If | it | makes | beautiful, | one | will eat | on | the | beach.”',
            '“If the weather is nice, we’ll eat on the beach.”',
          ),
          say('« Et | s’ | il | pleut ? »', '“And | if | it | rains?”', '“And if it rains?”'),
          say(
            '« S’ | il | pleut, | on | ira | quand même. »',
            '“If | it | rains, | one | will go | all the same.”',
            '“If it rains, we’ll go anyway.”',
          ),
          say(
            'Samedi | matin, | Léo | a | téléphoné.',
            'Saturday | morning, | Léo | has | phoned.',
            'On Saturday morning, Léo called.',
          ),
          say(
            '« Je | suis | désolé, | je | suis | malade. | J’ | ai | mal | à | la | gorge. »',
            '“I | am | sorry, | I | am | sick. | I | have | bad | at | the | throat.”',
            '“I’m sorry, I’m sick. I have a sore throat.”',
          ),
          say(
            'Donc | Nina | est | allée | chez | lui | avec | du | thé, | du | pain | et | du | poisson.',
            'So | Nina | is | gone | to the place of | him | with | some | tea, | some | bread | and | some | fish.',
            'So Nina went to his place with tea, bread and fish.',
          ),
          say(
            '« Si | tu | ne | peux | pas | aller | à | la | mer, | la | mer | vient | chez | toi ! »',
            '“If | you | not | can | not | to go | to | the | sea, | the | sea | comes | to the place of | you!”',
            '“If you can’t go to the sea, the sea comes to you!”',
          ),
        ),
        words(`
          on pourrait = we could
          il répond = he answers`),
        remember(`*La mer* and *la mère* sound the same. The sea is the mother of everything that swims.`),
      ],
    },
  ],
};
