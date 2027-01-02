/** Unit 16: what would be, what would have been, good advice, and good guesses. */

import { apart, remember, say, story, text, watch, why, words, type Unit } from './build';

export const supposing: Unit = {
  title: 'If, should have and maybe',
  about: 'Dreams, regrets, advice and guesses',
  lessons: [
    {
      id: 'if-i-were',
      title: 'If I had the time',
      about: 'Dream about what isn’t so',
      parts: [
        text(`You saw this one from afar: *si j’étais riche*. Now it is yours. After *si* comes the past with *était*. In the
          other half comes the “would”.`),
        apart(
          'Si | j’ | avais | le | temps, | je | viendrais.',
          'If | I | had | the | time, | I | would come.',
          'If I had time, I would come.',
        ),
        words(`
          je viendrais = I would come
          tu viendrais = you would come
          je ferais = I would do
          tu ferais = you would do
          j’aurais = I would have
          je serais = I would be
          il serait = he would be
          je partirais = I would leave
          on irait = we would go`),
        why(`English does exactly the same. “If I had time” isn’t about the past. The step back in time is a step back from what
          is real. Both languages use “long ago” to say “not so”.`),
        say(
          'Qu’ | est-ce que | tu | ferais | à | ma | place ?',
          'What | is it that | you | would do | at | my | place?',
          'What would you do in my place?',
        ),
        say(
          'Si | j’ | étais | toi, | je | partirais.',
          'If | I | was | you, | I | would leave.',
          'If I were you, I would leave.',
        ),
        text(`Leave out the second half, and it becomes a friendly idea: how about…?`),
        apart(
          'Si | on | allait | au | cinéma ?',
          'If | one | went | to the | cinema?',
          'How about going to the movies?',
        ),
        words(`on allait = we went, we were going`),
        watch(`Never put the “would” behind *si*. English has “if you would”, French doesn’t: *si tu voulais*, and not *si tu
          voudrais*.`),
        words(`si tu voulais = if you wanted`),
        remember(
          `*Si* and *-rais* don’t sit at the same table. One takes the past, the other takes the dream.`,
        ),
      ],
    },
    {
      id: 'should-have',
      title: 'I should have',
      about: 'Look back at what didn’t happen',
      parts: [
        text(`“I would have eaten” is *j’aurais mangé*. Take the past you know, and put the *avoir* or *être* into the shape for
          “would”.`),
        words(`
          j’aurais mangé = I would have eaten
          je serais venu = I would have come
          il aurait aimé = he would have liked
          elle serait restée = she would have stayed`),
        text(`With must, can and want it gets useful. These are the sentences people sigh.`),
        words(`
          dû = had to, been obliged to
          j’aurais dû = I should have
          tu aurais dû = you should have
          j’aurais pu = I could have
          tu aurais pu = you could have
          j’aurais voulu = I would have liked to`),
        apart(
          'J’ | aurais | dû | t’ | écouter.',
          'I | would have | had to | you | to listen to.',
          'I should have listened to you.',
        ),
        apart(
          'Tu | aurais | pu | me | le | dire !',
          'You | would have | been able | to me | it | to say!',
          'You could have told me!',
        ),
        why(`English has to bend here: “I should have listened”. “Should” can’t take a past, so the past goes to “listened”. In
          French, *devoir* is a normal verb. It takes the past itself, and the next verb stays plain.`),
        say(
          'J’ | aurais | voulu | être | médecin.',
          'I | would have | wanted | to be | doctor.',
          'I would have liked to be a doctor.',
        ),
        say(
          'On | n’ | aurait | pas | dû | venir.',
          'One | not | would have | not | had to | to come.',
          'We shouldn’t have come.',
        ),
        words(`on aurait dû = we should have`),
        watch(`*J’ai dû partir* really happened: I had to leave. *J’aurais dû partir* didn’t: I should have left. One letter group,
          -rais, changes everything.`),
        words(`j’ai dû partir = I had to leave`),
        remember(`*Dû* has a little roof so that it isn’t mixed up with *du*. What is due is *dû*.`),
      ],
    },
    {
      id: 'if-i-had-known',
      title: 'If I had known',
      about: 'The three steps of if',
      parts: [
        text(`The last step is for what can’t be changed any more. After *si* comes “had”. In the other half comes “would
          have”.`),
        apart(
          'Si | j’ | avais | su, | je | serais | resté | au | lit.',
          'If | I | had | known, | I | would be | stayed | in the | bed.',
          'If I had known, I would have stayed in bed.',
        ),
        words(`
          si j’avais su = if I had known
          je serais resté = I would have stayed
          tu serais venu = you would have come
          on serait allés = we would have gone`),
        text(`Now you have all three. Hear how each one moves a step further away.`),
        say(
          'S’ | il | fait | beau, | on | ira | à | la | plage.',
          'If | it | makes | beautiful, | one | will go | to | the | beach.',
          'If the weather is nice, we’ll go to the beach.',
        ),
        say(
          'S’ | il | faisait | beau, | on | irait | à | la | plage.',
          'If | it | made | beautiful, | one | would go | to | the | beach.',
          'If the weather were nice, we would go to the beach.',
        ),
        say(
          'S’ | il | avait | fait | beau, | on | serait | allés | à | la | plage.',
          'If | it | had | made | beautiful, | one | would be | gone | to | the | beach.',
          'If the weather had been nice, we would have gone to the beach.',
        ),
        why(`The first may well happen. The second isn’t so today. The third is lost for good. Each time both halves take one step
          back together, like two people on a ladder.`),
        text(
          `The halves can change places, and they can mix: if that had happened then, this would be so now.`,
        ),
        say(
          'Si | tu | m’ | avais | écouté, | on | serait | déjà | là.',
          'If | you | me | had | listened to, | one | would be | already | there.',
          'If you had listened to me, we would be there by now.',
        ),
        words(`écouté = listened to`),
        watch(`*Si j’aurais su* is a famous mistake. A well-known French film even plays with it, because children say it. After *si*
          it is *avais*.`),
        remember(`*Si j’avais su*: the sigh of everyone who got up too early.`),
      ],
    },
    {
      id: 'advice',
      title: 'You’d better',
      about: 'Good advice, from soft to firm',
      parts: [
        text(`You know *tu devrais*. Here are its neighbors, from a soft push to a firm one.`),
        words(`
          à ta place = in your place, if I were you
          conseiller = to advise
          je te conseille de = I advise you to
          tu pourrais = you could
          tu ferais mieux de = you’d better
          il vaut mieux = it’s better to
          ça vaut la peine = it’s worth it
          tu n’as qu’à = all you have to do is
          surtout = above all`),
        say(
          'À | ta | place, | je | ne | dirais | rien.',
          'At | your | place, | I | not | would say | nothing.',
          'If I were you, I wouldn’t say anything.',
        ),
        words(`je dirais = I would say`),
        apart(
          'Tu | ferais | mieux | de | dormir.',
          'You | would do | better | of | to sleep.',
          'You’d better get some sleep.',
        ),
        apart('Il | vaut | mieux | attendre.', 'It | is worth | better | to wait.', 'It’s better to wait.'),
        why(`*Valoir* is to be worth. *Il vaut mieux attendre*: waiting is worth more. English has the same old idea in “worth
          while”.`),
        words(`
          valoir = to be worth
          la peine = the trouble, the sorrow`),
        say(
          'Ce | musée | est | petit, | mais | ça | vaut | la | peine.',
          'This | museum | is | small, | but | that | is worth | the | trouble.',
          'This museum is small, but it’s worth it.',
        ),
        say(
          'Surtout, | ne | dis | rien | à | ta | mère !',
          'Above all, | not | say | nothing | to | your | mother!',
          'Whatever you do, don’t tell your mother!',
        ),
        say(
          'Je | te | conseille | de | prendre | un | manteau.',
          'I | to you | advise | of | to take | a | coat.',
          'I’d take a coat if I were you.',
        ),
        watch(
          `*Tu n’as qu’à partir* is “just leave, then”. Said in the wrong tone, it is not friendly at all.`,
        ),
        remember(`*Ça vaut la peine*: the trouble has a price, and this is worth it.`),
      ],
    },
    {
      id: 'probably',
      title: 'He must be asleep',
      about: 'How sure are you?',
      parts: [
        text(`A lot of what we say is a guess. French has small words for it, and one of them is a trap.`),
        words(`
          sûrement = surely, most likely
          sans doute = probably
          sans aucun doute = without any doubt
          probablement = probably
          peut-être = maybe
          peut-être que = maybe
          ça se peut = could be`),
        watch(`*Sans doute* looks like “without doubt”. It was that once. People used it so often for what they only hoped that now
          it means “probably”. If you are really sure, say *sans aucun doute*.`),
        text(`The verb *devoir* guesses too, exactly like “must”.`),
        apart('Il | doit | être | malade.', 'He | must | to be | sick.', 'He must be sick.'),
        apart('Elle | a | dû | oublier.', 'She | has | had to | to forget.', 'She must have forgotten.'),
        why(`If something has to be so, because all the signs say so, you don’t need to see it. “Must” went the same way in
          English: first an order, then a conclusion.`),
        words(`
          sembler = to seem
          il semble = it seems
          avoir l’air de = to look as if
          au moins = at least
          environ = about, roughly`),
        say(
          'On | dirait | qu’ | il | va | pleuvoir.',
          'One | would say | that | it | goes | to rain.',
          'It looks as if it’s going to rain.',
        ),
        words(`pleuvoir = to rain`),
        say(
          'Peut-être qu’ | elle | dort | encore.',
          'Maybe that | she | sleeps | still.',
          'Maybe she’s still asleep.',
        ),
        say(
          'Il y avait | environ | cent | personnes.',
          'There was | about | hundred | persons.',
          'There were about a hundred people.',
        ),
        remember(`*Peut-être* is “can be”. English says “maybe”, may be. The same two bricks again.`),
      ],
    },
    {
      id: 'story-ticket',
      title: 'Story: If we won',
      about: 'A dream, and then a regret',
      parts: [
        text(
          `In the first half they dream. In the second it is too late. Listen to the verbs walk from one to the other.`,
        ),
        words(`
          gagner = to win
          on gagnait = we won, we were winning
          le monde entier = the whole world
          apprendre à = to learn to
          j’apprendrais = I would learn
          il resterait = he would stay
          il serait malade = he would be sick
          le journal = the newspaper
          un billet = a ticket
          pâle = pale
          se séparer = to split up`),
        ...story(
          say(
            '« Si | on | gagnait | un | million, | qu’ | est-ce que | tu | ferais ? » | demande | Léo.',
            '“If | one | won | a | million, | what | is it that | you | would do?” | asks | Léo.',
            '“If we won a million, what would you do?” asks Léo.',
          ),
          say(
            '« Je | ferais | le | tour | du | monde, | répond | Nina. | Et | toi ? »',
            '“I | would do | the | tour | of the | world, | answers | Nina. | And | you?”',
            '“I’d travel around the world,” answers Nina. “And you?”',
          ),
          say(
            '« J’ | achèterais | un | grand | bateau, | et | tu | viendrais | avec | moi. »',
            '“I | would buy | a | big | boat, | and | you | would come | with | me.”',
            '“I’d buy a big boat, and you’d come with me.”',
          ),
          say(
            '« Mais | tu | as | peur | de | l’ | eau ! » | « J’ | apprendrais | à | nager. »',
            '“But | you | have | fear | of | the | water!” | “I | would learn | to | to swim.”',
            '“But you’re afraid of water!” “I’d learn to swim.”',
          ),
          say(
            '« Et | Minuit ? | Il | serait | malade | sur | un | bateau. »',
            '“And | Midnight? | He | would be | sick | on | a | boat.”',
            '“And Midnight? He’d get sick on a boat.”',
          ),
          say(
            '« Alors | il | resterait | chez | ta | mère. » | « Jamais ! »',
            '“Then | he | would stay | at the place of | your | mother.” | “Never!”',
            '“Then he’d stay at your mother’s.” “Never!”',
          ),
          say(
            'Ils | ne | se | sont | pas | parlé | pendant | une | heure.',
            'They | not | to each other | are | not | spoken | during | an | hour.',
            'They didn’t speak to each other for an hour.',
          ),
          say(
            'Le | soir, | Nina | a | lu | les | numéros | dans | le | journal.',
            'The | evening, | Nina | has | read | the | numbers | in | the | newspaper.',
            'In the evening, Nina read the numbers in the newspaper.',
          ),
          say(
            '« Léo ! | Ce sont | nos | numéros ! | Où | est | le | billet ? »',
            '“Léo! | These are | our | numbers! | Where | is | the | ticket?”',
            '“Léo! Those are our numbers! Where is the ticket?”',
          ),
          say(
            'Léo | est | devenu | tout | pâle. | « J’ | aurais | dû | l’ | acheter | hier… »',
            'Léo | is | become | all | pale. | “I | would have | had to | it | to buy | yesterday…”',
            'Léo turned very pale. “I should have bought it yesterday…”',
          ),
          say(
            'Nina | a | regardé | Minuit. | « C’ | est | mieux | comme | ça. »',
            'Nina | has | looked at | Midnight. | “This | is | better | like | that.”',
            'Nina looked at Midnight. “It’s better this way.”',
          ),
          say(
            '« Si | on | avait | gagné, | on | se | serait | séparés. »',
            '“If | one | had | won, | one | oneself | would be | separated.”',
            '“If we had won, we would have split up.”',
          ),
        ),
        words(`
          gagné = won, earned
          séparé = separated
          comme ça = like that, this way`),
        why(`*Ils ne se sont pas parlé* has no s on *parlé*, although they are two. You speak *to* each other, and a word that is “to
          someone” is never copied.`),
        remember(`*Si on avait gagné*: a lottery ticket is a dream you buy for a day. The boat costs extra.`),
      ],
    },
  ],
};
