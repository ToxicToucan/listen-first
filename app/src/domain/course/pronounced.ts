/**
 * How the words of the course sound, in the signs of `sound.ts`. A new word in a lesson needs a line here, and
 * `tests/course.test.ts` says which one is missing.
 */

const table = (list: string, between: string) =>
  new Map(
    list
      .trim()
      .split(/\s*\n\s*/)
      .flatMap((line) => line.split(/, /))
      .map((one) => one.split(between) as [string, string]),
  );

const alone = table(
  `
  a a, à a, acheter aʃte, acheté aʃte, action aksjɔ̃, addition adisjɔ̃, ai e, aime ɛm, aimer eme, aller ale
  allé ale, allée ale, ami ami, amie ami, amis ami, an ɑ̃, anglais ɑ̃ɡlɛ, appelle apɛl, appelles apɛl
  appeler aple, arrivé aʁive, arrivés aʁive, arriver aʁive, as a, attend atɑ̃, attendre atɑ̃dʁ, attends atɑ̃
  attendu atɑ̃dy, au o, aurai oʁe, aussi osi, avait avɛ, avais avɛ, avec avɛk
  bain bɛ̃, bateau bato, bateaux bato, beau bo, beaucoup boku, belle bɛl, bien bjɛ̃, billet bijɛ, blanc blɑ̃
  blanche blɑ̃ʃ, bleu blø, bon bɔ̃, bonjour bɔ̃ʒuʁ, bonne bɔn, bonsoir bɔ̃swaʁ, boulangerie bulɑ̃ʒʁi, brun bʁœ̃
  bus bys
  café kafe, canada kanada, ce sə, ces se, cet sɛt, cette sɛt, chat ʃa, chats ʃa, chaud ʃo, chez ʃe
  chien ʃjɛ̃, chocolat ʃɔkɔla, cinéma sinema, clé kle, clés kle, combien kɔ̃bjɛ̃, comment kɔmɑ̃, content kɔ̃tɑ̃
  couche kuʃ, coucher kuʃe, courses kuʁs, cuisine kɥizin, ça sa, accord akɔʁ
  dans dɑ̃, de də, demain dəmɛ̃, des de, deux dø, devez dəve, devoirs dəvwaʁ, difficile difisil
  différence difeʁɑ̃s, dit di, dois dwa, doit dwa, doivent dwav, donne dɔn, donner dɔne, dormais dɔʁmɛ
  dormi dɔʁmi, dormir dɔʁmiʁ, dort dɔʁ, du dy, décision desizjɔ̃
  eau o, écoute ekut, écouter ekute, elle ɛl, elles ɛl, en ɑ̃, enfant ɑ̃fɑ̃, ensemble ɑ̃sɑ̃bl, entré ɑ̃tʁe
  entrer ɑ̃tʁe, es ɛ, est ɛ, et e, étais etɛ, était etɛ, été ete, êtes ɛt, étudiant etydjɑ̃
  étudiante etydjɑ̃t, eu y, eux ø
  facile fasil, faim fɛ̃, faire fɛʁ, fais fɛ, faisait fəzɛ, faisons fəzɔ̃, fait fɛ, faites fɛt, famille famij
  fatigué fatiɡe, fatiguée fatiɡe, fatigués fatiɡe, femme fam, fera fəʁa, ferai fəʁe, fête fɛt, fille fij
  film film, fils fis, fini fini, finir finiʁ, finis fini, finissent finis, finissons finisɔ̃, finit fini
  font fɔ̃, france fʁɑ̃s, français fʁɑ̃sɛ, froid fʁwa
  garçon ɡaʁsɔ̃, gare ɡaʁ, gâteau ɡato, grand ɡʁɑ̃, grande ɡʁɑ̃d, grave ɡʁav
  habitais abitɛ, habite abit, habiter abite, habites abit, heure œʁ, hier jɛʁ, histoire istwaʁ, homme ɔm
  hôtel otɛl
  ici isi, il il, ils il, important ɛ̃pɔʁtɑ̃, irai iʁe
  jamais ʒamɛ, jardin ʒaʁdɛ̃, je ʒə, jeune ʒœn, jour ʒuʁ, jus ʒy
  la la, là la, lait lɛ, lave lav, laver lave, le lə, les le, leur lœʁ, leurs lœʁ, levé ləve, lever ləve
  liberté libɛʁte, lire liʁ, lis li, lit li, livre livʁ, livres livʁ, lu ly, lui lɥi, lève lɛv
  ma ma, madame madam, mais mɛ, maison mɛzɔ̃, mange mɑ̃ʒ, mangé mɑ̃ʒe, mangent mɑ̃ʒ, manger mɑ̃ʒe
  mangera mɑ̃ʒəʁa, marché maʁʃe, matin matɛ̃, me mə, médecin medsɛ̃, merci mɛʁsi, mes me, mère mɛʁ, mille mil
  minuit minɥi, minute minyt, mis mi, moi mwa, moment mɔmɑ̃, mon mɔ̃, monsieur məsjø, montagne mɔ̃taɲ, mort mɔʁ
  morte mɔʁt
  nager naʒe, nation nasjɔ̃, ne nə, né ne, neuf nœf, noir nwaʁ, noire nwaʁ, noirs nwaʁ, nom nɔ̃, non nɔ̃, nos no
  notre nɔtʁ, nous nu, nouveau nuvo, nouvelle nuvɛl, nuit nɥi
  on ɔ̃, ou u, où u, oui wi, ouverte uvɛʁt
  pain pɛ̃, parce paʁs, parents paʁɑ̃, paris paʁi, parking paʁkiŋ, parle paʁl, parlent paʁl, parler paʁle
  parlera paʁləʁa, parlerai paʁləʁe, parleras paʁləʁa, parlerez paʁləʁe, parlerons paʁləʁɔ̃, parleront paʁləʁɔ̃
  parles paʁl, parlez paʁle, parlons paʁlɔ̃, parlé paʁle, parti paʁti, partir paʁtiʁ, pas pa, pense pɑ̃s
  petit pəti, petite pətit, petits pəti, peu pø, peur pœʁ, peut pø, peuvent pœv, peux pø, père pɛʁ, pied pje
  plaît plɛ, pleut plø, pleuvra pløvʁa, plus ply, pomme pɔm, pommes pɔm, pont pɔ̃, porte pɔʁt, pour puʁ
  pourquoi puʁkwa, pouvez puve, pouvons puvɔ̃, prend pʁɑ̃, prendre pʁɑ̃dʁ, prends pʁɑ̃, prennent pʁɛn, prenons pʁənɔ̃
  pris pʁi, problème pʁɔblɛm, professeur pʁɔfesœʁ, prêt pʁɛ, prête pʁɛt, prêts pʁɛ, pu py
  quand kɑ̃, quatre katʁ, que kə, question kɛstjɔ̃, qui ki, quoi kwa
  radio ʁadjo, raison ʁɛzɔ̃, regarde ʁəɡaʁd, regardé ʁəɡaʁde, regarder ʁəɡaʁde, restaurant ʁɛstɔʁɑ̃
  resté ʁɛste, rien ʁjɛ̃, rose ʁoz, roue ʁu, rouge ʁuʒ, rue ʁy
  sa sa, sais sɛ, salle sal, salut saly, se sə, sera səʁa, serai səʁe, seras səʁa, ses se, sœur sœʁ, soif swaf
  soir swaʁ, soleil sɔlɛj, sommes sɔm, son sɔ̃, sont sɔ̃, sorti sɔʁti, sortir sɔʁtiʁ, sous su, suis sɥi
  ta ta, table tabl, tard taʁ, te tə, temps tɑ̃, tes te, thé te, toi twa, toilettes twalɛt, tombé tɔ̃be, ton tɔ̃
  tout tu, train tʁɛ̃, travaille tʁavaj, travaillé tʁavaje, travailler tʁavaje, très tʁɛ, trois tʁwa, trop tʁo
  tu ty, téléphone telefɔn, téléphoner telefɔne, tôt to
  un œ̃, une yn
  va va, vais vɛ, vas va, vélo velo, venez vəne, venir vəniʁ, venons vənɔ̃, vent vɑ̃, venu vəny, verra vɛʁa
  vert vɛʁ, verte vɛʁt, veulent vœl, veut vø, veux vø, viande vjɑ̃d, vie vi, vieille vjɛj, viennent vjɛn
  viens vjɛ̃, vient vjɛ̃, vieux vjø, ville vil, vin vɛ̃, vingt vɛ̃, voir vwaʁ, vois vwa, voit vwa
  voiture vwatyʁ, vont vɔ̃, vos vo, votre vɔtʁ, voudrais vudʁɛ, voulait vulɛ, voulez vule, voulons vulɔ̃
  voulu vuly, vous vu, vrai vʁɛ, vu vy, y i
  `,
  ' ',
);

/** Words that link, and short ones that melt together. They are found inside longer ones too. */
const together = table(
  `
  les amis = lezami, des amis = dezami, tes amis = tezami, un ami = œ̃nami, mon amie = mɔ̃nami
  les enfants = lezɑ̃fɑ̃, des enfants = dezɑ̃fɑ̃, ces enfants = sezɑ̃fɑ̃, ses enfants = sezɑ̃fɑ̃
  deux enfants = døzɑ̃fɑ̃, un enfant = œ̃nɑ̃fɑ̃, un homme = œ̃nɔm, grand homme = ɡʁɑ̃tɔm
  un animal = œ̃nanimal, des animaux = dezanimo, un an = œ̃nɑ̃, deux ans = døzɑ̃, vingt ans = vɛ̃tɑ̃
  vous avez = vuzave, nous avons = nuzavɔ̃, ils ont = ilzɔ̃, on a = ɔ̃na, on est = ɔ̃nɛ, vous êtes = vuzɛt
  vous attendez = vuzatɑ̃de, ils attendent = ilzatɑ̃d, nous allons = nuzalɔ̃, vous allez = vuzale
  vous appelez = vuzaple, ils étaient = ilzetɛ, chez eux = ʃezø, on y va = ɔ̃niva, j’en ai = ʒɑ̃ne
  il y avait = iljavɛ, il y a = ilja, n’y a = nja, y a = ja, aux états-unis = ozetazyni
  les états-unis = lezetazyni, aux toilettes = o twalɛt, qu’est-ce que c’est = kɛskəsɛ, qu’est-ce que = kɛskə
  est-ce que = ɛskə, est-ce qu’il = ɛskil, livre-ci = livʁ si, livre-là = livʁ la
  `,
  ' = ',
);

/** The signs for a word or a few, or null when one of them isn't known. */
export function signsOf(french: string): string | null {
  let rest = french.toLowerCase().replace(/\u00a0/g, ' ');
  let all = '';
  while (rest) {
    const linked = [...together.keys()]
      .filter((one) => rest === one || rest.startsWith(`${one} `))
      .sort((a, b) => b.length - a.length)[0];
    const word = linked ?? rest.match(/^(?:\S+?’|\S+)/)![0];
    const isCut = !linked && word.endsWith('’');
    const signs =
      together.get(word) ??
      (word === '…'
        ? word
        : isCut
          ? (alone.get(`${word.slice(0, -1)}e`)?.slice(0, -1) ?? null)
          : alone.get(word));
    if (!signs) return null;
    all += signs;
    rest = rest.slice(word.length);
    if (rest.startsWith(' ')) all += ' ';
    rest = rest.trimStart();
  }
  return all;
}
