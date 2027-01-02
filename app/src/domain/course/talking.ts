/** Unit 12: real conversation. Polite questions, little words in the past, verbs that turn around, and fast speech. */

import { apart, remember, say, story, text, watch, why, words, type Unit } from './build';

export const talking: Unit = {
  title: 'Talking with people',
  about: 'Polite, close, on the phone, and at full speed',
  lessons: [
    {
      id: 'polite-questions',
      title: 'The polite question',
      about: 'Turn the verb around, and ask which',
      parts: [
        text(
          `You have met *parlez-vous*. In letters, at a desk and in the news you need to know this way well.`,
        ),
        words(`
          avez-vous = do you have
          pouvez-vous = can you
          êtes-vous = are you
          voulez-vous = do you want
          est-il = is he, is it
          a-t-il = does he have
          y a-t-il = is there`),
        apart(
          'Avez | -vous | une | chambre | pour | deux | nuits ?',
          'Have | you | a | room | for | two | nights?',
          'Do you have a room for two nights?',
        ),
        words(`
          une chambre = a bedroom, a hotel room
          réserver = to book`),
        why(`In *a-t-il* the t means nothing. Without it, two vowels would bump into each other. Verbs such as *est*
          and *fait* have a t there already, so the others borrowed it.`),
        text(`*Quel* asks which one, and it changes like a describing word. All four sound the same.`),
        words(`
          quel = which, what
          quelle = which, what
          quels = which, what
          quelles = which, what`),
        say('Quel | âge | avez | -vous ?', 'Which | age | have | you?', 'How old are you?'),
        say('Quelle | est | votre | adresse ?', 'Which | is | your | address?', 'What is your address?'),
        words(`
          l’âge = the age
          l’adresse = the address
          Quel dommage ! = what a pity!`),
        watch(`“What is your name?” has *quel* as well: *quel est votre nom ?* *Qu’est-ce que* would ask for an
          explanation of it.`),
        remember(`*Voulez-vous danser ?* The dance turns, and so do the words.`),
        words(`danser = to dance`),
      ],
    },
    {
      id: 'i-saw-him',
      title: 'I saw him, give it to me',
      about: 'Where the little words go in longer sentences',
      parts: [
        text(`In the past, the little word stands in front of *avoir*. It never gets between the two parts.`),
        apart('Je | l’ | ai | vu.', 'I | him | have | seen.', 'I saw him.'),
        words(`
          je l’ai vu = I saw him, I saw it
          je l’ai vue = I saw her = the e is for her
          je les ai vus = I saw them
          je lui ai dit = I told him, I told her
          tu m’as dit = you told me
          il nous a vus = he saw us`),
        why(`The e of *vue* seems odd after *avoir*. But by the time you write it, you have said who was seen. French
          knows she is a she, so the word can agree. If she comes later, it can’t: *j’ai vu Marie*.`),
        text(`With two verbs, it goes in front of the one it belongs to. That is the second.`),
        apart('Je | veux | te | voir.', 'I | want | you | to see.', 'I want to see you.'),
        say(
          'Je | vais | lui | téléphoner | demain.',
          'I | go | to her | to phone | tomorrow.',
          'I’m going to call her tomorrow.',
        ),
        text(`With a command it goes behind. With “don’t” it comes back to the front.`),
        words(`
          dis-moi = tell me
          donne-lui = give him, give her
          aide-moi = help me
          ne me dis pas = don’t tell me`),
        apart('Ne | me | regarde | pas !', 'Not | me | look at | not!', 'Don’t look at me!'),
        say(
          'Tu | ne | m’ | as | pas | répondu.',
          'You | not | to me | have | not | answered.',
          'You didn’t answer me.',
        ),
        watch(`Who takes *lui* and who takes *le*? If you would say *à* before the name, it is *lui*: *téléphoner à
          Marie*, so *je lui téléphone*.`),
        remember(
          `The little word runs ahead of its verb, like a dog on a leash. Only in a command does it follow.`,
        ),
      ],
    },
    {
      id: 'i-miss-you',
      title: 'You are missing to me',
      about: 'Verbs that see it from the other side',
      parts: [
        text(`Some verbs start from the other end. In English I miss you. In French, you are missing, and I am the
          one you are missing to.`),
        apart('Tu | me | manques.', 'You | to me | are missing.', 'I miss you.'),
        words(`
          manquer à = to be missed by
          tu me manques = I miss you
          il me manque = I miss him
          je te manque ? = do you miss me?
          Paris me manque = I miss Paris`),
        why(`What is the feeling about? A gap. French puts the person who left the gap in front. Once you start from
          them, every word is in its usual place.`),
        text(
          `To like something can go the same way: it pleases me. You know this verb from *s’il vous plaît*.`,
        ),
        words(`
          plaire à = to please
          ça me plaît = I like it
          ça te plaît ? = do you like it?
          ça m’a plu = I liked it
          ça me fait plaisir = that makes me happy
          ça me va = that suits me, that fits me`),
        apart(
          'Cette | ville | me | plaît | beaucoup.',
          'This | town | to me | pleases | a lot.',
          'I like this city a lot.',
        ),
        say(
          'Le | film | vous | a | plu ?',
          'The | film | to you | has | pleased?',
          'Did you like the movie?',
        ),
        text(`And when something is left over, or hurts:`),
        words(`
          il me reste dix euros = I have ten euros left
          ça me fait mal = that hurts me`),
        say(
          'Il | me | reste | une | question.',
          'It | to me | remains | a | question.',
          'I have one question left.',
        ),
        watch(`*Je te manque* is the one that goes wrong. It doesn’t say that you are missed. It says: you miss
          me.`),
        remember(`*Tu me manques*: you are a piece that is missing from me.`),
      ],
    },
    {
      id: 'phone-and-plans',
      title: 'On the phone, making plans',
      about: 'Invite, accept, say no, and leave a message',
      parts: [
        words(`
          allô ? = hello? = only on the phone
          qui est à l’appareil ? = who’s calling?
          ne quittez pas = hold on = don’t leave
          un appel = a call
          rappeler = to call back
          je te rappelle = I’ll call you back
          laisser un message = to leave a message`),
        say(
          'Allô ? | Je | voudrais | parler | à | Marie.',
          'Hello? | I | would like | to speak | to | Marie.',
          'Hello? I’d like to speak to Marie.',
        ),
        text(`To invite someone, people often ask what it tells you.`),
        apart(
          'Ça | te | dit | d’ | aller | au | cinéma ?',
          'That | to you | says | of | to go | to the | cinema?',
          'Do you feel like going to the movies?',
        ),
        words(`
          ça te dit ? = do you feel like it?
          tu es libre ? = are you free?
          on se retrouve où ? = where do we meet?
          inviter = to invite
          avec plaisir = with pleasure
          volontiers = gladly
          ça marche = that works
          une autre fois = another time`),
        say(
          'On | se | retrouve | devant | la | gare | à | huit | heures ?',
          'One | each other | finds again | in front of | the | station | at | eight | hours?',
          'Shall we meet in front of the station at eight?',
        ),
        text(`To say no without closing the door, give a reason and a new day.`),
        say(
          'Désolé, | je | ne | peux | pas | jeudi, | mais | vendredi, | ça | marche.',
          'Sorry, | I | not | can | not | Thursday, | but | Friday, | that | walks.',
          'Sorry, I can’t on Thursday, but Friday works.',
        ),
        words(`
          désolé = sorry
          à bientôt = see you soon
          à demain = see you tomorrow
          à tout à l’heure = see you later today`),
        why(`All the goodbyes with *à* point at a time: until soon, until tomorrow. The next meeting is already in
          them.`),
        watch(`*À tout à l’heure* is for later the same day. For next week, say *à la semaine prochaine*.`),
        words(`la semaine prochaine = next week`),
        remember(`*Ça marche*: that walks. A plan with legs is a plan that works.`),
      ],
    },
    {
      id: 'full-speed',
      title: 'French at full speed',
      about: 'What people really say, and what they drop',
      parts: [
        text(`You have learned words with clear edges. In real talk they melt. It isn’t sloppy, everyone does it,
          and it follows rules you can learn.`),
        text(`First, the quiet e goes, and then what is left runs together. Play each one, and compare it with what
          you hear from people.`),
        words(`
          je suis = I am = often “shwee”
          je sais pas = I don’t know = often “shay pah”
          je peux pas = I can’t = often “shpuh pah”
          je te dis = I’m telling you = often “shtuh dee”`),
        why(`Without its e, *je* stands right before an s or a p. Those have no voice, so the “zh” loses its voice too
          and becomes “sh”. Your mouth does the same in “have to”, which sounds like “hafta”.`),
        text(`Second, *tu* becomes *t’* before a vowel, *il* often loses its l, and *ne* is gone.`),
        words(`
          t’as = you have = for tu as
          t’es = you are = for tu es
          t’inquiète = don’t worry = for ne t’inquiète pas
          y a = there is = for il y a`),
        say('T’ | as | pas | froid ?', 'You | have | not | cold?', 'Aren’t you cold?'),
        text(`Third, small words that mean very little and do a lot.`),
        words(`
          ben = well
          bon = well, right
          euh = uh
          quand même = still, really
          en fait = actually
          du coup = so
          quoi = you know = at the end
          hein ? = right?, huh?
          voilà = there you go, that’s it`),
        say(
          'Ben, | en fait, | je | sais | pas.',
          'Well, | in fact, | I | know | not.',
          'Well, actually, I don’t know.',
        ),
        text(`And a second set of words, for friends.`),
        words(`
          un truc = a thing
          un mec = a guy
          une meuf = a girl, a woman
          le boulot = work
          bouffer = to eat
          super = great
          ouais = yeah`),
        watch(`Know these when you hear them, and wait before you say them. With someone you call *vous*, they sound
          wrong.`),
        remember(`*Ouais* is to *oui* what “yeah” is to “yes”.`),
      ],
    },
    {
      id: 'story-neighbor',
      title: 'Story: The new neighbor',
      about: 'The biggest story so far: everything together',
      parts: [
        text(`This one is longer. It has both pasts, the future, a would, and people who talk as people do.`),
        words(`
          emménager = to move in
          un étage = a floor = above the ground floor
          la musique = the music
          le bruit = the noise
          jouer = to play
          joué = played
          le piano = the piano
          frapper = to knock
          frappé = knocked
          s’arrêter = to stop
          arrêté = stopped
          sourire = to smile
          souri = smiled`),
        ...story(
          say(
            'Une | nouvelle | voisine | habite | au | troisième | étage | depuis | lundi.',
            'A | new | neighbor | lives | on the | third | floor | since | Monday.',
            'A new neighbor has been living on the fourth floor since Monday.',
          ),
          say(
            'Je | ne | l’ | avais | jamais | vue, | mais | je | l’ | entendais.',
            'I | not | her | had | never | seen, | but | I | her | was hearing.',
            'I had never seen her, but I could hear her.',
          ),
          say(
            'Tous | les | soirs, | elle | jouait | du | piano.',
            'All | the | evenings, | she | was playing | of the | piano.',
            'Every evening, she played the piano.',
          ),
          say(
            'Hier, | à | onze | heures, | j’ | ai | frappé | à | sa | porte.',
            'Yesterday, | at | eleven | hours, | I | have | knocked | at | her | door.',
            'Yesterday, at eleven, I knocked on her door.',
          ),
          say(
            'La | musique | s’ | est | arrêtée.',
            'The | music | itself | is | stopped.',
            'The music stopped.',
          ),
          say(
            '« Je | suis | désolée, | c’ | est | à cause | du | bruit ? »',
            '“I | am | sorry, | this | is | at cause | of the | noise?”',
            '“I’m sorry, is it because of the noise?”',
          ),
          say(
            '« Ben, | en fait, | non. | Hier, | vous | n’ | avez | pas | fini | la | chanson. »',
            '“Well, | in fact, | no. | Yesterday, | you | not | have | not | finished | the | song.”',
            '“Well, actually, no. Yesterday you didn’t finish the song.”',
          ),
          say(
            '« J’ | ai | attendu | la | fin | toute | la | nuit ! »',
            '“I | have | waited for | the | end | all | the | night!”',
            '“I waited for the end all night!”',
          ),
          say('Elle | a | souri.', 'She | has | smiled.', 'She smiled.'),
          say(
            '« Entrez. | Je | la | jouerai | pour | vous, | si | vous | voulez. »',
            '“Enter. | I | it | will play | for | you, | if | you | want.”',
            '“Come in. I’ll play it for you, if you like.”',
          ),
          say(
            'Maintenant, | on | se | dit | « tu ».',
            'Now, | one | each other | says | “tu.”',
            'Now we call each other “tu”.',
          ),
          say(
            'Et | quand | elle | n’ | est | pas | là, | sa | musique | me | manque.',
            'And | when | she | not | is | not | there, | her | music | to me | is missing.',
            'And when she isn’t there, I miss her music.',
          ),
        ),
        words(`
          une voisine = a neighbor, a woman
          troisième = third
          je l’avais vue = I had seen her
          j’entendais = I was hearing
          elle jouait = she was playing
          une chanson = a song
          je jouerai = I will play`),
        why(`*Je ne l’avais jamais vue* is one past behind another: I had never seen her. It is *avais* with *vu*,
          just like English. You will meet it properly after this.`),
        watch(`French counts the floors you climb. The ground floor is *le rez-de-chaussée*, and *le premier étage* is
          the one above it. So the French third floor is the fourth in America.`),
        text(`With this, A2 is behind you. You can read and hear simple stories, talk about your day, your past and your plans, and say
          why. What you need most beside the next lessons is more words and more French. So read, listen, and come back to a lesson when
          something puzzles you.`),
        remember(`To say *tu* to someone is *se tutoyer*. In French, a friendship has a first day, and it is a
          word.`),
        words(`se tutoyer = to say tu to each other`),
      ],
    },
  ],
};
