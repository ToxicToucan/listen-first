/** Unit 9: telling what happened, with what was going on around it. */

import { apart, remember, say, story, text, watch, why, words, type Unit } from './build';

export const telling: Unit = {
  title: 'Telling what happened',
  about: 'Two pasts together, since when, and in what order',
  lessons: [
    {
      id: 'two-pasts',
      title: 'The scene and the event',
      about: 'When to take était, and when a été',
      parts: [
        text(`You know both pasts. Now they work together. One paints the scene, the other says what happened in
          it.`),
        apart(
          'Je | dormais | quand | tu | as | téléphoné.',
          'I | was sleeping | when | you | have | phoned.',
          'I was sleeping when you called.',
        ),
        text(`Sleeping was going on. It has no start and no end here. The call is a point on that line.`),
        words(`
          téléphoné = phoned
          la scène = the scene
          il pleuvait = it was raining
          je lisais = I was reading
          tout à coup = suddenly = all at one blow`),
        say(
          'Il | pleuvait, | et | tout à coup | le | soleil | est | arrivé.',
          'It | was raining, | and | all at once | the | sun | is | arrived.',
          'It was raining, and suddenly the sun came out.',
        ),
        why(`English does this with “was sleeping” and “slept”. So ask yourself: could I say “was …ing” or “used
          to”? Then it is *je dormais*. Did it happen, and then it was over? Then it is *j’ai dormi*.`),
        text(`Some verbs change their meaning with the past you choose.`),
        words(`
          je savais = I knew
          j’ai su = I found out
          je voulais = I wanted to
          j’ai voulu = I tried to`),
        say('Je | ne | savais | pas.', 'I | not | knew | not.', 'I didn’t know.'),
        watch(`The length doesn’t decide. *J’ai habité dix ans à Paris* took ten years and is still a finished
          thing, so it is *j’ai habité*.`),
        words(`j’ai habité = I lived, and it is over`),
        remember(`A movie has a set and a plot. *Il pleuvait* is the set. *Il est arrivé* is the plot.`),
      ],
    },
    {
      id: 'since-and-ago',
      title: 'Since, for, ago, in',
      about: 'Four words for time that English mixes up',
      parts: [
        text(`If something began in the past and still goes on, French uses the present. For French, it is
          happening now.`),
        apart(
          'J’ | habite | ici | depuis | deux | ans.',
          'I | live | here | since | two | years.',
          'I’ve lived here for two years.',
        ),
        words(`
          depuis = since, for, up to now
          pendant = for, during
          il y a = ago
          dans = in, from now
          longtemps = a long time`),
        why(`“I have lived” sounds finished to a French ear. But you still live here, so it has to be *j’habite*.
          *Depuis* only says where the line began.`),
        text(`If it is over, take *pendant* and the past.`),
        apart(
          'J’ | ai | travaillé | pendant | deux | heures.',
          'I | have | worked | during | two | hours.',
          'I worked for two hours.',
        ),
        text(`*Il y a* looks back at a point. *Dans* looks ahead at one.`),
        say(
          'Je | suis | arrivé | il y a | une | semaine.',
          'I | am | arrived | ago | a | week.',
          'I arrived a week ago.',
        ),
        say(
          'Je | pars | dans | trois | jours.',
          'I | leave | in | three | days.',
          'I’m leaving in three days.',
        ),
        say(
          'Tu | apprends | le | français | depuis | longtemps ?',
          'You | learn | the | French | since | long time?',
          'Have you been learning French for long?',
        ),
        words(`
          apprendre = to learn
          tu apprends = you learn`),
        watch(`*En deux heures* is how long it took you: I did it in two hours. *Dans deux heures* is when: two hours
          from now.`),
        remember(`*Depuis* starts the clock, and it is still ticking. So the verb is in the present.`),
      ],
    },
    {
      id: 'first-then-finally',
      title: 'First, then, in the end',
      about: 'Put a story in order',
      parts: [
        text(`A few small words turn loose sentences into a story. They mostly stand in front.`),
        words(`
          d’abord = first, at first
          puis = then
          ensuite = next, after that
          après = after, afterwards
          avant = before
          enfin = at last, finally
          à la fin = at the end
          alors = so, then`),
        say(
          'D’abord, | j’ | ai | pris | un | café.',
          'First, | I | have | taken | a | coffee.',
          'First, I had a coffee.',
        ),
        say(
          'Ensuite, | je | suis | allé | au | marché.',
          'Next, | I | am | gone | to the | market.',
          'Then I went to the market.',
        ),
        why(`*Ensuite* has *suite* in it, what follows. A suite of rooms is one room after another, and so is a suite
          of music.`),
        text(`With “before” and “after”, a whole action can follow. Before takes *de* and the plain verb.`),
        apart(
          'Je | lis | avant | de | dormir.',
          'I | read | before | of | to sleep.',
          'I read before I go to sleep.',
        ),
        text(`After needs something that is done, so it takes “to have done”.`),
        apart(
          'Après | avoir | mangé, | on | est | sortis.',
          'After | to have | eaten, | one | is | gone out.',
          'After eating, we went out.',
        ),
        words(`
          avoir = to have
          sortis = gone out = of more than one
          pendant que = while`),
        say(
          'Pendant que | tu | dors, | je | travaille.',
          'While that | you | sleep, | I | work.',
          'While you sleep, I work.',
        ),
        words(`tu dors = you sleep`),
        watch(`*Alors* is “so”, and people also say it to win time: *alors…* It isn’t *ensuite*, which only says what
          comes next.`),
        remember(`*Enfin* has *fin* in it, the end. Old French films close with one big word: *Fin*.`),
      ],
    },
    {
      id: 'got-up',
      title: 'I got up, I got dressed',
      about: 'A day in the past, with se',
      parts: [
        text(
          `All verbs with *se* take to be in the past, without exception. The little word stays in front.`,
        ),
        apart('Je | me | suis | levé.', 'I | myself | am | raised.', 'I got up.'),
        words(`
          je me suis levé = I got up = a man says this
          je me suis levée = I got up = a woman says this, and it sounds the same
          tu t’es lavé = you washed
          il s’est couché = he went to bed
          on s’est vus = we saw each other
          ils se sont vus = they saw each other`),
        text(`More verbs of this kind, for the whole day:`),
        words(`
          se réveiller = to wake up
          s’habiller = to get dressed
          se dépêcher = to hurry
          se reposer = to rest
          s’amuser = to have fun
          s’endormir = to fall asleep
          se souvenir de = to remember`),
        say(
          'Elle | s’ | est | réveillée | à | six | heures.',
          'She | herself | is | woken | at | six | hours.',
          'She woke up at six.',
        ),
        say('On | s’ | est | bien | amusés !', 'One | oneself | is | well | amused!', 'We had a lot of fun!'),
        words(`
          réveillé = woken up
          amusé = had fun`),
        why(`What you do with *se* ends up on you: you are the one who is washed, woken, up. So French says what you
          are now, and not what you have.`),
        text(`With “not”, the slices go around both small words and the verb to be.`),
        say(
          'Je | ne | me | suis | pas | dépêché.',
          'I | not | myself | am | not | hurried.',
          'I didn’t hurry.',
        ),
        words(`dépêché = hurried`),
        watch(`*Je me souviens de toi* has a *de* where English has nothing: I remember you. Think of “I remind myself
          of you”.`),
        words(`je me souviens = I remember`),
        remember(`*S’endormir* has *dormir* in it. *En* takes you into sleep.`),
      ],
    },
    {
      id: 'not-yet-never',
      title: 'Not yet, nobody, nothing',
      about: 'Every kind of “not”, in the past too',
      parts: [
        text(`In the past, *ne* and *pas* go around the first verb only. The second waits behind them.`),
        apart('Je | n’ | ai | pas | compris.', 'I | not | have | not | understood.', 'I didn’t understand.'),
        words(`
          comprendre = to understand
          je comprends = I understand
          compris = understood`),
        text(`The others stand in the same place as *pas*.`),
        words(`
          ne … pas encore = not yet
          ne … jamais = never
          ne … rien = nothing
          ne … plus = no longer
          ne … personne = nobody
          ne … que = only
          déjà = already`),
        say('Je | n’ | ai | rien | mangé.', 'I | not | have | nothing | eaten.', 'I didn’t eat anything.'),
        say(
          'Il | n’ | est | pas | encore | arrivé.',
          'He | not | is | not | yet | arrived.',
          'He hasn’t arrived yet.',
        ),
        text(`Only *personne* waits until the end, like the person it is about.`),
        apart('Je | n’ | ai | vu | personne.', 'I | not | have | seen | nobody.', 'I didn’t see anybody.'),
        text(
          `*Personne* and *rien* can also do something themselves. Then they come first, and the *ne* stays.`,
        ),
        say('Personne | ne | sait | ça.', 'Nobody | not | knows | that.', 'Nobody knows that.'),
        words(`
          il sait = he knows
          rien ne va = nothing works`),
        why(`*Une personne* is a person. Like *pas*, a step, it was once added to make “not” stronger: not a person.
          Now it can mean nobody all by itself.`),
        text(`And *ne … que* isn’t a “not” at all. It means: nothing but.`),
        apart(
          'Je | n’ | ai | que | dix | euros.',
          'I | not | have | but | ten | euros.',
          'I only have ten euros.',
        ),
        watch(`Two of these together don’t cancel each other, as they would in English. *Je ne dis jamais rien* is “I
          never say anything”.`),
        remember(`Who’s there? *Personne*: a person was asked for, and no person came.`),
      ],
    },
    {
      id: 'story-keys',
      title: 'Story: The lost keys',
      about: 'Two pasts in one story',
      parts: [
        text(`Listen for the two pasts. What was going on, and what happened?`),
        words(`
          perdre = to lose
          perdu = lost
          chercher = to look for
          cherché = looked for
          trouver = to find
          trouvé = found
          la poche = the pocket
          un sac = a bag
          le voisin = the neighbor
          rentrer = to go home
          rentré = gone home
          rire = to laugh
          ri = laughed`),
        ...story(
          say(
            'Hier | soir, | je | suis | rentré | à | onze | heures.',
            'Yesterday | evening, | I | am | gone home | at | eleven | hours.',
            'Last night, I came home at eleven.',
          ),
          say(
            'Il | pleuvait | et | j’ | étais | très | fatigué.',
            'It | was raining | and | I | was | very | tired.',
            'It was raining, and I was very tired.',
          ),
          say(
            'Devant | la | porte, | j’ | ai | cherché | mes | clés.',
            'In front of | the | door, | I | have | looked for | my | keys.',
            'In front of the door, I looked for my keys.',
          ),
          say(
            'D’abord | dans | ma | poche, | puis | dans | mon | sac.',
            'First | in | my | pocket, | then | in | my | bag.',
            'First in my pocket, then in my bag.',
          ),
          say('Rien.', 'Nothing.', 'Nothing.'),
          say(
            'J’ | ai | téléphoné | à | mon | frère, | mais | il | dormait.',
            'I | have | phoned | to | my | brother, | but | he | was sleeping.',
            'I called my brother, but he was asleep.',
          ),
          say(
            'Alors | je | me | suis | reposé | devant | la | porte | du | voisin.',
            'So | I | myself | am | rested | in front of | the | door | of the | neighbor.',
            'So I rested in front of the neighbor’s door.',
          ),
          say(
            'Après | dix | minutes, | le | voisin | a | ouvert.',
            'After | ten | minutes, | the | neighbor | has | opened.',
            'After ten minutes, the neighbor opened.',
          ),
          say(
            '« Vous | cherchez | quelque chose ? »',
            '“You | look for | some thing?”',
            '“Are you looking for something?”',
          ),
          say('« Oui, | mes | clés. »', '“Yes, | my | keys.”', '“Yes, my keys.”'),
          say(
            'Il | a | regardé | ma | porte, | et | il | a | ri.',
            'He | has | looked at | my | door, | and | he | has | laughed.',
            'He looked at my door, and he laughed.',
          ),
          say(
            'Les | clés | étaient | dans | la | porte | depuis | le | matin.',
            'The | keys | were | in | the | door | since | the | morning.',
            'The keys had been in the door since the morning.',
          ),
        ),
        words(`
          il dormait = he was sleeping
          reposé = rested
          ouvert = opened, open
          vous cherchez = you look for
          quelque chose = something`),
        why(`Look at the last sentence. The keys were there and still were when I looked. Since then, without an end:
          that is why it is *étaient*, with *depuis*.`),
        remember(`*Perdu* is lost. “Perdition” is from the same word: it is being lost for good.`),
      ],
    },
  ],
};
