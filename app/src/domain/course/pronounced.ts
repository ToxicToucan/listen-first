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
  a a, à a, abord abɔʁ, accord akɔʁ, acheté aʃte, acheter aʃte, achèterais aʃɛtəʁɛ, action aksjɔ̃
  addition adisjɔ̃, adresse adʁɛs, âge aʒ, ai e, aider ede, aïe aj, aime ɛm, aimer eme, aimerais ɛməʁɛ
  aîné ene, air ɛʁ, aide ɛd, allons alɔ̃, avez ave, excusez ɛkskyze, être ɛtʁ, vouloir vulwaʁ, pouvoir puvwaʁ, devoir dəvwaʁ, allé ale, allée ale, aller ale, allô alo, alors alɔʁ, ami ami, amie ami, amis ami
  amusé amyze, amuser amyze, an ɑ̃, ancienne ɑ̃sjɛn, anglais ɑ̃ɡlɛ, année ane, août ut, appareil apaʁɛj
  appel apɛl, appeler aple, appelle apɛl, appelles apɛl, apprendre apʁɑ̃dʁ, apprends apʁɑ̃, après apʁɛ
  arrêté aʁete, arrêter aʁete, arrivé aʁive, arriver aʁive, arrivera aʁivəʁa, arrivés aʁive, as a, assez ase
  attend atɑ̃, attendez atɑ̃de, attendre atɑ̃dʁ, attends atɑ̃, attendu atɑ̃dy, au o, aurai oʁe, aussi osi
  autant otɑ̃, autre otʁ, autres otʁ, avais avɛ, avait avɛ, avant avɑ̃, avec avɛk, avis avi, avoir avwaʁ
  avril avʁil
  bain bɛ̃, bateau bato, bateaux bato, beau bo, beau-frère bofʁɛʁ, beaucoup boku, bébé bebe, bel bɛl
  belle bɛl, ben bɛ̃, besoin bəzwɛ̃, beurre bœʁ, bien bjɛ̃, bientôt bjɛ̃to, billet bijɛ, blanc blɑ̃
  blanche blɑ̃ʃ, bleu blø, blond blɔ̃, bon bɔ̃, bonjour bɔ̃ʒuʁ, bonne bɔn, bonsoir bɔ̃swaʁ, bouffer bufe
  boulangerie bulɑ̃ʒʁi, boulot bulo, bouteille butɛj, bras bʁa, bruit bʁɥi, brun bʁœ̃, bus bys
  ça sa, café kafe, canada kanada, car kaʁ, carte kaʁt, cassé kase, casser kase, cause koz, ce sə, cent sɑ̃
  cents sɑ̃, ces se, cet sɛt, cette sɛt, chambre ʃɑ̃bʁ, chanson ʃɑ̃sɔ̃, chapeau ʃapo, chaque ʃak, chat ʃa
  chats ʃa, chaud ʃo, chaussures ʃosyʁ, chemise ʃəmiz, cher ʃɛʁ, cherché ʃɛʁʃe, chercher ʃɛʁʃe
  cherchez ʃɛʁʃe, chère ʃɛʁ, cheveux ʃəvø, chez ʃe, chien ʃjɛ̃, chocolat ʃɔkɔla, choisi ʃwazi
  choisir ʃwaziʁ, choisis ʃwazi, chose ʃoz, cinéma sinema, cinq sɛ̃k, cinquante sɛ̃kɑ̃t, clé kle, clés kle
  cœur kœʁ, colère kɔlɛʁ, combien kɔ̃bjɛ̃, comme kɔm, comment kɔmɑ̃, comprendre kɔ̃pʁɑ̃dʁ, comprends kɔ̃pʁɑ̃
  compris kɔ̃pʁi, content kɔ̃tɑ̃, contre kɔ̃tʁ, côté kote, couche kuʃ, couché kuʃe, coucher kuʃe, coup ku
  courses kuʁs, court kuʁ, cousin kuzɛ̃, cousine kuzin, coûte kut, coûter kute, crois kʁwa, cuisine kɥizin
  dans dɑ̃, danser dɑ̃se, de də, décembre desɑ̃bʁ, décision desizjɔ̃, déjà deʒa, demain dəmɛ̃
  demandé dəmɑ̃de, demander dəmɑ̃de, demie dəmi, dents dɑ̃, dépêché depɛʃe, dépêcher depɛʃe, dépend depɑ̃
  depuis dəpɥi, derrière dɛʁjɛʁ, des de, désolé dezɔle, dessert desɛʁ, deux dø, devant dəvɑ̃, devez dəve
  devoirs dəvwaʁ, devrais dəvʁɛ, différence difeʁɑ̃s, difficile difisil, dimanche dimɑ̃ʃ, dis di, dit di
  dix dis, dix-huit dizɥit, dix-neuf diznœf, dix-sept disɛt, dois dwa, doit dwa, doivent dwav, dommage dɔmaʒ
  donc dɔ̃k, donne dɔn, donner dɔne, dormais dɔʁmɛ, dormait dɔʁmɛ, dormi dɔʁmi, dormir dɔʁmiʁ, dors dɔʁ
  dort dɔʁ, dos do, doucement dusmɑ̃, douze duz, droit dʁwa, droite dʁwat, drôle dʁol, du dy
  eau o, écoute ekut, écouter ekute, écoutez ekute, égal eɡal, elle ɛl, elles ɛl, emménager ɑ̃menaʒe, en ɑ̃
  encore ɑ̃kɔʁ, endormir ɑ̃dɔʁmiʁ, énerve enɛʁv, enfant ɑ̃fɑ̃, enfants ɑ̃fɑ̃, enfin ɑ̃fɛ̃, ensemble ɑ̃sɑ̃bl
  ensuite ɑ̃sɥit, entendais ɑ̃tɑ̃dɛ, entre ɑ̃tʁ, entré ɑ̃tʁe, entrée ɑ̃tʁe, entrer ɑ̃tʁe, envie ɑ̃vi, es ɛ
  espère ɛspɛʁ, est ɛ, et e, étage etaʒ, étais etɛ, était etɛ, été ete, êtes ɛt, étudiant etydjɑ̃
  étudiante etydjɑ̃t, eu y, euh ø, euro øʁo, euros øʁo, eux ø
  face fas, facile fasil, faim fɛ̃, faire fɛʁ, fais fɛ, faisait fəzɛ, faisons fəzɔ̃, fait fɛ, faites fɛt
  famille famij, fatigué fatiɡe, fatiguée fatiɡe, fatigués fatiɡe, faudrait fodʁɛ, faut fo, femme fam
  fera fəʁa, ferai fəʁe, fête fɛt, février fevʁije, fièvre fjɛvʁ, fille fij, film film, fils fis, fin fɛ̃
  fini fini, finir finiʁ, finis fini, finissent finis, finissons finisɔ̃, finit fini, fois fwa, font fɔ̃
  français fʁɑ̃sɛ, france fʁɑ̃s, frappé fʁape, frapper fʁape, frère fʁɛʁ, froid fʁwa, fromage fʁɔmaʒ
  fruit fʁɥi
  garçon ɡaʁsɔ̃, gare ɡaʁ, gâteau ɡato, gauche ɡoʃ, gentil ʒɑ̃ti, gentille ʒɑ̃tij, gorge ɡɔʁʒ, grâce ɡʁas
  grand ɡʁɑ̃, grande ɡʁɑ̃d, grands-parents ɡʁɑ̃paʁɑ̃, grave ɡʁav
  habiller abije, habitais abitɛ, habite abit, habité abite, habiter abite, habites abit, habitude abityd
  hein ɛ̃, heure œʁ, heures œʁ, heureuse œʁøz, heureusement œʁøzmɑ̃, heureux œʁø, hier jɛʁ, histoire istwaʁ
  homme ɔm, hôtel otɛl, huit ɥit
  ici isi, idée ide, il il, ils il, important ɛ̃pɔʁtɑ̃, inquiète ɛ̃kjɛt, intéressant ɛ̃teʁɛsɑ̃
  intéresse ɛ̃teʁɛs, inviter ɛ̃vite, ira iʁa, irai iʁe, irais iʁɛ
  jamais ʒamɛ, jambe ʒɑ̃b, janvier ʒɑ̃vje, jardin ʒaʁdɛ̃, je ʒə, jeudi ʒødi, jeune ʒœn, jouait ʒwɛ, joué ʒwe
  jouer ʒwe, jouerai ʒuʁe, jour ʒuʁ, jours ʒuʁ, juillet ʒɥijɛ, juin ʒɥɛ̃, jus ʒy
  kilo kilo
  la la, là la, là-bas laba, laisser lɛse, lait lɛ, lave lav, lavé lave, laver lave, le lə, légumes leɡym
  lendemain lɑ̃dmɛ̃, lent lɑ̃, lente lɑ̃t, lentement lɑ̃tmɑ̃, les le, leur lœʁ, leurs lœʁ, levé ləve
  lève lɛv, levée ləve, lever ləve, liberté libɛʁte, libre libʁ, lire liʁ, lis li, lisais lizɛ, lit li
  livre livʁ, livres livʁ, loin lwɛ̃, long lɔ̃, longtemps lɔ̃tɑ̃, lu ly, lui lɥi, lundi lœ̃di
  lunettes lynɛt
  ma ma, madame madam, mai mɛ, main mɛ̃, maintenant mɛ̃tnɑ̃, mais mɛ, maison mɛzɔ̃, mal mal, malade malad
  mamie mami, mange mɑ̃ʒ, mangé mɑ̃ʒe, mangent mɑ̃ʒ, mangeons mɑ̃ʒɔ̃, manger mɑ̃ʒe, mangera mɑ̃ʒəʁa
  manque mɑ̃k, manquer mɑ̃ke, manques mɑ̃k, manteau mɑ̃to, marche maʁʃ, marché maʁʃe, mardi maʁdi, mari maʁi
  marie maʁi, marié maʁje, mars maʁs, matin matɛ̃, mauvais movɛ, me mə, mec mɛk, médecin medsɛ̃
  médicament medikamɑ̃, meilleur mɛjœʁ, meilleure mɛjœʁ, même mɛm, mer mɛʁ, merci mɛʁsi, mercredi mɛʁkʁədi
  mère mɛʁ, mes me, message mɛsaʒ, meuf mœf, midi midi, mieux mjø, mille mil, million miljɔ̃, minuit minɥi
  minute minyt, mis mi, moi mwa, moins mwɛ̃, mois mwa, moment mɔmɑ̃, mon mɔ̃, monde mɔ̃d, monsieur məsjø
  montagne mɔ̃taɲ, morceau mɔʁso, mort mɔʁ, morte mɔʁt, mouillé muje, musique myzik
  nager naʒe, nation nasjɔ̃, ne nə, né ne, neuf nœf, noir nwaʁ, noire nwaʁ, noirs nwaʁ, nom nɔ̃, non nɔ̃
  nos no, notre nɔtʁ, nous nu, nouveau nuvo, nouvel nuvɛl, nouvelle nuvɛl, novembre nɔvɑ̃bʁ, nuit nɥi
  numéro nymeʁo
  obligé ɔbliʒe, octobre ɔktɔbʁ, œil œj, œuf œf, on ɔ̃, oncle ɔ̃kl, onze ɔ̃z, ordonnance ɔʁdɔnɑ̃s, ou u
  où u, ouais wɛ, oui wi, ouvert uvɛʁ, ouverte uvɛʁt, ouvre uvʁ, ouvrir uvʁiʁ
  pain pɛ̃, panne pan, pantalon pɑ̃talɔ̃, par paʁ, parapluie paʁaplɥi, parce paʁs, parents paʁɑ̃
  parfois paʁfwa, paris paʁi, parking paʁkiŋ, parle paʁl, parlé paʁle, parlent paʁl, parler paʁle
  parlera paʁləʁa, parlerai paʁləʁe, parleras paʁləʁa, parlerez paʁləʁe, parlerons paʁləʁɔ̃
  parleront paʁləʁɔ̃, parles paʁl, parlez paʁle, parlons paʁlɔ̃, pars paʁ, part paʁ, parti paʁti
  partir paʁtiʁ, pas pa, payer peje, pendant pɑ̃dɑ̃, pense pɑ̃s, perdre pɛʁdʁ, perdu pɛʁdy, père pɛʁ
  personne pɛʁsɔn, petit pəti, petite pətit, petits pəti, peu pø, peur pœʁ, peut pø, peut-être pøtɛtʁ
  peuvent pœv, peux pø, pharmacie faʁmasi, piano pjano, pied pje, pire piʁ, place plas, plage plaʒ
  plaire plɛʁ, plaisir pleziʁ, plaît plɛ, plat pla, pleut plø, pleuvait pløvɛ, pleuvra pløvʁa, plu ply
  pluie plɥi, plus ply, plusieurs plyzjœʁ, poche pɔʃ, poisson pwasɔ̃, pomme pɔm, pommes pɔm, pont pɔ̃
  porte pɔʁt, porter pɔʁte, poulet pulɛ, pour puʁ, pourquoi puʁkwa, pourrais puʁɛ, pourrait puʁɛ
  pourtant puʁtɑ̃, pouvez puve, pouvons puvɔ̃, premier pʁəmje, première pʁəmjɛʁ, prend pʁɑ̃, prendre pʁɑ̃dʁ
  prends pʁɑ̃, prennent pʁɛn, prenons pʁənɔ̃, préparer pʁepaʁe, près pʁɛ, presque pʁɛsk, prêt pʁɛ
  prête pʁɛt, prêts pʁɛ, pris pʁi, problème pʁɔblɛm, prochaine pʁɔʃɛn, professeur pʁɔfesœʁ, proposer pʁɔpoze
  propre pʁɔpʁ, pu py, puis pɥi
  quand kɑ̃, quarante kaʁɑ̃t, quart kaʁ, quatorze katɔʁz, quatre katʁ, quatre-vingts katʁəvɛ̃, que kə
  quel kɛl, quelle kɛl, quelles kɛl, quelque kɛlk, quelquefois kɛlkəfwa, quelques kɛlk, quels kɛl
  question kɛstjɔ̃, qui ki, quinze kɛ̃z, quittez kite, quoi kwa
  radio ʁadjo, raison ʁɛzɔ̃, rappeler ʁaple, rappelle ʁapɛl, rarement ʁaʁmɑ̃, regarde ʁəɡaʁd
  regardé ʁəɡaʁde, regarder ʁəɡaʁde, rendez-vous ʁɑ̃devu, rentré ʁɑ̃tʁe, rentrer ʁɑ̃tʁe, répond ʁepɔ̃
  répondre ʁepɔ̃dʁ, répondu ʁepɔ̃dy, reposé ʁəpoze, reposer ʁəpoze, réserver ʁezɛʁve, restaurant ʁɛstɔʁɑ̃
  reste ʁɛst, resté ʁɛste, retard ʁətaʁ, retourné ʁətuʁne, retrouve ʁətʁuv, réveillé ʁevɛje
  réveiller ʁevɛje, rhume ʁym, ri ʁi, riche ʁiʃ, rien ʁjɛ̃, rire ʁiʁ, robe ʁɔb, rose ʁoz, roue ʁu, rouge ʁuʒ
  rue ʁy
  sa sa, sac sak, sais sɛ, sait sɛ, salade salad, salle sal, salut saly, samedi samdi, savais savɛ
  scène sɛn, se sə, seize sɛz, sel sɛl, semaine səmɛn, semaines səmɛn, sens sɑ̃, sentir sɑ̃tiʁ, sept sɛt
  septembre sɛptɑ̃bʁ, sera səʁa, serai səʁe, serait səʁɛ, seras səʁa, ses se, seulement sœlmɑ̃, si si
  sinon sinɔ̃, six sis, sœur sœʁ, soif swaf, soir swaʁ, soixante swasɑ̃t, soixante-dix swasɑ̃tdis
  soleil sɔlɛj, solide sɔlid, sommes sɔm, son sɔ̃, sonner sɔne, sont sɔ̃, sorti sɔʁti, sortir sɔʁtiʁ
  sortis sɔʁti, souri suʁi, sourire suʁiʁ, sous su, souvenir suvniʁ, souvent suvɑ̃, souviens suvjɛ̃, su sy
  sucre sykʁ, suis sɥi, super sypɛʁ, sur syʁ, sûr syʁ, sympa sɛ̃pa
  ta ta, table tabl, tante tɑ̃t, tard taʁ, te tə, téléphone telefɔn, téléphoné telefɔne, téléphoner telefɔne
  temps tɑ̃, tes te, tête tɛt, thé te, timide timid, toi twa, toilettes twalɛt, tombé tɔ̃be, ton tɔ̃
  tort tɔʁ, tôt to, toujours tuʒuʁ, tourner tuʁne, tous tu, tousse tus, tousser tuse, tout tu, toute tut
  toutes tut, train tʁɛ̃, travaille tʁavaj, travaillé tʁavaje, travailler tʁavaje, treize tʁɛz, trente tʁɑ̃t
  très tʁɛ, triste tʁist, trois tʁwa, troisième tʁwazjɛm, trop tʁo, trouve tʁuv, trouvé tʁuve, trouver tʁuve
  truc tʁyk, tu ty, tutoyer tytwaje
  un œ̃, une yn
  va va, vais vɛ, vas va, vélo velo, vend vɑ̃, vendre vɑ̃dʁ, vendredi vɑ̃dʁədi, venez vəne, venir vəniʁ
  venons vənɔ̃, vent vɑ̃, ventre vɑ̃tʁ, venu vəny, verra vɛʁa, verre vɛʁ, vert vɛʁ, verte vɛʁt, veulent vœl
  veut vø, veux vø, viande vjɑ̃d, vie vi, vieil vjɛj, vieille vjɛj, viennent vjɛn, viens vjɛ̃, vient vjɛ̃
  vieux vjø, ville vil, vin vɛ̃, vingt vɛ̃, vite vit, voilà vwala, voir vwaʁ, vois vwa, voisin vwazɛ̃
  voisine vwazin, voit vwa, voiture vwatyʁ, volontiers vɔlɔ̃tje, vont vɔ̃, vos vo, votre vɔtʁ
  voudraient vudʁɛ, voudrais vudʁɛ, voudrait vudʁɛ, voudriez vudʁije, voudrions vudʁijɔ̃, voulais vulɛ
  voulait vulɛ, voulez vule, voulons vulɔ̃, voulu vuly, vous vu, vrai vʁɛ, vraiment vʁɛmɑ̃, vu vy, vue vy
  vus vy
  y i, yeux jø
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
  vingt et un = vɛ̃teœ̃, vingt-deux = vɛ̃tdø, six livres = si livʁ, six enfants = sizɑ̃fɑ̃, dix euros = dizøʁo
  soixante-dix = swasɑ̃tdis, soixante et onze = swasɑ̃teɔ̃z, soixante-quinze = swasɑ̃tkɛ̃z
  quatre-vingt-un = katʁəvɛ̃œ̃, quatre-vingt-dix = katʁəvɛ̃dis, quatre-vingt-dix-neuf = katʁəvɛ̃diznœf
  un euro = œ̃nøʁo, deux heures = døzœʁ, trois heures = tʁwazœʁ, neuf heures = nœvœʁ
  allons-y = alɔ̃zi, les ai = leze, aujourd’hui = oʒuʁdɥi, un œuf = œ̃nœf, des œufs = dezø, un œil = œ̃nœj, les yeux = lezjø
  tout à coup = tutaku, tout à l’heure = tutalœʁ, pas encore = pazɑ̃kɔʁ, sont tous là = sɔ̃ tus la
  mon ancienne = mɔ̃nɑ̃sjɛn, mon avis = mɔ̃navi, un autre = œ̃notʁ, les autres = lezotʁ
  un étage = œ̃netaʒ, un appel = œ̃napɛl, on ira = ɔ̃niʁa, nous a = nuza, plus de = plys də
  quelqu’un = kɛlkœ̃, quelque chose = kɛlkəʃoz, quelque part = kɛlkəpaʁ, m’est égal = mɛteɡal
  est en panne = ɛtɑ̃ pan, est à l’appareil = ɛta lapaʁɛj, est-il = ɛtil, a-t-il = atil, y a-t-il = jatil
  `,
  ' = ',
);

/** The signs for a word or a few, or null when one of them isn't known. */
export function signsOf(french: string): string | null {
  let rest = french
    .toLowerCase()
    .replace(/\u00a0/g, ' ')
    .replace(/ [?!]$/, '');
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
    if (!signs) {
      // "donne-moi" is donne and moi.
      if (!word.includes('-')) return null;
      rest = rest.replace('-', ' ');
      continue;
    }
    all += signs;
    rest = rest.slice(word.length);
    if (rest.startsWith(' ')) all += ' ';
    rest = rest.trimStart();
  }
  return all;
}
