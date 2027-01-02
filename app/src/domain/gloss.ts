/**
 * What the small and common words of French mean by themselves, for the line that goes word by word. Written for
 * this app. A translator has to guess these without a sentence around them. The first meaning is shown, and the
 * others when the word is tapped.
 */

const table = `
je=I|j'=I|tu=you|il=he,it|elle=she,it|on=one,we,people|nous=we,us,ourselves|vous=you,yourself|ils=they|elles=they
me=me,myself|m'=me,myself|te=you,yourself|t'=you,yourself|se=oneself,himself,herself,themselves|s'=oneself,if
moi=me|toi=you|lui=him,to him,to her|eux=them|leur=their,to them|leurs=their|y=there,to it|en=of it,in,some
le=the,him,it|la=the,her,it|l'=the,it,him,her|les=the,them|un=a,one|une=a,one|des=some,of the
du=of the,some|de=of,from|d'=of,from|au=to the,at the|aux=to the,at the
ce=this,that,it|c'=it,that|cet=this,that|cette=this,that|ces=these,those|ça=that,it|cela=that|ceci=this
mon=my|ma=my|mes=my|ton=your|ta=your|tes=your|son=his,her,its,sound|sa=his,her,its|ses=his,her,its
notre=our|nos=our|votre=your|vos=your
qui=who,which,that|que=that,what,than,which|qu'=that,what,than|quoi=what|dont=of which,whose|où=where,when|ou=or
quel=which,what|quelle=which,what|quels=which,what|quelles=which,what|quand=when|comment=how|pourquoi=why|combien=how much,how many
jusqu'=until|lorsqu'=when|puisqu'=since
et=and|mais=but|donc=so,therefore|car=because,for|si=if,so,yes|comme=like,as|parce=because|puis=then|alors=then,so
ne=not|n'=not|pas=not,step|plus=more,no longer|jamais=never,ever|rien=nothing|personne=nobody,person|aucun=none,no
oui=yes|non=no|bien=well,good|mal=badly,harm|très=very|trop=too much,too|peu=little,few|assez=enough,rather|beaucoup=a lot
à=to,at,in|dans=in,into|sur=on,about|sous=under|avec=with|sans=without|pour=for,in order to|par=by,through|chez=at the home of,at
entre=between|vers=towards,around|depuis=since,for|pendant=during|avant=before|après=after|contre=against|devant=in front of|derrière=behind
ici=here|là=there|voici=here is|voilà=there is,there you go|encore=still,again|déjà=already|toujours=always,still|maintenant=now|bientôt=soon
aujourd'hui=today|hier=yesterday|demain=tomorrow|aussi=also,as|même=even,same|tout=all,everything|tous=all,every|toute=all,whole|toutes=all,every
suis=am,follow|es=are|est=is,east|sommes=are|êtes=are|sont=are|être=to be|été=been,summer|étais=was|était=was|étaient=were|sera=will be
ai=have|as=have|a=has|avons=have|avez=have|ont=have|avoir=to have|eu=had|avais=had|avait=had|avaient=had|aura=will have
vais=go,am going|vas=go,are going|va=goes,is going|allons=go,let's go|allez=go,come on|vont=go,are going|aller=to go
fais=do,make|fait=does,makes,done,fact|faites=do,make|font=do,make|faire=to do,to make
peux=can|peut=can|pouvez=can|pouvons=can|peuvent=can|veux=want|veut=wants|voulez=want|voudrais=would like
dois=must|doit=must|devez=must|faut=is necessary|sais=know|sait=knows|savez=know|connais=know
dis=say|dit=says,said|dites=say|vois=see|voit=sees|voyez=see|viens=come|vient=comes|venez=come|prends=take|prend=takes
bonjour=good day,hello|bonsoir=good evening|salut=hi,bye|merci=thanks|pardon=sorry|plaît=pleases|tiens=well,hold|eh=hey|ben=well|ah=ah|oh=oh
bon=good|bonne=good|petit=small|petite=small|grand=big,tall|grande=big,tall|monsieur=sir|madame=madam
`;

const meanings = new Map(
  table
    .trim()
    .split(/[|\n]/)
    .map((one) => {
      const [word, found] = one.split('=');
      return [word, found.split(',')] as const;
    }),
);

export type Part = { from: number; to: number; word: string };

/** The parts of a sentence that mean something by themselves: "J'ai" is two, and so is "Est-il". */
export function partsOf(text: string): Part[] {
  const parts: Part[] = [];
  const cut =
    /aujourd['’]hui|quelqu['’]une?|(?:l|d|j|n|qu|c|s|m|t|jusqu|lorsqu|puisqu)['’](?=\p{L})|\p{L}+(?:-(?!(?:je|tu|ils?|elles?|on|nous|vous|ce|moi|toi|le|la|les|lui|leur|y|en|là|ci|t)(?!\p{L}))\p{L}+)*|\p{N}+(?:[.,:]\p{N}+)*/giu;
  for (const { index, 0: word } of text.matchAll(cut)) {
    // The t of "a-t-il" is only there for the sound.
    if (/^t$/i.test(word) && text[index - 1] === '-') continue;
    parts.push({ from: index, to: index + word.length, word });
  }
  return parts;
}

/** The whole words behind the short ones. "S'" and "l'" can be two, so they aren't here. */
export const whole: Record<string, string> = {
  d: 'de',
  qu: 'que',
  j: 'je',
  n: 'ne',
  m: 'me',
  t: 'te',
  c: 'ce',
};

/** The meanings of one part, or null when a translator has to say it. */
export function meaningsOf(word: string): string[] | null {
  const bare = word.toLowerCase().replace(/’/g, "'");
  if (/^\p{N}/u.test(bare)) return [word];
  return meanings.get(bare) ?? null;
}

/** What a dictionary puts first isn't always the plain meaning: "coup" is no "sound of an action". */
const plain = `
coup=stroke,blow,shot,try|coups=strokes,blows,shots|soit=be,is|sois=be|autre=other,another|autres=other,others
vu=seen|fut=was|furent=were|mieux=better,best|quelques=some,a few|chaque=each,every|gens=people|yeux=eyes|cheveux=hair
mille=thousand|parti=left,gone|partie=part,left|bateau=boat|nouveau=new|nouvelle=new,news|vieux=old|vieil=old|vieille=old
cours=course,class|sauf=except|moins=less,least|mort=dead,death,died|morte=dead,died|serai=will be|serez=will be|seront=will be|serais=would be
serait=would be|seraient=would be|pourrais=could|pourrait=could|pourraient=could|aurais=would have|aurait=would have|auriez=would have
étions=were|étiez=were|dieu=god|jeu=game,play|jeux=games|cartes=cards|carte=card,map|tiré=pulled,drawn|réussi=succeeded|vit=lives,sees
plupart=most|accord=agreement|suite=following,rest|étranger=foreign,stranger|pire=worse,worst|surpris=surprised|entendu=heard
changer=to change|herbes=herbs,grass|populaire=popular|japonais=Japanese|espagnol=Spanish|français=French|allemand=German|italien=Italian
franc=frank|propos=matter,words|semblant=pretense|chez=at|bourse=purse,grant,scholarship|ainsi=thus|travers=across|dessiné=drawn|dessinés=drawn|dessinée=drawn|dessinées=drawn|aise=ease|essai=trial,try,essay|essais=trials,tries|bande=strip,band,gang|bandes=strips,bands|longtemps=long,a long time|plait=pleases|web=web|terme=term|termes=terms
mien=mine|mienne=mine|tien=yours|tienne=yours|sien=his,hers|sienne=his,hers|nôtre=ours|vôtre=yours|réussir=to succeed|réussissent=succeed
né=born|née=born|nés=born|nées=born|devenu=become|devenue=become
devrais=should|devrait=should|devrions=should|devriez=should|devraient=should|pourrai=will be able to|pourras=will be able to|pourra=will be able to|pourrons=will be able to|pourrez=will be able to|pourront=will be able to|arrivée=arrived,arrival
poser=to put,to ask|évanouir=to faint|cause=cause|maître=master,teacher|œuvre=work|tour=turn,tower|pièce=room,piece,coin
`;
const plainOnes = new Map(
  plain
    .trim()
    .split(/[|\n]/)
    .map((one) => {
      const [word, found] = one.split('=');
      return [word, found.split(',')] as const;
    }),
);
const before = new Set(
  "je j' tu il elle on nous vous ils elles m' t' s' l' n' me te se y lui leur les qui".split(' '),
);

/**
 * The plain meanings of one word, the first first. The words around it decide about "en" and "s'": "en colère" is
 * "in", and "j'en ai" is "of it". Null when a dictionary has to say it.
 */
export function literalOf(
  word: string,
  text: string,
  { from, to }: { from: number; to: number },
): string[] | null {
  const bare = word.toLowerCase().replace(/’/g, "'");
  const last = /(\p{L}+['’]?)[\s-]*$/u.exec(text.slice(0, from))?.[1].toLowerCase().replace(/’/g, "'");
  const next = /^\s*(\p{L}+)/u.exec(text.slice(to))?.[1].toLowerCase();
  if (bare === 'en')
    return (last && before.has(last)) || next === 'avoir' ? ['of it', 'some', 'in'] : ['in', 'of it'];
  if (bare === "s'" && (next === 'il' || next === 'ils')) return ['if'];
  if (bare === 'fait' && last && /^(?:a|ai|as|ont|avons|avez|avait|avaient|est|été|tout)$/.test(last))
    return ['done', 'made'];
  // "Deux cents tours" are two hundred.
  if (
    bare === 'cents' &&
    last &&
    /^(?:deux|trois|quatre|cinq|six|sept|huit|neuf|quelques|plusieurs)$/.test(last)
  )
    return ['hundred', 'cents'];
  if (bare === 'fait' && (last === 'le' || last === 'un')) return ['fact'];
  return plainOnes.get(bare) ?? meaningsOf(word);
}
