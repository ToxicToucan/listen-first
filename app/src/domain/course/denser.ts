/** Unit 24: more in fewer words: -ant, having done, whose, and the shapes that writing likes. */

import { apart, remember, say, story, text, watch, why, words, type Unit } from './build';

export const denser: Unit = {
  title: 'More in fewer words',
  about: 'Being sick, having eaten, and a haircut that you don’t cut',
  lessons: [
    {
      id: 'being-tired',
      title: 'Being tired, he stayed home',
      about: 'The -ant shape alone, without en',
      parts: [
        text(`You know *en mangeant*, while eating. Without the *en*, the same shape does another job. It gives a reason or a detail, and it saves
          a whole *parce que* or *qui*.`),
        apart(
          'Étant | fatigué, | il | est | resté | à la maison.',
          'Being | tired, | he | is | stayed | at the house.',
          'Being tired, he stayed home.',
        ),
        say(
          'Les | personnes | habitant | ici | se | plaignent | du | bruit.',
          'The | persons | living | here | themselves | complain | of the | noise.',
          'The people living here complain about the noise.',
        ),
        words(`
          étant = being
          ayant = having
          sachant = knowing
          habitant ici = living here
          ils se plaignent = they complain
          ne sachant pas = not knowing`),
        say(
          'Ne | sachant | pas | quoi | dire, | elle | a | souri.',
          'Not | knowing | not | what | to say, | she | has | smiled.',
          'Not knowing what to say, she smiled.',
        ),
        why(`It never copies anybody: *les personnes habitant ici*, no s. It is still a verb at work. But some of these shapes got tired of working
          and became describing words. Those copy like any other.`),
        words(`
          fatigant = tiring
          fatigante = tiring, of a she
          une soirée = an evening, a party
          étonnant = surprising`),
        say(
          'C’ | était | une | soirée | fatigante.',
          'This | was | an | evening | tiring.',
          'It was a tiring evening.',
        ),
        text(
          `A few even changed a letter to show that they quit: *fatiguant* is the verb, with its u, and *fatigant* is what something is like.`,
        ),
        words(`en fatiguant = while tiring someone`),
        watch(`The one who is *étant* has to be the one in the other half. “Being tired, the movie was long” makes the movie tired, in both
          languages.`),
        remember(`With *en*, two things at once. Without, one thing because of the other.`),
      ],
    },
    {
      id: 'having-done',
      title: 'After having eaten',
      about: 'Put a whole past into two words',
      parts: [
        text(
          `After *avant de* comes a plain verb. After *après*, French wants it finished: “after to have eaten”.`,
        ),
        apart(
          'Après | avoir | mangé, | il | s’ | est | endormi.',
          'After | to have | eaten, | he | himself | is | fallen asleep.',
          'After eating, he fell asleep.',
        ),
        words(`
          après avoir mangé = after eating
          après être parti = after leaving
          après s’être levé = after getting up
          sans avoir compris = without having understood
          ayant fini = having finished`),
        say(
          'Après | être | rentrée, | elle | a | tout | raconté.',
          'After | to be | come home, | she | has | everything | told.',
          'After coming home, she told everything.',
        ),
        why(`When it is “before”, the thing hasn’t happened, so the verb is bare. When it is “after”, it is over, and French always marks what is
          over. English is easygoing here and says “after eating”.`),
        text(
          `You need the same two words when you are sorry or grateful for something that is already done.`,
        ),
        say('Merci | d’ | être | venu !', 'Thanks | of | to be | come!', 'Thank you for coming!'),
        say(
          'Je | regrette | d’ | avoir | dit | ça.',
          'I | regret | of | to have | said | that.',
          'I’m sorry I said that.',
        ),
        words(`
          merci de = thank you for, before a verb
          regretter de = to regret, to be sorry to`),
        say(
          'Ayant | fini | son | travail, | elle | est | sortie.',
          'Having | finished | her | work, | she | is | gone out.',
          'Having finished her work, she went out.',
        ),
        watch(`*Merci de venir* asks somebody to come. *Merci d’être venu* thanks somebody who came. Mix them up, and you thank people for
          nothing.`),
        words(`merci de venir = please come`),
        remember(
          `*Avant de*: a bare verb, still clean. *Après*: it has been used, and it comes with *avoir* or *être*.`,
        ),
      ],
    },
    {
      id: 'near-which',
      title: 'Near which, two of which',
      about: 'Duquel, parmi lesquels and dont deux',
      parts: [
        text(`*Dont* swallows a *de*. But when the *de* is the end of something longer, such as *près de* or *à cause de*, *dont* chokes on it.
          Then you need *duquel*.`),
        words(`
          duquel = of which, one he
          de laquelle = of which, one she
          desquels = of which, more than one
          à cause duquel = because of which
          près duquel = near which
          au milieu duquel = in the middle of which
          parmi = among
          parmi lesquels = among which
          le milieu = the middle`),
        apart(
          'C’ | est | le | lac | près | duquel | j’ | ai | grandi.',
          'This | is | the | lake | near | of which | I | have | grown up.',
          'That’s the lake I grew up near.',
        ),
        words(`un lac = a lake`),
        say(
          'Voilà | le | bruit | à cause | duquel | je | ne | dors | plus.',
          'There is | the | noise | because | of which | I | not | sleep | no more.',
          'That’s the noise I can’t sleep because of.',
        ),
        why(`English lets the small word dangle at the end: “the lake I grew up near”. French never leaves a small word behind. It takes it along
          to the front, and then the two hold hands.`),
        text(`Two short ones are worth gold in writing.`),
        say(
          'J’ | ai | cinq | cousins, | dont | deux | au | Canada.',
          'I | have | five | cousins, | of whom | two | in the | Canada.',
          'I have five cousins, two of them in Canada.',
        ),
        say(
          'Elle | a | trois | chats, | parmi lesquels | un | très | vieux.',
          'She | has | three | cats, | among which | one | very | old.',
          'She has three cats, one of them very old.',
        ),
        text(`And for a whole idea, not a thing, it is *quoi*.`),
        words(`
          ce à quoi = that to which
          ce à quoi je pense = what I’m thinking about
          après quoi = after which`),
        say(
          'Ce | à | quoi | je | pense | ne | te | regarde | pas.',
          'That | to | what | I | think | not | you | looks at | not.',
          'What I’m thinking about is none of your business.',
        ),
        watch(
          `*Ça ne te regarde pas*: it doesn’t look at you. Your business is what looks at you in French.`,
        ),
        words(`ça ne te regarde pas = that’s none of your business`),
        remember(
          `*Dont* is for a *de* that stands alone. If it has company, *duquel* takes the whole group.`,
        ),
      ],
    },
    {
      id: 'beyond-within',
      title: 'Beyond, across, within',
      about: 'Small words that come in groups',
      parts: [
        text(`You have *sur*, *sous*, *dans*. Writing and talk about ideas need longer ones. Most are made of a thing you know and an *à* or a *de*
          on each side.`),
        words(`
          au-delà de = beyond
          à travers = through, across
          au sein de = within
          en dehors de = outside of, apart from
          au sujet de = about
          à propos de = about
          à l’égard de = towards, a person
          vers = towards
          envers = towards, a person
          le long de = along
          au-dessus de = above
          au-dessous de = below
          autour de = around
          à l’aide de = with the help of
          en raison de = because of = on signs and in letters`),
        say(
          'On | marche | le long de | la | rivière.',
          'One | walks | the long of | the | river.',
          'We’re walking along the river.',
        ),
        words(`une rivière = a river`),
        apart(
          'En raison de | la | neige, | l’ | école | est | fermée.',
          'In reason of | the | snow, | the | school | is | closed.',
          'The school is closed because of the snow.',
        ),
        say(
          'Je | t’ | appelle | au sujet de | l’ | appartement.',
          'I | you | call | at the subject of | the | apartment.',
          'I’m calling about the apartment.',
        ),
        say(
          'On | voit | la | mer | à travers | les | arbres.',
          'One | sees | the | sea | across | the | trees.',
          'You can see the sea through the trees.',
        ),
        why(`*Au sein de* is “at the breast of”. The French keep an image in such words that English has washed out. *Au sein de la famille* is
          inside the family, where it is warm.`),
        words(`au sein de la famille = within the family`),
        say(
          'Il | est | gentil | envers | tout le monde.',
          'He | is | kind | towards | all the world.',
          'He’s kind to everybody.',
        ),
        watch(
          `*À travers* has no *de*: *à travers la ville*. It is the odd one out, so learn it with a place behind it.`,
        ),
        words(`à travers la ville = across the city`),
        remember(
          `*Au-dessus* has the u of *tu*, *au-dessous* the one of *tout*. One letter lifts you over it or puts you under.`,
        ),
      ],
    },
    {
      id: 'se-copies',
      title: 'They saw each other, they spoke',
      about: 'When the finished shape copies after se',
      parts: [
        text(`*Elles se sont vues*, with -es. *Elles se sont parlé*, without. You can’t hear it, and many French people have to stop and think.
          There is one question that settles it.`),
        apart('Elles | se | sont | vues.', 'They | each other | are | seen.', 'They saw each other.'),
        apart(
          'Elles | se | sont | parlé.',
          'They | to each other | are | spoken.',
          'They talked to each other.',
        ),
        text(`The question is: seen whom? Each other. That stands in front, so it is copied. Spoken whom? No, spoken to whom. There is a
          “to” in it, and then nothing is copied.`),
        words(`
          elles se sont vues = they saw each other = voir quelqu’un
          elles se sont parlé = they talked = parler à quelqu’un
          ils se sont téléphoné = they phoned = téléphoner à
          ils se sont rencontrés = they met = rencontrer quelqu’un
          elles se sont écrit = they wrote to each other = écrire à
          elle s’est levée = she got up`),
        why(`It is the rule of *la lettre que j’ai écrite* once more. What is done, and stands before the verb, leaves its mark. *Se* can be the one
          it is done to, or only the one who gets it.`),
        text(`That solves the old riddle with the hands, too.`),
        say(
          'Elle | s’ | est | lavé | les | mains.',
          'She | to herself | is | washed | the | hands.',
          'She washed her hands.',
        ),
        say('Elle | s’ | est | lavée.', 'She | herself | is | washed.', 'She washed.'),
        text(`In the first, what was washed is the hands, and they come after. In the second, it is she.`),
        watch(
          `This is only for writing. If you forget it in a text message, nobody will faint. In a letter to a school, somebody might.`,
        ),
        remember(`Look for the “to”. You see someone, you talk to someone. A “to” eats the ending.`),
      ],
    },
    {
      id: 'get-it-done',
      title: 'She had her bag stolen',
      about: 'Se faire and se voir, when others do it to you',
      parts: [
        text(`You don’t cut your own hair. You make yourself cut it, by somebody else: *se faire couper les cheveux*. French uses the same frame for
          bad luck.`),
        words(`
          se faire voler = to have something stolen
          se faire mal = to hurt oneself
          se faire avoir = to be tricked
          se faire des amis = to make friends
          se faire attendre = to keep people waiting
          se voir refuser = to be refused`),
        apart(
          'Elle | s’ | est | fait | voler | son | sac.',
          'She | herself | is | made | to steal | her | bag.',
          'She had her bag stolen.',
        ),
        say('Je | me | suis | fait | avoir.', 'I | myself | am | made | to have.', 'I’ve been had.'),
        say(
          'Tu | vas | te | faire | mal !',
          'You | go | yourself | to make | bad!',
          'You’re going to hurt yourself!',
        ),
        why(`A plain passive would need “her bag was stolen”, and then the bag is the hero. With *se faire*, the person stays in front, where
          people like to have persons. So you hear it far more often than *a été volé*.`),
        text(
          `*Fait* stays as it is here, also for a woman: *elle s’est fait voler*. What was made is the stealing, not her.`,
        ),
        say(
          'Il | s’ | est | vu | refuser | l’ | entrée.',
          'He | himself | is | seen | to refuse | the | entry.',
          'He was refused entry.',
        ),
        words(`l’entrée = the way in, entry`),
        text(`*Se voir* is the same in a suit. You find it in newspapers: he saw himself refused.`),
        watch(
          `It sounds as if she wanted it. She didn’t. *Se faire* only says that it happened to her, through someone.`,
        ),
        remember(`*Se faire avoir*: to get yourself had. English does it too: “I’ve been had”.`),
      ],
    },
    {
      id: 'y-en-verbs',
      title: 'I’m off, I’m mad at you',
      about: 'Verbs that carry an en or a y for good',
      parts: [
        text(`Some verbs picked up an *en* or a *y* long ago and never put it down. Don’t ask what it stands for. Learn them whole, they are
          everywhere.`),
        words(`
          s’en aller = to go away
          je m’en vais = I’m off
          va-t’en ! = go away!
          en vouloir à = to hold it against, to be mad at
          je t’en veux = I’m mad at you
          s’en vouloir = to blame oneself
          s’en sortir = to get by, to pull through
          s’y connaître = to know all about it
          s’y faire = to get used to it
          en avoir assez = to have had enough
          ça y est = that’s it, it’s done
          il s’agit de = it is about`),
        apart('Je | m’ | en | vais.', 'I | myself | from it | go.', 'I’m off.'),
        say('Tu | m’ | en | veux ?', 'You | to me | of it | want?', 'Are you mad at me?'),
        say(
          'Ne | t’ | inquiète | pas, | on | s’ | en | sortira.',
          'Not | yourself | worry | not, | one | oneself | from it | will get out.',
          'Don’t worry, we’ll manage.',
        ),
        words(`on s’en sortira = we will manage`),
        say(
          'Elle | s’ | y | connaît | en | vin.',
          'She | herself | there | knows | in | wine.',
          'She knows a lot about wine.',
        ),
        why(`Most of them do have a sense once you look. *S’en aller*: to take yourself away from it, *en*. *S’en sortir*: to get yourself out
          of it. *S’y faire*: to shape yourself to it. The place has faded, and the word for it stayed.`),
        say(
          'Ça | y | est, | j’ | ai | compris !',
          'That | there | is, | I | have | understood!',
          'I’ve got it!',
        ),
        say('De | quoi | s’agit-il ?', 'Of | what | acts itself it?', 'What is it about?'),
        words(`s’agit-il = is it about`),
        watch(`*Il s’agit de* only ever goes with this empty *il*. “The book is about a king” can’t start with the book: *dans ce livre, il s’agit d’un
          roi*.`),
        remember(
          `*Ça y est* is the sound of arriving: that is there. The cake is done, the baby sleeps, you got the joke.`,
        ),
      ],
    },
    {
      id: 'story-haircut',
      title: 'Story: Just a little shorter',
      about: 'Nina gets her hair cut, and doesn’t listen',
      parts: [
        text(`Nina wants it a little shorter. Hairdressers have their own idea of “a little”.`),
        words(`
          un coiffeur = a hairdresser
          une coiffeuse = a hairdresser, a woman
          un miroir = a mirror
          un magazine = a magazine
          plongé dans = lost in, deep in
          plongée dans = deep in, a she
          reconnaître = to recognize
          reconnu = recognized
          poli = polite
          polie = polite, a she`),
        ...story(
          say(
            'Nina | voulait | se | faire | couper | les | cheveux, | juste | un peu.',
            'Nina | wanted | to herself | to make | to cut | the | hair, | just | a little.',
            'Nina wanted to have her hair cut, just a little.',
          ),
          say(
            'Après | s’ | être | assise | devant | le | miroir, | elle | a | pris | un | magazine.',
            'After | herself | to be | seated | in front of | the | mirror, | she | has | taken | a | magazine.',
            'After sitting down in front of the mirror, she picked up a magazine.',
          ),
          say(
            '« Vous | en | avez | assez | des | cheveux | longs ? », | a | demandé | la | coiffeuse.',
            '“You | of it | have | enough | of the | hair | long?” | has | asked | the | hairdresser.',
            '“Have you had enough of long hair?” asked the hairdresser.',
          ),
          say(
            'Étant | plongée | dans | un | article | sur | les | baleines, | Nina | a | répondu : | « Oui, | oui. »',
            'Being | plunged | in | an | article | on | the | whales, | Nina | has | answered: | “Yes, | yes.”',
            'Deep in an article about whales, Nina answered, “Yes, yes.”',
          ),
          say(
            '« Court, | alors ? » | « Oui, | oui. »',
            '“Short, | then?” | “Yes, | yes.”',
            '“Short, then?” “Yes, yes.”',
          ),
          say(
            'Ne | sachant | pas | ce | qui | se | passait, | elle | a | tourné | la | page.',
            'Not | knowing | not | that | which | itself | passed, | she | has | turned | the | page.',
            'Not knowing what was going on, she turned the page.',
          ),
          say(
            'Après | avoir | lu | le | dernier | mot, | elle | a | levé | les | yeux.',
            'After | to have | read | the | last | word, | she | has | raised | the | eyes.',
            'After reading the last word, she looked up.',
          ),
          say(
            'Elle | ne | s’ | est | pas | reconnue.',
            'She | not | herself | is | not | recognized.',
            'She didn’t recognize herself.',
          ),
          say(
            '« Ça | vous | plaît ? » | Nina, | trop | polie, | a | dit : | « Oui, | oui. »',
            '“That | to you | pleases?” | Nina, | too | polite, | has | said: | “Yes, | yes.”',
            '“Do you like it?” Too polite, Nina said, “Yes, yes.”',
          ),
          say(
            'Dans | la | rue, | elle | a | croisé | Léo, | qui | ne | l’ | a | pas | reconnue | non plus.',
            'In | the | street, | she | has | crossed | Léo, | who | not | her | has | not | recognized | no more.',
            'In the street she passed Léo, who didn’t recognize her either.',
          ),
          say(
            'Depuis, | elle | s’ | y | est | faite, | et | elle | sait | tout | sur | les | baleines.',
            'Since, | she | herself | there | is | made, | and | she | knows | all | on | the | whales.',
            'She has got used to it since, and she knows everything about whales.',
          ),
        ),
        words(`
          une baleine = a whale
          reconnue = recognized, a she
          il se passait = it was happening
          tourner la page = to turn the page
          croiser = to cross, to pass someone
          croisé = passed
          juste = just, fair`),
        why(`*Elle s’y est faite*, with an e: here she herself is what was shaped. In *elle s’est fait couper les cheveux* there is none, because a
          second verb stands behind it. The same word, and two answers.`),
        remember(`*Oui, oui* said twice is a yes that didn’t listen. Once is a promise.`),
      ],
    },
  ],
};
