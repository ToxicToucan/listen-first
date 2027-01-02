/** Unit 18: who it was done by, while doing what, and the verbs that bring another verb along. */

import { apart, remember, say, story, text, watch, why, words, type Unit } from './build';

export const doneBy: Unit = {
  title: 'Done, and how it was done',
  about: 'The passive, while doing, letting and having done',
  lessons: [
    {
      id: 'was-built',
      title: 'The house was built',
      about: 'The passive, made as in English',
      parts: [
        text(`Sometimes the one who did it doesn’t matter, or nobody knows. Then you start with the thing. French does it like English,
          with “to be” and the finished shape.`),
        apart(
          'La | maison | a | été | construite | en | un | an.',
          'The | house | has | been | built | in | one | year.',
          'The house was built in a year.',
        ),
        words(`
          construire = to build
          construit = built
          construite = built = of a she, the t speaks
          est fait = is made
          a été fait = was made
          sera fait = will be made
          par = by`),
        say(
          'Cette | chanson | a | été | écrite | par | ma | mère.',
          'This | song | has | been | written | by | my | mother.',
          'This song was written by my mother.',
        ),
        why(`The finished shape describes the thing, as “red” or “old” would. That is why it copies its group: *construit* for a
          bridge, *construite* for a house. The time sits only in the “to be”.`),
        words(`
          un pont = a bridge
          arrêter = to stop, to arrest
          un voleur = a thief
          la police = the police
          blessé = hurt, injured`),
        say(
          'Le | voleur | a | été | arrêté | par | la | police.',
          'The | thief | has | been | stopped | by | the | police.',
          'The thief was arrested by the police.',
        ),
        say(
          'Deux | personnes | ont | été | blessées.',
          'Two | persons | have | been | injured.',
          'Two people were injured.',
        ),
        watch(`Only what would stand directly behind the verb can move to the front. In “I was told”, somebody said it to me. That can’t
          become a French passive. The next lesson has the way around it.`),
        remember(`You will read it in the news and on old walls: *construit en*, built in.`),
      ],
    },
    {
      id: 'one-and-itself',
      title: 'Someone stole my bike',
      about: 'How French gets around the passive',
      parts: [
        text(
          `When people talk, they don’t like the passive much. The first way around it is *on*, which here means “someone”.`,
        ),
        apart(
          'On | m’ | a | volé | mon | vélo.',
          'One | to me | has | stolen | my | bike.',
          'My bike was stolen.',
        ),
        words(`
          voler = to steal, to fly
          volé = stolen
          un vélo = a bike
          on m’a dit = I was told
          on m’a demandé = I was asked`),
        say(
          'On | m’ | a | dit | que | c’ | était | fermé.',
          'One | to me | has | said | that | this | was | closed.',
          'I was told it was closed.',
        ),
        words(`fermé = closed`),
        text(`The second way is *se*. The thing seems to do it to itself.`),
        apart('Ça | ne | se | dit | pas.', 'That | not | itself | says | not.', 'You don’t say that.'),
        words(`
          ça se voit = you can tell = it sees itself
          ça se mange = you can eat it
          ça s’écrit comment ? = how do you spell it?
          ça se dit = people say it`),
        say(
          'Ce | fromage | se | mange | avec | du | pain.',
          'This | cheese | itself | eats | with | some | bread.',
          'This cheese is eaten with bread.',
        ),
        say(
          'Comment | ça | se | dit | en | français ?',
          'How | that | itself | says | in | French?',
          'How do you say that in French?',
        ),
        why(`A cheese can’t eat itself. But with *se* you leave the eater out, and what is left is how things are done. English has a few
          like this: the book sells well, the door opens.`),
        watch(
          `*Se* works for habits and rules. For one event with someone behind it, say *on*: *on a volé mon vélo*.`,
        ),
        remember(
          `*Comment ça se dit ?* is the best question you can own. It asks French to teach you French.`,
        ),
      ],
    },
    {
      id: 'while-doing',
      title: 'While eating, by asking',
      about: 'En with -ant, two things at a time',
      parts: [
        text(`When one person does two things at once, the second gets *en* and the ending *-ant*.`),
        apart(
          'J’ | écoute | la | radio | en | mangeant.',
          'I | listen to | the | radio | in | eating.',
          'I listen to the radio while eating.',
        ),
        text(`To make it, take the shape for *nous*, and put -ant where the -ons was.`),
        words(`
          nous mangeons = we eat
          en mangeant = while eating
          nous faisons = we do
          en faisant = while doing
          nous parlons = we speak
          en parlant = while speaking, by speaking
          en attendant = meanwhile, while waiting
          en rentrant = on the way home
          en lisant = while reading`),
        text(`It doesn’t only say when. It also says how.`),
        apart('On | apprend | en | parlant.', 'One | learns | in | speaking.', 'You learn by speaking.'),
        words(`on apprend = we learn, one learns`),
        say(
          'J’ | ai | vu | Marie | en | rentrant.',
          'I | have | seen | Marie | in | going home.',
          'I saw Marie on my way home.',
        ),
        say(
          'Ne | parle | pas | en | mangeant !',
          'Not | speak | not | in | eating!',
          'Don’t talk with your mouth full!',
        ),
        why(`The *en* is the one you know, “in”. You are in the eating, and the radio is on. What you are in the middle of is when it
          happens, and often it is also how.`),
        words(`
          en étant = while being
          en ayant = while having
          en sachant = knowing`),
        watch(`This isn’t the English -ing. “I am eating” is *je mange*, and “I like eating” is *j’aime manger*. Use *en mangeant* only if
          you could say “while” or “by”.`),
        remember(
          `*L’appétit vient en mangeant*: appetite comes while you eat. The French say it about much more than food.`,
        ),
        words(`l’appétit = appetite`),
      ],
    },
    {
      id: 'have-it-done',
      title: 'You make me laugh',
      about: 'Faire, laisser and rendre',
      parts: [
        text(
          `With *faire* in front of another verb, somebody else does it. You only see to it that it gets done.`,
        ),
        apart('Tu | me | fais | rire.', 'You | me | make | to laugh.', 'You make me laugh.'),
        apart(
          'Je | fais | réparer | ma | voiture.',
          'I | make | to repair | my | car.',
          'I’m having my car repaired.',
        ),
        words(`
          faire rire = to make laugh
          faire réparer = to have repaired
          faire attention = to pay attention
          faire attendre = to keep waiting
          se faire couper les cheveux = to get a haircut
          laisser = to let, to leave
          rendre = to give back, to make`),
        why(`English changes its tools here: make someone laugh, have a car repaired, get a haircut. French keeps *faire* for all of it. Who
          does the work isn’t said, only that it happens because of you.`),
        say(
          'Je | me | suis | fait | couper | les | cheveux.',
          'I | to myself | am | made | to cut | the | hairs.',
          'I got my hair cut.',
        ),
        text(`*Laisser* doesn’t push. It only steps aside.`),
        say('Laisse | -moi | dormir !', 'Let | -me | to sleep!', 'Let me sleep!'),
        say(
          'J’ | ai | laissé | mes | clés | au | bureau.',
          'I | have | left | my | keys | at the | office.',
          'I left my keys at the office.',
        ),
        words(`
          laissé = left, let
          rendu = given back, made`),
        text(`If what comes out is a describing word, such as sad or happy, it isn’t *faire* but *rendre*.`),
        say(
          'Cette | chanson | me | rend | triste.',
          'This | song | me | renders | sad.',
          'This song makes me sad.',
        ),
        words(`
          ça me rend triste = it makes me sad
          rendre heureux = to make happy`),
        watch(`*Ça me fait triste* is a common slip. Sad isn’t something you do. So: *ça me rend triste*.`),
        remember(`*Faire*, *laisser*: one pushes the door open, the other just doesn’t close it.`),
      ],
    },
    {
      id: 'neither-nor',
      title: 'Neither, none, without',
      about: 'More ways to say no',
      parts: [
        text(`You have *jamais*, *rien* and *personne*. Three more, and you can say no to anything.`),
        words(`
          ne … aucun = no, not a single
          aucune = no, not a single = of a she
          ne … ni … ni = neither … nor
          nulle part = nowhere
          non plus = not either
          sans = without
          au lieu de = instead of
          pas du tout = not at all`),
        apart('Je | n’ | ai | aucune | idée.', 'I | not | have | not one | idea.', 'I have no idea.'),
        apart(
          'Il | n’ | est | ni | grand | ni | petit.',
          'He | not | is | neither | tall | nor | small.',
          'He’s neither tall nor short.',
        ),
        why(`*Aucun* counts down to less than one: not a single one. So it stays in the singular, and it does without *pas*. It carries the
          no itself.`),
        say(
          'Je | ne | le | trouve | nulle part.',
          'I | not | it | find | no part.',
          'I can’t find it anywhere.',
        ),
        say(
          'Moi, | je | n’ | aime | pas | ça | non plus.',
          'Me, | I | not | like | not | that | no more.',
          'I don’t like it either.',
        ),
        text(`*Sans* does a whole “and didn’t” by itself. Behind it comes the plain verb.`),
        say(
          'Il | est | parti | sans | dire | au revoir.',
          'He | is | left | without | to say | goodbye.',
          'He left without saying goodbye.',
        ),
        say(
          'Au lieu | de | dormir, | je | lis.',
          'In the place | of | to sleep, | I | read.',
          'Instead of sleeping, I read.',
        ),
        watch(
          `After *sans* and *ni*, the “a” and “some” go away: *un café sans sucre*, a coffee without sugar.`,
        ),
        words(`un café sans sucre = a coffee without sugar`),
        remember(`*Au lieu de* is “in the place of”. “In lieu” came to English straight from it.`),
      ],
    },
    {
      id: 'to-or-of',
      title: 'Begin to, try of',
      about: 'Verbs that want an à, a de, or nothing',
      parts: [
        text(`When one verb follows another, some want nothing between them, some want *à*, and some want *de*. There is a feeling behind
          it that helps.`),
        text(`With *à* you move toward something.`),
        words(`
          commencer à = to begin to
          apprendre à = to learn to
          réussir à = to manage to
          aider à = to help to
          continuer à = to go on
          hésiter à = to hesitate to
          s’habituer à = to get used to`),
        say('Elle | apprend | à | nager.', 'She | learns | to | to swim.', 'She’s learning to swim.'),
        say(
          'Je | n’ | ai | pas | réussi | à | dormir.',
          'I | not | have | not | succeeded | to | to sleep.',
          'I didn’t manage to sleep.',
        ),
        text(`With *de* you often look at it from a distance, or move away from it.`),
        words(`
          arrêter de = to stop
          essayer de = to try to
          décider de = to decide to
          finir de = to finish
          oublier de = to forget to
          refuser de = to refuse to
          avoir envie de = to feel like
          éviter de = to avoid`),
        say('J’ | essaie | de | comprendre.', 'I | try | of | to understand.', 'I’m trying to understand.'),
        say('Il | a | arrêté | de | fumer.', 'He | has | stopped | of | to smoke.', 'He quit smoking.'),
        words(`
          j’essaie = I try
          fumer = to smoke
          essayé = tried
          décidé = decided`),
        why(`*À* points ahead: to begin, to learn, to succeed, all lead into the thing. *De* points away or around it: to stop, to avoid, to
          refuse. It doesn’t hold every time, but more often than not.`),
        text(`The verbs you use most want nothing: *je veux dormir*, *je dois partir*, *j’aime lire*.`),
        watch(
          `Learn the small word as a part of the verb. Not *essayer*, but *essayer de*. It is the same trick as *une table*.`,
        ),
        remember(`*À* is an arrow into it. *De* is a step back from it.`),
      ],
    },
    {
      id: 'story-bike',
      title: 'Story: The stolen bike',
      about: 'A theft, and a letter under the saddle',
      parts: [
        text(
          `A bike is taken, and something is done to it. Listen for the thief, who isn’t named until the end.`,
        ),
        words(`
          attacher = to tie, to lock to something
          attaché = tied, locked
          la selle = the saddle
          un frein = a brake
          de nouveau = again
          partout = everywhere
          courir = to run
          en courant = running
          un mot = a word, a note
          l’hôpital = the hospital
          un moyen = a way, a means
          naître = to be born`),
        ...story(
          say(
            'Lundi | matin, | le | vélo | de | Léo | a | été | volé.',
            'Monday | morning, | the | bike | of | Léo | has | been | stolen.',
            'On Monday morning, Léo’s bike was stolen.',
          ),
          say(
            'Il | l’ | avait | laissé | devant | la | boulangerie | sans | l’ | attacher.',
            'He | it | had | left | in front of | the | bakery | without | it | to tie.',
            'He had left it in front of the bakery without locking it.',
          ),
          say(
            'Il | a | cherché | partout | en | courant, | mais | il | ne | l’ | a | trouvé | nulle part.',
            'He | has | looked | everywhere | in | running, | but | he | not | it | has | found | no part.',
            'He ran around looking everywhere, but he didn’t find it anywhere.',
          ),
          say(
            'Mardi | soir, | le | vélo | était | de nouveau | devant | la | boulangerie.',
            'Tuesday | evening, | the | bike | was | again | in front of | the | bakery.',
            'On Tuesday evening, the bike was in front of the bakery again.',
          ),
          say(
            'Les | freins, | qui | ne | marchaient | plus | depuis | un | an, | avaient | été | réparés.',
            'The | brakes, | which | not | walked | no longer | since | a | year, | had | been | repaired.',
            'The brakes, which hadn’t worked for a year, had been repaired.',
          ),
          say(
            'Sous | la | selle, | il y avait | un | mot.',
            'Under | the | saddle, | there was | a | word.',
            'Under the saddle there was a note.',
          ),
          say(
            '« Excusez-moi. | Ma | femme | était | à | l’ | hôpital, | et | je | n’ | avais | aucun | autre | moyen | d’ | y | aller. »',
            '“Excuse me. | My | wife | was | at | the | hospital, | and | I | not | had | not one | other | means | of | there | to go.”',
            '“I’m sorry. My wife was at the hospital, and I had no other way to get there.”',
          ),
          say(
            '« Ma | fille | est | née | à | midi. | J’ | ai | fait | réparer | vos | freins : | vous | alliez | avoir | un | accident ! »',
            '“My | daughter | is | born | at | noon. | I | have | made | to repair | your | brakes: | you | went | to have | an | accident!”',
            '“My daughter was born at noon. I had your brakes repaired: you were going to have an accident!”',
          ),
          say(
            '« Elle | s’ | appelle | Léa. | Le voleur. »',
            '“She | herself | calls | Léa. | The thief.”',
            '“Her name is Léa. The thief.”',
          ),
          say(
            'Depuis, | Léo | n’ | attache | plus | jamais | son | vélo.',
            'Since, | Léo | not | ties | no longer | never | his | bike.',
            'Since then, Léo has never locked his bike again.',
          ),
        ),
        words(`
          un accident = an accident
          vous alliez = you were going
          excusez-moi = excuse me
          ils ne marchaient plus = they no longer worked`),
        why(`*A été volé*, *avaient été réparés*: nobody is named, because Léo doesn’t know who it was. The passive keeps the secret, and the
          letter gives it away.`),
        remember(
          `*Un moyen* is what stands in the middle, between you and where you want to go. English says “means”.`,
        ),
      ],
    },
  ],
};
