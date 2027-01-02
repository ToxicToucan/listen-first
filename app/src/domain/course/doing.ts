/** Unit 4: to have, to do, and how to say that something isn't so. */

import { apart, remember, say, text, watch, why, words, type Unit } from './build';

export const doing: Unit = {
  title: 'Having and doing',
  about: 'The everyday verbs, and how to say “not”',
  lessons: [
    {
      id: 'i-have',
      title: 'I have, and I have hunger',
      about: 'The verb avoir, and what French “has” where English “is”',
      parts: [
        words(`
          j’ai = I have = zhay
          tu as = you have = the s is quiet
          il a = he has
          elle a = she has
          on a = we have
          nous avons = we have = noo-zavohn
          vous avez = you have = voo-zavay
          ils ont = they have = eel-zohn`),
        say('J’ | ai | un | chien.', 'I | have | a | dog.', 'I have a dog.'),
        text(
          `French also “has” many things that English “is”. In French you aren’t hungry, you have hunger.`,
        ),
        apart('J’ | ai | faim.', 'I | have | hunger.', 'I’m hungry.'),
        words(`
          j’ai faim = I’m hungry
          j’ai soif = I’m thirsty
          j’ai froid = I’m cold
          j’ai chaud = I’m hot
          j’ai peur = I’m afraid
          tu as raison = you’re right`),
        text(`Your age is something you have too, and the word for years has to be there.`),
        apart('Elle | a | vingt | ans.', 'She | has | twenty | years.', 'She’s twenty.'),
        words(`
          vingt = twenty = the g and the t are quiet
          un an = a year
          vingt ans = twenty years = now you hear the t`),
        why(`The idea is that hunger or cold is with you for a while. It isn’t what you are. English has it in
          “I have a headache”.`),
        watch(
          `Two that sound close: *ils ont*, they have, has a z in the middle. *Ils sont*, they are, has an s.`,
        ),
        words(`
          ils ont = they have = a z
          ils sont = they are = an s`),
        remember(`Hunger is a guest. You have it, and after dinner it goes: *j’ai faim*.`),
      ],
    },
    {
      id: 'er-verbs',
      title: 'One pattern for most verbs',
      about: 'Speak, like, eat, live, look',
      parts: [
        text(`Most French verbs end in -er and work the same way. Take the -er off and put the ending for the
          person on.`),
        words(`
          parler = to speak = par-lay
          je parle = I speak = parl
          tu parles = you speak = parl
          il parle = he speaks = parl
          on parle = we speak = parl
          ils parlent = they speak = parl
          nous parlons = we speak = par-lohn
          vous parlez = you speak = par-lay`),
        text(`It looks like a lot, but listen: five of them sound the same. Only *nous* and *vous* have an end you
          can hear.`),
        why(`Since the endings went quiet, the verb can’t show who is meant. So *je*, *tu* and *il* always have to
          be there. Spanish still says its endings, and can leave them out.`),
        text(`French has one present where English has two. This is “I speak” and “I’m speaking”.`),
        apart('Je | parle | français.', 'I | speak | French.', 'I speak French. Or: I’m speaking French.'),
        words(`
          français = French
          anglais = English
          aimer = to like, to love
          j’aime = I like, I love
          habiter = to live somewhere
          j’habite = I live = the h is quiet, so je becomes j’
          manger = to eat
          ils mangent = they eat = mahnzh
          regarder = to look at, to watch
          elle regarde = she looks at`),
        say('J’ | habite | à | Paris.', 'I | live | at | Paris.', 'I live in Paris.'),
        say('Ils | mangent | ensemble.', 'They | eat | together.', 'They’re eating together.'),
        say('J’ | aime | le | café.', 'I | like | the | coffee.', 'I like coffee.'),
        watch(`There is no word for the “am” of “I am eating”. *Je suis manger* doesn’t exist. It is only *je
          mange*.`),
        words(`je mange = I eat, I’m eating`),
        remember(`The -ent of *ils parlent* is silent. They speak, and their ending doesn’t.`),
      ],
    },
    {
      id: 'not',
      title: 'Not takes two words',
      about: 'Ne and pas, and why people drop one',
      parts: [
        text(`To say that something isn’t so, put *ne* before the verb and *pas* after it, like two slices of bread
          around it.`),
        apart(
          'Je | ne | parle | pas | anglais.',
          'I | not | speak | not | English.',
          'I don’t speak English.',
        ),
        say('Ce | n’ | est | pas | vrai.', 'This | not | is | not | true.', 'That’s not true.'),
        words(`
          ne … pas = not
          n’est pas = is not = ne loses its e before a vowel
          je ne suis pas = I am not`),
        why(`Once *ne* was enough. To make it stronger, people added a small thing: I don’t walk a step, I don’t
          drink a drop. *Pas* is that step. It became so normal that now it does the real work.`),
        text(`That is why in everyday talk the *ne* often disappears, and only *pas* is left. You will hear this
          all the time. In writing, keep both.`),
        apart('C’ | est | pas | grave.', 'This | is | not | serious.', 'It’s no big deal.'),
        words(`
          grave = serious
          je sais = I know
          je ne sais pas = I don’t know
          je sais pas = I don’t know = as people say it`),
        text(`Other words can take the place of *pas*.`),
        words(`
          ne … plus = no longer
          ne … jamais = never
          ne … rien = nothing`),
        say('Il | ne | mange | jamais | ici.', 'He | not | eats | never | here.', 'He never eats here.'),
        words(`il mange = he eats`),
        watch(`English needs “do” for this: I do not speak. French has nothing like it. Just put the two words
          around the verb.`),
        remember(`Not one step: *pas* is a step that you don’t take.`),
      ],
    },
    {
      id: 'none',
      title: 'Not any',
      about: 'Why un becomes de after pas',
      parts: [
        text(`When there is none of something, *un*, *une* and *des* all turn into *de*.`),
        apart(
          'Je | n’ | ai | pas | de | voiture.',
          'I | not | have | not | of | car.',
          'I don’t have a car.',
        ),
        say(
          'Elle | n’ | a | pas | d’ | enfants.',
          'She | not | has | not | of | children.',
          'She doesn’t have children.',
        ),
        words(`
          pas de = no, not any
          pas d’ = the same before a vowel`),
        why(`*Un* counts to one. When there is nothing, there is nothing to count, so the counting word goes. What
          is left is “not of car”: of cars, not any.`),
        text(`The word for “the” stays, because it points at something that is there.`),
        say('Je | n’ | aime | pas | le | lait.', 'I | not | like | not | the | milk.', 'I don’t like milk.'),
        text(`After *c’est*, *un* stays as well. You don’t say that there is none, you say that it is something
          else.`),
        say('Ce | n’ | est | pas | un | chien.', 'This | not | is | not | a | dog.', 'It’s not a dog.'),
        text(`The same *de* comes after words for how much.`),
        words(`
          beaucoup de = a lot of
          un peu de = a little
          trop de = too much, too many
          beaucoup d’amis = many friends`),
        say('Il | a | beaucoup d’ | amis.', 'He | has | a lot of | friends.', 'He has many friends.'),
        watch(`Say *beaucoup de livres*, not *beaucoup des livres*. After how much there is only *de*.`),
        remember(`*Pas de problème*: there is no problem, not even one, so *un* has nothing to do.`),
        words(`pas de problème = no problem`),
      ],
    },
    {
      id: 'there-is',
      title: 'Il y a, there is',
      about: 'Say what there is, and how long ago',
      parts: [
        text(`“There is” and “there are” are both *il y a*. Piece by piece it is strange, and as a whole you will
          use it every day.`),
        apart('Il | y | a | un | chat | ici.', 'It | there | has | a | cat | here.', 'There’s a cat here.'),
        words(`
          il y a = there is, there are = people say “ya”
          une boulangerie = a bakery
          dans = in
          dans la rue = in the street`),
        say(
          'Il y a | une | boulangerie | dans | la | rue.',
          'There is | a | bakery | in | the | street.',
          'There’s a bakery in the street.',
        ),
        why(`*Il* is “it” here and stands for nobody, like the “it” in “it’s raining”. *Y* is “there”. So: it has
          there a cat. English says “is”, and French says “has”.`),
        text(`For more than one, nothing changes.`),
        say(
          'Il y a | des | enfants | ici.',
          'There is | some | children | here.',
          'There are children here.',
        ),
        text(`With *pas*, it follows the rule from the lesson before.`),
        say('Il n’y a pas | de | pain.', 'There isn’t | of | bread.', 'There’s no bread.'),
        words(`
          il n’y a pas de = there isn’t any
          y a pas de = the same = as people say it`),
        text(`Before an amount of time, the same words mean “ago”.`),
        apart('Il y a | deux | ans.', 'There is | two | years.', 'Two years ago.'),
        words(`
          deux ans = two years = duh-zahn
          il y a une heure = an hour ago`),
        watch(`Pointing at something is *voilà* or *c’est*. *Il y a* only says that it exists.`),
        remember(`*Il y a* in one breath, “ya”: there is always time for a short one.`),
      ],
    },
    {
      id: 'other-verbs',
      title: 'The other two patterns',
      about: 'Finish, wait, take, and a trick for all of them',
      parts: [
        text(`Some verbs end in -ir or -re. Here is the trick that holds for nearly all of them: for one person
          the verb is short, and for more than one a consonant wakes up.`),
        words(`
          finir = to finish
          je finis = I finish = fee-nee
          il finit = he finishes = fee-nee
          nous finissons = we finish = the ss speaks
          ils finissent = they finish = fee-neess`),
        words(`
          attendre = to wait, to wait for
          j’attends = I wait = the ds is quiet
          il attend = he waits
          vous attendez = you wait = the d speaks
          ils attendent = they wait = the d speaks`),
        apart('J’ | attends | le | bus.', 'I | wait for | the | bus.', 'I’m waiting for the bus.'),
        words(`le bus = the bus = you hear the s`),
        text(`Take goes its own way a little, and it is too useful to put off.`),
        words(`
          prendre = to take
          je prends = I take
          il prend = he takes
          nous prenons = we take
          ils prennent = they take = the n speaks`),
        say('Je | prends | un | café.', 'I | take | a | coffee.', 'I’ll have a coffee.'),
        say('Ils | prennent | le | train.', 'They | take | the | train.', 'They take the train.'),
        words(`le train = the train`),
        why(`With -er verbs you can’t hear if it is *il* or *ils*. With these you can: *il attend*, *ils attendent*.
          The quiet -ent wakes the letter before it, just like the quiet e from the second lesson.`),
        watch(`In *attendre* the “for” is already inside. *J’attends le bus* has no extra word for it. And it isn’t
          “attend”: to attend something is another verb.`),
        remember(`Attend to the time while you wait: *attendre* is to wait.`),
      ],
    },
    {
      id: 'faire',
      title: 'Faire, to do and to make',
      about: 'One verb for both, and for the weather',
      parts: [
        text(`English has two verbs, do and make. French has one, *faire*.`),
        words(`
          je fais = I do, I make = feh
          tu fais = you do
          il fait = he does
          on fait = we do
          nous faisons = we do = fuh-zohn
          vous faites = you do = an old shape of its own
          ils font = they do`),
        apart('Je | fais | un | gâteau.', 'I | make | a | cake.', 'I’m making a cake.'),
        say('Elle | fait | ses | devoirs.', 'She | does | her | duties.', 'She’s doing her homework.'),
        words(`
          elle fait = she does
          un gâteau = a cake
          les devoirs = homework
          ses devoirs = her homework, his homework`),
        text(`The weather also “makes”.`),
        apart('Il | fait | froid.', 'It | makes | cold.', 'It’s cold.'),
        words(`
          il fait froid = it’s cold
          il fait chaud = it’s hot
          il fait beau = the weather is nice
          il pleut = it’s raining`),
        why(`There are three colds now, and each has its verb. *Il fait froid* is the weather. *J’ai froid* is how I
          feel. *Le café est froid* is what the coffee is like.`),
        text(`And many things you do in your time go with *faire*.`),
        words(`
          faire la cuisine = to cook
          faire les courses = to do the shopping
          faire du vélo = to ride a bike`),
        watch(`*Je suis froid* doesn’t mean that you feel cold. It says that you are a cold person.`),
        remember(`*Faire* fares well with everything: it does, and it makes.`),
      ],
    },
  ],
};
