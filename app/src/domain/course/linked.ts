/** Unit 22: causes, results, contrasts and goals: what holds a longer thought together. */

import { apart, remember, say, story, text, watch, why, words, type Unit } from './build';

export const linked: Unit = {
  title: 'How thoughts hang together',
  about: 'Cause, result, contrast and goal, in longer sentences',
  lessons: [
    {
      id: 'since-you-ask',
      title: 'Since you ask',
      about: 'More reasons than parce que',
      parts: [
        text(`*Parce que* gives a reason the other one doesn’t know. But reasons have shades. Is it known already? Is it good or bad? Do you
          even believe it?`),
        words(`
          puisque = since, as you know
          étant donné que = given that
          vu que = seeing that = in everyday talk
          à force de = by doing it again and again
          faute de = for lack of
          sous prétexte que = on the pretext that`),
        apart(
          'Puisque | tu | es | là, | aide-moi !',
          'Since | you | are | there, | help me!',
          'Since you’re here, help me!',
        ),
        why(`*Puisque* leans on something both of you can see. You are here, nobody doubts that. So it isn’t news, it is an argument. *Parce que*
          answers *pourquoi*. *Puisque* says: then it follows.`),
        say(
          'À force de | crier, | il | a | perdu | sa | voix.',
          'By force of | to shout, | he | has | lost | his | voice.',
          'He shouted so much that he lost his voice.',
        ),
        say(
          'Faute de | temps, | je | n’ | ai | rien | préparé.',
          'Lack of | time, | I | not | have | nothing | prepared.',
          'For lack of time, I haven’t prepared anything.',
        ),
        say(
          'Il | n’ | est | pas | venu, | sous prétexte qu’ | il | pleuvait.',
          'He | not | is | not | come, | under pretext that | it | was raining.',
          'He didn’t come, on the pretext that it was raining.',
        ),
        words(`
          la voix = the voice
          la faute = the fault, the mistake`),
        watch(
          `*Depuis que* is “since” in time. *Puisque* is “since” for a reason. English has one word for both, and French never mixes them.`,
        ),
        remember(`*Puisque* has *puis* in it, then. You are here, then help me.`),
      ],
    },
    {
      id: 'so-much-that',
      title: 'So tired that I fell asleep',
      about: 'Say what came of it',
      parts: [
        text(`A result can be simply next, *donc*. Or it can come because something was so much.`),
        words(`
          si … que = so … that
          tellement … que = so much … that
          tant de … que = so many … that
          si bien que = so that, with the result that
          de sorte que = so that
          d’où = hence, that’s where it comes from`),
        apart(
          'J’ | étais | si | fatigué | que | je | me | suis | endormi.',
          'I | was | so | tired | that | I | myself | am | fallen asleep.',
          'I was so tired that I fell asleep.',
        ),
        say(
          'Il | y | avait | tellement | de | monde | qu’ | on | est | partis.',
          'It | there | had | so much | of | world | that | one | is | left.',
          'There were so many people that we left.',
        ),
        say(
          'Il | a | plu, | si bien que | le | match | a | été | annulé.',
          'It | has | rained, | so well that | the | game | has | been | called off.',
          'It rained, so the game was called off.',
        ),
        words(`
          un match = a game, of sports
          annuler = to cancel
          annulé = canceled`),
        why(`These results really happened. So they take the plain shape. *De sorte que* can do both: with the plain shape it is what came of it,
          with the subjunctive it is what you wanted.`),
        text(`Verbs can carry a cause as well. The news is full of them.`),
        words(`
          causer = to cause
          provoquer = to provoke, to set off
          entraîner = to lead to
          être dû à = to be due to
          venir de = to come from`),
        say(
          'La | neige | a | provoqué | des | accidents.',
          'The | snow | has | provoked | some | accidents.',
          'The snow caused accidents.',
        ),
        say(
          'Le | retard | est | dû | à | la | grève.',
          'The | delay | is | due | to | the | strike.',
          'The delay is due to the strike.',
        ),
        watch(
          `*Si* has three jobs now: if, yes after a no, and so. Before a describing word it is always “so”: *si fatigué*.`,
        ),
        remember(
          `*Si bien que* begins like good news and ends like an excuse: so well that the game was off.`,
        ),
      ],
    },
    {
      id: 'whereas',
      title: 'Whereas, and try as I may',
      about: 'Put two things against each other',
      parts: [
        text(`“But” is a wall. These are finer: they set two things side by side and let you look.`),
        words(`
          alors que = whereas, when in fact
          tandis que = while, whereas
          au lieu de = instead of
          contrairement à = unlike
          malgré tout = in spite of everything
          toutefois = however = in writing
          néanmoins = nevertheless = in writing
          n’empêche que = all the same = in talk`),
        say(
          'Elle | est | calme, | alors que | son | frère | crie | tout le temps.',
          'She | is | calm, | whereas | her | brother | shouts | all the time.',
          'She’s calm, whereas her brother shouts all the time.',
        ),
        say(
          'Contrairement à | moi, | il | aime | se lever | tôt.',
          'Contrary to | me, | he | likes | to get himself up | early.',
          'Unlike me, he likes getting up early.',
        ),
        text(
          `And one that English has no neat word for. You try and try, and nothing comes of it: *avoir beau*.`,
        ),
        apart(
          'J’ | ai | beau | chercher, | je | ne | trouve | rien.',
          'I | have | beautiful | to search, | I | not | find | nothing.',
          'However hard I look, I can’t find anything.',
        ),
        words(`
          avoir beau = to do it in vain, try as one may
          j’ai beau chercher = however hard I look`),
        why(`It comes from a time when *avoir beau* was “to have a fine chance to”. Then people said it with a sigh: you have a fine chance to
          search! The sigh stayed, and the chance is gone.`),
        say(
          'Il | a | beau | être | riche, | il | n’ | est | pas | heureux.',
          'He | has | beautiful | to be | rich, | he | not | is | not | happy.',
          'He may be rich, but he isn’t happy.',
        ),
        watch(`After *avoir beau* no *mais* follows. The “but” is in it already.`),
        remember(`*J’ai beau* smiles and fails. A beautiful try, and nothing in the net.`),
      ],
    },
    {
      id: 'so-as-to',
      title: 'So as to, aiming at',
      about: 'Say what you want to reach',
      parts: [
        text(
          `*Pour* is always right. When you write, or want to be more exact, you can choose among its neighbors.`,
        ),
        words(`
          afin de = in order to
          afin que = so that = with the subjunctive
          de façon à = in such a way as to
          en vue de = with a view to
          un but = a goal, an aim
          avoir pour but de = to have as its aim
          viser à = to aim to
          histoire de = just to = in talk`),
        apart(
          'Il | épargne | afin de | pouvoir | voyager.',
          'He | saves | in order to | to be able | to travel.',
          'He’s saving up so he can travel.',
        ),
        words(`
          épargner = to save, money
          il épargne = he saves`),
        say(
          'Je | parle | lentement | afin que | tout le monde | comprenne.',
          'I | speak | slowly | so that | all the world | understand.',
          'I speak slowly so that everybody understands.',
        ),
        say(
          'Cette | loi | vise | à | protéger | la | forêt.',
          'This | law | aims | to | to protect | the | forest.',
          'This law aims to protect the forest.',
        ),
        say(
          'On | est | sortis, | histoire de | prendre | l’ | air.',
          'One | is | gone out, | story of | to take | the | air.',
          'We went out, just to get some air.',
        ),
        words(`
          l’air = the air
          prendre l’air = to get some air
          que tout le monde comprenne = that everybody understands`),
        why(
          `*Afin* has *fin* in it, the end. The end of a road is where you want to get to, and English says it too: to what end?`,
        ),
        watch(
          `*Le but* is also the goal in soccer. *But !* is what a whole stadium shouts, and nobody means “however”.`,
        ),
        remember(
          `*Histoire de* makes a goal so small that it is only a story: no reason, really, just to get out.`,
        ),
      ],
    },
    {
      id: 'signposts',
      title: 'First of all, as for, in the end',
      about: 'Lead someone through a longer talk',
      parts: [
        text(
          `When you talk or write for more than a minute, people need to know where they are. These are the signs at the corners.`,
        ),
        words(`
          tout d’abord = first of all
          de plus = moreover
          en outre = furthermore = in writing
          par ailleurs = in addition, on another note
          quant à = as for
          en ce qui concerne = as far as … is concerned
          non seulement = not only
          mais aussi = but also
          soit … soit = either … or
          en conclusion = in conclusion
          pour finir = to finish
          dans l’ensemble = on the whole`),
        say(
          'Tout d’abord, | je | voudrais | vous | remercier.',
          'All of first, | I | would like | you | to thank.',
          'First of all, I’d like to thank you.',
        ),
        words(`remercier = to thank`),
        apart('Quant à | moi, | je | reste.', 'As for | me, | I | stay.', 'As for me, I’m staying.'),
        say(
          'Il | est | non seulement | drôle, | mais aussi | très | gentil.',
          'He | is | not only | funny, | but also | very | kind.',
          'He’s not only funny but also very kind.',
        ),
        say(
          'On | y | va | soit | en | train, | soit | en | voiture.',
          'One | there | goes | be it | in | train, | be it | in | car.',
          'We’ll go either by train or by car.',
        ),
        why(`*Soit* is the subjunctive of *être*: be it. Be it by train, be it by car. So you have met it already, dressed as “either, or”. In
          math, people say it too: *soit un triangle*, let there be a triangle.`),
        words(`un triangle = a triangle`),
        say(
          'Dans l’ensemble, | ça | s’ | est | bien | passé.',
          'In the whole, | that | itself | is | well | passed.',
          'On the whole, it went well.',
        ),
        watch(
          `*Quant à* and *quand* sound almost alike, and even French people write one for the other. *Quant à* always has its *à*.`,
        ),
        remember(
          `Three steps carry any talk: *tout d’abord*, *de plus*, *pour finir*. Open the door, walk through the room, close it.`,
        ),
      ],
    },
    {
      id: 'for-and-against',
      title: 'For and against',
      about: 'Weigh something, and come to a view',
      parts: [
        words(`
          un avantage = an advantage
          un inconvénient = a drawback
          le pour et le contre = the pros and cons
          peser = to weigh
          il pèse = he weighs
          avoir tendance à = to tend to
          tenir compte de = to take into account
          dans la mesure où = insofar as
          une solution = a solution
          un argument = an argument
          convaincre = to convince
          convaincu = convinced`),
        text(
          `A good way to think out loud is to give both sides their turn, and then to say which one weighs more for you.`,
        ),
        say(
          'Le | premier | avantage, | c’ | est | le | prix.',
          'The | first | advantage, | this | is | the | price.',
          'The first advantage is the price.',
        ),
        say(
          'L’ | inconvénient, | c’ | est | qu’ | on | est | loin | de | tout.',
          'The | drawback, | this | is | that | one | is | far | from | everything.',
          'The drawback is that you’re far from everything.',
        ),
        apart(
          'J’ | ai | pesé | le | pour | et | le | contre.',
          'I | have | weighed | the | for | and | the | against.',
          'I’ve weighed the pros and cons.',
        ),
        say(
          'Il | faut | tenir compte | du | bruit.',
          'It | is necessary | to hold count | of the | noise.',
          'You have to take the noise into account.',
        ),
        say(
          'On | a | tendance à | oublier | ce | problème.',
          'One | has | tendency to | to forget | this | problem.',
          'People tend to forget this problem.',
        ),
        say(
          'Ton | argument | ne | m’ | a | pas | convaincu.',
          'Your | argument | not | me | has | not | convinced.',
          'Your argument didn’t convince me.',
        ),
        why(`Look how *l’inconvénient, c’est que* is built. First the headline, then the sentence. French loves to put a topic on the table and
          only then speak about it. It gives you time to think, too.`),
        watch(`*Un argument* is a reason, never a quarrel. When two people shout, that is *une dispute*.`),
        words(`une dispute = a quarrel`),
        remember(
          `*Peser* is what a scale does. Put *le pour* on one side and *le contre* on the other, and watch which one goes down.`,
        ),
      ],
    },
    {
      id: 'story-garden',
      title: 'Story: Garden or parking lot?',
      about: 'A whole building argues, step by step',
      parts: [
        text(
          `Behind the building there is an empty yard. Everybody has a plan for it, and everybody has an argument.`,
        ),
        words(`
          une cour = a courtyard
          se réunir = to meet, as a group
          ils se sont réunis = they met
          un habitant = an inhabitant
          garer = to park
          un légume = a vegetable
          planter = to plant
          planté = planted
          voter = to vote
          voté = voted
          une voix = a voice, a vote = the same in the plural
          une heure plus tard = an hour later
          un banc = a bench
          exactement = exactly`),
        ...story(
          say(
            'Les | habitants | se | sont | réunis | afin de | décider | de | l’ | avenir | de | la | cour.',
            'The | inhabitants | themselves | are | met | in order to | to decide | of | the | future | of | the | courtyard.',
            'The residents met to decide on the future of the courtyard.',
          ),
          say(
            '« Tout d’abord, | a | dit | le | voisin | du | troisième, | il | nous | faut | un | parking. »',
            '“All of first, | has | said | the | neighbor | of the | third, | it | to us | is necessary | a | parking lot.”',
            '“First of all,” said the neighbor from the fourth floor, “we need a parking lot.”',
          ),
          say(
            '« J’ | ai | beau | chercher, | je | ne | trouve | jamais | de | place. »',
            '“I | have | beautiful | to search, | I | not | find | never | of | place.”',
            '“However hard I look, I never find a space.”',
          ),
          say(
            '« Un | jardin | serait | non seulement | plus | beau, | mais aussi | moins | bruyant », | a | répondu | Nina.',
            '“A | garden | would be | not only | more | beautiful, | but also | less | noisy,” | has | answered | Nina.',
            '“A garden would be not only prettier but also quieter,” answered Nina.',
          ),
          say(
            'On | a | tellement | crié | que | le | chat | est | parti.',
            'One | has | so much | shouted | that | the | cat | is | left.',
            'People shouted so much that the cat left.',
          ),
          say(
            'Une | heure | plus | tard, | on | a | enfin | voté.',
            'One | hour | more | late, | one | has | finally | voted.',
            'An hour later, they finally voted.',
          ),
          say(
            'Il | y | a | eu | exactement | autant | de | voix | pour | le | jardin | que | pour | le | parking.',
            'It | there | has | had | exactly | as much | of | votes | for | the | garden | as | for | the | parking lot.',
            'There were exactly as many votes for the garden as for the parking lot.',
          ),
          say(
            'Mamie, | qui | n’ | avait | rien | dit, | a | levé | la | main.',
            'Grandma, | who | not | had | nothing | said, | has | raised | the | hand.',
            'Grandma, who hadn’t said anything, raised her hand.',
          ),
          say(
            '« Puisque | personne | n’ | est | d’accord, | je | propose | un | banc. »',
            '“Since | nobody | not | is | of accord, | I | propose | a | bench.”',
            '“Since nobody agrees, I suggest a bench.”',
          ),
          say(
            'Aujourd’hui, | le | voisin | du | troisième | y | est | assis | tous les jours.',
            'Today, | the | neighbor | of the | third | there | is | seated | all the days.',
            'Today, the neighbor from the fourth floor sits there every day.',
          ),
          say(
            'Il | a | planté | des | tomates | autour, | et | il | a | vendu | sa | voiture.',
            'He | has | planted | some | tomatoes | around, | and | he | has | sold | his | car.',
            'He has planted tomatoes around it, and he has sold his car.',
          ),
        ),
        words(`
          l’avenir = the future
          une tomate = a tomato
          autour = around
          vendu = sold`),
        why(`The third floor in France is the fourth in America, because French counts the floors above the ground: *premier étage* is one flight
          up.`),
        remember(`*Une voix* is a voice and a vote. Whoever votes speaks, and it counts once, however loud.`),
      ],
    },
  ],
};
