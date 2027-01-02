/** Unit 14: words for a grown-up life. Work, school, a place to live, travel, nature, feelings and customs. */

import { apart, remember, say, story, text, watch, why, words, type Unit } from './build';

export const living: Unit = {
  title: 'Work, home and the world',
  about: 'The words for what people really talk about',
  lessons: [
    {
      id: 'work',
      title: 'What do you do?',
      about: 'Jobs, bosses and looking for work',
      parts: [
        text(`The question for someone’s job is wide in French: what do you do in life?`),
        apart(
          'Qu’ | est-ce que | vous | faites | dans | la | vie ?',
          'What | is it that | you | do | in | the | life?',
          'What do you do for a living?',
        ),
        words(`
          le travail = work
          un métier = a trade, a profession
          un emploi = a job
          une entreprise = a company
          un bureau = an office, a desk
          un collègue = a colleague
          le patron = the boss
          la patronne = the boss, a woman
          une réunion = a meeting
          le salaire = the salary
          gagner = to earn, to win
          un entretien = an interview
          le chômage = unemployment`),
        say(
          'Je | travaille | dans | une | petite | entreprise.',
          'I | work | in | a | small | company.',
          'I work at a small company.',
        ),
        say(
          'Elle | cherche | un | emploi | depuis | six | mois.',
          'She | looks for | a | job | since | six | months.',
          'She’s been looking for a job for six months.',
        ),
        say(
          'J’ | ai | un | entretien | demain | matin.',
          'I | have | an | interview | tomorrow | morning.',
          'I have an interview tomorrow morning.',
        ),
        apart('Il | gagne | bien | sa | vie.', 'He | earns | well | his | life.', 'He makes a good living.'),
        why(`*Gagner* is both to earn and to win. In both you come home with something you didn’t have in the morning.
          What follows tells you which one it is.`),
        words(`
          au chômage = unemployed
          à la retraite = retired
          en vacances = on vacation`),
        say(
          'Mon | père | est | à la retraite.',
          'My | father | is | at the retreat.',
          'My father is retired.',
        ),
        watch(
          `*Le patron* isn’t a patron. He doesn’t buy there, he owns it. The one who buys is *le client*.`,
        ),
        words(`un client = a customer`),
        remember(`*La retraite* is a retreat: you withdraw from the office, in good order.`),
      ],
    },
    {
      id: 'school',
      title: 'Passing isn’t passing',
      about: 'School, exams, and a famous trap',
      parts: [
        words(`
          l’école = the school
          le collège = middle school = from about 11 to 15
          le lycée = high school = from about 15 to 18
          l’université = the university
          les études = studies
          un élève = a pupil
          un cours = a class, a course
          une note = a grade
          un examen = an exam
          un diplôme = a diploma
          enseigner = to teach`),
        text(`And now the trap. *Passer un examen* is to take an exam. It doesn’t say how it went.`),
        words(`
          passer = to pass by, to spend, to take (an exam)
          passé = spent, taken
          réussir = to succeed, to pass
          réussi = succeeded, passed
          rater = to fail, to miss
          raté = failed, missed`),
        apart('J’ | ai | passé | un | examen.', 'I | have | gone through | an | exam.', 'I took an exam.'),
        apart('J’ | ai | réussi | mon | examen.', 'I | have | succeeded | my | exam.', 'I passed my exam.'),
        why(`*Passer* is to go through. You went in at one end and came out at the other. Whether you came out well is
          another question, and it has a verb of its own.`),
        say(
          'Elle | a | raté | son | premier | examen, | mais | elle | a | réussi | le | deuxième.',
          'She | has | failed | her | first | exam, | but | she | has | succeeded | the | second.',
          'She failed her first exam, but she passed the second.',
        ),
        words(`deuxième = second`),
        text(`You can spend time with *passer* as well.`),
        say(
          'On | a | passé | une | semaine | à | la | mer.',
          'One | has | spent | a | week | at | the | sea.',
          'We spent a week at the seaside.',
        ),
        say(
          'Il | fait | des | études | de | médecine.',
          'He | makes | some | studies | of | medicine.',
          'He’s studying medicine.',
        ),
        words(`la médecine = medicine, what doctors study`),
        watch(
          `*Le collège* comes before *le lycée*. What Americans call college is *l’université* or *la fac*.`,
        ),
        words(`la fac = college, in everyday talk`),
        remember(
          `*Réussir* is to have success. *Passer* only passes the time, until the paper is taken away.`,
        ),
      ],
    },
    {
      id: 'a-place',
      title: 'A place to live',
      about: 'Renting, rooms, and things that don’t work',
      parts: [
        words(`
          un appartement = an apartment
          un immeuble = an apartment building
          louer = to rent
          le loyer = the rent
          le propriétaire = the owner, the landlord
          le locataire = the tenant
          le salon = the living room
          la chambre = the bedroom
          l’ascenseur = the elevator
          un escalier = a staircase
          un meuble = a piece of furniture
          meublé = furnished
          le chauffage = the heating`),
        say(
          'Je | cherche | un | appartement | à | louer.',
          'I | look for | an | apartment | to | to rent.',
          'I’m looking for an apartment to rent.',
        ),
        apart('Le | chauffage | est | compris ?', 'The | heating | is | included?', 'Is heating included?'),
        words(`compris = understood, included`),
        why(`*Comprendre* is *prendre* with “together” in front: to take together. What you take together in your head, you
          understand. What is taken together in a price is included.`),
        say(
          'Le | loyer | est | de | sept | cents | euros | par | mois.',
          'The | rent | is | of | seven | hundred | euros | per | month.',
          'The rent is seven hundred euros a month.',
        ),
        words(`
          par mois = a month, per month
          marcher = to walk, to work
          réparer = to repair
          réparé = repaired
          cassé = broken`),
        say(
          'L’ | ascenseur | ne | marche | plus.',
          'The | elevator | not | walks | no longer.',
          'The elevator doesn’t work any more.',
        ),
        say(
          'La | fenêtre | du | salon | est | cassée.',
          'The | window | of the | living room | is | broken.',
          'The living room window is broken.',
        ),
        watch(`*Louer* goes both ways. The owner rents it out, and you rent it, with the same verb. *Le propriétaire* and *le
          locataire* make it clear.`),
        remember(`*Un meuble* can be moved, it is mobile. *Un immeuble* can’t: it is the building.`),
      ],
    },
    {
      id: 'travel',
      title: 'On the way',
      about: 'Tickets, planes, and what you miss',
      parts: [
        words(`
          voyager = to travel
          une valise = a suitcase
          un passeport = a passport
          un avion = a plane
          l’aéroport = the airport
          un vol = a flight, a theft
          le quai = the platform
          un aller simple = a one-way ticket
          un aller-retour = a round-trip ticket
          une correspondance = a connection
          le retard = the delay
          en avance = early
          à l’étranger = abroad`),
        say(
          'Un | aller-retour | pour | Paris, | s’il vous plaît.',
          'A | going and return | for | Paris, | if it you pleases.',
          'A round trip to Paris, please.',
        ),
        say(
          'Le | vol | a | deux | heures | de | retard.',
          'The | flight | has | two | hours | of | delay.',
          'The flight is two hours late.',
        ),
        apart(
          'J’ | ai | raté | ma | correspondance.',
          'I | have | missed | my | connection.',
          'I missed my connection.',
        ),
        why(`You *rate* a train as you *rate* an exam: you aimed at it, and it didn’t work. Only people are missed with
          *manquer*, the other way around: *tu me manques*.`),
        words(`
          faire sa valise = to pack
          perdre son temps = to waste one’s time
          le tour du monde = the trip around the world`),
        say(
          'Il | faut | être | à | l’ | aéroport | deux | heures | en avance.',
          'It | is necessary | to be | at | the | airport | two | hours | in advance.',
          'You have to be at the airport two hours early.',
        ),
        say(
          'Elle | a | vécu | cinq | ans | à l’étranger.',
          'She | has | lived | five | years | at the foreign.',
          'She lived abroad for five years.',
        ),
        words(`
          vivre = to live, to be alive
          je vis = I live
          vécu = lived`),
        watch(`*Habiter* is where your bed is. *Vivre* is more: to be alive, and how. *J’habite à Paris*, but *je vis bien
          ici*.`),
        remember(`*Un vol* is a flight and a theft. A thief makes your bag fly away.`),
      ],
    },
    {
      id: 'nature',
      title: 'Trees, clouds and trash',
      about: 'Nature, and more and more of less and less',
      parts: [
        words(`
          la nature = nature
          la forêt = the forest
          la montagne = the mountain
          un arbre = a tree
          une fleur = a flower
          un oiseau = a bird
          le ciel = the sky
          un nuage = a cloud
          un orage = a thunderstorm
          la neige = snow
          la chaleur = heat
          la planète = the planet
          le climat = the climate`),
        text(`To say that something keeps changing, English repeats the word: hotter and hotter. French repeats
          *plus*.`),
        apart(
          'Il | fait | de plus en plus | chaud.',
          'It | makes | more and more | hot.',
          'It’s getting hotter and hotter.',
        ),
        words(`
          de plus en plus = more and more
          de moins en moins = less and less`),
        say(
          'Il y a | de moins en moins | d’ | oiseaux.',
          'There is | less and less | of | birds.',
          'There are fewer and fewer birds.',
        ),
        why(`*De plus en plus* is “from more to more”, like climbing stairs: from one more to the next. English just
          says it twice.`),
        words(`
          protéger = to protect
          polluer = to pollute
          jeter = to throw, to throw away
          les déchets = waste, trash
          trier = to sort
          l’énergie = energy
          éteindre = to switch off
          allumer = to switch on
          la lumière = the light`),
        say(
          'On | trie | les | déchets | à | la | maison.',
          'One | sorts | the | wastes | at | the | house.',
          'We sort our trash at home.',
        ),
        say(
          'Tu | peux | éteindre | la | lumière ?',
          'You | can | to switch off | the | light?',
          'Can you turn off the light?',
        ),
        say(
          'Il | faut | protéger | la | forêt.',
          'It | is necessary | to protect | the | forest.',
          'We have to protect the forest.',
        ),
        watch(
          `*Le temps* is time and weather. *La météo* is the forecast, and that one is only about the sky.`,
        ),
        words(`la météo = the weather forecast`),
        remember(`*Allumer* and “illuminate” both have light in them. *Éteindre* is the other one: to make it
          extinct.`),
      ],
    },
    {
      id: 'feelings',
      title: 'Proud, worried, fed up',
      about: 'Say how you really feel',
      parts: [
        words(`
          fier = proud = you hear the r
          fière = proud = of a woman
          inquiet = worried
          inquiète = worried = of a woman, the t speaks
          déçu = disappointed
          surpris = surprised
          jaloux = jealous
          jalouse = jealous = of a woman
          nerveux = nervous
          seul = alone, lonely
          furieux = furious`),
        say('Je | suis | fier | de | toi.', 'I | am | proud | of | you.', 'I’m proud of you.'),
        text(`Some feelings you are. Others you have, like hunger.`),
        words(`
          avoir honte = to be ashamed
          avoir hâte de = to look forward to
          avoir confiance en = to trust
          en avoir marre = to be fed up
          être de bonne humeur = to be in a good mood`),
        apart(
          'J’ | ai | hâte | de | te | voir.',
          'I | have | haste | of | you | to see.',
          'I can’t wait to see you.',
        ),
        apart('J’ | en | ai | marre !', 'I | of it | have | enough!', 'I’m fed up!'),
        why(`*Honte* and *hâte* come and go, like hunger and cold. That is why you have them. But proud or jealous says
          what you are like at that moment, so you are it.`),
        say(
          'Elle | est | toujours | de | bonne | humeur.',
          'She | is | always | of | good | mood.',
          'She’s always in a good mood.',
        ),
        say('Tu | as | confiance | en | moi ?', 'You | have | confidence | in | me?', 'Do you trust me?'),
        say(
          'Il | est | inquiet | pour | sa | fille.',
          'He | is | worried | for | his | daughter.',
          'He’s worried about his daughter.',
        ),
        watch(`“I’m excited” is not *je suis excité*. That sounds like desire. Say *j’ai hâte*.`),
        remember(`*J’ai hâte*: I have haste. You would like to push the clock.`),
      ],
    },
    {
      id: 'books-and-films',
      title: 'What is it about?',
      about: 'Talk about books, films and the news',
      parts: [
        words(`
          un roman = a novel
          un écrivain = a writer
          un personnage = a character
          une pièce = a play, a room, a coin
          un musée = a museum
          un tableau = a painting
          une exposition = an exhibition
          une série = a series
          une émission = a show, a program
          un journal = a newspaper, a diary
          les informations = the news
          un article = an article`),
        apart('Ça | parle | de | quoi ?', 'That | speaks | of | what?', 'What is it about?'),
        say(
          'Ça | parle | d’ | une | femme | qui | cherche | son | frère.',
          'That | speaks | of | a | woman | who | looks for | her | brother.',
          'It’s about a woman who’s looking for her brother.',
        ),
        why(`A book can’t speak, but in French it does. “About” is *de* here, as in most verbs of talking: *parler de*, to
          talk about.`),
        words(`
          parler de = to talk about
          adorer = to love, to adore
          adoré = loved
          détester = to hate
          ennuyeux = boring
          passionnant = fascinating
          célèbre = famous
          gratuit = free, at no cost
          libre = free, not taken`),
        say('J’ | ai | adoré | ce | roman.', 'I | have | adored | this | novel.', 'I loved this novel.'),
        say(
          'La | fin | est | un peu | ennuyeuse.',
          'The | end | is | a little | boring.',
          'The ending is a bit boring.',
        ),
        words(`
          un peu = a little
          ennuyeuse = boring = of a she`),
        say(
          'Le | musée | est | gratuit | le | premier | dimanche | du | mois.',
          'The | museum | is | free | the | first | Sunday | of the | month.',
          'The museum is free on the first Sunday of the month.',
        ),
        watch(`There are two words for “free”. *Gratuit* costs nothing. *Libre* is not taken, or not locked up. A seat is
          *libre*, a museum is *gratuit*.`),
        remember(`*Gratuit* costs only gratitude.`),
      ],
    },
    {
      id: 'customs',
      title: 'Kisses, gifts and cheers',
      about: 'What people do and say on good days',
      parts: [
        text(`Hello is not only a word. In France there is a hand or a cheek to go with it, and people often wonder which
          one.`),
        words(`
          faire la bise = to greet with a kiss on the cheek
          se serrer la main = to shake hands
          embrasser = to kiss
          une fête = a party, a holiday
          un anniversaire = a birthday
          un cadeau = a present
          offrir = to give as a present
          offert = given as a present
          un jour férié = a public holiday
          inviter = to invite
          invité = invited`),
        say('On | se | fait | la | bise ?', 'One | each other | makes | the | kiss?', 'Shall we kiss hello?'),
        text(`There are wishes for almost every moment. Many start with *bon* or *bonne*.`),
        words(`
          bon appétit = enjoy your meal
          bon courage = hang in there, good luck with it
          bonne chance = good luck
          bon voyage = have a good trip
          bon anniversaire = happy birthday
          bonne année = happy new year
          félicitations = congratulations
          santé ! = cheers! = health
          à tes souhaits = bless you = to your wishes`),
        why(`*Bon courage* has no twin in English. *Chance* is for when it is up to luck. *Courage* is for when it is up
          to you: a long day, hard work, a visit to the dentist.`),
        say(
          'Elle | m’ | a | offert | un | livre | pour | mon | anniversaire.',
          'She | to me | has | given | a | book | for | my | birthday.',
          'She gave me a book for my birthday.',
        ),
        say(
          'On | est | invités | chez | Marie | samedi | soir.',
          'One | is | invited | at the place of | Marie | Saturday | evening.',
          'We’re invited to Marie’s on Saturday night.',
        ),
        watch(`To kiss is *embrasser*. Don’t use *baiser* as a verb. *Un baiser* is a kiss, but the verb has become a very
          rude one.`),
        words(`un baiser = a kiss`),
        remember(
          `*Embrasser* has *bras* in it, the arms. First it was a hug, and then it moved up to the face.`,
        ),
      ],
    },
    {
      id: 'story-job',
      title: 'Story: The interview',
      about: 'Work, nerves and a cake',
      parts: [
        text(`Léo wants to be early. The elevator has another plan.`),
        words(`
          tomber en panne = to break down
          tombé = fallen
          connaître = to know a person or a place
          je connais = I know
          ils disent = they say
          couper = to cut
          coupé = cut
          commencer = to begin
          vous commencez = you begin`),
        ...story(
          say(
            'Léo | avait | un | entretien | à | neuf | heures.',
            'Léo | had | an | interview | at | nine | hours.',
            'Léo had an interview at nine.',
          ),
          say(
            'Il | est | arrivé | en avance, | mais | l’ | ascenseur | est | tombé | en panne | entre | deux | étages.',
            'He | is | arrived | in advance, | but | the | elevator | is | fallen | in breakdown | between | two | floors.',
            'He arrived early, but the elevator broke down between two floors.',
          ),
          say(
            'À côté | de | lui, | il y avait | une | femme | avec | un | gâteau.',
            'At side | of | him, | there was | a | woman | with | a | cake.',
            'Next to him there was a woman with a cake.',
          ),
          say(
            '« Je | vais | être | en retard, | a | dit | Léo. | Le | patron | va | être | furieux. »',
            '“I | go | to be | in lateness, | has | said | Léo. | The | boss | goes | to be | furious.”',
            '“I’m going to be late,” said Léo. “The boss is going to be furious.”',
          ),
          say(
            '« Vous | avez | peur | de | lui ? »',
            '“You | have | fear | of | him?”',
            '“Are you afraid of him?”',
          ),
          say(
            '« Je | ne | le | connais | pas. | Mais | tous | mes | amis | disent | que | les | patrons | n’ | attendent | jamais. »',
            '“I | not | him | know | not. | But | all | my | friends | say | that | the | bosses | not | wait | never.”',
            '“I don’t know him. But all my friends say that bosses never wait.”',
          ),
          say(
            'La | femme | a | ri, | et | elle | a | coupé | le | gâteau.',
            'The | woman | has | laughed, | and | she | has | cut | the | cake.',
            'The woman laughed, and she cut the cake.',
          ),
          say(
            'Ils | ont | parlé | pendant | une | heure | de | voyages, | de | romans | et | de | leurs | mères.',
            'They | have | spoken | during | an | hour | of | trips, | of | novels | and | of | their | mothers.',
            'They talked for an hour about trips, novels and their mothers.',
          ),
          say(
            'Enfin, | la | porte | s’ | est | ouverte.',
            'At last, | the | door | itself | is | opened.',
            'At last the door opened.',
          ),
          say(
            '« Merci | pour | le | gâteau, | a | dit | Léo. | Vous | savez | où | est | le | bureau | du | patron ? »',
            '“Thank you | for | the | cake, | has | said | Léo. | You | know | where | is | the | office | of the | boss?”',
            '“Thank you for the cake,” said Léo. “Do you know where the boss’s office is?”',
          ),
          say(
            '« La | patronne, | c’ | est | moi. | Et | l’ | entretien | est | fini. | Vous | commencez | lundi. »',
            '“The | boss, | this | is | me. | And | the | interview | is | finished. | You | begin | Monday.”',
            '“I’m the boss. And the interview is over. You start on Monday.”',
          ),
        ),
        words(`
          vous savez = you know
          savoir = to know a fact`),
        why(`There are two verbs for “to know”. *Connaître* is to have met it: a person, a city, a song. *Savoir* is to have
          it in your head: a fact, or how to do something. Of the boss, Léo says *je ne la connais pas*. Of her office, he says *je ne
          sais pas où c’est*.`),
        words(`il connaît = he knows, he has met`),
        remember(`A connoisseur *connaît*: he has met many wines. Someone with savoir-faire *sait faire*: he knows how to do
          it.`),
      ],
    },
  ],
};
