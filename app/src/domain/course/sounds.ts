/** Unit 1: how French looks, and how it sounds. */

import { apart, remember, say, text, watch, why, words, type Unit } from './build';

export const sounds: Unit = {
  title: 'Sounds',
  about: 'How French looks, and how it sounds',
  lessons: [
    {
      id: 'silent-ends',
      title: 'The last letter is often quiet',
      about: 'Why French looks longer than it sounds',
      parts: [
        text(`French writes more letters than it says. When a word ends in a consonant, that letter is usually
          quiet. Tap each word and listen for what is missing.`),
        words(`
          petit = small = puh-tee
          grand = big, tall = grahn, with the n in your nose
          vous = you = voo
          trop = too much = troh
          beaucoup = a lot = boh-koo`),
        why(`People did say these letters, hundreds of years ago. Speech changed and the spelling stayed.
          English did the same: nobody says the k in “knight” any more.`),
        text(`Four letters are often said at the end: c, r, f and l. The English word CaReFuL has all four.`),
        words(`
          avec = with
          bonjour = hello
          neuf = nine
          hôtel = hotel`),
        watch(`Often isn’t always. In *parler*, to speak, and most longer words on -er, the end sounds like “ay”
          and the r is quiet. The c of *blanc*, white, is quiet too.`),
        text(`The -s for more than one is quiet as well, so these two sound the same except for the number.`),
        words(`
          un chat = a cat = the t is quiet
          deux chats = two cats = the t and the s are quiet`),
        remember(`Be CaReFuL: those four letters may speak. The others mostly sleep.`),
      ],
    },
    {
      id: 'quiet-e',
      title: 'A last e wakes the letter before it',
      about: 'Why petit and petite sound different',
      parts: [
        text(`In *petit* the last t is quiet. Put an e behind it and you hear the t. The e itself isn’t said.
          Its job is to wake the letter before it.`),
        words(`
          petit = small = the t sleeps
          petite = small = the t speaks
          grand = big
          grande = big = now you hear the d
          vert = green
          verte = green = now you hear the t`),
        text(`Each pair is one word with two shapes, one for things that are “he” in French and one for things
          that are “she”. That comes later. For now, only listen for the end.`),
        words(`
          une table = a table
          une minute = a minute
          madame = madam, Mrs.`),
        watch(
          `In very short words the e is all there is, so it is said. It is a soft “uh” with rounded lips.`,
        ),
        words(`
          je = I
          le = the
          de = of, from`),
        text(`In songs, and in the south of France, you can hear more of the quiet e’s. That isn’t wrong, only
          another way of speaking.`),
        remember(`The last e says nothing itself. It only taps the letter before it on the shoulder.`),
      ],
    },
    {
      id: 'marks',
      title: 'The marks on letters',
      about: 'What é, è, ê, ç and the rest tell you',
      parts: [
        text(`Marks aren’t decoration. On an e they tell you its sound. With *é* it is close to the “ay” in
          “day”, cut short. With *è* or *ê* it is the “e” in “bed”.`),
        words(`
          un café = a coffee = ka-fay
          l’été = summer = ay-tay
          un père = a father = pehr
          une mère = a mother = mehr
          très = very = treh
          une fête = a party = feht`),
        text(
          `The tail under *ç* makes a c soft, like an s. Without it, a c before a, o or u is hard, like a k.`,
        ),
        words(`
          ça = that = sa
          un garçon = a boy = gar-sohn, with the last n in your nose`),
        text(`On other letters a mark often only tells two words apart. They sound the same.`),
        words(`
          a = has
          à = at, to
          ou = or
          où = where`),
        why(`The little roof often stands where an s used to be. English took many of these words while the s was
          still there. So *forêt* is “forest”, *hôpital* is “hospital” and *île* is “isle”.`),
        text(`Two dots say: read me by myself. So *Noël*, Christmas, is no-el, in two beats.`),
        remember(`A roof often hides an s. Put it back into *forêt* and you are in a forest.`),
      ],
    },
    {
      id: 'u-and-ou',
      title: 'Two sounds that English hears as one',
      about: 'Hear and say tu and tout',
      parts: [
        text(`The letters *ou* are easy: “oo” as in “food”, but short. The letter *u* alone is a sound that
          English doesn’t have.`),
        text(`To make it, say “ee” and hold it. Keep your tongue exactly where it is. Now round your lips as if
          you wanted to whistle. What comes out is *u*.`),
        words(`
          tout = everything, all = oo
          tu = you, to a friend = the new sound
          vous = you = oo
          vu = seen = the new sound
          tu as = you have = the s is quiet
          une roue = a wheel = oo
          une rue = a street = the new sound`),
        why(`An English ear puts both in the same box, “oo”. That is normal. So listen first: play a pair a few
          times until you can hear that they differ, and only then say them.`),
        apart('Tu | as | tout | vu ?', 'You | have | everything | seen?', 'Have you seen everything?'),
        watch(`The two sounds can change the word. *Une rue* is a street, and *une roue* is a wheel.`),
        remember(`Tongue of “ee”, lips of “oo”: that is the sound of you, *tu*.`),
      ],
    },
    {
      id: 'nose',
      title: 'Sounds through the nose',
      about: 'What n and m do to a vowel',
      parts: [
        text(`When n or m stands after a vowel and closes the beat, you don’t say it as a letter. It sends the
          vowel through your nose instead. Your tongue never touches the top of your mouth.`),
        text(`There are three to know. First *on*, with round lips.`),
        words(`
          bon = good
          un nom = a name
          une maison = a house`),
        text(`Then *an* and *en*, which sound the same, with an open mouth.`),
        words(`
          blanc = white
          un enfant = a child
          le temps = time, weather`),
        text(`And *in*, *ain* and *un*, with the lips spread a little.`),
        words(`
          le vin = wine
          le pain = bread
          un = a, one`),
        text(`Many people give *un* a sound of its own, with rounder lips. In Paris it is mostly the same as
          *in*. Both are right.`),
        text(`When a vowel or a second n comes after it, the nose is switched off and the n is a normal n.`),
        words(`
          bon = good = through the nose
          bonne = good = a normal n
          un = a = through the nose
          une = a = a normal n`),
        apart('Un | bon | vin | blanc.', 'A | good | wine | white.', 'A good white wine.'),
        remember(`*Un bon vin blanc*: four words, and your nose works in every one of them.`),
      ],
    },
    {
      id: 'teams',
      title: 'Letters that work as a team',
      about: 'Read oi, eau, ch, ill and more at sight',
      parts: [
        text(`Some letters stand together and make one sound. It is always the same sound, so once you know the
          team, you can read words you have never seen. English can’t promise that: think of “though” and
          “tough”.`),
        words(`
          moi = me = oi is “wa”
          trois = three = oi is “wa”
          l’eau = water = eau is “oh”
          chaud = hot = au is “oh”
          le lait = milk = ai is the “e” of “bed”
          mais = but = ai is the “e” of “bed”
          deux = two = eu is “uh” with round lips
          bleu = blue = eu is “uh” with round lips`),
        text(`These are teams of consonants.`),
        words(`
          un chien = a dog = ch is “sh”
          une montagne = a mountain = gn is the “ny” of “canyon”
          une fille = a girl, a daughter = ill is “ee” and a “y”
          une famille = a family = ill is “ee” and a “y”
          qui = who = qu is “k”
          quatre = four = qu is “k”
          le thé = tea = th is “t”`),
        text(
          `The letter h is always quiet. So *hôtel* starts with an o, and *homme*, man, sounds like “om”.`,
        ),
        watch(`In *ville*, town, and *mille*, a thousand, you do hear the l.`),
        words(`
          une ville = a town, a city
          mille = a thousand
          un homme = a man`),
        remember(`*Un oiseau* is a bird. Seven letters, two teams: oi is “wa”, eau is “oh”, and the s between them
          is a z. Wa-zoh.`),
      ],
    },
    {
      id: 'r-and-beat',
      title: 'The r and the even beat',
      about: 'Why French sounds so smooth',
      parts: [
        text(`The French r is made at the back, near the place where you say the g of “go”. Leave the tip of
          your tongue down, and let the air scrape there a little. It is lighter than it looks in films.`),
        words(`
          rouge = red
          merci = thank you
          trois = three
          une rue = a street
          Paris = Paris`),
        text(`Now the beat. English leans hard on one part of a word: TA-ble, ho-TEL. French gives every part the
          same time, and leans only a little on the last part of a group of words.`),
        words(`
          important = important = three even beats
          le chocolat = chocolate = the t is quiet
          un animal = an animal = three even beats`),
        why(`This is why French seems fast. No strong beat shows where a word starts, so you hear groups and not
          single words. It gets easier as you know more groups, and not by listening harder.`),
        say('Merci | beaucoup, | madame.', 'Thank you | a lot, | madam.', 'Thank you very much, ma’am.'),
        remember(`English gallops. French walks, one even step after another: mer-ci beau-coup.`),
      ],
    },
    {
      id: 'linking',
      title: 'Words that hold hands',
      about: 'Why les amis has a z in it',
      parts: [
        text(`French doesn’t like two vowels bumping into each other between words. It has two ways around that.
          The first: short words such as *le*, *la*, *je* and *de* drop their vowel, and a hook shows where it
          was.`),
        words(`
          l’ami = the friend = from le and ami
          l’eau = the water = from la and eau
          j’ai = I have = from je and ai
          d’accord = okay = from de and accord`),
        why(`English does the same thing from the other side. “A apple” is hard to say, so it becomes “an
          apple”.`),
        text(`The second: a quiet last letter wakes up and joins the next word. An s or an x sounds like a z
          then, and a d sounds like a t.`),
        words(`
          les amis = the friends = lay-zamee
          deux enfants = two children = duh-zahnfahn
          vous avez = you have = voo-zavay
          un homme = a man = you hear the n
          un grand homme = a great man = the d becomes a t`),
        text(`It happens when a small word leans on the one after it: the, a, two, you, my, in. After *et*, and, it
          never happens.`),
        words(`et = and = ay, the t is always quiet`),
        say('Un homme | et | un enfant.', 'A man | and | a child.', 'A man and a child.'),
        watch(`A few words with h refuse both ways. It is *le héros*, the hero, and nothing is linked in *les
          héros*. A good dictionary marks these words.`),
        remember(
          `Don’t link *les héros*. With a z in it, it sounds like *les zéros*, and your heroes are zeros.`,
        ),
      ],
    },
    {
      id: 'ipa-signs',
      title: 'Read the IPA: consonants',
      about: 'What the symbols in a dictionary say',
      parts: [
        text(`A dictionary can show how a word sounds. It writes that between slashes, with symbols of its own.
          They are called the IPA, the International Phonetic Alphabet.`),
        words(`
          bonjour = hello = seven letters, five sounds = /bɔ̃ʒuʁ/
          trop = too much = no p, because nobody says it = /tʁo/
          beaucoup = a lot = eight letters, four sounds = /boku/`),
        why(`Spelling keeps old letters, and the same sound can be written in many ways. The symbols only write what
          you hear. One symbol is always one sound, and one sound always has the same symbol.`),
        text(`Most symbols for consonants are the letter you expect.`),
        words(`
          le café = the coffee = the c is a /k/ = /lə kafe/
          quatre = four = qu is a /k/ too = /katʁ/
          une rose = a rose = this s is a /z/ = /yn ʁoz/
          la gare = the station = always the hard g of “go” = /la ɡaʁ/`),
        text(`These five look new, but you have already met the sounds of the first four.`),
        words(`
          le chat = the cat = /ʃ/ is “sh” = /lə ʃa/
          le jour = the day = /ʒ/ is the s of “measure” = /lə ʒuʁ/
          Paris = Paris = /ʁ/ is the French r = /paʁi/
          la montagne = the mountain = /ɲ/ is the “ny” of “canyon” = /la mɔ̃taɲ/
          le parking = the parking lot = /ŋ/ is “ng”, in words from English = /lə paʁkiŋ/`),
        text(`Other dictionaries may put a dot between the beats, or write the French r as a plain r. The sound they
          mean is the same.`),
        remember(
          `Spelling is the word dressed for a party. The symbols are *le mot*, the word, with its coat off.`,
        ),
      ],
    },
    {
      id: 'ipa-vowels',
      title: 'Read the IPA: vowels',
      about: 'See é and è, or u and ou, apart',
      parts: [
        text(`The vowels come in three rows. In the first, your tongue is in front and your lips are spread. Your
          mouth opens a little more each time.`),
        words(`
          la vie = life = /i/ is “ee” = /la vi/
          l’été = summer = /e/ is é, “ay” cut short = /lete/
          la mère = the mother = /ɛ/ is è, the “e” of “bed” = /la mɛʁ/
          le chat = the cat = /a/ is wide open = /lə ʃa/`),
        text(`In the second row, your tongue is at the back and your lips are round. Now your mouth closes a little
          more each time.`),
        words(`
          la porte = the door = /ɔ/ is an open o, near the one in “for” = /la pɔʁt/
          l’eau = water = /o/ is “oh” that stays still = /lo/
          la roue = the wheel = /u/ is ou, “oo” = /la ʁu/`),
        text(`The third row mixes them: the tongue of the first row with the lips of the second. English has
          none of these, so they get symbols that look strange.`),
        words(`
          la rue = the street = tongue of /i/, round lips = /la ʁy/
          deux = two = tongue of /e/, round lips = /dø/
          la sœur = the sister = tongue of /ɛ/, round lips = /la sœʁ/`),
        why(`This is why there are so many. French uses the lips and the tongue apart from each other. English
          mostly rounds its lips only when the tongue is at the back.`),
        text(`One is left, the soft one in short words. Its symbol is an e turned upside down.`),
        words(`
          le = the = /ə/ is a soft “uh” = /lə/
          petit = small = often so quick that it is gone = /pəti/`),
        text(`You may also find /ɑ/, a darker a, in a few words such as *pâte*, dough. Most people in France now
          say it like any other a.`),
        watch(`Two symbols look like the wrong letter. The one that looks like u is the sound of *ou*: /u/. The one
          that looks like y is the sound of *u*: /y/.`),
        words(`
          tout = everything, all = oo = /tu/
          tu = you, to a friend = the new sound = /ty/`),
        remember(`*Tu* means you, and its symbol is the letter that “you” starts with: /ty/.`),
      ],
    },
    {
      id: 'ipa-words',
      title: 'Read the IPA: whole words',
      about: 'Say a word from its symbols alone',
      parts: [
        text(`A wave on top of a symbol means: through the nose. There is no n after it, because you don’t say
          one.`),
        words(`
          le pont = the bridge = on = /lə pɔ̃/
          le vent = the wind = en, and an = /lə vɑ̃/
          le vin = the wine = in, and ain = /lə vɛ̃/
          brun = brown = un. Many people say it like in = /bʁœ̃/`),
        text(`Three symbols are vowels in a hurry. They slide into the sound beside them.`),
        words(`
          le pied = the foot = /j/ is the y of “yes” = /lə pje/
          la fille = the girl = the same y, at the end = /la fij/
          moi = me = /w/ is the w of “we” = /mwa/
          la nuit = the night = /ɥ/ is a quick /y/ = /la nɥi/`),
        watch(`The symbol that looks like j is never the sound of *je*. It is the y of “yes”: /j/. The j of *je* is
          the one that looks like a 3: /ʒ/.`),
        text(`Now read the symbols first, say the word, and only then tap it.`),
        words(`
          le garçon = the boy = = /lə ɡaʁsɔ̃/
          le soleil = the sun = = /lə sɔlɛj/
          un bon vin blanc = a good white wine = all four waves = /œ̃ bɔ̃ vɛ̃ blɑ̃/`),
        why(`Most of the time the spelling tells you the sound, so you won’t need the symbols for every word. They
          are for the words that break the rules.`),
        words(`
          la femme = the woman = the e is an a = /la fam/
          monsieur = sir, Mr. = the n and the r are quiet = /məsjø/
          le fils = the son = the l is quiet, the s isn’t = /lə fis/`),
        watch(`A dictionary shows a word by itself. It doesn’t tell you about the z in *les amis*, because that
          only comes when two words hold hands.`),
        remember(`The wave is air going up your nose. *Un bon vin blanc*, a good white wine: four words, four
          waves.`),
      ],
    },
  ],
};
