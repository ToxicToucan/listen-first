/** Unit 25: the same thing said to a judge, to a friend and to a cousin in Québec. */

import { apart, remember, say, story, text, watch, why, words, type Unit } from './build';

export const voices: Unit = {
  title: 'One language, many voices',
  about: 'Stiff, friendly, street, letters, idioms, and French elsewhere',
  lessons: [
    {
      id: 'three-levels',
      title: 'Three words for a car',
      about: 'Street, plain and formal',
      parts: [
        text(`Most languages have a suit, a pair of jeans and pajamas. In French the three hang far apart. You don’t have to wear them all, but
          you need to know which one somebody has on.`),
        words(`
          une bagnole = a car = among friends
          une voiture = a car = always right
          un véhicule = a vehicle = on forms
          un bouquin = a book = among friends
          un ouvrage = a work, a book = formal
          le fric = money = street
          un pote = a buddy
          un gosse = a kid
          piger = to get it = street
          saisir = to grasp = formal
          se marrer = to have a laugh
          la flotte = water, rain = street
          bosser = to work = street`),
        apart('T’ | as | pigé ?', 'You | have | got?', 'Got it?'),
        apart('Avez-vous | compris ?', 'Have you | understood?', 'Did you understand?'),
        why(`The gap is wide because school guarded the written language for centuries, and the street went on without it. So a French child
          grows up with two: one for the playground, one for the essay.`),
        say(
          'Mon | pote | m’ | a | prêté | sa | bagnole.',
          'My | buddy | to me | has | lent | his | car.',
          'My buddy lent me his car.',
        ),
        say(
          'Un | ami | m’ | a | prêté | sa | voiture.',
          'A | friend | to me | has | lent | his | car.',
          'A friend lent me his car.',
        ),
        text(`Grammar changes its clothes as well: the *ne* goes, *nous* becomes *on*, and questions don’t turn around. You have known that
          since the lesson about full speed.`),
        watch(`As a learner, wear the jeans. Street words from someone who still looks for other words sound like a borrowed jacket. Understand
          them all, and use them with friends who use them with you.`),
        remember(
          `*Un bouquin* sounds like a “book” that grew a tail, and it may well be one: an old Dutch word for a small book.`,
        ),
      ],
    },
    {
      id: 'backwards',
      title: 'Words turned inside out',
      about: 'Verlan, the back-to-front slang of the cities',
      parts: [
        text(`Take a word, cut it in two, and swap the halves. *L’envers*, the other way around, becomes *verlan*, and that is what this slang is
          called.`),
        words(`
          l’envers = the reverse, the wrong side
          le verlan = back-to-front slang
          louche = shady, odd
          chelou = weird = louche, turned
          lourd = heavy
          relou = annoying = lourd, turned
          fou = crazy
          ouf = crazy = fou, turned
          énervé = annoyed
          vénère = angry = énervé, turned and cut
          une teuf = a party = fête, turned
          une meuf = a woman = femme, turned`),
        apart(
          'Il | est | chelou, | ton | voisin.',
          'He | is | weird, | your | neighbor.',
          'Your neighbor is weird.',
        ),
        say(
          'C’ | est | relou, | ce | bruit.',
          'This | is | annoying, | this | noise.',
          'That noise is so annoying.',
        ),
        why(`It started as a way to talk so that parents, teachers and the police wouldn’t understand. Of course they all do by now. So some words
          were turned a second time. *Ouf* and *relou* you will hear in films, in songs, and from people of forty.`),
        say('Un | truc | de | ouf !', 'A | thing | of | crazy!', 'Something crazy!'),
        watch(`This is for your ears. *Une meuf* is not how you speak about somebody’s wife, and the slang of five years ago can sound old
          already.`),
        remember(
          `*Verlan* does to itself what it says: *l’envers*, turned around. The word is its own example.`,
        ),
      ],
    },
    {
      id: 'formal-letter',
      title: 'Please accept my best feelings',
      about: 'Write a letter to an office',
      parts: [
        text(`A formal French letter bows when it comes in and bows when it leaves. Nobody feels those feelings. They are the knock on the door
          and the closing of it. It opens with *Madame, Monsieur*, when you don’t know who will read it.`),
        words(`
          suite à = following, with reference to
          je me permets de = I take the liberty of
          je vous écris afin de = I am writing in order to
          ci-joint = attached, enclosed
          veuillez = please, be so kind as to
          je vous serais reconnaissant de = I would be grateful if you
          dans l’attente de = looking forward to
          une réponse = an answer
          une demande = a request
          cordialement = kind regards = in emails`),
        apart(
          'Je | me | permets | de | vous | écrire.',
          'I | myself | allow | of | to you | to write.',
          'I am taking the liberty of writing to you.',
        ),
        say(
          'Suite à | votre | annonce, | je | voudrais | visiter | l’ | appartement.',
          'Following to | your | ad, | I | would like | to visit | the | apartment.',
          'With reference to your ad, I would like to see the apartment.',
        ),
        words(`une annonce = an ad, an announcement`),
        say(
          'Veuillez | trouver | ci-joint | mon | dossier.',
          'Be willing | to find | here joined | my | file.',
          'Please find my documents attached.',
        ),
        words(`un dossier = a file, a set of documents`),
        why(`*Veuillez* is an order made from *vouloir*: be willing. It is the most polite order there is, because it asks for the will and not
          for the deed.`),
        text(`And this is how it ends. It is one piece, copied by everybody, and you may copy it too.`),
        say(
          'Je | vous | prie | d’ | agréer, | Madame, Monsieur, | mes | salutations | distinguées.',
          'I | you | beg | of | to accept, | Madam, Sir, | my | greetings | distinguished.',
          'Yours faithfully,',
        ),
        words(`
          prier = to beg, to pray
          agréer = to accept
          une salutation = a greeting
          distingué = distinguished`),
        watch(`In an email, all of that shrinks to *Bonjour* and *Cordialement*. *Cher Monsieur* is only for someone you know. And never *Salut* to an
          office.`),
        words(`cher Monsieur = dear Sir`),
        remember(`The stiffer the letter, the longer the goodbye. It is like leaving a French dinner: it happens four times, and the last is at
          the door.`),
      ],
    },
    {
      id: 'texting',
      title: 'Text messages and notes',
      about: 'What friends type, and how they sign off',
      parts: [
        text(
          `Among friends everything gets shorter. Typed French often writes down what you hear, and drops the rest.`,
        ),
        words(`
          coucou = hi there
          bises = kisses = at the end
          bisous = kisses = warmer
          à plus = see you later
          à toute = see you in a bit
          dispo = free = short for disponible
          un texto = a text message
          un mail = an email
          une pièce jointe = an attachment
          répondre à tous = to reply to all
          tenir au courant = to keep posted
          en pièce jointe = attached`),
        text(
          `Some are only letters: “stp” for *s’il te plaît*, “mdr” for *mort de rire*, “bcp” for *beaucoup*, “dsl” for *désolé*.`,
        ),
        words(`mort de rire = dying of laughter`),
        apart(
          'Coucou, | t’ | es | dispo | demain ?',
          'Hi, | you | are | free | tomorrow?',
          'Hi, are you free tomorrow?',
        ),
        say('Tiens-moi | au courant !', 'Hold me | in the current!', 'Keep me posted!'),
        words(`
          tiens-moi au courant = keep me posted
          être au courant = to know about it`),
        say(
          'Tu | es | au courant | pour | samedi ?',
          'You | are | in the current | for | Saturday?',
          'Have you heard about Saturday?',
        ),
        why(`*Le courant* is the current, of a river or of electricity. Who stands in it gets everything that comes by. Who doesn’t is out of
          it, in both languages.`),
        say(
          'Je | t’ | envoie | l’ | adresse | par | texto.',
          'I | to you | send | the | address | by | text.',
          'I’ll text you the address.',
        ),
        words(`j’envoie = I send`),
        watch(`*Bises* is for friends and family, men and women alike. It is no more romantic than the kiss on the cheek it comes from. But not
          to your bank.`),
        remember(`*Mort de rire*: dead from laughing. English only rolls on the floor.`),
      ],
    },
    {
      id: 'cats-and-ropes',
      title: 'It’s raining ropes',
      about: 'Ten pictures that French people speak in',
      parts: [
        text(`Translate these word by word, and you get nonsense. But each one is a little drawing, and once you have seen the drawing, you have
          the phrase.`),
        words(`
          il pleut des cordes = it’s pouring
          une corde = a rope
          poser un lapin = to stand someone up
          un lapin = a rabbit
          avoir un chat dans la gorge = to have a frog in one’s throat
          donner sa langue au chat = to give up guessing
          la langue = the tongue, the language
          tomber dans les pommes = to faint
          coûter les yeux de la tête = to cost an arm and a leg
          avoir le cafard = to feel blue
          un cafard = a cockroach
          ce n’est pas la mer à boire = it’s not that hard
          mettre les pieds dans le plat = to put one’s foot in it
          avoir la tête dans les nuages = to be a dreamer`),
        say(
          'Prends | ton | manteau, | il | pleut | des | cordes !',
          'Take | your | coat, | it | rains | some | ropes!',
          'Take your coat, it’s pouring!',
        ),
        apart('Il | m’ | a | posé | un | lapin.', 'He | to me | has | put | a | rabbit.', 'He stood me up.'),
        say(
          'Alors, | tu | donnes | ta | langue | au | chat ?',
          'So, | you | give | your | tongue | to the | cat?',
          'So, do you give up?',
        ),
        say(
          'Allez, | ce | n’ | est | pas | la | mer | à | boire !',
          'Go, | this | not | is | not | the | sea | to | to drink!',
          'Come on, it’s not that hard!',
        ),
        words(`
          allez ! = come on!
          boire = to drink`),
        why(`Animals do half the work in every language, but never the same ones. English has a frog in its throat, and French has a cat. In
          English the cat gets your tongue, in French you hand it over.`),
        watch(`Don’t build your own. *Il pleut des chats* would make people look up, and then at you.`),
        remember(`For each one, look at the picture once, and properly. A sky of ropes. A rabbit on an empty chair. You won’t need the
          list again.`),
      ],
    },
    {
      id: 'proverbs',
      title: 'What grandmothers say',
      about: 'Sayings, and the old grammar they keep',
      parts: [
        text(
          `Proverbs are where old French went to live. They drop small words and turn sentences around, and nobody corrects them.`,
        ),
        say(
          'Petit | à | petit, | l’ | oiseau | fait | son | nid.',
          'Little | by | little, | the | bird | makes | its | nest.',
          'Step by step, you get there.',
        ),
        apart(
          'Mieux | vaut | tard | que | jamais.',
          'Better | is worth | late | than | never.',
          'Better late than never.',
        ),
        say('Qui | vivra | verra.', 'Who | will live | will see.', 'Time will tell.'),
        say(
          'Quand | le | chat | n’ | est | pas | là, | les | souris | dansent.',
          'When | the | cat | not | is | not | there, | the | mice | dance.',
          'When the cat’s away, the mice will play.',
        ),
        say(
          'L’ | habit | ne | fait | pas | le | moine.',
          'The | dress | not | makes | not | the | monk.',
          'Don’t judge a book by its cover.',
        ),
        say(
          'Il | ne | faut | pas | vendre | la | peau | de | l’ | ours | avant de | l’ | avoir | tué.',
          'It | not | is necessary | not | to sell | the | skin | of | the | bear | before | it | to have | killed.',
          'Don’t count your chickens before they hatch.',
        ),
        words(`
          petit à petit = little by little
          un nid = a nest
          mieux vaut = it is better = il vaut mieux, turned
          qui vivra = whoever lives
          verra = will see
          un habit = a garment
          un moine = a monk
          la peau = the skin
          un ours = a bear
          tuer = to kill
          tué = killed
          elles dansent = they dance`),
        why(`*Qui vivra verra* has no *celui* in front of *qui*. In old French, *qui* alone was “he who”. You can still see it on walls:
          *qui dort dîne*, who sleeps dines.`),
        words(`
          qui dort dîne = sleep is as good as a meal
          dîner = to have dinner`),
        text(
          `People often say only the first half and let the rest hang in the air: *Quand le chat n’est pas là…* Everyone hears the mice.`,
        ),
        watch(
          `A proverb is a full stop. Use one when you want to end a topic, not when you want to open it.`,
        ),
        remember(
          `*Petit à petit, l’oiseau fait son nid*. That one is for you. You are nearly two hundred lessons high by now.`,
        ),
      ],
    },
    {
      id: 'not-bad',
      title: 'Not bad means good',
      about: 'Say less, mean more, and hear the wink',
      parts: [
        text(`In French praise is often a “no” with a “bad” in it. And much of what sounds like praise is the opposite. Here you have to listen to
          the tune.`),
        words(`
          pas mal = not bad, quite good
          pas bête = clever
          bête = stupid
          terrible = terrible, terrific
          pas terrible = not great
          je ne dis pas non = I wouldn’t say no
          c’est malin ! = very clever! = when it wasn’t
          malin = clever, sly
          tu m’étonnes ! = no kidding!
          comme par hasard = what a coincidence = with a raised eyebrow
          le hasard = chance
          ça promet ! = that’s a great start = when it isn’t`),
        say(
          'Il | est | pas mal, | ton | gâteau.',
          'It | is | not bad, | your | cake.',
          'Your cake is really good.',
        ),
        apart(
          'Le | film | n’ | était | pas | terrible.',
          'The | film | not | was | not | terrible.',
          'The film wasn’t great.',
        ),
        why(`*Terrible* once meant only “frightening”. Then young people used it for anything strong: a terrible film was a great one. That has
          faded, but its “no” is alive and well. So *pas terrible* is not terrific.`),
        say(
          'Un | café ? | Je | ne | dis | pas | non.',
          'A | coffee? | I | not | say | not | no.',
          'A coffee? I wouldn’t say no.',
        ),
        say(
          'Il | est | arrivé | après | la | vaisselle, | comme par hasard.',
          'He | is | arrived | after | the | dishes, | as by chance.',
          'He arrived after the dishes were done. What a coincidence.',
        ),
        words(`la vaisselle = the dishes`),
        watch(
          `*Ce n’est pas terrible* is bad news. If you hear it about your cooking, it doesn’t mean “it isn’t so terrible”.`,
        ),
        remember(`*Pas mal* looks down and smiles. In a land of good cooks, it is a medal.`),
      ],
    },
    {
      id: 'french-elsewhere',
      title: 'Lunch is breakfast in Québec',
      about: 'French outside France',
      parts: [
        text(`Most people who speak French don’t live in France. In Québec, in Belgium, in Switzerland and in many countries of Africa, people
          speak it with words and tunes of their own. All of it is right, where it is at home.`),
        words(`
          une fin de semaine = a weekend = Québec
          un week-end = a weekend = France
          un char = a car = Québec
          magasiner = to go shopping = Québec
          ma blonde = my girlfriend = Québec
          mon chum = my boyfriend = Québec
          c’est plate = it’s boring = Québec
          septante = seventy = Belgium, Switzerland
          nonante = ninety = Belgium, Switzerland
          huitante = eighty = parts of Switzerland
          une essencerie = a gas station = Senegal
          l’essence = gasoline`),
        text(`Meals have moved as well. In Québec and in Belgium, the day goes *déjeuner, dîner, souper*. In France it is *petit déjeuner, déjeuner,
          dîner*.`),
        words(`
          le petit déjeuner = breakfast = in France
          le déjeuner = lunch in France, breakfast in Québec
          le dîner = dinner in France, lunch in Québec
          le souper = supper = Québec, Belgium`),
        apart(
          'On | va | magasiner | en | fin de semaine ?',
          'One | goes | to shop | in | end of week?',
          'Shall we go shopping this weekend?',
        ),
        say('Ça | coûte | nonante | euros.', 'That | costs | ninety | euros.', 'It costs ninety euros.'),
        why(`*Déjeuner* is to break the fast, and so is “breakfast”. So Québec has kept the older sense. In Paris people began to rise later
          and eat later, until the first meal stood at noon, and a small one had to be put in front.`),
        text(`In Québec, English lives next door, and people there guard their French with care. So they say *fin de semaine* where Paris says
          *week-end* without a blush.`),
        watch(`*Tu* comes sooner in Québec than in France. And the tune is so different that French television sometimes puts words under it. If
          you need a day to get used to it, you are in good company.`),
        remember(`*Septante* and *nonante* are the numbers that you wished for in the lesson about seventy. They exist. You only have to
          cross a border.`),
      ],
    },
    {
      id: 'story-rabbit',
      title: 'Story: The rabbit',
      about: 'A newcomer takes a phrase at its word',
      parts: [
        text(
          `Paul has just come from abroad. He learned his French from a good book, and there were no rabbits in it.`,
        ),
        words(`
          une carotte = a carrot
          caché = hidden
          cacher = to hide
          une terrasse = a terrace
          soupirer = to sigh
          il a soupiré = he sighed
          noter = to note down
          noté = noted down
          un carnet = a notebook
          une soupe = a soup
          à l’étranger = abroad
          une expression = an expression`),
        ...story(
          say(
            'Léo | attendait | Paul | à | la | terrasse | d’ | un | café.',
            'Léo | waited for | Paul | at | the | terrace | of | a | café.',
            'Léo was waiting for Paul outside a café.',
          ),
          say(
            'Au bout d’ | une | heure, | il | a | soupiré : | « Il | m’ | a | posé | un | lapin. »',
            'At the end of | one | hour, | he | has | sighed: | “He | to me | has | put | a | rabbit.”',
            'After an hour he sighed, “He’s stood me up.”',
          ),
          say(
            'Juste | à | ce moment-là, | Paul | est | arrivé | en | courant.',
            'Just | at | that moment, | Paul | is | arrived | in | running.',
            'At that very moment, Paul came running up.',
          ),
          say(
            '« Un | lapin ? | Où | ça ? », | a-t-il | demandé | en | regardant | sous | la | table.',
            '“A | rabbit? | Where | that?” | has he | asked | in | looking | under | the | table.',
            '“A rabbit? Where?” he asked, looking under the table.',
          ),
          say(
            'Léo | n’ | a | rien | expliqué. | « Il | s’ | est | caché, | il | avait | faim. »',
            'Léo | not | has | nothing | explained. | “He | himself | is | hidden, | he | had | hunger.”',
            'Léo didn’t explain anything. “He’s hiding. He was hungry.”',
          ),
          say(
            'Il | pleuvait | des | cordes, | et | ils | sont | rentrés | chez | Léo.',
            'It | rained | some | ropes, | and | they | are | gone home | to the home of | Léo.',
            'It was pouring, and they went back to Léo’s place.',
          ),
          say(
            'Le | lendemain, | Paul | est | revenu | avec | deux | kilos | de | carottes.',
            'The | day after, | Paul | is | come back | with | two | kilos | of | carrots.',
            'The next day, Paul came back with two kilos of carrots.',
          ),
          say(
            '« C’ | est | pour | ton | lapin. »',
            '“This | is | for | your | rabbit.”',
            '“They’re for your rabbit.”',
          ),
          say(
            'Léo | a | eu | honte | et | lui | a | tout | raconté.',
            'Léo | has | had | shame | and | to him | has | all | told.',
            'Léo was ashamed and told him everything.',
          ),
          say(
            'Paul | a | noté | l’ | expression | dans | son | carnet, | et | ils | ont | fait | une | soupe.',
            'Paul | has | noted | the | expression | in | his | notebook, | and | they | have | made | a | soup.',
            'Paul wrote the phrase down in his notebook, and they made soup.',
          ),
          say(
            'Une | semaine | plus | tard, | Léo | a | attendu | deux | heures | devant | le | cinéma.',
            'One | week | more | late, | Léo | has | waited | two | hours | in front of | the | cinema.',
            'A week later, Léo waited two hours in front of the movie theater.',
          ),
          say(
            'Puis | il | a | reçu | un | message : | « Tu | as | trouvé | mon | lapin ? »',
            'Then | he | has | received | a | message: | “You | have | found | my | rabbit?”',
            'Then he got a message: “Did you find my rabbit?”',
          ),
        ),
        words(`
          en regardant = while looking
          un kilo = a kilo
          revenu = come back`),
        why(
          `*Pleuvait* paints the scene, so it has the shape of *était*. *Il a plu* would be an event that came and went.`,
        ),
        remember(`Who understands the joke has arrived in the language. Who makes one back has moved in.`),
      ],
    },
  ],
};
