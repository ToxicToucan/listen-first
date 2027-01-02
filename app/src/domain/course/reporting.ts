/** Unit 19: passing on what others said, the news, and standing up for what you think. The end of B1. */

import { apart, remember, say, story, text, watch, why, words, type Unit } from './build';

export const reporting: Unit = {
  title: 'What people said',
  about: 'Pass it on, argue, complain, and keep your friends',
  lessons: [
    {
      id: 'he-says-that',
      title: 'He says that he’s coming',
      about: 'Pass on what someone is saying',
      parts: [
        text(`To pass on a sentence, put *il dit que* in front of it. The people in it change, as in English: “I’m coming” becomes “he’s
          coming”.`),
        apart('Il | dit | qu’ | il | vient.', 'He | says | that | he | comes.', 'He says he’s coming.'),
        text(`For a question with yes or no, it is *si*, if.`),
        say(
          'Elle | demande | si | tu | viens.',
          'She | asks | if | you | come.',
          'She’s asking if you’re coming.',
        ),
        text(`“What” becomes *ce que*. The other question words stay as they are, and nothing turns around.`),
        say(
          'Il | veut | savoir | ce que | tu | fais.',
          'He | wants | to know | that which | you | do.',
          'He wants to know what you’re doing.',
        ),
        say(
          'Je | ne | sais | pas | où | il | habite.',
          'I | not | know | not | where | he | lives.',
          'I don’t know where he lives.',
        ),
        words(`
          dire que = to say that
          demander si = to ask whether
          répondre que = to answer that
          expliquer = to explain
          expliqué = explained
          vouloir savoir = to want to know
          raconter = to tell, a story
          ajouter = to add`),
        text(`And an order becomes *de* with the plain verb.`),
        apart('Dis | -lui | de | venir.', 'Tell | -him | of | to come.', 'Tell him to come.'),
        words(`
          dire de = to tell to
          demander de = to ask to`),
        why(`A question inside a sentence isn’t asked any more. Somebody only reports that there was one. So *est-ce que* goes, the voice
          stays down, and no question mark is needed.`),
        watch(`English drops “that”: he says he’s coming. French can’t: *il dit qu’il vient*.`),
        remember(`*Si* is what is left of a yes or a no before it has been given.`),
      ],
    },
    {
      id: 'he-said-that',
      title: 'He said he would come',
      about: 'When the saying is in the past',
      parts: [
        text(
          `If the saying is in the past, what was said steps back with it. English does that too, so follow your ear.`,
        ),
        words(`
          je suis malade = I’m sick
          il a dit qu’il était malade = he said he was sick
          j’ai oublié = I forgot
          il a dit qu’il avait oublié = he said he had forgotten
          je viendrai = I will come
          il a dit qu’il viendrait = he said he would come`),
        apart(
          'Il | a | dit | qu’ | il | viendrait.',
          'He | has | said | that | he | would come.',
          'He said he would come.',
        ),
        say(
          'Elle | m’ | a | dit | qu’ | elle | était | fatiguée.',
          'She | to me | has | said | that | she | was | tired.',
          'She told me she was tired.',
        ),
        say(
          'Je | croyais | que | tu | étais | parti.',
          'I | believed | that | you | were | left.',
          'I thought you had left.',
        ),
        words(`
          je croyais = I thought, I believed
          je savais que = I knew that`),
        why(`From back then, his coming was still ahead. So it needs a future, and it needs the past. The shape with *-rais* is exactly
          that: the r of the future and the ending of the past. This is what it was first made for.`),
        text(`Here you need the time words of a story again: *demain* becomes *le lendemain*.`),
        say(
          'Il | m’ | a | demandé | si | j’ | étais | libre | le | lendemain.',
          'He | to me | has | asked | if | I | was | free | the | day after.',
          'He asked me if I was free the next day.',
        ),
        watch(`This *si* can have a “would” behind it: *il a demandé si je viendrais*. It is “whether”, not “if”. The rule about *si* and
          *-rais* is only for conditions.`),
        words(`
          si je viendrais = whether I would come
          promettre = to promise
          promis = promised`),
        say(
          'Tu | avais | promis | que | tu | m’ | aiderais !',
          'You | had | promised | that | you | me | would help!',
          'You had promised you would help me!',
        ),
        words(`tu aiderais = you would help`),
        remember(
          `Three steps, hand in hand with the speaker: is goes to was, did goes to had done, will goes to would.`,
        ),
      ],
    },
    {
      id: 'the-news',
      title: 'In the news',
      about: 'Read and hear what happened, and what is only said',
      parts: [
        words(`
          les nouvelles = news, from someone
          l’actualité = current events
          un journaliste = a journalist
          une grève = a strike
          une manifestation = a demonstration
          un incendie = a fire
          une élection = an election
          le gouvernement = the government
          une loi = a law
          un témoin = a witness
          une enquête = an investigation
          avoir lieu = to take place`),
        say(
          'Les | trains | sont | en | grève | demain.',
          'The | trains | are | in | strike | tomorrow.',
          'The trains are on strike tomorrow.',
        ),
        say(
          'La | manifestation | a | eu | lieu | samedi.',
          'The | demonstration | has | had | place | Saturday.',
          'The demonstration took place on Saturday.',
        ),
        text(
          `When something isn’t certain yet, the news has a fine tool. It uses the shape for “would”, and that means: so they say.`,
        ),
        apart(
          'L’ | incendie | aurait | fait | deux | morts.',
          'The | fire | would have | made | two | dead.',
          'The fire is said to have killed two people.',
        ),
        words(`
          un mort = a dead person
          selon = according to
          d’après = according to
          il paraît que = I hear that, they say that`),
        say(
          'Selon | un | témoin, | le | voleur | serait | très | jeune.',
          'According to | a | witness, | the | thief | would be | very | young.',
          'According to a witness, the thief is very young.',
        ),
        say(
          'Il paraît que | Marie | se | marie.',
          'It appears that | Marie | herself | marries.',
          'I hear Marie is getting married.',
        ),
        why(`“Would” is a step back from what is real. In a dream that means: not so. In the news it means: I am not the one who says it.
          English needs a whole “is said to” for that.`),
        watch(`*Une manifestation* is people in the street, and *l’actualité* is what is going on now. Neither is what it looks like in
          English. “Actually” is *en fait*.`),
        remember(
          `The French for taking place is *avoir lieu*, to have a place. An event without a place hasn’t happened.`,
        ),
      ],
    },
    {
      id: 'verb-to-thing',
      title: 'From arrive to arrival',
      about: 'Turn verbs into things, and get words for free',
      parts: [
        text(`Headlines, forms and grown-up talk like things better than verbs: not “they arrived”, but “the arrival”. A few endings do most
          of the work.`),
        words(`
          arriver = to arrive
          l’arrivée = the arrival = the finished shape, as a she
          sortir = to go out
          la sortie = the exit, the way out
          organiser = to organize
          l’organisation = the organization = -tion, a she
          changer = to change
          un changement = a change = -ment, a he
          nettoyer = to clean
          le nettoyage = the cleaning = -age, a he`),
        text(`Some lose their ending and that is all.`),
        words(`
          partir = to leave
          le départ = the departure
          choisir = to choose
          le choix = the choice
          essayer = to try
          un essai = a try
          arrêter = to stop
          un arrêt = a stop
          acheter = to buy
          un achat = a purchase`),
        apart('Le | départ | est | à | midi.', 'The | departure | is | at | noon.', 'We leave at noon.'),
        say(
          'Tu | n’ | as | pas | le | choix.',
          'You | not | have | not | the | choice.',
          'You have no choice.',
        ),
        say(
          'Où | est | la | sortie, | s’il vous plaît ?',
          'Where | is | the | exit, | if it you pleases?',
          'Where is the exit, please?',
        ),
        why(`A thing can do what a verb can’t. It can be early or late, good or bad, and it can be yours: *mon départ*. So the more there is to
          say about it, the more French turns it into a thing.`),
        text(`It works from describing words too.`),
        words(`
          la beauté = beauty = from beau
          la liberté = freedom = from libre
          la tristesse = sadness = from triste
          la gentillesse = kindness = from gentil
          la difficulté = difficulty = from difficile`),
        say(
          'Merci | pour | votre | gentillesse.',
          'Thank you | for | your | kindness.',
          'Thank you for your kindness.',
        ),
        watch(`You can’t be sure which ending a verb takes, so check before you make one up. But when you read, you can nearly always guess what it
          means.`),
        remember(`*Sortie* is over every door in the Métro. You go out of it by reading it: *sortir*.`),
      ],
    },
    {
      id: 'making-a-case',
      title: 'On the one hand',
      about: 'Put an argument in order',
      parts: [
        text(`In a discussion, the small words at the start of a sentence are like signs on a road. They tell people where you are about to
          turn.`),
        words(`
          d’un côté = on the one hand
          de l’autre = on the other
          d’ailleurs = besides, by the way
          en plus = what’s more
          cependant = however = mostly in writing
          en revanche = on the other hand
          malgré = in spite of
          par conséquent = as a result
          c’est-à-dire = that is to say
          par exemple = for example
          bref = in short`),
        say(
          'D’un côté, | c’ | est | cher. | De l’autre, | c’ | est | solide.',
          'Of one side, | this | is | dear. | Of the other, | this | is | solid.',
          'On the one hand it’s expensive. On the other, it’s sturdy.',
        ),
        apart(
          'Malgré | la | pluie, | on | est | sortis.',
          'In spite of | the | rain, | one | is | gone out.',
          'We went out in spite of the rain.',
        ),
        say(
          'Je | n’ | y | vais | pas. | D’ailleurs, | je | n’ | ai | pas | été | invité.',
          'I | not | there | go | not. | Besides, | I | not | have | not | been | invited.',
          'I’m not going. Besides, I wasn’t invited.',
        ),
        why(`French schools teach pupils to argue in a fixed shape: what speaks for it, what speaks against it, and what follows. That is why
          you hear these words so often, even at a kitchen table.`),
        text(
          `One of them is a trap: *en effet*. It doesn’t mean “in fact”. It agrees with what was just said: indeed.`,
        ),
        words(`
          en effet = indeed
          en fait = actually`),
        say('En effet, | tu | as | raison.', 'In effect, | you | have | reason.', 'Indeed, you’re right.'),
        watch(`*En fait* turns away from what was said: actually, no. *En effet* nods: yes, that is so. One sound between them, and the opposite
          message.`),
        remember(`*Bref* is brief. When someone says it, the long part is over, or so they promise.`),
      ],
    },
    {
      id: 'softly-disagree',
      title: 'I see it differently',
      about: 'Agree a little, disagree kindly',
      parts: [
        text(
          `“No, that’s wrong” ends a talk. Most people look for a shade between yes and no, and French has many.`,
        ),
        words(`
          plutôt = rather
          tout à fait = absolutely, completely
          pas tout à fait = not quite
          pas vraiment = not really
          au contraire = on the contrary
          il me semble que = it seems to me that
          exagérer = to exaggerate
          tu exagères = you’re exaggerating
          être contre = to be against
          être pour = to be for
          changer d’avis = to change one’s mind`),
        say(
          'Je | suis | plutôt | d’accord | avec | toi.',
          'I | am | rather | of accord | with | you.',
          'I’m inclined to agree with you.',
        ),
        apart(
          'Je | n’ | en | suis | pas | si | sûr.',
          'I | not | of it | am | not | so | sure.',
          'I’m not so sure about that.',
        ),
        say(
          'Il me semble que | c’ | est | plus | compliqué.',
          'It to me seems that | this | is | more | complicated.',
          'It seems to me it’s more complicated.',
        ),
        words(`compliqué = complicated`),
        text(`A very French way is to agree first, and then to turn.`),
        say(
          'C’ | est | vrai, | mais | il | ne | faut | pas | oublier | le | prix.',
          'This | is | true, | but | it | not | is necessary | not | to forget | the | price.',
          'That’s true, but don’t forget the price.',
        ),
        words(`
          le prix = the price
          avoir du mal à = to find it hard to`),
        say(
          'J’ | ai | du | mal | à | le | croire.',
          'I | have | some | bad | to | it | to believe.',
          'I find that hard to believe.',
        ),
        words(`croire = to believe`),
        why(`In France, to disagree isn’t to dislike. A dinner where everyone agrees can count as a dull one. What matters is that you give a
          reason, and let the other one finish.`),
        watch(`*Tout à fait* is a strong yes, and *pas du tout* a strong no. In between, *pas tout à fait* says: almost, and here is where I
          stop.`),
        remember(`*Changer d’avis* is to change your advice to yourself.`),
      ],
    },
    {
      id: 'complaining',
      title: 'This doesn’t work',
      about: 'Complain, and get what you need',
      parts: [
        text(
          `In a shop or a hotel, something is wrong. Start with *bonjour*, as always. Then say what the matter is, and what you want.`,
        ),
        words(`
          un problème = a problem
          un souci = a worry, a small problem
          se plaindre = to complain
          rembourser = to refund
          échanger = to exchange
          un reçu = a receipt
          une erreur = a mistake
          ça ne marche pas = it doesn’t work
          il manque = … is missing
          sale = dirty
          propre = clean
          bruyant = noisy`),
        say(
          'Excusez-moi, | il | y | a | une | erreur | dans | l’ | addition.',
          'Excuse me, | it | there | has | a | mistake | in | the | check.',
          'Excuse me, there’s a mistake in the check.',
        ),
        say('Il | manque | un | verre.', 'It | is missing | a | glass.', 'There’s a glass missing.'),
        apart(
          'J’ | aimerais | être | remboursé.',
          'I | would like | to be | refunded.',
          'I’d like a refund.',
        ),
        words(`remboursé = refunded`),
        say(
          'Est-ce que | vous | pourriez | me | donner | une | autre | chambre ?',
          'Is it that | you | could | to me | to give | an | other | room?',
          'Could you give me another room?',
        ),
        words(`vous pourriez = you could`),
        why(`The “would” shape makes room for the other person. *Je veux* leaves only yes or no. *J’aimerais* lets them help you, and most people
          like to help.`),
        text(`If it doesn’t move, you can go up a step, and still stay polite.`),
        words(`
          ce n’est pas normal = that’s not right
          je ne suis pas satisfait = I’m not satisfied
          un responsable = a manager, a person in charge`),
        say(
          'Je | voudrais | parler | à | un | responsable.',
          'I | would like | to speak | to | a | responsible.',
          'I’d like to speak to a manager.',
        ),
        watch(
          `*Ce n’est pas normal* is stronger than it looks. It isn’t “that’s unusual”. It says: it shouldn’t be like this.`,
        ),
        remember(
          `*Un souci* is a small care. *Sans souci* is without a care, and a king gave that name to his palace.`,
        ),
      ],
    },
    {
      id: 'story-rumor',
      title: 'Story: Nina’s table',
      about: 'A small sentence walks through the street',
      parts: [
        text(`Nina says one thing on Monday. By Friday it is another. Everyone only passes it on.`),
        words(`
          un boulanger = a baker
          un mariage = a wedding
          un mari = a husband
          un Canadien = a Canadian
          recevoir = to receive
          reçu = received
          peindre = to paint
          crue = believed = of a she
          quitter = to leave a person or a place
          elle quittait = she was leaving
          porter = to carry
          entendre dire que = to hear it said that
          entendu = heard`),
        ...story(
          say(
            'Lundi, | Nina | a | dit | à | sa | voisine | qu’ | elle | cherchait | une | grande | table.',
            'Monday, | Nina | has | said | to | her | neighbor | that | she | looked for | a | big | table.',
            'On Monday, Nina told her neighbor that she was looking for a big table.',
          ),
          say(
            'La | voisine | a | dit | au | boulanger | que | Nina | voulait | inviter | beaucoup de | monde.',
            'The | neighbor | has | said | to the | baker | that | Nina | wanted | to invite | a lot of | world.',
            'The neighbor told the baker that Nina wanted to invite a lot of people.',
          ),
          say(
            'Le | boulanger | a | demandé | à | sa | femme | si | elle | savait | pourquoi.',
            'The | baker | has | asked | to | his | wife | if | she | knew | why.',
            'The baker asked his wife if she knew why.',
          ),
          say(
            'Sa | femme | a | répondu | que | c’ | était | sûrement | pour | un | mariage.',
            'His | wife | has | answered | that | this | was | surely | for | a | wedding.',
            'His wife answered that it was surely for a wedding.',
          ),
          say(
            'Mardi, | toute | la | rue | savait | que | Nina | allait | se | marier.',
            'Tuesday, | all | the | street | knew | that | Nina | went | herself | to marry.',
            'On Tuesday, the whole street knew that Nina was going to get married.',
          ),
          say(
            'Mercredi, | on | disait | que | le | mari | serait | un | Canadien | très | riche.',
            'Wednesday, | one | said | that | the | husband | would be | a | Canadian | very | rich.',
            'On Wednesday, people were saying that the husband was a very rich Canadian.',
          ),
          say(
            'Jeudi, | Nina | a | reçu | des | fleurs, | trois | gâteaux | et | une | lettre | de | sa | mère.',
            'Thursday, | Nina | has | received | some | flowers, | three | cakes | and | a | letter | from | her | mother.',
            'On Thursday, Nina received flowers, three cakes and a letter from her mother.',
          ),
          say(
            'Elle | a | expliqué | qu’ | elle | avait | seulement | besoin | d’ | une | table | pour | peindre.',
            'She | has | explained | that | she | had | only | need | of | a | table | for | to paint.',
            'She explained that she only needed a table for painting.',
          ),
          say(
            'Personne | ne | l’ | a | crue.',
            'Nobody | not | her | has | believed.',
            'Nobody believed her.',
          ),
          say(
            'Vendredi, | Léo | est | arrivé | avec | une | très | grande | table.',
            'Friday, | Léo | is | arrived | with | a | very | big | table.',
            'On Friday, Léo arrived with a very big table.',
          ),
          say(
            '« J’ | ai | entendu | dire | que | tu | quittais | la | France | avec | un | Canadien », | a-t-il | dit.',
            '“I | have | heard | to say | that | you | were leaving | the | France | with | a | Canadian,” | has he | said.',
            '“I heard that you were leaving France with a Canadian,” he said.',
          ),
          say(
            '« Il | pourrait | m’ | aider | à | porter | la | table ? »',
            '“He | could | me | to help | to | to carry | the | table?”',
            '“Could he help me carry the table?”',
          ),
        ),
        words(`
          elle savait = she knew
          on disait = people were saying
          il pourrait = he could
          beaucoup de monde = a lot of people`),
        why(`Look at Wednesday: *serait*. It could be “would be”, seen from that day, or the news voice: so they say. Here it is both, and that
          is how a rumor works.`),
        text(`That was the last lesson of this part. You can tell a story with its before and after, say what you want from others, dream, argue
          and complain. From here on, French is less about new rules and more about shades.`),
        remember(`*On dit que* is the shortest newspaper in the world. Its journalist is nobody: *on*.`),
      ],
    },
  ],
};
