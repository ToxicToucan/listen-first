/**
 * Short stories beside the lessons, from A1 to B2. Each comes after a unit, uses only what was taught up to there,
 * and has its few new words on top. `tests/course.test.ts` checks that. They are made like a lesson, so the same
 * page shows and reads them.
 */

import { asking } from './asking';
import { before } from './before';
import { say, story, words, type Lesson, type Unit } from './build';
import { comparing } from './comparing';
import { doing } from './doing';
import { feeling } from './feeling';
import { finer } from './finer';
import { linked } from './linked';
import { numbers } from './numbers';
import { ownVoice } from './own-voice';
import { past } from './past';
import { reporting } from './reporting';
import { society } from './society';
import { supposing } from './supposing';
import { talking } from './talking';
import { telling } from './telling';
import { things } from './things';

/** `after` is the unit that has to be done for it. */
export type Tale = Lesson & { after: Unit };

/** How many words it has that no lesson before it taught. */
export const newIn = ({ parts }: Tale): number =>
  parts.reduce((sum, part) => sum + (part.kind === 'words' ? part.rows.length : 0), 0);
/** The story by itself, in French. */
export const storyText = ({ parts }: Tale): string =>
  parts.flatMap((part) => (part.kind === 'story' ? part.lines : [])).join(' ');

export const stories: Tale[] = [
  {
    id: 'tale-two-homes',
    after: things,
    title: 'The cat with two homes',
    about: 'Marie looks for her cat',
    parts: [
      words(`
        sur = on
        sous = under
      `),
      ...story(
        say('Où | est | le chat | de Marie ?', 'where | is | the cat | of Marie', 'Where is Marie’s cat?'),
        say(
          'Il est | petit, | noir | et très beau.',
          'he is | small, | black | and very handsome',
          'He is small, black and very handsome.',
        ),
        say('Sous | le lit ? | Non.', 'under | the bed | no', 'Under the bed? No.'),
        say('Sur | la table ? | Non.', 'on | the table | no', 'On the table? No.'),
        say('Mais | la porte | est ouverte.', 'but | the door | is open', 'But the door is open.'),
        say(
          '« Bonjour, Léo. | Mon chat | est ici ? »',
          'good day, Léo | my cat | is here',
          '“Hello, Léo. Is my cat here?”',
        ),
        say(
          '« Ton chat ? | Non, | ce chat noir | est mon chat ! »',
          'your cat | no | this cat black | is my cat',
          '“Your cat? No, this black cat is my cat!”',
        ),
        say(
          'Et le chat ? | Il est | sur le lit | de Léo.',
          'and the cat | he is | on the bed | of Léo',
          'And the cat? He is on Léo’s bed.',
        ),
        say(
          'Un chat, | deux maisons | et deux bons lits.',
          'one cat | two houses | and two good beds',
          'One cat, two houses and two good beds.',
        ),
      ),
    ],
  },
  {
    id: 'tale-dog-cake',
    after: doing,
    title: 'The black cake',
    about: 'Léo bakes for Nina',
    parts: [
      words(`
        il dit = he says
      `),
      ...story(
        say(
          'Nina | a vingt ans | ce soir.',
          'Nina | has twenty years | this evening',
          'Nina turns twenty tonight.',
        ),
        say('Léo | fait | un gâteau.', 'Léo | makes | a cake', 'Léo is making a cake.'),
        say('Il attend | une heure.', 'he waits | an hour', 'He waits an hour.'),
        say(
          'Le gâteau | est petit, | noir | et très chaud.',
          'the cake | is small, | black | and very hot',
          'The cake is small, black and very hot.',
        ),
        say(
          '« Ce n’est pas | grave », | dit | Léo.',
          'it is not | serious | says | Léo',
          '“Never mind,” says Léo.',
        ),
        say(
          'Il y a | une boulangerie | dans la rue, | et il prend | un beau gâteau blanc.',
          'there is | a bakery | in the street | and he takes | a beautiful cake white',
          'There is a bakery in the street, and he gets a beautiful white cake.',
        ),
        say(
          'Nina | regarde | le gâteau. | « C’est | ton gâteau ? »',
          'Nina | looks at | the cake | it is | your cake',
          'Nina looks at the cake. “Is this your cake?”',
        ),
        say('« Oui ! | Il est beau ? »', 'yes | it is beautiful', '“Yes! Isn’t it beautiful?”'),
        say(
          '« Et | ce gâteau noir, | là ? »',
          'and | this cake black | there',
          '“And that black cake over there?”',
        ),
        say(
          '« Ça ? | C’est le gâteau | de mon chien. »',
          'that | it is the cake | of my dog',
          '“That? That’s my dog’s cake.”',
        ),
        say(
          'Mais | le chien | n’a pas | faim.',
          'but | the dog | has not | hunger',
          'But the dog isn’t hungry.',
        ),
      ),
    ],
  },
  {
    id: 'tale-wrong-train',
    after: asking,
    title: 'To the sea',
    about: 'Paul takes a train',
    parts: [
      words(`
        la mer = the sea
        aussi = also, too
      `),
      ...story(
        say(
          'Paul | veut aller | à la mer.',
          'Paul | wants to go | to the sea',
          'Paul wants to go to the sea.',
        ),
        say(
          'À la gare, | il prend | un billet | et il prend | le train.',
          'at the station | he takes | a ticket | and he takes | the train',
          'At the station he gets a ticket and takes the train.',
        ),
        say(
          'Une vieille femme | est là, | avec | un petit chien.',
          'an old woman | is there | with | a little dog',
          'An old woman is there, with a little dog.',
        ),
        say(
          'Un homme | vient. | « Vos billets, | s’il vous plaît. »',
          'a man | comes | your tickets | if it you pleases',
          'A man comes. “Your tickets, please.”',
        ),
        say(
          '« Vous allez où, | monsieur ? » | « Je vais | à la mer. »',
          'you go where | sir | I go | to the sea',
          '“Where are you going, sir?” “I’m going to the sea.”',
        ),
        say(
          '« À la mer ? | Mais ce train | va | à la montagne ! »',
          'to the sea | but this train | goes | to the mountain',
          '“To the sea? But this train goes to the mountains!”',
        ),
        say(
          'Paul | a chaud. | « Qu’est-ce que | je peux faire ? »',
          'Paul | has hot | what is it that | I can do',
          'Paul feels hot. “What can I do?”',
        ),
        say(
          '« Rien. | Vous devez | attendre | une heure. »',
          'nothing | you must | wait | an hour',
          '“Nothing. You have to wait an hour.”',
        ),
        say(
          'Paul | regarde | la vieille femme. | « Et vous, | vous allez | à la montagne ? »',
          'Paul | looks at | the old woman | and you | you go | to the mountain',
          'Paul looks at the old woman. “And you, are you going to the mountains?”',
        ),
        say(
          '« Moi ? | Non, | je vais | à la mer | aussi ! »',
          'me | no | I go | to the sea | also',
          '“Me? No, I’m going to the sea too!”',
        ),
        say(
          'Ils mangent | du chocolat | ensemble, | et le petit chien | regarde | la montagne.',
          'they eat | of the chocolate | together | and the little dog | looks at | the mountain',
          'They eat chocolate together, and the little dog looks at the mountains.',
        ),
      ),
    ],
  },
  {
    id: 'tale-market-price',
    after: numbers,
    title: 'Grandma gets a good price',
    about: 'Saturday at the market',
    parts: [
      words(`
        un marché = a market
        un vendeur = a seller
        bravo ! = well done!
      `),
      ...story(
        say(
          'Samedi matin, | Mamie | va | au marché | avec Léo.',
          'Saturday morning | Grandma | goes | to the market | with Léo',
          'On Saturday morning, Grandma goes to the market with Léo.',
        ),
        say(
          '« Combien | coûte | ce fromage ? »',
          'how much | costs | this cheese',
          '“How much is this cheese?”',
        ),
        say(
          '« Vingt euros, | madame. » | « C’est | trop cher ! »',
          'twenty euros | madam | it is | too dear',
          '“Twenty euros, madam.” “That’s too expensive!”',
        ),
        say(
          '« D’accord, | quinze euros. » | « Dix. »',
          'of agreement | fifteen euros | ten',
          '“All right, fifteen euros.” “Ten.”',
        ),
        say(
          '« Douze euros, | avec six œufs. »',
          'twelve euros | with six eggs',
          '“Twelve euros, with six eggs.”',
        ),
        say(
          '« Dix euros, | avec les œufs | et une bouteille | de lait. »',
          'ten euros | with the eggs | and a bottle | of milk',
          '“Ten euros, with the eggs and a bottle of milk.”',
        ),
        say(
          'Le vendeur | regarde | Mamie. | « Bon, | d’accord. »',
          'the seller | looks at | Grandma | good | of agreement',
          'The seller looks at Grandma. “Well, all right.”',
        ),
        say(
          '« Bravo, Mamie ! » | dit Léo. | « Ce n’est pas | cher ! »',
          'well done, Grandma | says Léo | it is not | dear',
          '“Well done, Grandma!” says Léo. “That’s very cheap!”',
        ),
        say(
          '« Ce vendeur, | c’est | mon frère. | Chaque samedi, | il dit vingt, | et chaque samedi, | je paye dix. »',
          'this seller | it is | my brother | each Saturday | he says twenty | and each Saturday | I pay ten',
          '“That seller is my brother. Every Saturday he says twenty, and every Saturday I pay ten.”',
        ),
      ),
    ],
  },
  {
    id: 'tale-old-radio',
    after: past,
    title: 'The old radio',
    about: 'Two hours at Grandpa’s',
    parts: [
      words(`
        marcher = to work, to walk = a machine walks when it works
      `),
      ...story(
        say(
          'Hier, | Léo | est allé | chez | son grand-père.',
          'yesterday | Léo | is gone | at the home of | his grandfather',
          'Yesterday Léo went to see his grandfather.',
        ),
        say(
          'Sur la table, | il y avait | une vieille radio.',
          'on the table | there was | an old radio',
          'On the table there was an old radio.',
        ),
        say(
          '« Elle ne marche plus », | a dit | son grand-père.',
          'she walks no more | has said | his grandfather',
          '“It doesn’t work any more,” said his grandfather.',
        ),
        say('Léo | a travaillé | deux heures.', 'Léo | has worked | two hours', 'Léo worked for two hours.'),
        say(
          'Son grand-père | le regardait, | et il parlait | de sa vie.',
          'his grandfather | him watched | and he talked | of his life',
          'His grandfather watched him and talked about his life.',
        ),
        say(
          'À midi, | la radio | a parlé : | « Demain, | il fera beau. »',
          'at noon | the radio | has spoken | tomorrow | it will make beautiful',
          'At noon the radio spoke: “Tomorrow the weather will be nice.”',
        ),
        say(
          'Léo | était content. | Il avait soif, | et il est allé | dans la cuisine.',
          'Léo | was happy | he had thirst | and he is gone | into the kitchen',
          'Léo was happy. He was thirsty, and he went into the kitchen.',
        ),
        say(
          'Là, | il a vu | une nouvelle radio, | très belle.',
          'there | he has seen | a new radio | very beautiful',
          'There he saw a new radio, a very beautiful one.',
        ),
        say(
          '« Tu as | une nouvelle radio ! | Et moi, | j’ai travaillé | deux heures ! »',
          'you have | a new radio | and me | I have worked | two hours',
          '“You have a new radio! And I worked for two hours!”',
        ),
        say(
          '« Oui. | Et tu es resté | deux heures | avec moi. »',
          'yes | and you are stayed | two hours | with me',
          '“Yes. And you stayed with me for two hours.”',
        ),
      ),
    ],
  },
  {
    id: 'tale-empty-street',
    after: telling,
    title: 'Where is everybody?',
    about: 'Nina wakes up late',
    parts: [
      words(`
        en retard = late
        les chaussures = the shoes
      `),
      ...story(
        say(
          'Nina | s’est réveillée | à neuf heures.',
          'Nina | herself is woken | at nine hours',
          'Nina woke up at nine.',
        ),
        say(
          '« Neuf heures ! | Je suis | en retard ! »',
          'nine hours | I am | in lateness',
          '“Nine o’clock! I’m late!”',
        ),
        say(
          'Elle s’est habillée | vite, | et elle n’a rien mangé.',
          'she herself is dressed | fast | and she has nothing eaten',
          'She got dressed quickly and ate nothing.',
        ),
        say(
          'Dans la rue, | elle a attendu | le bus | pendant vingt minutes.',
          'in the street | she has waited for | the bus | during twenty minutes',
          'In the street she waited for the bus for twenty minutes.',
        ),
        say(
          'Le bus | n’est pas venu, | et il n’y avait | personne.',
          'the bus | is not come | and there was | nobody',
          'The bus didn’t come, and there was nobody.',
        ),
        say(
          'Enfin, | elle a trouvé | un voisin | devant la boulangerie.',
          'finally | she has found | a neighbor | in front of the bakery',
          'At last she found a neighbor in front of the bakery.',
        ),
        say(
          '« Où est le bus ? | Où est | tout le monde ? »',
          'where is the bus | where is | all the world',
          '“Where is the bus? Where is everybody?”',
        ),
        say(
          'Le voisin | a ri. | « Tout le monde | dort. | C’est dimanche ! »',
          'the neighbor | has laughed | all the world | sleeps | it is Sunday',
          'The neighbor laughed. “Everybody is asleep. It’s Sunday!”',
        ),
        say(
          'Nina | est rentrée, | elle s’est couchée, | et elle a dormi | avec ses chaussures.',
          'Nina | is gone home | she herself is laid down | and she has slept | with her shoes',
          'Nina went home, went to bed, and slept with her shoes on.',
        ),
      ),
    ],
  },
  {
    id: 'tale-two-cafes',
    after: comparing,
    title: 'The best café in the world',
    about: 'Two cafés in one street',
    parts: [
      words(`
        un panneau = a sign
      `),
      ...story(
        say(
          'Dans ma rue, | il y a | deux cafés, | l’un | en face de l’autre.',
          'in my street | there is | two cafés | the one | in face of the other',
          'In my street there are two cafés, one across from the other.',
        ),
        say(
          'Le café de Paul | est plus grand, | mais chez Marie, | c’est moins cher.',
          'the café of Paul | is more big | but at Marie’s | it is less dear',
          'Paul’s café is bigger, but it’s cheaper at Marie’s.',
        ),
        say(
          'Un jour, | Paul | a mis un panneau | devant sa porte : | « Le meilleur café | de la ville. »',
          'one day | Paul | has put a sign | in front of his door | the best café | of the town',
          'One day Paul put a sign in front of his door: “The best café in town.”',
        ),
        say(
          'Le lendemain, | Marie | a mis | un panneau plus grand : | « Le meilleur café | du monde. »',
          'the next day | Marie | has put | a sign more big | the best café | of the world',
          'The next day Marie put up a bigger sign: “The best café in the world.”',
        ),
        say(
          'Tous les jours, | les panneaux | étaient plus grands.',
          'all the days | the signs | were more big',
          'Every day the signs were bigger.',
        ),
        say(
          'Enfin, | Paul | a mis | un tout petit panneau : | « Le meilleur café | de la rue. »',
          'finally | Paul | has put | a quite small sign | the best café | of the street',
          'In the end Paul put up a tiny sign: “The best café in the street.”',
        ),
        say(
          'Marie | l’a vu, | et elle a beaucoup ri.',
          'Marie | it has seen | and she has much laughed',
          'Marie saw it, and she laughed a lot.',
        ),
        say(
          '« Ton café | est meilleur, | c’est vrai. | Mais mes gâteaux | sont meilleurs | que tes gâteaux. »',
          'your coffee | is better | it is true | but my cakes | are better | than your cakes',
          '“Your coffee is better, that’s true. But my cakes are better than your cakes.”',
        ),
        say(
          'Depuis ce jour, | Paul | vend les gâteaux | de Marie, | et Marie | vend le café | de Paul.',
          'since this day | Paul | sells the cakes | of Marie | and Marie | sells the coffee | of Paul',
          'Since that day, Paul sells Marie’s cakes, and Marie sells Paul’s coffee.',
        ),
      ),
    ],
  },
  {
    id: 'tale-wrong-number',
    after: talking,
    title: 'The wrong number',
    about: 'A call, and a chocolate cake',
    parts: [
      words(`
        le téléphone = the telephone
      `),
      ...story(
        say(
          'Un soir, | le téléphone | a sonné | chez Nina.',
          'one evening | the telephone | has rung | at Nina’s',
          'One evening the phone rang at Nina’s.',
        ),
        say(
          '« Allô ? | C’est Mamie. | Tu viens | dimanche ? »',
          'hello | it is Grandma | you come | Sunday',
          '“Hello? It’s Grandma. Are you coming on Sunday?”',
        ),
        say(
          'Mais | ce n’était pas | la grand-mère | de Nina.',
          'but | it was not | the grandmother | of Nina',
          'But it wasn’t Nina’s grandmother.',
        ),
        say(
          '« Je suis désolée, madame, | mais | qui est | à l’appareil ? »',
          'I am sorry, madam | but | who is | at the device',
          '“I’m sorry, but who is this?”',
        ),
        say(
          '« C’est Jeanne, | la grand-mère | de Paul. | J’ai fait | un gâteau, | et il ne me rappelle jamais. »',
          'it is Jeanne | the grandmother | of Paul | I have made | a cake | and he me calls back never',
          '“It’s Jeanne, Paul’s grandmother. I made a cake, and he never calls me back.”',
        ),
        say(
          '« Quel dommage ! | Quel gâteau ? » | a demandé | Nina.',
          'what damage | what cake | has asked | Nina',
          '“What a shame! What cake?” asked Nina.',
        ),
        say(
          '« Un gâteau | au chocolat. | Ça vous dit ? »',
          'a cake | to the chocolate | that you says',
          '“A chocolate cake. How does that sound?”',
        ),
        say(
          'Dimanche, | Nina | est allée | chez Jeanne | avec une bouteille | de vin.',
          'Sunday | Nina | is gone | at Jeanne’s | with a bottle | of wine',
          'On Sunday Nina went to Jeanne’s with a bottle of wine.',
        ),
        say(
          'À trois heures, | quelqu’un | a sonné. | C’était Paul !',
          'at three hours | someone | has rung | it was Paul',
          'At three o’clock someone rang the bell. It was Paul!',
        ),
        say(
          '« Désolé, Mamie. | Tu m’as manqué. | Et vous, | qui êtes-vous ? »',
          'sorry, Grandma | you to me have lacked | and you | who are you',
          '“Sorry, Grandma. I missed you. And who are you?”',
        ),
        say(
          '« Moi ? | Je suis une amie | qui répond | au téléphone. »',
          'me | I am a friend | who answers | to the telephone',
          '“Me? I’m a friend who answers the phone.”',
        ),
      ),
    ],
  },
  {
    id: 'tale-lost-ring',
    after: before,
    title: 'The married carrot',
    about: 'A ring lost forty years ago',
    parts: [
      words(`
        une bague = a ring
        une carotte = a carrot
      `),
      ...story(
        say(
          'Il y a quarante ans, | Mamie | a perdu | sa bague.',
          'forty years ago | Grandma | has lost | her ring',
          'Forty years ago Grandma lost her ring.',
        ),
        say(
          'C’était la bague | que son mari | lui avait donnée.',
          'it was the ring | that her husband | to her had given',
          'It was the ring her husband had given her.',
        ),
        say(
          'Elle l’avait cherchée | pendant des semaines, | et puis | elle l’avait oubliée.',
          'she it had looked for | during weeks | and then | she it had forgotten',
          'She had looked for it for weeks, and then she had forgotten it.',
        ),
        say(
          'Samedi, | Léo | l’aidait | dans le jardin. | Il faisait chaud.',
          'Saturday | Léo | her helped | in the garden | it made hot',
          'On Saturday Léo was helping her in the garden. It was hot.',
        ),
        say(
          'Soudain, | il s’est arrêté. | Une petite carotte | portait | quelque chose.',
          'suddenly | he himself is stopped | a little carrot | wore | something',
          'Suddenly he stopped. A little carrot was wearing something.',
        ),
        say(
          '« Mamie, | viens voir ! | Cette carotte | est mariée ! »',
          'Grandma | come see | this carrot | is married',
          '“Grandma, come and see! This carrot is married!”',
        ),
        say(
          'Mamie | a mis | ses lunettes, | et elle n’a rien dit.',
          'Grandma | has put | her glasses | and she has nothing said',
          'Grandma put on her glasses, and she said nothing.',
        ),
        say(
          'C’était sa bague. | La carotte | avait grandi | dans la bague.',
          'it was her ring | the carrot | had grown up | in the ring',
          'It was her ring. The carrot had grown inside it.',
        ),
        say(
          'Le soir, | elle a mis | la bague | sur la table, | devant son mari.',
          'the evening | she has put | the ring | on the table | in front of her husband',
          'In the evening she put the ring on the table, in front of her husband.',
        ),
        say(
          '« Tu vois, | a-t-il dit, | je t’avais dit | de chercher | dans le jardin. »',
          'you see | has he said | I to you had said | to search | in the garden',
          '“You see,” he said, “I had told you to look in the garden.”',
        ),
      ),
    ],
  },
  {
    id: 'tale-first-class',
    after: feeling,
    title: 'The first day',
    about: 'Nina teaches for the first time',
    parts: [
      words(`
        une classe = a class, a classroom
        sévère = strict
      `),
      ...story(
        say(
          'C’était la première fois | que Nina | enseignait.',
          'it was the first time | that Nina | taught',
          'It was the first time Nina was teaching.',
        ),
        say(
          'Elle avait peur | que sa classe | soit difficile.',
          'she had fear | that her class | be difficult',
          'She was afraid her class would be difficult.',
        ),
        say(
          '« Il faut | dormir », | lui a dit | Léo. | « Tout ira bien. »',
          'it is necessary | to sleep | to her has said | Léo | all will go well',
          '“You need to sleep,” Léo told her. “Everything will be fine.”',
        ),
        say(
          'Le matin, | quand elle est entrée | dans la classe, | il n’y avait | pas un bruit.',
          'the morning | when she is entered | into the class | there was | not a noise',
          'In the morning, when she came into the classroom, there wasn’t a sound.',
        ),
        say(
          '« Bonjour, | je m’appelle Nina. | Je suis contente | d’être là, | mais j’ai un peu peur. »',
          'good day | I myself call Nina | I am happy | of to be there | but I have a little fear',
          '“Hello, my name is Nina. I’m happy to be here, but I’m a little scared.”',
        ),
        say(
          'Un petit garçon | a levé | la main : | « Nous aussi, | madame. »',
          'a little boy | has raised | the hand | we too | madam',
          'A little boy raised his hand: “So are we, miss.”',
        ),
        say('« De quoi | avez-vous peur ? »', 'of what | have you fear', '“What are you afraid of?”'),
        say(
          '« On a peur | que vous soyez | sévère. »',
          'one has fear | that you be | strict',
          '“We’re afraid that you’re strict.”',
        ),
        say(
          'Nina | a ri, | et toute la classe | a ri | avec elle.',
          'Nina | has laughed | and all the class | has laughed | with her',
          'Nina laughed, and the whole class laughed with her.',
        ),
        say(
          'Le soir, | Léo | lui a demandé | comment | ça s’était passé.',
          'the evening | Léo | to her has asked | how | that itself was passed',
          'In the evening Léo asked her how it had gone.',
        ),
        say(
          '« Très bien ! | Mais | il ne faut pas | que ma classe | sache | que je suis gentille. »',
          'very well | but | it must not | that my class | know | that I am kind',
          '“Very well! But my class mustn’t find out that I’m nice.”',
        ),
      ),
    ],
  },
  {
    id: 'tale-red-hat',
    after: supposing,
    title: 'The red hat',
    about: 'If Paul had caught his bus',
    parts: [
      words(`
        à pied = on foot
      `),
      ...story(
        say(
          'Si Paul | avait pris | le bus, | il serait arrivé | à l’heure.',
          'if Paul | had taken | the bus | he would be arrived | at the hour',
          'If Paul had taken the bus, he would have arrived on time.',
        ),
        say(
          'Mais | il avait oublié | ses clés, | et il a dû rentrer | chez lui.',
          'but | he had forgotten | his keys | and he has had to go back | to his home',
          'But he had forgotten his keys, and he had to go back home.',
        ),
        say(
          'Quand il est revenu, | le bus | était parti.',
          'when he is come back | the bus | was left',
          'When he came back, the bus had left.',
        ),
        say(
          '« J’aurais dû | partir | plus tôt ! » | a-t-il dit.',
          'I would have had to | leave | more early | has he said',
          '“I should have left earlier!” he said.',
        ),
        say(
          'À côté de lui, | il y avait | une femme | avec un grand chapeau rouge. | « Moi aussi », | a-t-elle répondu.',
          'beside him | there was | a woman | with a big hat red | me too | has she answered',
          'Next to him there was a woman with a big red hat. “So should I,” she answered.',
        ),
        say(
          'Ils sont allés | en ville | à pied, | et ils ont parlé | tout le temps.',
          'they are gone | into town | on foot | and they have talked | all the time',
          'They walked into town, and they talked the whole time.',
        ),
        say(
          'Aujourd’hui, | ils sont mariés, | et ils ont | deux enfants.',
          'today | they are married | and they have | two children',
          'Today they are married and have two children.',
        ),
        say(
          '« Si tu n’avais pas oublié | tes clés, | on ne se serait jamais rencontrés », | dit-elle souvent.',
          'if you had not forgotten | your keys | one oneself would never be met | says she often',
          '“If you hadn’t forgotten your keys, we would never have met,” she often says.',
        ),
        say('Paul | ne répond jamais.', 'Paul | answers never', 'Paul never answers.'),
        say(
          'Ce matin-là, | ses clés | étaient dans sa poche. | Il avait vu | le chapeau rouge.',
          'that morning | his keys | were in his pocket | he had seen | the hat red',
          'That morning his keys were in his pocket. He had seen the red hat.',
        ),
      ),
    ],
  },
  {
    id: 'tale-grandma-secret',
    after: reporting,
    title: 'Grandma’s secret',
    about: 'A reporter calls a woman of a hundred',
    parts: [
      words(`
        un secret = a secret
        publier = to publish
        énorme = huge
      `),
      ...story(
        say(
          'Le jour | de ses cent ans, | Mamie | a reçu | un journaliste.',
          'the day | of her hundred years | Grandma | has received | a journalist',
          'On her hundredth birthday a reporter came to see Grandma.',
        ),
        say(
          'Il voulait savoir | ce qu’elle faisait | pour rester | en bonne santé.',
          'he wanted to know | that which she did | for to stay | in good health',
          'He wanted to know what she did to stay healthy.',
        ),
        say(
          'Elle lui a expliqué | qu’elle marchait | tous les jours | et qu’elle détestait | le sucre.',
          'she to him has explained | that she walked | all the days | and that she hated | the sugar',
          'She explained that she walked every day and that she hated sugar.',
        ),
        say(
          'Il lui a demandé | si elle avait toujours été | aussi sage. | « Tout à fait », | a-t-elle répondu.',
          'he to her has asked | if she had always been | so well behaved | quite | has she answered',
          'He asked her if she had always been so good. “Absolutely,” she answered.',
        ),
        say(
          'Le lendemain, | l’article | a été publié : | « Le secret | de Mamie : | pas de sucre. »',
          'the next day | the article | has been published | the secret | of Grandma | not of sugar',
          'The next day the article was published: “Grandma’s secret: no sugar.”',
        ),
        say(
          'Léo | est venu la voir | avec le journal, | et il l’a trouvée | devant un énorme gâteau | au chocolat.',
          'Léo | is come her see | with the newspaper | and he her has found | in front of a huge cake | to the chocolate',
          'Léo came to see her with the newspaper, and he found her in front of a huge chocolate cake.',
        ),
        say(
          '« Mamie ! | Tu as dit | que tu détestais | le sucre ! »',
          'Grandma | you have said | that you hated | the sugar',
          '“Grandma! You said you hated sugar!”',
        ),
        say(
          '« Il voulait un secret, | alors | je lui en ai donné un. »',
          'he wanted a secret | so | I to him of them have given one',
          '“He wanted a secret, so I gave him one.”',
        ),
        say(
          '« Et le vrai secret, | c’est quoi ? »',
          'and the true secret | it is what',
          '“And what’s the real secret?”',
        ),
        say(
          '« Le chocolat. | Mais si | tout le monde | le savait, | il n’y en aurait plus | pour moi. »',
          'the chocolate | but if | all the world | it knew | there of it would be no more | for me',
          '“Chocolate. But if everybody knew, there wouldn’t be any left for me.”',
        ),
      ),
    ],
  },
  {
    id: 'tale-village-clock',
    after: finer,
    title: 'The clock in the tower',
    about: 'A village where nobody was on time',
    parts: [
      words(`
        un village = a village
        une horloge = a clock = a big one, on a tower
        une tour = a tower
        une catastrophe = a disaster
      `),
      ...story(
        say(
          'Il était une fois | un village | où personne | n’était jamais | à l’heure.',
          'it was one time | a village | where nobody | was ever | at the hour',
          'Once upon a time there was a village where nobody was ever on time.',
        ),
        say(
          'L’horloge | de la tour | s’était arrêtée | trente ans | plus tôt.',
          'the clock | of the tower | itself was stopped | thirty years | more early',
          'The clock in the tower had stopped thirty years earlier.',
        ),
        say(
          'Un soir, | un vieil homme | arriva. | « Je peux la réparer », | dit-il | au roi.',
          'one evening | an old man | arrived | I can her repair | said he | to the king',
          'One evening an old man arrived. “I can repair it,” he told the king.',
        ),
        say(
          'Il entra | dans la tour, | et il n’en sortit | que le matin.',
          'he entered | into the tower | and he from it went out | only the morning',
          'He went into the tower, and he didn’t come out until morning.',
        ),
        say(
          'Ce jour-là, | tout le monde | put lire | l’heure. | Quelle catastrophe !',
          'that day | all the world | could read | the hour | what disaster',
          'That day everybody could read the time. What a disaster!',
        ),
        say(
          'Le boulanger | vit | qu’il se levait | trop tard, | et le médecin | vit | qu’il dormait trop.',
          'the baker | saw | that he himself got up | too late | and the doctor | saw | that he slept too much',
          'The baker saw that he got up too late, and the doctor saw that he slept too much.',
        ),
        say(
          'Les enfants | eurent peur | d’être en retard, | et personne | ne prit plus | le temps | de parler.',
          'the children | had fear | of to be late | and nobody | took any more | the time | of to talk',
          'The children were afraid of being late, and nobody took the time to talk any more.',
        ),
        say(
          'Au bout d’une semaine, | le roi | appela | le vieil homme. | « Pouvez-vous | l’arrêter ? »',
          'at the end of a week | the king | called | the old man | can you | it stop',
          'After a week the king called the old man. “Can you stop it?”',
        ),
        say(
          '« Bien sûr, | répondit-il. | C’est moi | qui l’avais arrêtée | la première fois. »',
          'well sure | answered he | it is me | who it had stopped | the first time',
          '“Of course,” he answered. “I’m the one who stopped it the first time.”',
        ),
      ),
    ],
  },
  {
    id: 'tale-night-piano',
    after: linked,
    title: 'Who plays at night?',
    about: 'The neighbors hold a meeting',
    parts: [
      words(`
        un fantôme = a ghost
        tranquillement = calmly
      `),
      ...story(
        say(
          'Depuis des mois, | le voisin | du deuxième | entendait | du bruit | toute la nuit.',
          'since months | the neighbor | of the second | heard | noise | all the night',
          'For months the neighbor on the second floor had been hearing noise all night.',
        ),
        say(
          'Vu que | personne | ne l’écoutait, | il a demandé | une réunion.',
          'seen that | nobody | him listened to | he has asked for | a meeting',
          'As nobody listened to him, he asked for a meeting.',
        ),
        say(
          '« Non seulement | on marche | chez Mamie, | a-t-il dit, | mais en plus, | on joue | du piano ! »',
          'not only | one walks | at Grandma’s | has he said | but in addition | one plays | of the piano',
          '“Not only do people walk around at Grandma’s,” he said, “but on top of that they play the piano!”',
        ),
        say(
          '« Chez moi ? | a répondu | Mamie. | Je suis seule, | et je me couche | à neuf heures. »',
          'at my place | has answered | Grandma | I am alone | and I myself lay down | at nine hours',
          '“At my place?” answered Grandma. “I’m alone, and I go to bed at nine.”',
        ),
        say(
          'Afin d’être sûrs, | les habitants | sont tous allés | chez elle | à minuit.',
          'in order to be sure | the residents | are all gone | at her place | at midnight',
          'To make sure, the residents all went to her place at midnight.',
        ),
        say(
          'Il n’y avait | pas de lumière, | mais quelqu’un | jouait.',
          'there was | no light | but someone | was playing',
          'There was no light, but someone was playing.',
        ),
        say(
          '« Un fantôme ! » | a crié | la voisine, | et elle est partie | en courant.',
          'a ghost | has cried | the neighbor | and she is left | in running',
          '“A ghost!” shouted the neighbor, and she ran away.',
        ),
        say(
          'Léo | a allumé | la lumière. | C’était le chat, | qui marchait | tranquillement | sur le piano.',
          'Léo | has lit | the light | it was the cat | who walked | calmly | on the piano',
          'Léo turned on the light. It was the cat, walking calmly on the piano.',
        ),
        say(
          '« Ah, lui, | a dit Mamie. | J’ai beau | lui expliquer, | il ne joue | que la nuit. »',
          'ah, him | has said Grandma | I have beautiful | to him to explain | he plays | only the night',
          '“Oh, him,” said Grandma. “However much I explain it to him, he only plays at night.”',
        ),
        say(
          'Pour finir, | les habitants | ont voté : | le chat | doit jouer | à midi.',
          'for to finish | the residents | have voted | the cat | must play | at noon',
          'In the end the residents voted: the cat has to play at noon.',
        ),
        say(
          'Le chat, | lui, | n’a pas voté.',
          'the cat | him | has not voted',
          'The cat himself did not vote.',
        ),
      ),
    ],
  },
  {
    id: 'tale-two-machines',
    after: society,
    title: 'Every Sunday, a message',
    about: 'Paul has no time to write to his mother',
    parts: [
      words(`
        une machine = a machine
        maman = Mom
        la vérité = the truth
      `),
      ...story(
        say(
          'Paul | n’avait jamais le temps | d’écrire | à sa mère.',
          'Paul | had never the time | of to write | to his mother',
          'Paul never had time to write to his mother.',
        ),
        say(
          'Il a donc demandé | à un logiciel | de le faire | à sa place.',
          'he has so asked | to a program | of it to do | in his place',
          'So he asked a program to do it for him.',
        ),
        say(
          'Chaque dimanche, | la machine | envoyait | un long message, | avec les nouvelles | de la semaine.',
          'each Sunday | the machine | sent | a long message | with the news | of the week',
          'Every Sunday the machine sent a long message, with the news of the week.',
        ),
        say(
          'Sa mère | lui a toujours répondu, | et ses messages | étaient de plus en plus drôles.',
          'his mother | to him has always answered | and her messages | were of more in more funny',
          'His mother always answered, and her messages were funnier and funnier.',
        ),
        say(
          'Au bout d’un an, | Paul | a eu honte, | et il est allé la voir.',
          'at the end of a year | Paul | has had shame | and he is gone her see',
          'After a year Paul was ashamed, and he went to see her.',
        ),
        say(
          '« Maman, | il faut | que je te dise | la vérité. | Ce n’est pas moi | qui t’ai écrit. | C’est un logiciel. »',
          'Mom | it is necessary | that I to you say | the truth | it is not me | who to you have written | it is a program',
          '“Mom, I have to tell you the truth. It wasn’t me who wrote to you. It’s a program.”',
        ),
        say(
          'Elle a éclaté | de rire. | « Je sais. | J’ai le même. »',
          'she has burst | of to laugh | I know | I have the same',
          'She burst out laughing. “I know. I have the same one.”',
        ),
        say(
          'Depuis un an, | deux machines | se racontaient | leur vie, | et elles s’amusaient | beaucoup.',
          'since one year | two machines | to each other told | their life | and they themselves amused | much',
          'For a year two machines had been telling each other about their lives, and they were having a lot of fun.',
        ),
        say(
          'Ce jour-là, | Paul et sa mère | ont oublié | leurs portables, | et ils ont parlé | jusqu’au soir.',
          'that day | Paul and his mother | have forgotten | their cell phones | and they have talked | until the evening',
          'That day Paul and his mother forgot their phones, and they talked until the evening.',
        ),
      ),
    ],
  },
  {
    id: 'tale-mirror',
    after: ownVoice,
    title: 'How to say sorry',
    about: 'Léo practices in front of the mirror',
    parts: [
      words(`
        une bêtise = something silly
        une excuse = an excuse, an apology
        répéter = to repeat, to rehearse
        tout de suite = right away
      `),
      ...story(
        say(
          'Léo | s’était fâché | avec Paul | pour une bêtise, | et il s’en voulait.',
          'Léo | himself was angered | with Paul | for a silliness | and he himself of it wanted',
          'Léo had fallen out with Paul over something silly, and he was angry with himself.',
        ),
        say(
          'Il voulait | s’excuser, | mais il n’arrivait pas | à trouver | les mots.',
          'he wanted | himself excuse | but he arrived not | to find | the words',
          'He wanted to apologize, but he couldn’t find the words.',
        ),
        say(
          'Devant le miroir, | il a essayé : | « Je suis navré. | C’est de ma faute. » | Non, | c’était trop.',
          'in front of the mirror | he has tried | I am sorry | it is of my fault | no | it was too much',
          'In front of the mirror he tried: “I am deeply sorry. It’s my fault.” No, that was too much.',
        ),
        say(
          '« Disons | qu’on a eu tort | tous les deux. » | Non, | ce n’était pas | une excuse.',
          'let’s say | that one has had wrong | all the two | no | it was not | an apology',
          '“Let’s say we were both wrong.” No, that wasn’t an apology.',
        ),
        say(
          'Au bout d’une heure, | il en a eu assez, | et il est allé | sonner | chez Paul.',
          'at the end of an hour | he of it has had enough | and he is gone | to ring | at Paul’s',
          'After an hour he had had enough, and he went and rang at Paul’s.',
        ),
        say(
          'Paul | a ouvert | tout de suite, | comme s’il avait attendu | derrière la porte.',
          'Paul | has opened | all of suite | as if he had waited | behind the door',
          'Paul opened right away, as if he had been waiting behind the door.',
        ),
        say(
          '« Écoute, | je suis navré. | Enfin, | disons que… | à la limite, | c’est de ma faute. »',
          'listen | I am sorry | well | let’s say that | at the limit | it is of my fault',
          '“Listen, I’m deeply sorry. Well, let’s say that… at a pinch, it’s my fault.”',
        ),
        say(
          'Léo | l’a regardé. | « Tu as répété | devant ton miroir, | toi aussi ? »',
          'Léo | him has looked at | you have rehearsed | in front of your mirror | you too',
          'Léo looked at him. “Did you rehearse in front of your mirror too?”',
        ),
        say(
          '« Pendant une heure », | a soupiré | Paul.',
          'during an hour | has sighed | Paul',
          '“For an hour,” sighed Paul.',
        ),
        say(
          'Ils ont éclaté | de rire, | et ils n’ont jamais su | pourquoi | ils s’étaient fâchés.',
          'they have burst | of to laugh | and they have never known | why | they themselves were angered',
          'They burst out laughing, and they never found out why they had fallen out.',
        ),
      ),
    ],
  },
];
