/** Unit 23: the words for what people discuss: society, money, the climate, screens, health and the law. */

import { apart, remember, say, story, text, watch, why, words, type Unit } from './build';

export const society: Unit = {
  title: 'What people talk about',
  about: 'Society, money, climate, screens, health, law and art',
  lessons: [
    {
      id: 'living-together',
      title: 'Liberty, equality, and the rest',
      about: 'Words for society and its troubles',
      parts: [
        text(`Over most town halls in France stand three words: *liberté, égalité, fraternité*. Most debates are about how far they are
          true.`),
        words(`
          la société = society
          l’égalité = equality
          la fraternité = brotherhood
          une inégalité = an inequality
          un citoyen = a citizen, a man
          une citoyenne = a citizen, a woman
          un droit = a right
          un devoir = a duty
          la pauvreté = poverty
          pauvre = poor
          un impôt = a tax
          un bénévole = a volunteer
          lutter contre = to fight against
          avoir le droit de = to be allowed to`),
        say(
          'Tout le monde | a | le | droit | de | voter.',
          'All the world | has | the | right | of | to vote.',
          'Everybody has the right to vote.',
        ),
        apart(
          'Il | faut | lutter | contre | la | pauvreté.',
          'It | is necessary | to fight | against | the | poverty.',
          'We have to fight poverty.',
        ),
        why(`Ideas are always a she when they end in *-té*: *la liberté, l’égalité, la société*. They come from Latin words on -tas, and those
          were. In English the same words end in -ty, so you get a whole shelf for nothing: *réalité, qualité, sécurité*.`),
        words(`
          la réalité = reality
          la qualité = quality
          la sécurité = safety, security`),
        say(
          'Les | inégalités | augmentent | depuis | dix | ans.',
          'The | inequalities | increase | since | ten | years.',
          'Inequality has been growing for ten years.',
        ),
        words(`
          augmenter = to increase
          elles augmentent = they increase`),
        say(
          'Elle | est | bénévole | dans | une | école.',
          'She | is | volunteer | in | a | school.',
          'She volunteers at a school.',
        ),
        watch(
          `*Un devoir* is a duty, *les devoirs* are homework, and *devoir* is “must”. All three are what you owe.`,
        ),
        remember(
          `*Un bénévole* wants to do well: *bien* and *vouloir* are both in it, in their Latin coats.`,
        ),
      ],
    },
    {
      id: 'money',
      title: 'Where the money goes',
      about: 'Spending, saving, borrowing and the economy',
      parts: [
        words(`
          l’argent = money, silver
          une banque = a bank
          un compte = an account
          dépenser = to spend
          économiser = to save
          emprunter = to borrow
          prêter = to lend
          une dette = a debt
          une facture = a bill
          l’économie = the economy
          la croissance = growth
          une crise = a crisis
          le pouvoir d’achat = what your money can buy
          un billet de banque = a banknote
          la monnaie = change, coins`),
        say(
          'J’ | ai | emprunté | de l’ | argent | à | mon | frère.',
          'I | have | borrowed | some | money | to | my | brother.',
          'I borrowed money from my brother.',
        ),
        say(
          'Il | m’ | a | prêté | cent | euros.',
          'He | to me | has | lent | hundred | euros.',
          'He lent me a hundred euros.',
        ),
        watch(`You borrow *à* someone. It looks as if you gave it to him. But with *emprunter*, *voler* and *acheter*, this *à* marks the one who
          had it before.`),
        apart(
          'Les | prix | montent | plus | vite | que | les | salaires.',
          'The | prices | climb | more | fast | than | the | salaries.',
          'Prices are rising faster than wages.',
        ),
        words(`
          monter = to go up
          ils montent = they go up
          baisser = to go down`),
        say(
          'On | dépense | trop | et | on | n’ | économise | rien.',
          'One | spends | too much | and | one | not | saves | nothing.',
          'We spend too much and save nothing.',
        ),
        say(
          'Vous | avez | la | monnaie | de | vingt | euros ?',
          'You | have | the | change | of | twenty | euros?',
          'Do you have change for twenty euros?',
        ),
        why(`*L’argent* is silver, because coins used to be made of it. So a French purse is full of silver, even if it is all paper. And *la
          monnaie* isn’t money, but what rattles.`),
        remember(
          `*L’argent ne fait pas le bonheur*, people say: money doesn’t make happiness. And some add: but it helps.`,
        ),
        words(`le bonheur = happiness`),
      ],
    },
    {
      id: 'up-and-down',
      title: 'Half, a third, most of them',
      about: 'Talk about numbers that move',
      parts: [
        words(`
          la moitié = half
          un tiers = a third
          un quart = a quarter
          la plupart des gens = most people
          la majorité = the majority
          dix pour cent = ten percent
          en moyenne = on average
          une hausse = a rise
          une baisse = a drop
          doubler = to double
          diminuer = to decrease
          rester stable = to stay the same
          par rapport à = compared to
          un sondage = a survey
          un chiffre = a figure, a digit
          les gens = people`),
        apart(
          'La plupart des | gens | habitent | en | ville.',
          'The most part of the | people | live | in | town.',
          'Most people live in cities.',
        ),
        why(`*La plupart* is a she and only one, but the verb looks through it to the people: *habitent*, they live. What counts is who is
          doing it.`),
        say(
          'La | moitié | des | élèves | sont | malades.',
          'The | half | of the | pupils | are | sick.',
          'Half of the pupils are sick.',
        ),
        say(
          'Les | prix | ont | augmenté | de | dix | pour | cent.',
          'The | prices | have | increased | of | ten | per | hundred.',
          'Prices have gone up by ten percent.',
        ),
        say(
          'C’ | est | une | baisse | importante | par rapport à | l’ | année | dernière.',
          'This | is | a | drop | important | by relation to | the | year | last.',
          'It’s a big drop compared to last year.',
        ),
        words(`
          l’année dernière = last year
          important = important, also: large`),
        watch(
          `“By ten percent” is *de dix pour cent*. And *une baisse importante* may matter to nobody. It is only big.`,
        ),
        say(
          'Selon | un | sondage, | un | Français | sur | trois | dort | mal.',
          'According to | a | survey, | one | Frenchman | on | three | sleeps | badly.',
          'According to a survey, one French person in three sleeps badly.',
        ),
        remember(`*La plupart* is *la plus* and *part*: the most part. You can hear how it was glued.`),
      ],
    },
    {
      id: 'climate',
      title: 'The planet is getting warmer',
      about: 'The climate, and what can be done',
      parts: [
        words(`
          l’environnement = the environment
          le réchauffement climatique = global warming
          la pollution = pollution
          une espèce = a species, a kind
          disparaître = to disappear
          une sécheresse = a drought
          une inondation = a flood
          gaspiller = to waste
          le gaspillage = waste
          recycler = to recycle
          durable = lasting, sustainable
          renouvelable = renewable
          une centrale = a power plant
          éolien = of the wind
          réduire = to reduce`),
        say(
          'Des | espèces | disparaissent | chaque | année.',
          'Some | species | disappear | each | year.',
          'Species disappear every year.',
        ),
        words(`elles disparaissent = they disappear`),
        apart(
          'Il | est | temps | que | nous | réduisions | nos | déchets.',
          'It | is | time | that | we | reduce | our | waste.',
          'It’s time we reduced our waste.',
        ),
        words(`
          que nous réduisions = that we reduce
          il est temps que = it’s time that`),
        say(
          'À cause de | la | sécheresse, | on | ne | peut | plus | arroser | les | jardins.',
          'Because of | the | drought, | one | not | can | no more | to water | the | gardens.',
          'Because of the drought, people can’t water their gardens any more.',
        ),
        words(`arroser = to water`),
        why(`Many of these words start with re-, or with the accent, and that is “again”: *recycler, renouvelable*. In *réchauffer* you can see *chaud*. It
          is made warm again, and again.`),
        words(`réchauffer = to warm up`),
        say(
          'Éteindre | la | lumière, | c’ | est | déjà | un | début.',
          'To put out | the | light, | this | is | already | a | start.',
          'Turning off the light is already a start.',
        ),
        words(`un début = a beginning`),
        watch(`*Une espèce de* is also “a kind of”, and not a nice one: *une espèce de sac*, some sort of a bag. With a person behind it, it
          becomes an insult.`),
        remember(`*Gaspiller* sounds like a gasp and a spill. Both fit: it runs out, and nobody had it.`),
      ],
    },
    {
      id: 'screens',
      title: 'Screens, passwords and friends',
      about: 'Computers, phones and what they know about us',
      parts: [
        words(`
          un ordinateur = a computer
          un portable = a cell phone, a laptop
          un écran = a screen
          un clavier = a keyboard
          une souris = a mouse
          un logiciel = a piece of software
          un fichier = a file
          en ligne = online
          télécharger = to download
          se connecter = to log in, to go online
          un mot de passe = a password
          les réseaux sociaux = social media
          un réseau = a network
          les données = data
          la vie privée = private life, privacy
          l’intelligence artificielle = artificial intelligence`),
        say(
          'J’ | ai | oublié | mon | mot de passe.',
          'I | have | forgotten | my | word of pass.',
          'I forgot my password.',
        ),
        say(
          'Tu | as | du | réseau, | ici ?',
          'You | have | some | network, | here?',
          'Do you have a signal here?',
        ),
        apart(
          'On | passe | trop de | temps | devant | les | écrans.',
          'One | spends | too much | time | in front of | the | screens.',
          'We spend too much time in front of screens.',
        ),
        why(`France likes to make its own words for new machines. In 1955 a firm asked a professor for a name, and he offered *ordinateur*: the one
          who puts in order. And *logiciel* was built from *logique*. So you will meet a word of its own where other languages just took the
          English one.`),
        words(`la logique = logic`),
        say(
          'Ces | sites | vendent | nos | données.',
          'These | sites | sell | our | data.',
          'These sites sell our data.',
        ),
        words(`
          un site = a site
          ils vendent = they sell`),
        say(
          'Je | n’ | arrive | pas | à | me | connecter.',
          'I | not | arrive | not | at | myself | to connect.',
          'I can’t manage to log in.',
        ),
        words(`
          arriver à = to manage to
          un courriel = an email = people also say un mail`),
        watch(
          `*Un portable* is what you can carry, *porter*. It is the phone or the laptop, and only the talk around it tells you which.`,
        ),
        remember(`*Ordinateur* puts things in order. Well, it should.`),
      ],
    },
    {
      id: 'science',
      title: 'Researchers have found',
      about: 'Science and medicine in the news',
      parts: [
        words(`
          la science = science
          un chercheur = a researcher, a man
          une chercheuse = a researcher, a woman
          la recherche = research
          une découverte = a discovery
          découvrir = to discover
          découvert = discovered
          une expérience = an experiment, an experience
          une preuve = a proof
          prouver = to prove
          une maladie = an illness
          soigner = to treat, to look after
          guérir = to cure, to get well
          un traitement = a treatment
          un vaccin = a vaccine
          la santé = health`),
        say(
          'Des | chercheurs | ont | découvert | un | nouveau | traitement.',
          'Some | researchers | have | discovered | a | new | treatment.',
          'Researchers have discovered a new treatment.',
        ),
        apart(
          'Rien | ne | prouve | que | ça | marche.',
          'Nothing | not | proves | that | that | works.',
          'There’s no proof that it works.',
        ),
        say(
          'On | la | soigne | depuis | un | mois, | mais | elle | n’ | est | pas | guérie.',
          'One | her | treats | since | a | month, | but | she | not | is | not | cured.',
          'They’ve been treating her for a month, but she isn’t well yet.',
        ),
        words(`guéri = cured, well again`),
        why(`*Soigner* and *guérir* part what English “treat” and “heal” also part. The first is the work, the second is the luck at the end
          of it. In *soigner* there is *le soin*, the care.`),
        words(`le soin = care`),
        say(
          'L’ | expérience | a | été | faite | sur | des | souris.',
          'The | experiment | has | been | made | on | some | mice.',
          'The experiment was done on mice.',
        ),
        say(
          'Fumer | est | mauvais | pour | la | santé.',
          'To smoke | is | bad | for | the | health.',
          'Smoking is bad for your health.',
        ),
        watch(`*Une expérience* is both: what you do in a lab, and what you have after twenty years of work. *Faire une expérience* is the lab,
          *avoir de l’expérience* is the years.`),
        words(`
          faire une expérience = to do an experiment
          avoir de l’expérience = to have experience`),
        remember(`*Découvrir* takes the cover off. What was *couvert* lies open: *découvert*.`),
        words(`couvert = covered`),
      ],
    },
    {
      id: 'the-law',
      title: 'Lawyers, fines and what’s allowed',
      about: 'The law, in court and on the street',
      parts: [
        words(`
          la justice = justice, the courts
          un juge = a judge
          un avocat = a lawyer, a man
          une avocate = a lawyer, a woman
          un procès = a trial
          un crime = a crime
          coupable = guilty
          innocent = innocent
          condamner = to sentence
          une amende = a fine
          la prison = prison
          porter plainte = to file a complaint
          interdire = to forbid
          interdit = forbidden
          permettre = to allow
          permis = allowed
          un permis de conduire = a driver’s license
          conduire = to drive`),
        say(
          'Il est interdit de | fumer | ici.',
          'It is forbidden of | to smoke | here.',
          'Smoking is not allowed here.',
        ),
        apart(
          'Il | a | été | condamné | à | deux | ans | de | prison.',
          'He | has | been | sentenced | to | two | years | of | prison.',
          'He was sentenced to two years in prison.',
        ),
        say(
          'On | lui | a | volé | son | sac, | et | elle | a | porté plainte.',
          'One | to her | has | stolen | her | bag, | and | she | has | carried complaint.',
          'Her bag was stolen, and she went to the police.',
        ),
        say(
          'J’ | ai | eu | une | amende | de | trente-cinq | euros.',
          'I | have | had | a | fine | of | thirty-five | euros.',
          'I got a thirty-five euro fine.',
        ),
        words(`trente-cinq = thirty-five`),
        why(`In France the written law comes first, and a judge applies it. In America, what earlier judges decided weighs as much. That is why
          French talks less about cases and more about articles: article one, article two, each with a number.`),
        text(`Two words come from the same mother. *Permettre* and *promettre* are both *mettre*, to put, with something in front. So their
          finished shapes rhyme: *mis, permis, promis*.`),
        watch(
          `*Un avocat* is a lawyer. It is also an avocado. In a court nobody mixes them up. In a shopping list, people do.`,
        ),
        remember(
          `*Interdit* is *dit*, said, with a bar between: inter. The word has been spoken, and you stay on this side.`,
        ),
      ],
    },
    {
      id: 'art',
      title: 'A masterpiece, or a flop?',
      about: 'Talk about what you have seen, and why it moved you',
      parts: [
        words(`
          une œuvre = a work, of art
          un chef-d’œuvre = a masterpiece
          le patrimoine = heritage
          un réalisateur = a film director
          un acteur = an actor
          une actrice = an actress
          un rôle = a part, a role
          le scénario = the script
          une critique = a review
          un échec = a failure
          un succès = a success
          émouvant = moving
          bouleversant = shattering, deeply moving
          décevant = disappointing
          réussi = well done
          le public = the audience`),
        say(
          'Ce | film | est | un | vrai | chef-d’œuvre.',
          'This | film | is | a | true | masterpiece.',
          'This film is a true masterpiece.',
        ),
        say(
          'Le | scénario | est | faible, | mais | les | acteurs | sont | excellents.',
          'The | script | is | weak, | but | the | actors | are | excellent.',
          'The script is weak, but the actors are excellent.',
        ),
        words(`
          faible = weak
          excellent = excellent`),
        apart(
          'Ce | qui | m’ | a | touché, | c’ | est | la | fin.',
          'That | which | me | has | touched, | this | is | the | end.',
          'What moved me was the ending.',
        ),
        words(`
          toucher = to touch
          touché = touched`),
        say('Je | m’ | attendais | à | mieux.', 'I | myself | waited | at | better.', 'I expected better.'),
        words(`
          s’attendre à = to expect
          je m’attendais à = I expected`),
        why(`*Attendre* is to wait. *S’attendre à* is to hold yourself ready for something, and that is to expect it. The little *se* turns the
          waiting inwards.`),
        text(`In French talk about films, “it was good” is only the beginning. People want to hear what was good, and they enjoy it when you
          don’t agree.`),
        say(
          'Le | public | a | adoré, | la | critique | a | détesté.',
          'The | public | has | adored, | the | criticism | has | hated.',
          'Audiences loved it, critics hated it.',
        ),
        watch(`*Un succès* is a success. But *réussir* is to succeed, and *un film réussi* is one that came out well. *Le succès* is counted in
          tickets.`),
        remember(`*Un chef-d’œuvre*: the chief of the works. The f is silent there, out of respect.`),
      ],
    },
    {
      id: 'story-lawyer',
      title: 'Story: It’s urgent',
      about: 'Two meanings, one text message',
      parts: [
        text(`Léo gets a letter from the city. He needs help, and he needs it quickly.`),
        words(`
          se garer = to park
          un trottoir = a sidewalk
          urgent = urgent
          un message = a message
          mûr = ripe
          mûre = ripe, of a she
          essoufflé = out of breath
          contester = to contest
          relire = to read again
          il relit = he reads again
          poser = to put down
          posé = put down
          un citron = a lemon`),
        ...story(
          say(
            'Léo | a | reçu | une | amende | parce qu’ | il | s’ | était | garé | sur | le | trottoir.',
            'Léo | has | received | a | fine | because | he | himself | was | parked | on | the | sidewalk.',
            'Léo got a fine because he had parked on the sidewalk.',
          ),
          say(
            'Il | a | trouvé | ça | injuste, | étant donné que | tout le monde | le | fait.',
            'He | has | found | that | unfair, | being given that | all the world | it | does.',
            'He found it unfair, given that everybody does it.',
          ),
          say(
            'Il | voulait | aller | devant | un | juge.',
            'He | wanted | to go | before | a | judge.',
            'He wanted to go before a judge.',
          ),
          say(
            'Il | a | donc | envoyé | un | message | à | Nina : | « J’ | ai | besoin | d’ | un | avocat. | C’ | est | urgent ! »',
            'He | has | therefore | sent | a | message | to | Nina: | “I | have | need | of | an | avocat. | This | is | urgent!”',
            'So he sent Nina a message: “I need an avocat. It’s urgent!”',
          ),
          say(
            'Dix | minutes | plus | tard, | elle | était | devant | sa | porte, | essoufflée.',
            'Ten | minutes | more | late, | she | was | in front of | his | door, | out of breath.',
            'Ten minutes later she was at his door, out of breath.',
          ),
          say(
            '« J’ | en | ai | pris | deux, | au cas où. »',
            '“I | of them | have | taken | two, | in the case where.”',
            '“I brought two, just in case.”',
          ),
          say(
            'Elle | a | posé | deux | avocats | bien | mûrs | sur | la | table, | avec | un | citron.',
            'She | has | put | two | avocados | well | ripe | on | the | table, | with | a | lemon.',
            'She put two nice ripe avocados on the table, and a lemon.',
          ),
          say(
            'Léo | a | relu | son | message, | puis | il | a | éclaté de rire.',
            'Léo | has | read again | his | message, | then | he | has | burst of to laugh.',
            'Léo read his message again, then he burst out laughing.',
          ),
          say(
            'Ils | ont | mangé | les | avocats | avec | du | sel | et | du | pain.',
            'They | have | eaten | the | avocados | with | some | salt | and | some | bread.',
            'They ate the avocados with salt and bread.',
          ),
          say(
            '« Tu | as | raison, | a | dit | Léo. | Un | vrai | avocat | m’ | aurait | coûté | plus | cher | que | l’ | amende. »',
            '“You | have | reason, | has | said | Léo. | A | true | avocat | me | would have | cost | more | dear | than | the | fine.”',
            '“You’re right,” said Léo. “A real lawyer would have cost me more than the fine.”',
          ),
          say(
            '« Et | il | aurait | été | moins | bon », | a | répondu | Nina.',
            '“And | he | would have | been | less | good,” | has | answered | Nina.',
            '“And he wouldn’t have tasted as good,” answered Nina.',
          ),
        ),
        words(`
          injuste = unfair
          relu = read again
          éclater de rire = to burst out laughing
          coûté = cost`),
        why(
          `*Au cas où* can stand alone at the end, with nothing behind it. Everybody fills in the rest, as with the English “just in case”.`,
        ),
        text(`How did one word get two such meanings? The lawyer is Latin: one who is called to help, *appelé*. The fruit came from Mexico, and
          Spanish ears bent its name until it sounded like the lawyer.`),
        remember(`Two kinds of *avocat*: one costs more when it talks, the other when it is ripe.`),
      ],
    },
  ],
};
