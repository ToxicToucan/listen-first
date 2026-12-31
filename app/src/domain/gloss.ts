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

/** The meanings of one part, or null when a translator has to say it. */
export function meaningsOf(word: string): string[] | null {
  const bare = word.toLowerCase().replace(/’/g, "'");
  if (/^\p{N}/u.test(bare)) return [word];
  return meanings.get(bare) ?? null;
}
