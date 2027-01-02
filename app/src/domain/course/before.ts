/** Unit 13: stepping back inside a story, and telling a life. The first unit of B1. */

import { apart, remember, say, story, text, watch, why, words, type Unit } from './build';

export const before: Unit = {
  title: 'The past behind the past',
  about: 'What had happened before, memories, and a life in a few lines',
  lessons: [
    {
      id: 'had-done',
      title: 'What had happened before',
      about: 'The past that comes before the other past',
      parts: [
        text(`In the middle of a story you sometimes step back. Before that, something had already happened.
          English says “had” for it. French does the same, with *avais*.`),
        apart(
          'J’ | avais | oublié | mes | clés.',
          'I | had | forgotten | my | keys.',
          'I had forgotten my keys.',
        ),
        words(`
          oublier = to forget
          oublié = forgotten
          j’avais oublié = I had forgotten
          tu avais oublié = you had forgotten
          il avait plu = it had rained
          ils avaient mangé = they had eaten`),
        text(`The verbs that take “to be” keep it here. So it is *étais*.`),
        apart(
          'Le | train | était | déjà | parti.',
          'The | train | was | already | left.',
          'The train had already left.',
        ),
        words(`
          j’étais parti = I had left
          elle était rentrée = she had gone home`),
        why(`There is nothing new to learn, only to combine. The past you know is *ai* and *mangé*. Push the *ai* one
          step back to *avais*, and the whole thing moves one step back.`),
        say(
          'Quand | je | suis | arrivé, | ils | avaient | déjà | mangé.',
          'When | I | am | arrived, | they | had | already | eaten.',
          'When I arrived, they had already eaten.',
        ),
        say(
          'Elle | était | rentrée | avant | moi.',
          'She | was | gone home | before | me.',
          'She had gone home before me.',
        ),
        watch(`English often just says “the book you gave me”, although the giving came first. French likes to show
          it: *j’ai perdu le livre que tu m’avais donné*.`),
        words(`
          donné = given
          que tu m’avais donné = that you had given me`),
        say(
          'J’ | ai | perdu | le | livre | que | tu | m’ | avais | donné.',
          'I | have | lost | the | book | that | you | to me | had | given.',
          'I lost the book you gave me.',
        ),
        remember(
          `Two steps down a staircase: *j’ai mangé* is one step into the past, *j’avais mangé* is two.`,
        ),
      ],
    },
    {
      id: 'she-in-the-past',
      title: 'The letter that I wrote',
      about: 'When the finished shape copies a she, even after avoir',
      parts: [
        text(`After *être*, the finished shape copies the person: *elle est partie*. After *avoir* it mostly stays as
          it is. There is one exception, and you have met it in *je l’ai vue*.`),
        text(
          `If the thing was named before the verb, the shape copies it. If it comes after, nothing happens.`,
        ),
        apart('J’ | ai | écrit | une | lettre.', 'I | have | written | a | letter.', 'I wrote a letter.'),
        apart(
          'La | lettre | que | j’ | ai | écrite.',
          'The | letter | that | I | have | written.',
          'The letter that I wrote.',
        ),
        words(`
          écrire = to write
          j’écris = I write
          écrit = written
          écrite = written = of a she, and the t speaks
          une lettre = a letter
          une photo = a photo`),
        text(`Most of the time you only see this. But where the shape ends in a quiet t or s, the e wakes it up, and
          you hear it.`),
        words(`
          prise = taken = the s is a z
          mise = put = the s is a z
          faite = done, made = the t speaks
          ouverte = opened = the t speaks`),
        say(
          'Ma | clé ? | Je | l’ | ai | mise | sur | la | table.',
          'My | key? | I | it | have | put | on | the | table.',
          'My key? I put it on the table.',
        ),
        say(
          'Les | photos | que | tu | as | prises | sont | belles.',
          'The | photos | that | you | have | taken | are | beautiful.',
          'The photos you took are beautiful.',
        ),
        why(`Think of writing by hand. When you get to *écrite*, the letter is already on the page, and you know that
          it is a she. In *j’ai écrit*, nobody has said yet what was written.`),
        watch(`After *en* it stays plain: *des pommes ? J’en ai mangé*. And it is *elle s’est lavé les mains*, because
          the hands come after.`),
        words(`
          les mains = the hands
          elle s’est lavé les mains = she washed her hands`),
        remember(`Look back over your shoulder. If the thing stands behind you, copy it. If it is still ahead, you can’t
          know it yet.`),
      ],
    },
    {
      id: 'that-day',
      title: 'The day before, the day after',
      about: 'Time words for inside a story',
      parts: [
        text(`Today, yesterday and tomorrow hang on the moment you are speaking. In a story, “now” is somewhere else.
          So French has a second set.`),
        words(`
          ce jour-là = that day = in place of aujourd’hui
          la veille = the day before = in place of hier
          le lendemain = the day after = in place of demain
          à ce moment-là = at that moment = in place of maintenant`),
        apart(
          'La | veille, | il | avait | neigé.',
          'The | day before, | it | had | snowed.',
          'It had snowed the day before.',
        ),
        words(`
          neiger = to snow
          il neige = it’s snowing
          neigé = snowed`),
        why(`“He said he would come tomorrow” is odd if he said it last year. English has the same problem and the same
          way out: the next day.`),
        words(`
          deux jours plus tard = two days later
          une heure plus tôt = an hour earlier
          l’année suivante = the following year
          la semaine d’avant = the week before
          au début = in the beginning
          à l’époque = at the time, back then
          aussitôt = at once
          soudain = suddenly`),
        say(
          'Deux | jours | plus | tard, | il | est | revenu.',
          'Two | days | more | late, | he | is | come back.',
          'He came back two days later.',
        ),
        words(`
          revenir = to come back
          revenu = come back`),
        say(
          'À l’époque, | je | n’ | avais | pas | de | voiture.',
          'At the time, | I | not | had | not | of | car.',
          'Back then, I didn’t have a car.',
        ),
        say(
          'Au début, | je | ne | comprenais | rien.',
          'At the beginning, | I | not | understood | nothing.',
          'In the beginning I didn’t understand anything.',
        ),
        words(`je comprenais = I understood, I was understanding`),
        watch(`*La veille* can also be the evening before a big day: *la veille de Noël* is Christmas Eve.`),
        remember(`*Veiller* is to stay awake. *La veille* is the night you lie awake before the big day. “Vigil” is its
          cousin.`),
      ],
    },
    {
      id: 'a-life',
      title: 'A life in a few lines',
      about: 'Born, grew up, met, married',
      parts: [
        text(`When people get to know you, sooner or later they ask where you come from and how you got here. This is
          the past with “to be” and “to have”, side by side.`),
        words(`
          je suis né = I was born = a man says this
          née = born = of a woman
          grandir = to grow up
          grandi = grown up
          rencontrer = to meet
          rencontré = met
          se marier = to get married
          devenir = to become
          devenu = become
          la campagne = the countryside
          une ferme = a farm
          un médecin = a doctor`),
        say(
          'Ma | grand-mère | est | née | à | la | campagne.',
          'My | grandmother | is | born | at | the | countryside.',
          'My grandmother was born in the country.',
        ),
        say(
          'Elle | a | grandi | dans | une | petite | ferme.',
          'She | has | grown up | in | a | small | farm.',
          'She grew up on a small farm.',
        ),
        say(
          'À | vingt | ans, | elle | a | rencontré | mon | grand-père.',
          'At | twenty | years, | she | has | met | my | grandfather.',
          'At twenty, she met my grandfather.',
        ),
        say(
          'Ils | se | sont | mariés | l’ | année | suivante.',
          'They | themselves | are | married | the | year | following.',
          'They got married the following year.',
        ),
        apart('Elle | est | devenue | médecin.', 'She | is | become | doctor.', 'She became a doctor.'),
        why(`*Devenir* is *venir* with a de- in front, to come to be something. English made “become” from “come” in
          the same way. So it behaves like *venir* in every shape: *je viens*, *je deviens*.`),
        words(`
          je deviens = I become
          l’enfance = childhood
          la jeunesse = youth
          la naissance = birth
          la mort = death
          la vie = life`),
        watch(`“I was born” is *je suis né*, with the present of “to be”, and never *j’étais né*. And to meet by plan is
          *retrouver*. *Rencontrer* is the first time, or by chance.`),
        words(`retrouver = to meet up with, to find again`),
        remember(`The Renaissance was a *naissance* that happened again: a re-birth.`),
      ],
    },
    {
      id: 'remembering',
      title: 'Do you remember?',
      about: 'Memories, and three verbs that bring them back',
      parts: [
        text(`French has two verbs for “to remember”. They mean the same, but only one of them takes *de*.`),
        apart('Je | me | souviens | de | toi.', 'I | myself | remember | of | you.', 'I remember you.'),
        apart(
          'Je | me | rappelle | ton | nom.',
          'I | to myself | call back | your | name.',
          'I remember your name.',
        ),
        words(`
          se rappeler = to remember
          je me rappelle = I remember
          tu te souviens = you remember
          un souvenir = a memory, a souvenir
          un voyage = a trip`),
        say(
          'Tu | te | souviens | de | notre | premier | voyage ?',
          'You | yourself | remember | of | our | first | trip?',
          'Do you remember our first trip?',
        ),
        why(`*Souvenir* is from Latin for “to come up from below”. The memory rises by itself. *Rappeler* is to call
          again, and here you are the one who calls.`),
        text(`Without the *se*, something else does the calling.`),
        say(
          'Cette | chanson | me | rappelle | mon | enfance.',
          'This | song | to me | calls back | my | childhood.',
          'This song reminds me of my childhood.',
        ),
        text(`To have someone in your thoughts is *penser à*. To have an opinion is *penser de*.`),
        words(`
          penser à = to think of, to have in mind
          penser de = to think of, to have an opinion of
          je pense à toi = I’m thinking of you
          fermer = to close`),
        say('Je | pense | souvent | à | elle.', 'I | think | often | to | her.', 'I often think of her.'),
        apart(
          'Qu’ | est-ce que | tu | en | penses ?',
          'What | is it that | you | of it | think?',
          'What do you think of it?',
        ),
        say(
          'N’ | oublie | pas | de | fermer | la | porte.',
          'Not | forget | not | of | to close | the | door.',
          'Don’t forget to close the door.',
        ),
        watch(`You will hear *je me rappelle de toi* from many people. In writing, keep the two apart: *se souvenir de*,
          and *se rappeler* without the *de*.`),
        remember(`A souvenir from Paris isn’t for the shelf. It is there so that Paris comes up again.`),
      ],
    },
    {
      id: 'story-letter',
      title: 'Story: The letter in the book',
      about: 'Thirty years between two pasts',
      parts: [
        text(`This story has three times in it: now, the day of the market, and thirty years before.`),
        words(`
          une page = a page
          envoyer = to send
          envoyé = sent
          attendre = to wait for
          assis = sitting, seated
          la fenêtre = the window
          lue = read = of a she
          dire au revoir = to say goodbye
          sans = without`),
        ...story(
          say(
            'Nina | avait | acheté | un | vieux | livre | au | marché.',
            'Nina | had | bought | an | old | book | at the | market.',
            'Nina had bought an old book at the market.',
          ),
          say(
            'Un | soir, | elle | a | trouvé | une | lettre | entre | deux | pages.',
            'One | evening, | she | has | found | a | letter | between | two | pages.',
            'One evening she found a letter between two pages.',
          ),
          say(
            'Quelqu’un | l’ | avait | écrite | trente | ans | plus | tôt, | et | ne | l’ | avait | jamais | envoyée.',
            'Someone | it | had | written | thirty | years | more | early, | and | not | it | had | never | sent.',
            'Someone had written it thirty years earlier, and had never sent it.',
          ),
          say(
            '« Chère | Jeanne, | je | suis | parti | sans | te | dire | au revoir. »',
            '“Dear | Jeanne, | I | am | left | without | to you | to say | goodbye.”',
            '“Dear Jeanne, I left without saying goodbye to you.”',
          ),
          say(
            '« Je | t’ | attends | chaque | dimanche | au | café | de | la | gare. | Paul. »',
            '“I | you | wait for | each | Sunday | at the | café | of | the | station. | Paul.”',
            '“I wait for you every Sunday at the station café. Paul.”',
          ),
          say(
            'Le | dimanche | suivant, | Nina | est | allée | au | café.',
            'The | Sunday | following, | Nina | is | gone | to the | café.',
            'The following Sunday, Nina went to the café.',
          ),
          say(
            'Un | vieux | monsieur | était | assis | près de | la | fenêtre.',
            'An | old | gentleman | was | seated | near | the | window.',
            'An old man was sitting near the window.',
          ),
          say('« Vous | êtes | Paul ? »', '“You | are | Paul?”', '“Are you Paul?”'),
          say(
            'Il | a | regardé | la | lettre, | et | il | a | souri.',
            'He | has | looked at | the | letter, | and | he | has | smiled.',
            'He looked at the letter, and he smiled.',
          ),
          say(
            '« Jeanne | ne | l’ | a | jamais | lue », | a | dit | Nina.',
            '“Jeanne | not | it | has | never | read,” | has | said | Nina.',
            '“Jeanne never read it,” said Nina.',
          ),
          say(
            '« Non, | a | répondu | la | femme | assise | à côté | de | lui. | Mais | je | suis | venue | quand même. »',
            '“No, | has | answered | the | woman | seated | at side | of | him. | But | I | am | come | all the same.”',
            '“No,” answered the woman sitting next to him. “But I came anyway.”',
          ),
        ),
        words(`
          assise = sitting = of a she, the s is a z
          à côté de lui = next to him
          suivant = following, next`),
        why(`*Avait écrite*, *avait envoyée*: two steps back, before Nina found it. And both end in -e, because the letter
          was named first.`),
        remember(`*Envoyer* is related to *voie*, the way: to put something on its way. An envoy is someone who was
          sent.`),
      ],
    },
  ],
};
