/** Unit 10: saying what people and things are like, and which one is better. */

import { apart, remember, say, story, text, watch, why, words, type Unit } from './build';

export const comparing: Unit = {
  title: 'Describing and comparing',
  about: 'More, less, better, and what people are like',
  lessons: [
    {
      id: 'more-and-less',
      title: 'More, less, as much',
      about: 'Compare two things',
      parts: [
        text(`English sometimes adds -er and sometimes says “more”. French always says more. There is one way, for
          every word.`),
        apart(
          'Ma | sœur | est | plus | grande | que | moi.',
          'My | sister | is | more | tall | than | me.',
          'My sister is taller than me.',
        ),
        words(`
          plus … que = more than
          moins … que = less than
          aussi … que = as much as
          plus grand = bigger, taller
          moins cher = cheaper = less expensive`),
        say(
          'Le | bus | est | moins | cher | que | le | train.',
          'The | bus | is | less | dear | than | the | train.',
          'The bus is cheaper than the train.',
        ),
        say(
          'Il | est | aussi | fatigué | que | toi.',
          'He | is | as | tired | as | you.',
          'He’s as tired as you.',
        ),
        why(`*Que* does two jobs of English here, “than” and “as”. It only says: now comes the thing that we
          measure against.`),
        text(`To compare how much there is of something, *de* comes in, as after every word for how much.`),
        words(`
          plus de = more of
          moins de = less of, fewer
          autant de = as much, as many`),
        say(
          'J’ | ai | moins | de | temps | que | toi.',
          'I | have | less | of | time | than | you.',
          'I have less time than you.',
        ),
        watch(`*Plus* has two faces. *Je n’en veux plus* is “no more”, with a quiet s. *J’en veux plus* is “more”,
          and there people say the s, so nobody gets it wrong.`),
        remember(`The plus sign is *plus*, and the minus sign is *moins*. Comparing is arithmetic.`),
      ],
    },
    {
      id: 'better-and-best',
      title: 'Better and the best',
      about: 'Meilleur, mieux, and the most of all',
      parts: [
        text(`You can’t say “gooder” in English, and you can’t in French. Good has its own word for better. So has
          well.`),
        words(`
          meilleur = better = of a thing
          meilleure = better = of a thing that is a she
          mieux = better = of how it is done
          pire = worse
          mal = badly`),
        apart('Ce | vin | est | meilleur.', 'This | wine | is | better.', 'This wine is better.'),
        apart(
          'Elle | parle | mieux | que | moi.',
          'She | speaks | better | than | me.',
          'She speaks better than me.',
        ),
        why(`English has only “better” for both. Put it back to where it came from and you know. If it was “good”, it
          is *meilleur*. If it was “well”, it is *mieux*.`),
        text(`For the most of all, just put *le*, *la* or *les* in front.`),
        words(`
          le plus = the most
          le moins = the least
          le meilleur = the best
          du monde = in the world
          le monde = the world`),
        apart(
          'C’ | est | la | plus | belle | ville | du | monde.',
          'This | is | the | more | beautiful | town | of the | world.',
          'It’s the most beautiful city in the world.',
        ),
        say('C’ | est | mon | meilleur | ami.', 'This | is | my | better | friend.', 'He’s my best friend.'),
        text(`If the describing word comes behind, *le* is said twice.`),
        apart(
          'Le | livre | le | plus | difficile.',
          'The | book | the | more | difficult.',
          'The most difficult book.',
        ),
        watch(`The best “in” the world is the best *du monde*, of the world. Here French never says *dans*.`),
        words(`ça va mieux = I’m feeling better`),
        remember(`“Ameliorate” is to make better. It has the same root as *meilleur*.`),
      ],
    },
    {
      id: 'before-or-after',
      title: 'Small car, red car',
      about: 'Which words go in front, and which change their meaning',
      parts: [
        text(`Most describing words stand behind the thing. A short list of everyday ones stands in front. They are
          about beauty, age, good or bad, and size.`),
        words(`
          une petite maison = a small house
          un bon film = a good film
          une jeune femme = a young woman
          une nouvelle voiture = a new car
          une voiture rouge = a red car
          un film intéressant = an interesting film
          un mauvais jour = a bad day`),
        apart('Une | petite | maison | blanche.', 'A | small | house | white.', 'A small white house.'),
        why(`What stands behind sorts things: which car? The red one. What stands in front is more of a feeling about
          it, and says little that is new. That is why the short, common words went there.`),
        text(`A few words can do both, and then the place changes what they mean.`),
        words(`
          mon ancienne maison = my former house
          une maison ancienne = an old house
          ma chère Marie = my dear Marie
          une robe chère = an expensive dress
          un grand homme = a great man
          un homme grand = a tall man
          ma propre voiture = my own car
          une voiture propre = a clean car`),
        say(
          'J’ | ai | ma | propre | voiture, | mais | elle | n’ | est | pas | propre.',
          'I | have | my | own | car, | but | she | not | is | not | clean.',
          'I have my own car, but it isn’t clean.',
        ),
        text(`Before a vowel, three of the front words get a shape that is easier to say.`),
        words(`
          un bel homme = a handsome man
          un nouvel ami = a new friend
          un vieil ami = an old friend`),
        watch(`Colors always go behind, with no exception you will need: *un chat noir*, never the other way
          around.`),
        remember(`In front is what you feel, behind is what you see. *Une chère robe* is loved. *Une robe chère* is
          what you paid.`),
      ],
    },
    {
      id: 'all-and-some',
      title: 'All, each, a few, others',
      about: 'Tout in its four shapes, and its neighbors',
      parts: [
        text(`*Tout* is all, and it changes with what it stands by.`),
        words(`
          tout le temps = all the time
          toute la nuit = all night
          tous les jours = every day = the s is quiet
          toutes les semaines = every week`),
        apart('Je | lis | tous | les | jours.', 'I | read | all | the | days.', 'I read every day.'),
        why(`Every day is “all the days” in French. If you take all of them, you have each one.`),
        text(`When *tous* stands alone and means people, you do hear its s.`),
        words(`
          ils sont tous là = they are all here = now the s speaks
          chaque jour = each day
          quelques jours = a few days
          plusieurs fois = several times
          une fois = once, one time
          un autre = another
          une autre fois = another time
          les autres = the others`),
        say(
          'J’ | ai | vu | ce | film | plusieurs | fois.',
          'I | have | seen | this | film | several | times.',
          'I’ve seen this film several times.',
        ),
        say(
          'Tu | veux | un | autre | café ?',
          'You | want | an | other | coffee?',
          'Do you want another coffee?',
        ),
        text(`From *quelque*, some, French builds a whole family.`),
        words(`
          quelqu’un = someone
          quelque chose = something
          quelque part = somewhere
          quelquefois = sometimes`),
        say(
          'Il y a | quelqu’un | à | la | porte.',
          'There is | someone | at | the | door.',
          'There’s someone at the door.',
        ),
        watch(`Another coffee is *un autre café* if you want a different one. If you want one more, say *encore un
          café*.`),
        words(`encore un café = one more coffee`),
        remember(`*Quelqu’un* is some one: *quelque* and *un*. English built it from the same two bricks.`),
      ],
    },
    {
      id: 'ment',
      title: 'Slowly, really, often',
      about: 'Words that say how, and how often',
      parts: [
        text(`English makes slowly from slow with -ly. French does it with *-ment*. Put it behind the shape for a
          she.`),
        words(`
          lent = slow
          lente = slow
          lentement = slowly
          heureux = happy
          heureuse = happy
          heureusement = luckily, happily
          seulement = only
          doucement = gently, slowly
          vraiment = really = vrai ends in a vowel, so nothing is added`),
        say(
          'Parlez | plus | lentement, | s’il vous plaît.',
          'Speak | more | slowly, | if it you pleases.',
          'Speak more slowly, please.',
        ),
        why(`*Mente* was Latin for mind. *Lentement* was “with a slow mind”. Mind was a she, and that is why the word
          in front still wears the e.`),
        text(`For how often, there are short words. They stand right behind the verb.`),
        words(`
          toujours = always, still
          souvent = often
          parfois = sometimes
          rarement = rarely
          d’habitude = usually
          presque = almost
          peut-être = maybe = can be`),
        say(
          'Je | prends | souvent | le | train.',
          'I | take | often | the | train.',
          'I often take the train.',
        ),
        say('Il | est | toujours | en retard.', 'He | is | always | in lateness.', 'He’s always late.'),
        words(`
          en retard = late
          à l’heure = on time`),
        watch(`English puts often before the verb. French puts it after: *je prends souvent*, I take often.`),
        remember(`*Toujours* is *tous* and *jours*: all days. So it is always.`),
      ],
    },
    {
      id: 'what-people-are-like',
      title: 'What people are like',
      about: 'Hair, eyes, clothes and character',
      parts: [
        text(`What you look like is partly what you are and partly what you have. Hair and eyes you have.`),
        words(`
          les cheveux = hair = always more than one
          les yeux = the eyes
          un œil = an eye
          bleu = blue
          blond = blond
          court = short
          long = long
          porter = to wear, to carry
          elle porte = she wears`),
        apart('Elle | a | les | yeux | bleus.', 'She | has | the | eyes | blue.', 'She has blue eyes.'),
        why(`English says “her hair”. French says *les cheveux*, the hairs, because whose else would they be? It does
          that with every part of the body.`),
        words(`
          une chemise = a shirt
          un pantalon = pants
          une robe = a dress
          des chaussures = shoes
          un manteau = a coat
          des lunettes = glasses
          un chapeau = a hat`),
        say(
          'Il | porte | un | manteau | noir | et | des | lunettes.',
          'He | wears | a | coat | black | and | some | glasses.',
          'He’s wearing a black coat and glasses.',
        ),
        text(`And what someone is like inside:`),
        words(`
          gentil = kind
          gentille = kind
          drôle = funny
          timide = shy
          sympa = nice
          triste = sad
          avoir l’air = to look, to seem = to have the air`),
        apart('Tu | as | l’ | air | fatigué.', 'You | have | the | air | tired.', 'You look tired.'),
        say('Comment | est | ton | frère ?', 'How | is | your | brother?', 'What is your brother like?'),
        watch(`*Comment est-il ?* asks what someone is like. *Comment va-t-il ?* asks how he is doing. The first is
          about the person, the second about today.`),
        remember(`*Un chapeau* goes on the head. A chaperone was first a hood that covered you, and then a person who
          did.`),
      ],
    },
    {
      id: 'story-market',
      title: 'Story: The better umbrella',
      about: 'More, less and best in one story',
      parts: [
        text(`Nobody thinks of rain on a nice day. Listen for who compares what.`),
        words(`
          un parapluie = an umbrella = against the rain
          la pluie = the rain
          vendre = to sell
          il vend = he sells
          demander = to ask
          demandé = asked
          répondre = to answer
          répondu = answered
          choisir = to choose
          choisi = chosen
          solide = strong, solid
          donc = so, therefore`),
        ...story(
          say(
            'Au | marché, | un | homme | vend | des | parapluies.',
            'At the | market, | a | man | sells | some | umbrellas.',
            'At the market, a man is selling umbrellas.',
          ),
          say(
            'Il | fait | beau, | et | personne | ne | regarde.',
            'It | makes | beautiful, | and | nobody | not | looks.',
            'The weather is nice, and nobody is looking.',
          ),
          say(
            'Léo | a | demandé : | « Quel | est | le | meilleur ? »',
            'Léo | has | asked: | “Which | is | the | better?”',
            'Léo asked, “Which one is the best?”',
          ),
          say(
            '« Le | noir | est | plus | solide, | mais | le | rouge | est | moins | cher. »',
            '“The | black | is | more | solid, | but | the | red | is | less | dear.”',
            '“The black one is stronger, but the red one is cheaper.”',
          ),
          say('« Et | le | petit ? »', '“And | the | small?”', '“And the small one?”'),
          say(
            '« Le | petit | est | aussi | bon | que | les | autres. | C’ | est | le | moins | cher. »',
            '“The | small | is | as | good | as | the | others. | This | is | the | less | dear.”',
            '“The small one is as good as the others. It’s the cheapest.”',
          ),
          say(
            'Léo | a | donc | choisi | le | petit.',
            'Léo | has | so | chosen | the | small.',
            'So Léo chose the small one.',
          ),
          say(
            'Le | soir, | il | a | plu | pendant | trois | heures.',
            'The | evening, | it | has | rained | during | three | hours.',
            'In the evening it rained for three hours.',
          ),
          say(
            'Le | lendemain, | il | est | retourné | au | marché, | tout | mouillé.',
            'The | day after, | he | is | returned | to the | market, | all | wet.',
            'The next day he went back to the market, soaking wet.',
          ),
          say(
            '« Votre | parapluie | est | le | pire | du | monde ! »',
            '“Your | umbrella | is | the | worse | of the | world!”',
            '“Your umbrella is the worst in the world!”',
          ),
          say(
            '« C’ | est | vrai, | a | répondu | l’ | homme. | Mais | c’ | est | le | meilleur | pour | le | soleil. »',
            '“This | is | true, | has | answered | the | man. | But | this | is | the | better | for | the | sun.”',
            '“That’s true,” the man answered. “But it’s the best one for the sun.”',
          ),
        ),
        words(`
          quel = which, what
          plu = rained
          le lendemain = the next day
          retourné = gone back
          mouillé = wet`),
        remember(`*Parapluie* stops the rain, and *parasol* stops the sun. *Para* is “against”, as in parachute, which is
          against a fall.`),
      ],
    },
  ],
};
