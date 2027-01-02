/** Unit 15: the subjunctive, from the idea behind it to the words that call for it. */

import { apart, remember, say, story, text, watch, why, words, type Unit } from './build';

export const feeling: Unit = {
  title: 'Wanted, feared, not sure',
  about: 'The subjunctive, and why French has it',
  lessons: [
    {
      id: 'the-other-shape',
      title: 'The shape for what isn’t a fact',
      about: 'What the subjunctive is for',
      parts: [
        text(`French verbs have a second present. It is called the subjunctive, and it has a worse name than it
          deserves. The normal shape states a fact. This one says: it is in somebody’s head.`),
        apart('Tu | pars.', 'You | leave.', 'You’re leaving.'),
        apart(
          'Il | faut | que | tu | partes.',
          'It | is necessary | that | you | leave.',
          'You have to leave.',
        ),
        text(`The first is so. The second isn’t so yet. Somebody finds it necessary. So the verb changes its dress, and
          *pars* becomes *partes*, with a t you can hear.`),
        words(`
          tu pars = you leave = a fact
          que tu partes = that you leave = not a fact yet
          que je parte = that I leave
          qu’il parte = that he leaves`),
        why(`English has it too, and hides it well. “I insist that he be here.” Not “is”, because he isn’t here yet. “God
          save the King”: a wish, or it would be “saves”. French uses this every day.`),
        text(`It nearly always comes after *que*, and something in front of the *que* calls for it. *Il faut que* is the one
          you will hear most.`),
        say('Il | faut | que | je | parte.', 'It | is necessary | that | I | leave.', 'I have to go.'),
        say('Il | faut | qu’ | on | parle.', 'It | is necessary | that | one | speak.', 'We have to talk.'),
        text(`In the last one you hear nothing new. For verbs on -er, most of the shapes are the same as before. So you have
          been using it without knowing.`),
        watch(`The *que* alone doesn’t do it. *Je sais que tu pars* is a fact, and the verb stays normal. Look at what stands
          before the *que*.`),
        words(`je sais que tu pars = I know that you’re leaving`),
        remember(
          `Ask: is it so, or does someone only want it, fear it or doubt it? Facts wear their everyday clothes.`,
        ),
      ],
    },
    {
      id: 'how-to-make-it',
      title: 'Take it from “they”',
      about: 'One rule that builds nearly all of them',
      parts: [
        text(`Take the shape for *ils*, and cut off the -ent. What is left is your stem. Then add quiet endings: -e, -es, -e,
          -ent.`),
        words(`
          ils finissent = they finish
          que je finisse = that I finish
          ils attendent = they wait
          que j’attende = that I wait
          ils viennent = they come
          que je vienne = that I come
          ils prennent = they take
          que tu prennes = that you take
          ils disent = they say
          qu’il dise = that he says`),
        why(`In *ils* the last consonant always speaks. That is why the subjunctive sounds so full: *parte*, *finisse*,
          *vienne*. You hear a consonant where the plain shape is quiet.`),
        text(
          `For *nous* and *vous* the endings are -ions and -iez. You know them from the past with *était*.`,
        ),
        words(`
          que nous partions = that we leave
          que vous finissiez = that you finish
          que nous venions = that we come = with the stem of nous venons
          que vous preniez = that you take = with the stem of vous prenez`),
        apart(
          'Il | faut | que | tu | finisses | tes | devoirs.',
          'It | is necessary | that | you | finish | your | duties.',
          'You have to finish your homework.',
        ),
        say(
          'Il | faut | que | vous | preniez | le | train | de | huit | heures.',
          'It | is necessary | that | you | take | the | train | of | eight | hours.',
          'You have to take the eight o’clock train.',
        ),
        words(`
          que tu finisses = that you finish
          que je dorme = that I sleep
          que tu lises = that you read
          que j’écrive = that I write`),
        say(
          'Il | faut | que | je | dorme | un peu.',
          'It | is necessary | that | I | sleep | a little.',
          'I have to get some sleep.',
        ),
        watch(`*Que nous parlions* looks exactly like “we were speaking”. Only the *que* and what stands before it tell you
          which one it is.`),
        words(`que nous parlions = that we speak`),
        remember(`*Ils* lends it the stem. What they do loudly, I do in my wishes.`),
      ],
    },
    {
      id: 'the-odd-ones',
      title: 'Be, have, go, do, can',
      about: 'The few that don’t follow the rule',
      parts: [
        text(`As always, the verbs that are used most have been worn into shapes of their own. There are not many, and you will
          meet them every day.`),
        words(`
          que je sois = that I am
          que tu sois = that you are
          qu’il soit = that he is
          que nous soyons = that we are
          que vous soyez = that you are
          qu’ils soient = that they are`),
        words(`
          que j’aie = that I have = sounds like “eh”
          que tu aies = that you have
          qu’il ait = that he has
          que vous ayez = that you have`),
        words(`
          que j’aille = that I go = sounds like “eye”
          que tu ailles = that you go
          que je fasse = that I do
          qu’il fasse = that he does
          que je puisse = that I can
          qu’il puisse = that he can
          que je sache = that I know
          qu’elle sache = that she knows`),
        apart(
          'Il | faut | que | j’ | y | aille.',
          'It | is necessary | that | I | there | go.',
          'I have to go.',
        ),
        text(`That one is worth learning as a whole. It is how a visit, a phone call and a coffee end.`),
        say(
          'Il | faut | que | tu | sois | prêt | à | sept | heures.',
          'It | is necessary | that | you | be | ready | at | seven | hours.',
          'You have to be ready at seven.',
        ),
        say(
          'Il | faut | que | je | fasse | les | courses.',
          'It | is necessary | that | I | do | the | shopping.',
          'I have to do the shopping.',
        ),
        why(`*Sois* and *aie* are also the commands of these two verbs: *sois sage*, be good! *N’aie pas peur*, don’t be afraid!
          A command is a wish as well. It isn’t so yet.`),
        words(`
          sois sage = be good = to a child
          n’aie pas peur = don’t be afraid`),
        watch(`*Que j’aille* has the sound of *aïe*, ouch. *Que j’aie* has the sound of *est*. They are easy to mix up when you
          read.`),
        remember(
          `*Soit* is also what people say for “so be it”. The English “so be it” is a subjunctive too.`,
        ),
      ],
    },
    {
      id: 'i-want-you-to',
      title: 'I want you to come',
      about: 'When two people are in one wish',
      parts: [
        text(`In “I want to come”, one person wants and the same one comes. Then French takes the plain verb, as you know: *je
          veux venir*. In “I want you to come”, there are two people. Then French needs *que*, and our new shape.`),
        words(`je veux venir = I want to come`),
        apart('Je | veux | que | tu | viennes.', 'I | want | that | you | come.', 'I want you to come.'),
        words(`
          que tu viennes = that you come
          préférer = to prefer
          je préfère = I prefer
          j’aimerais que = I would like … to
          je voudrais que = I would like … to
          demander que = to ask that`),
        say(
          'J’ | aimerais | que | tu | sois | là.',
          'I | would like | that | you | be | there.',
          'I’d like you to be there.',
        ),
        say(
          'Je | préfère | qu’ | on | prenne | le | train.',
          'I | prefer | that | one | take | the | train.',
          'I’d rather we took the train.',
        ),
        words(`qu’on prenne = that we take`),
        why(`What you want isn’t so yet. You want it because it isn’t. So every verb of wanting calls for the subjunctive, and
          you don’t have to learn a list.`),
        say(
          'Tu | veux | que | je | t’ | aide ?',
          'You | want | that | I | you | help?',
          'Do you want me to help you?',
        ),
        say(
          'Qu’ | est-ce que | tu | veux | que | je | fasse ?',
          'What | is it that | you | want | that | I | do?',
          'What do you want me to do?',
        ),
        watch(`One verb of wishing doesn’t play along: *espérer*. French treats hope as if it expects the thing to happen. So
          it is *j’espère que tu viendras*, with the future.`),
        words(`
          espérer = to hope
          tu viendras = you will come`),
        say(
          'J’ | espère | que | tu | viendras.',
          'I | hope | that | you | will come.',
          'I hope you’ll come.',
        ),
        remember(`One head, one plain verb. Two heads, a *que* between them.`),
      ],
    },
    {
      id: 'glad-that',
      title: 'Glad, sad, afraid that',
      about: 'Feelings about what others do',
      parts: [
        text(`After a feeling comes the same shape. I am glad that you are here: *que tu sois là*.`),
        apart(
          'Je | suis | content | que | tu | sois | là.',
          'I | am | glad | that | you | be | there.',
          'I’m glad you’re here.',
        ),
        why(`But you are here, so isn’t that a fact? It is. Yet the sentence isn’t there to report it. It is about what it does
          to me. French marks that the weight is on the feeling, and the rest is only its reason.`),
        words(`
          content que = glad that
          triste que = sad that
          surpris que = surprised that
          désolé que = sorry that
          avoir peur que = to be afraid that
          c’est dommage que = it’s a pity that
          ça m’étonne que = it surprises me that
          étonner = to surprise`),
        say(
          'C’ | est | dommage | que | tu | ne | puisses | pas | venir.',
          'This | is | pity | that | you | not | can | not | to come.',
          'It’s a pity you can’t come.',
        ),
        words(`que tu puisses = that you can`),
        say(
          'J’ | ai | peur | qu’ | il | soit | malade.',
          'I | have | fear | that | he | be | sick.',
          'I’m afraid he’s sick.',
        ),
        say(
          'Ça | m’ | étonne | qu’ | elle | ait | oublié.',
          'That | me | surprises | that | she | have | forgotten.',
          'It surprises me that she forgot.',
        ),
        text(`The last one is about something that is over. Nothing new: put *avoir* or *être* in the new shape, and add what is
          done.`),
        words(`
          qu’elle ait oublié = that she has forgotten
          qu’il soit parti = that he has left`),
        watch(
          `With one person it is *de* and the plain verb: *je suis content d’être là*, I’m glad to be here.`,
        ),
        words(`content d’être là = glad to be here`),
        remember(
          `Joy, fear or pity in front, subjunctive behind. The heart speaks, and the facts step back.`,
        ),
      ],
    },
    {
      id: 'not-sure-that',
      title: 'Sure, or not so sure',
      about: 'I think, I don’t think, it is possible',
      parts: [
        text(`With “I think”, French stays with the normal shape. For the one who speaks, it is so.`),
        apart('Je | pense | qu’ | il | vient.', 'I | think | that | he | comes.', 'I think he’s coming.'),
        text(`Turn it into “I don’t think”, and the ground gets soft. Now it takes the other one.`),
        apart(
          'Je | ne | pense | pas | qu’ | il | vienne.',
          'I | not | think | not | that | he | come.',
          'I don’t think he’s coming.',
        ),
        words(`
          qu’il vienne = that he comes
          je ne crois pas que = I don’t believe that
          je ne suis pas sûr que = I’m not sure that
          il est possible que = it’s possible that
          ça se peut que = it may be that
          douter que = to doubt that
          je doute = I doubt`),
        words(`
          je suis sûr que = I’m sure that = a fact for me
          il est clair que = it’s clear that = a fact for me
          il est probable que = it’s likely that = nearly a fact
          on dirait que = it looks as if = as if one said`),
        say(
          'Il | est | possible | qu’ | il | pleuve | demain.',
          'It | is | possible | that | it | rain | tomorrow.',
          'It may rain tomorrow.',
        ),
        words(`
          qu’il pleuve = that it rains
          possible = possible
          impossible = impossible`),
        say(
          'Je | suis | sûr | que | tu | as | raison.',
          'I | am | sure | that | you | have | reason.',
          'I’m sure you’re right.',
        ),
        say(
          'Je | ne | suis | pas | sûr | que | ce | soit | une | bonne | idée.',
          'I | not | am | not | sure | that | this | be | a | good | idea.',
          'I’m not sure it’s a good idea.',
        ),
        why(`Likely is on one side of the line and possible on the other. What is likely, you count on, so French takes the shape
          for facts. What is only possible may just as well not be.`),
        watch(`People don’t always agree here, and you will hear *je pense pas qu’il vient*. In writing, take the subjunctive after
          “I don’t think”.`),
        remember(`The firmer the ground, the plainer the verb.`),
      ],
    },
    {
      id: 'so-that',
      title: 'So that, before, although',
      about: 'Small words that always call for it',
      parts: [
        text(`Some joining words always take the subjunctive. If you look at what they mean, you see why. What comes after them
          hasn’t happened, or it doesn’t count.`),
        words(`
          pour que = so that
          avant que = before
          jusqu’à ce que = until
          sans que = without … ing
          bien que = although
          à condition que = on condition that`),
        apart(
          'Je | parle | lentement | pour que | tu | comprennes.',
          'I | speak | slowly | so that | you | understand.',
          'I’m speaking slowly so that you understand.',
        ),
        words(`que tu comprennes = that you understand`),
        say(
          'Rentre | avant qu’ | il | pleuve.',
          'Go home | before that | it | rain.',
          'Go home before it rains.',
        ),
        say(
          'Bien qu’ | il | soit | tard, | il | travaille | encore.',
          'Although that | it | be | late, | he | works | still.',
          'Although it’s late, he’s still working.',
        ),
        words(`
          rentre ! = go home!
          encore = still, again
          attends que = wait until`),
        why(`*Pour que* is a goal, so it isn’t so yet. *Avant que* looks at something that is still to come. And *bien que*
          says: it may well be so, but it changes nothing.`),
        text(`These take the normal shape, because they are about facts: *parce que*, *pendant que*, *depuis que*, and *après
          que*.`),
        words(`
          depuis que = since
          après que = after`),
        say('Attends | que | je | finisse.', 'Wait | that | I | finish.', 'Wait until I’m done.'),
        watch(`With one person, use the short ones you know: *pour comprendre*, *avant de partir*, *sans manger*. The *que* only
          comes in with a second person.`),
        words(`
          avant de partir = before leaving
          sans manger = without eating`),
        remember(`*Avant* looks ahead at what may never come. *Après* looks back at what was. So only *avant que* needs the
          subjunctive.`),
      ],
    },
    {
      id: 'story-surprise',
      title: 'Story: The surprise',
      about: 'Everybody wants something for Nina',
      parts: [
        text(`Listen for each *que*. Behind most of them, somebody wants something or is afraid of it.`),
        words(`
          une surprise = a surprise
          que vous soyez = that you are
          le noir = the dark, black
          bouger = to move
          rester = to stay
          reste ! = stay!
          on arrive = we’re coming
          tous les quinze = all fifteen of us`),
        ...story(
          say(
            'C’ | est | l’ | anniversaire | de | Nina, | et | Léo | prépare | une | surprise.',
            'This | is | the | birthday | of | Nina, | and | Léo | prepares | a | surprise.',
            'It’s Nina’s birthday, and Léo is preparing a surprise.',
          ),
          say(
            '« Il | faut | que | vous | soyez | tous | chez | elle | à | sept | heures », | dit-il | à | ses | amis.',
            '“It | is necessary | that | you | be | all | at the place of | her | at | seven | hours,” | says he | to | his | friends.',
            '“You all have to be at her place at seven,” he tells his friends.',
          ),
          say(
            '« Et | je | ne | veux | pas | qu’ | elle | le | sache ! »',
            '“And | I | not | want | not | that | she | it | know!”',
            '“And I don’t want her to know!”',
          ),
          say(
            'À | sept | heures, | ils | sont | tous | là, | dans | le | noir, | sans | bruit.',
            'At | seven | hours, | they | are | all | there, | in | the | dark, | without | noise.',
            'At seven they are all there, in the dark, without a sound.',
          ),
          say(
            'Huit | heures. | Neuf | heures. | Nina | ne | vient | pas.',
            'Eight | hours. | Nine | hours. | Nina | not | comes | not.',
            'Eight o’clock. Nine o’clock. Nina doesn’t come.',
          ),
          say(
            '« J’ | ai | peur | qu’ | elle | soit | malade », | dit | quelqu’un.',
            '“I | have | fear | that | she | be | sick,” | says | someone.',
            '“I’m afraid she’s sick,” says someone.',
          ),
          say(
            'Léo | lui | téléphone. | « Tu | es | où ? »',
            'Léo | to her | phones. | “You | are | where?”',
            'Léo calls her. “Where are you?”',
          ),
          say(
            '« Devant | ta | porte ! | Tout le monde | a | oublié | mon | anniversaire. »',
            '“In front of | your | door! | All the world | has | forgotten | my | birthday.”',
            '“At your door! Everybody has forgotten my birthday.”',
          ),
          say(
            '« Alors | j’ | ai | acheté | un | gâteau, | et | je | voulais | qu’ | on | le | mange | ensemble. »',
            '“So | I | have | bought | a | cake, | and | I | wanted | that | one | it | eat | together.”',
            '“So I bought a cake, and I wanted us to eat it together.”',
          ),
          say(
            '« Ne | bouge | pas ! | crie | Léo. | On | arrive, | tous | les | quinze ! »',
            '“Not | move | not! | shouts | Léo. | One | arrives, | all | the | fifteen!”',
            '“Don’t move!” shouts Léo. “We’re coming, all fifteen of us!”',
          ),
          say(
            '« J’ | espère | que | ton | gâteau | est | grand. »',
            '“I | hope | that | your | cake | is | big.”',
            '“I hope your cake is big.”',
          ),
        ),
        words(`
          crier = to shout
          il crie = he shouts
          dit-il = he says = after someone’s words`),
        why(`The last *que* has a plain *est* behind it. *J’espère* is the verb of wishing that looks forward with its eyes
          open.`),
        remember(
          `A surprise takes you over, and it works best *sans que tu le saches*, without your knowing.`,
        ),
        words(`sans que tu le saches = without your knowing it`),
      ],
    },
  ],
};
