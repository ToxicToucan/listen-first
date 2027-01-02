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
  a a, à a, abord abɔʁ, accident aksidɑ̃, accord akɔʁ, achat aʃa, acheté aʃte, acheter aʃte
  achèterais aʃɛtəʁɛ, action aksjɔ̃, actualité aktɥalite, addition adisjɔ̃, adoré adɔʁe, adorer adɔʁe
  adresse adʁɛs, aéroport aeʁɔpɔʁ, âge aʒ, ah a, ai e, aide ɛd, aider ede, aiderais ɛdəʁɛ, aie ɛ, aïe aj
  aies ɛ, aille aj, ailles aj, ailleurs ajœʁ, aime ɛm, aimé eme, aimer eme, aimerais ɛməʁɛ, aîné ene, air ɛʁ
  ait ɛ, ajouter aʒute, allait alɛ, allé ale, allée ale, aller ale, allés ale, allô alo, alliez alje, allons alɔ̃
  allumer alyme, alors alɔʁ, ami ami, amie ami, amis ami, amusé amyze, amuser amyze, an ɑ̃, ancienne ɑ̃sjɛn
  anglais ɑ̃ɡlɛ, année ane, anniversaire anivɛʁsɛʁ, août ut, appareil apaʁɛj, appartement apaʁtəmɑ̃
  appel apɛl, appeler aple, appelle apɛl, appelles apɛl, appétit apeti, apporte apɔʁt, apporter apɔʁte
  apprend apʁɑ̃, apprendrais apʁɑ̃dʁɛ, apprendre apʁɑ̃dʁ, apprends apʁɑ̃, après apʁɛ, arbre aʁbʁ, arrêt aʁɛ
  arrêté aʁete, arrêter aʁete, arrive aʁiv, arrivé aʁive, arrivée aʁive, arriver aʁive, arrivera aʁivəʁa
  arrivés aʁive, article aʁtikl, as a, ascenseur asɑ̃sœʁ, assez ase, assis asi, assise asiz, attaché ataʃe
  attacher ataʃe, attend atɑ̃, attendant atɑ̃dɑ̃, attende atɑ̃d, attendez atɑ̃de, attendre atɑ̃dʁ
  attends atɑ̃, attendu atɑ̃dy, attention atɑ̃sjɔ̃, au o, aucun okœ̃, aucune okyn, auquel okɛl, aurai oʁe
  aurais oʁɛ, aurait oʁɛ, aussi osi, aussitôt osito, autant otɑ̃, autre otʁ, autres otʁ, auxquels okɛl
  avaient avɛ, avais avɛ, avait avɛ, avance avɑ̃s, avant avɑ̃, avec avɛk, avez ave, avion avjɔ̃, avis avi
  avoir avwaʁ, avril avʁil, ayant ajɑ̃, ayez aje
  bain bɛ̃, baiser bɛze, bateau bato, bateaux bato, beau bo, beau-frère bofʁɛʁ, beaucoup boku, beauté bote
  bébé bebe, bel bɛl, belle bɛl, ben bɛ̃, besoin bəzwɛ̃, beurre bœʁ, bien bjɛ̃, bientôt bjɛ̃to, billet bijɛ
  bise biz, blanc blɑ̃, blanche blɑ̃ʃ, blessé blese, bleu blø, blond blɔ̃, bon bɔ̃, bonjour bɔ̃ʒuʁ
  bonne bɔn, bonsoir bɔ̃swaʁ, bouffer bufe, bouger buʒe, boulanger bulɑ̃ʒe, boulangerie bulɑ̃ʒʁi
  boulot bulo, bouteille butɛj, bras bʁa, bref bʁɛf, bruit bʁɥi, brun bʁœ̃, bruyant bʁɥijɑ̃, bureau byʁo
  bus bys
  ça sa, cadeau kado, café kafe, campagne kɑ̃paɲ, canada kanada, canadien kanadjɛ̃, car kaʁ, carte kaʁt
  cassé kase, casser kase, cause koz, ce sə, célèbre selɛbʁ, celle sɛl, celles sɛl, celui səlɥi
  celui-ci səlɥisi, cent sɑ̃, cents sɑ̃, cependant səpɑ̃dɑ̃, ces se, cet sɛt, cette sɛt, ceux sø, chaise ʃɛz
  chaleur ʃalœʁ, chambre ʃɑ̃bʁ, chance ʃɑ̃s, changement ʃɑ̃ʒmɑ̃, changer ʃɑ̃ʒe, chanson ʃɑ̃sɔ̃, chapeau ʃapo
  chaque ʃak, chat ʃa, chats ʃa, chaud ʃo, chauffage ʃofaʒ, chaussures ʃosyʁ, chemise ʃəmiz, cher ʃɛʁ
  cherché ʃɛʁʃe, chercher ʃɛʁʃe, cherchez ʃɛʁʃe, chère ʃɛʁ, cheveux ʃəvø, chez ʃe, chien ʃjɛ̃
  chocolat ʃɔkɔla, choisi ʃwazi, choisir ʃwaziʁ, choisis ʃwazi, choix ʃwa, chômage ʃomaʒ, chose ʃoz
  ciel sjɛl, cinéma sinema, cinq sɛ̃k, cinquante sɛ̃kɑ̃t, clair klɛʁ, clé kle, clés kle, client klijɑ̃
  climat klima, cœur kœʁ, colère kɔlɛʁ, collège kɔlɛʒ, collègue kɔlɛɡ, combien kɔ̃bjɛ̃, comme kɔm
  commence kɔmɑ̃s, commencer kɔmɑ̃se, commencez kɔmɑ̃se, comment kɔmɑ̃, compliqué kɔ̃plike
  comprenais kɔ̃pʁənɛ, comprendre kɔ̃pʁɑ̃dʁ, comprends kɔ̃pʁɑ̃, comprennes kɔ̃pʁɛn, compris kɔ̃pʁi
  condition kɔ̃disjɔ̃, confiance kɔ̃fjɑ̃s, connais kɔnɛ, connaît kɔnɛ, connaître kɔnɛtʁ, conseille kɔ̃sej
  conseiller kɔ̃seje, conséquent kɔ̃sekɑ̃, construire kɔ̃stʁɥiʁ, construit kɔ̃stʁɥi, construite kɔ̃stʁɥit
  content kɔ̃tɑ̃, continuer kɔ̃tinɥe, contraire kɔ̃tʁɛʁ, contre kɔ̃tʁ, correspondance kɔʁɛspɔ̃dɑ̃s
  côté kote, couche kuʃ, couché kuʃe, coucher kuʃe, coup ku, coupé kupe, couper kupe, courage kuʁaʒ
  courant kuʁɑ̃, courir kuʁiʁ, cours kuʁ, courses kuʁs, court kuʁ, cousin kuzɛ̃, cousine kuzin, coûte kut
  coûter kute, crie kʁi, crier kʁije, croire kʁwaʁ, crois kʁwa, croyais kʁwajɛ, crue kʁy, cuisine kɥizin
  dans dɑ̃, danser dɑ̃se, de də, début deby, décembre desɑ̃bʁ, déchets deʃɛ, décidé deside, décider deside
  décision desizjɔ̃, déçu desy, déjà deʒa, demain dəmɛ̃, demandé dəmɑ̃de, demander dəmɑ̃de, demie dəmi
  dents dɑ̃, départ depaʁ, dépêché depɛʃe, dépêcher depɛʃe, dépend depɑ̃, depuis dəpɥi, derrière dɛʁjɛʁ
  des de, désolé dezɔle, dessert desɛʁ, détester detɛste, deux dø, deuxième døzjɛm, devant dəvɑ̃
  devenir dəvniʁ, devenu dəvəny, devez dəve, deviens dəvjɛ̃, devoir dəvwaʁ, devoirs dəvwaʁ, devrais dəvʁɛ
  différence difeʁɑ̃s, difficile difisil, difficulté difikylte, dimanche dimɑ̃ʃ, diplôme diplom, dirais diʁɛ
  dirait diʁɛ, dire diʁ, dis di, disait dizɛ, dise diz, disent diz, dit di, dix dis, dix-huit dizɥit
  dix-neuf diznœf, dix-sept disɛt, dois dwa, doit dwa, doivent dwav, dommage dɔmaʒ, donc dɔ̃k, donne dɔn
  donné dɔne, donner dɔne, dont dɔ̃, dormais dɔʁmɛ, dormait dɔʁmɛ, dorme dɔʁm, dormi dɔʁmi, dormir dɔʁmiʁ
  dors dɔʁ, dort dɔʁ, dos do, doucement dusmɑ̃, doute dut, douter dute, douze duz, droit dʁwa, droite dʁwat
  drôle dʁol, du dy, dû dy
  eau o, échanger eʃɑ̃ʒe, école ekɔl, écoute ekut, écouté ekute, écouter ekute, écoutez ekute, écrire ekʁiʁ
  écris ekʁi, écrit ekʁi, écrite ekʁit, écrivain ekʁivɛ̃, écrive ekʁiv, effet efɛ, égal eɡal
  élection elɛksjɔ̃, élève elɛv, elle ɛl, elles ɛl, embrasser ɑ̃bʁase, émission emisjɔ̃, emménager ɑ̃menaʒe
  emploi ɑ̃plwa, en ɑ̃, encore ɑ̃kɔʁ, endormir ɑ̃dɔʁmiʁ, énergie enɛʁʒi, énerve enɛʁv, énerver enɛʁve
  enfance ɑ̃fɑ̃s, enfant ɑ̃fɑ̃, enfants ɑ̃fɑ̃, enfin ɑ̃fɛ̃, ennuyeuse ɑ̃nɥijøz, ennuyeux ɑ̃nɥijø
  enquête ɑ̃kɛt, enseigner ɑ̃sɛɲe, ensemble ɑ̃sɑ̃bl, ensuite ɑ̃sɥit, entendais ɑ̃tɑ̃dɛ, entendre ɑ̃tɑ̃dʁ
  entendu ɑ̃tɑ̃dy, entier ɑ̃tje, entre ɑ̃tʁ, entré ɑ̃tʁe, entrée ɑ̃tʁe, entreprise ɑ̃tʁəpʁiz, entrer ɑ̃tʁe
  entretien ɑ̃tʁətjɛ̃, envie ɑ̃vi, environ ɑ̃viʁɔ̃, envoyé ɑ̃vwaje, envoyer ɑ̃vwaje, époque epɔk
  erreur ɛʁœʁ, es ɛ, escalier ɛskalje, espère ɛspɛʁ, espérer ɛspeʁe, essai ɛsɛ, essaie ɛsɛ, essayé eseje
  essayer eseje, est ɛ, et e, étage etaʒ, étais etɛ, était etɛ, étant etɑ̃, été ete, éteindre etɛ̃dʁ
  êtes ɛt, étonne etɔn, étonner etɔne, étranger etʁɑ̃ʒe, être ɛtʁ, études etyd, étudiant etydjɑ̃
  étudiante etydjɑ̃t, eu y, euh ø, euro øʁo, euros øʁo, eux ø, éviter evite, exactement ɛɡzaktəmɑ̃
  exagérer ɛɡzaʒeʁe, exagères ɛɡzaʒɛʁ, examen ɛɡzamɛ̃, excusez ɛkskyze, exemple ɛɡzɑ̃pl, expliqué ɛksplike
  expliquer ɛksplike, exposition ɛkspozisjɔ̃
  fac fak, face fas, facile fasil, faim fɛ̃, faire fɛʁ, fais fɛ, faisait fəzɛ, faisant fəzɑ̃, faisons fəzɔ̃
  fait fɛ, faite fɛt, faites fɛt, famille famij, fasse fas, fatigué fatiɡe, fatiguée fatiɡe, fatigués fatiɡe
  faudrait fodʁɛ, faut fo, félicitations felisitasjɔ̃, femme fam, fenêtre fənɛtʁ, fera fəʁa, ferai fəʁe
  ferais fəʁɛ, férié feʁje, ferme fɛʁm, fermé fɛʁme, fermer fɛʁme, fête fɛt, février fevʁije, fier fjɛʁ
  fière fjɛʁ, fièvre fjɛvʁ, fille fij, film film, fils fis, fin fɛ̃, fini fini, finir finiʁ, finis fini
  finisse finis, finissent finis, finisses finis, finissiez finisje, finissons finisɔ̃, finit fini
  fleur flœʁ, fois fwa, font fɔ̃, forêt fɔʁɛ, français fʁɑ̃sɛ, france fʁɑ̃s, frappé fʁape, frapper fʁape
  frein fʁɛ̃, frère fʁɛʁ, froid fʁwa, fromage fʁɔmaʒ, fruit fʁɥi, fumer fyme, furieux fyʁjø
  gagnait ɡaɲɛ, gagné ɡaɲe, gagner ɡaɲe, garçon ɡaʁsɔ̃, gare ɡaʁ, gâteau ɡato, gauche ɡoʃ, gentil ʒɑ̃ti
  gentille ʒɑ̃tij, gentillesse ʒɑ̃tijɛs, gorge ɡɔʁʒ, gouvernement ɡuvɛʁnəmɑ̃, grâce ɡʁas, grand ɡʁɑ̃
  grande ɡʁɑ̃d, grandi ɡʁɑ̃di, grandir ɡʁɑ̃diʁ, grands-parents ɡʁɑ̃paʁɑ̃, gratuit ɡʁatɥi, grave ɡʁav
  grève ɡʁɛv
  habiller abije, habitais abitɛ, habite abit, habité abite, habiter abite, habites abit, habitude abityd
  habituer abitɥe, hâte at, hein ɛ̃, hésiter ezite, heure œʁ, heures œʁ, heureuse œʁøz, heureusement œʁøzmɑ̃
  heureux œʁø, hier jɛʁ, histoire istwaʁ, homme ɔm, honte ɔ̃t, hôpital ɔpital, hôtel otɛl, huit ɥit
  humeur ymœʁ
  ici isi, idée ide, il il, ils il, immeuble imœbl, important ɛ̃pɔʁtɑ̃, impossible ɛ̃pɔsibl
  incendie ɛ̃sɑ̃di, informations ɛ̃fɔʁmasjɔ̃, inquiet ɛ̃kjɛ, inquiète ɛ̃kjɛt, intéressant ɛ̃teʁɛsɑ̃
  intéresse ɛ̃teʁɛs, invité ɛ̃vite, inviter ɛ̃vite, ira iʁa, irai iʁe, irais iʁɛ, irait iʁɛ
  jalouse ʒaluz, jaloux ʒalu, jamais ʒamɛ, jambe ʒɑ̃b, janvier ʒɑ̃vje, jardin ʒaʁdɛ̃, je ʒə, jeter ʒəte
  jeudi ʒødi, jeune ʒœn, jeunesse ʒœnɛs, jouait ʒwɛ, joué ʒwe, jouer ʒwe, jouerai ʒuʁe, jour ʒuʁ
  journal ʒuʁnal, journaliste ʒuʁnalist, jours ʒuʁ, juillet ʒɥijɛ, juin ʒɥɛ̃, jus ʒy
  kilo kilo
  la la, là la, là-bas laba, laissé lɛse, laisser lɛse, lait lɛ, lampe lɑ̃p, laquelle lakɛl, lave lav
  lavé lave, laver lave, le lə, légumes leɡym, lendemain lɑ̃dmɛ̃, lent lɑ̃, lente lɑ̃t, lentement lɑ̃tmɑ̃
  lequel ləkɛl, les le, lesquelles lekɛl, lesquels lekɛl, lettre lɛtʁ, leur lœʁ, leurs lœʁ, levé ləve
  lève lɛv, levée ləve, lever ləve, liberté libɛʁte, libre libʁ, lieu ljø, lire liʁ, lis li, lisais lizɛ
  lisant lizɑ̃, lises liz, lit li, livre livʁ, livres livʁ, locataire lɔkatɛʁ, loi lwa, loin lwɛ̃, long lɔ̃
  longtemps lɔ̃tɑ̃, louer lwe, loyer lwaje, lu ly, lue ly, lui lɥi, lumière lymjɛʁ, lundi lœ̃di
  lunettes lynɛt, lycée lise
  ma ma, madame madam, mai mɛ, main mɛ̃, mains mɛ̃, maintenant mɛ̃tnɑ̃, mais mɛ, maison mɛzɔ̃, mal mal
  malade malad, malgré malɡʁe, mamie mami, mange mɑ̃ʒ, mangé mɑ̃ʒe, mangeant mɑ̃ʒɑ̃, mangent mɑ̃ʒ
  mangeons mɑ̃ʒɔ̃, manger mɑ̃ʒe, mangera mɑ̃ʒəʁa, manifestation manifɛstasjɔ̃, manque mɑ̃k, manquer mɑ̃ke
  manques mɑ̃k, manteau mɑ̃to, marchaient maʁʃɛ, marche maʁʃ, marché maʁʃe, marcher maʁʃe, mardi maʁdi
  mari maʁi, mariage maʁjaʒ, marie maʁi, marié maʁje, marier maʁje, marre maʁ, mars maʁs, matin matɛ̃
  mauvais movɛ, me mə, mec mɛk, médecin medsɛ̃, médecine medsin, médicament medikamɑ̃, meilleur mɛjœʁ
  meilleure mɛjœʁ, même mɛm, mer mɛʁ, merci mɛʁsi, mercredi mɛʁkʁədi, mère mɛʁ, mes me, message mɛsaʒ
  météo meteo, métier metje, meuble mœbl, meublé mœble, meuf mœf, midi midi, mien mjɛ̃, mienne mjɛn
  mieux mjø, mille mil, million miljɔ̃, minuit minɥi, minute minyt, mis mi, mise miz, mises miz, moi mwa
  moins mwɛ̃, mois mwa, moment mɔmɑ̃, mon mɔ̃, monde mɔ̃d, monsieur məsjø, montagne mɔ̃taɲ, montre mɔ̃tʁ
  montrer mɔ̃tʁe, morceau mɔʁso, mort mɔʁ, morte mɔʁt, mot mo, mouillé muje, moyen mwajɛ̃, musée myze
  musique myzik
  nager naʒe, naissance nɛsɑ̃s, naître nɛtʁ, nation nasjɔ̃, nature natyʁ, ne nə, né ne, née ne, neige nɛʒ
  neigé nɛʒe, neiger nɛʒe, nerveux nɛʁvø, nettoyage nɛtwajaʒ, nettoyer nɛtwaje, neuf nœf, ni ni, noir nwaʁ
  noire nwaʁ, noirs nwaʁ, nom nɔ̃, non nɔ̃, normal nɔʁmal, nos no, note nɔt, notre nɔtʁ, nôtre notʁ, nous nu
  nouveau nuvo, nouvel nuvɛl, nouvelle nuvɛl, nouvelles nuvɛl, novembre nɔvɑ̃bʁ, nuage nɥaʒ, nuit nɥi
  nulle nyl, numéro nymeʁo
  obligé ɔbliʒe, octobre ɔktɔbʁ, œil œj, œuf œf, offert ɔfɛʁ, offrir ɔfʁiʁ, oiseau wazo, on ɔ̃, oncle ɔ̃kl
  onze ɔ̃z, orage ɔʁaʒ, ordonnance ɔʁdɔnɑ̃s, organisation ɔʁɡanizasjɔ̃, organiser ɔʁɡanize, ou u, où u
  ouais wɛ, oublié ublije, oublier ublije, oui wi, ouvert uvɛʁ, ouverte uvɛʁt, ouvre uvʁ, ouvrir uvʁiʁ
  page paʒ, pain pɛ̃, pâle pal, panne pan, pantalon pɑ̃talɔ̃, par paʁ, paraît paʁɛ, parapluie paʁaplɥi
  parce paʁs, parents paʁɑ̃, parfois paʁfwa, paris paʁi, parking paʁkiŋ, parlant paʁlɑ̃, parle paʁl
  parlé paʁle, parlent paʁl, parler paʁle, parlera paʁləʁa, parlerai paʁləʁe, parleras paʁləʁa
  parlerez paʁləʁe, parlerons paʁləʁɔ̃, parleront paʁləʁɔ̃, parles paʁl, parlez paʁle, parlions paʁljɔ̃
  parlons paʁlɔ̃, pars paʁ, part paʁ, parte paʁt, partes paʁt, parti paʁti, partions paʁtjɔ̃, partir paʁtiʁ
  partirais paʁtiʁɛ, partout paʁtu, pas pa, passe pas, passé pase, passeport paspɔʁ, passer pase
  passionnant pasjɔnɑ̃, patron patʁɔ̃, patronne patʁɔn, payé peje, payer peje, peindre pɛ̃dʁ, peine pɛn
  pendant pɑ̃dɑ̃, pense pɑ̃s, penser pɑ̃se, perdre pɛʁdʁ, perdu pɛʁdy, père pɛʁ, personnage pɛʁsɔnaʒ
  personne pɛʁsɔn, petit pəti, petite pətit, petits pəti, peu pø, peur pœʁ, peut pø, peut-être pøtɛtʁ
  peuvent pœv, peux pø, pharmacie faʁmasi, photo fɔto, piano pjano, pièce pjɛs, pied pje, pire piʁ
  place plas, plage plaʒ, plaindre plɛ̃dʁ, plaire plɛʁ, plaisir pleziʁ, plaît plɛ, planète planɛt, plat pla
  pleut plø, pleuvait pløvɛ, pleuve plœv, pleuvoir pløvwaʁ, pleuvra pløvʁa, plu ply, pluie plɥi, plus ply
  plusieurs plyzjœʁ, plutôt plyto, poche pɔʃ, poisson pwasɔ̃, police pɔlis, polluer pɔlɥe, pomme pɔm
  pommes pɔm, pont pɔ̃, porte pɔʁt, porter pɔʁte, possible pɔsibl, poulet pulɛ, pour puʁ, pourquoi puʁkwa
  pourrais puʁɛ, pourrait puʁɛ, pourriez puʁje, pourtant puʁtɑ̃, pouvez puve, pouvoir puvwaʁ, pouvons puvɔ̃
  préfère pʁefɛʁ, préférer pʁefeʁe, préfères pʁefɛʁ, premier pʁəmje, première pʁəmjɛʁ, prend pʁɑ̃
  prendre pʁɑ̃dʁ, prends pʁɑ̃, preniez pʁənje, prenne pʁɛn, prennent pʁɛn, prennes pʁɛn, prenons pʁənɔ̃
  préparer pʁepaʁe, près pʁɛ, presque pʁɛsk, prêt pʁɛ, prête pʁɛt, prêts pʁɛ, pris pʁi, prise pʁiz, prix pʁi
  probable pʁɔbabl, probablement pʁɔbabləmɑ̃, problème pʁɔblɛm, prochaine pʁɔʃɛn, professeur pʁɔfesœʁ
  promettre pʁɔmɛtʁ, promis pʁɔmi, proposer pʁɔpoze, propre pʁɔpʁ, propriétaire pʁɔpʁijetɛʁ
  protéger pʁɔteʒe, pu py, puis pɥi, puisse pɥis, puisses pɥis
  quai kɛ, quand kɑ̃, quarante kaʁɑ̃t, quart kaʁ, quatorze katɔʁz, quatre katʁ, quatre-vingts katʁəvɛ̃
  que kə, quel kɛl, quelle kɛl, quelles kɛl, quelque kɛlk, quelquefois kɛlkəfwa, quelques kɛlk, quels kɛl
  question kɛstjɔ̃, qui ki, quinze kɛ̃z, quittait kitɛ, quitter kite, quittez kite, quoi kwa
  raconter ʁakɔ̃te, radio ʁadjo, raison ʁɛzɔ̃, rappeler ʁaple, rappelle ʁapɛl, rarement ʁaʁmɑ̃, raté ʁate
  rater ʁate, recevoir ʁəsəvwaʁ, reçu ʁəsy, refuser ʁəfyze, regarde ʁəɡaʁd, regardé ʁəɡaʁde
  regarder ʁəɡaʁde, remboursé ʁɑ̃buʁse, rembourser ʁɑ̃buʁse, rencontré ʁɑ̃kɔ̃tʁe, rencontrer ʁɑ̃kɔ̃tʁe
  rend ʁɑ̃, rendez-vous ʁɑ̃devu, rendre ʁɑ̃dʁ, rendu ʁɑ̃dy, rentrant ʁɑ̃tʁɑ̃, rentre ʁɑ̃tʁ, rentré ʁɑ̃tʁe
  rentrée ʁɑ̃tʁe, rentrer ʁɑ̃tʁe, réparé ʁepaʁe, réparer ʁepaʁe, répond ʁepɔ̃, répondre ʁepɔ̃dʁ
  répondu ʁepɔ̃dy, reposé ʁəpoze, reposer ʁəpoze, réserver ʁezɛʁve, responsable ʁɛspɔ̃sabl
  restaurant ʁɛstɔʁɑ̃, reste ʁɛst, resté ʁɛste, restée ʁɛste, rester ʁɛste, resterait ʁɛstəʁɛ, retard ʁətaʁ
  retour ʁətuʁ, retourné ʁətuʁne, retraite ʁətʁɛt, retrouve ʁətʁuv, retrouver ʁətʁuve, réunion ʁeynjɔ̃
  réussi ʁeysi, réussir ʁeysiʁ, revanche ʁəvɑ̃ʃ, réveillé ʁevɛje, réveiller ʁevɛje, revenir ʁəvniʁ
  revenu ʁəvəny, revoir ʁəvwaʁ, rhume ʁym, ri ʁi, riche ʁiʃ, rien ʁjɛ̃, rire ʁiʁ, robe ʁɔb, roman ʁɔmɑ̃
  rose ʁoz, roue ʁu, rouge ʁuʒ, rue ʁy
  sa sa, sac sak, sachant saʃɑ̃, sache saʃ, saches saʃ, sage saʒ, sais sɛ, sait sɛ, salade salad
  salaire salɛʁ, sale sal, salle sal, salon salɔ̃, salut saly, samedi samdi, sans sɑ̃, santé sɑ̃te
  satisfait satisfɛ, savais savɛ, savait savɛ, savez save, savoir savwaʁ, scène sɛn, se sə, seize sɛz
  sel sɛl, selle sɛl, selon səlɔ̃, semaine səmɛn, semaines səmɛn, semble sɑ̃bl, sembler sɑ̃ble, sens sɑ̃
  sentir sɑ̃tiʁ, séparé sepaʁe, séparer sepaʁe, sept sɛt, septembre sɛptɑ̃bʁ, sera səʁa, serai səʁe
  serais səʁɛ, serait səʁɛ, seras səʁa, série seʁi, serrer sɛʁe, ses se, seul sœl, seulement sœlmɑ̃, si si
  sien sjɛ̃, simple sɛ̃pl, sinon sinɔ̃, six sis, sœur sœʁ, soient swa, soif swaf, soir swaʁ, sois swa
  soit swa, soixante swasɑ̃t, soixante-dix swasɑ̃tdis, soleil sɔlɛj, solide sɔlid, sommes sɔm, son sɔ̃
  sonner sɔne, sont sɔ̃, sorti sɔʁti, sortie sɔʁti, sortir sɔʁtiʁ, sortis sɔʁti, souci susi, soudain sudɛ̃
  souhaits swɛ, souri suʁi, sourire suʁiʁ, sous su, souvenir suvniʁ, souvent suvɑ̃, souviens suvjɛ̃
  soyez swaje, soyons swajɔ̃, su sy, sucre sykʁ, suis sɥi, suivant sɥivɑ̃, suivante sɥivɑ̃t, super sypɛʁ
  sur syʁ, sûr syʁ, sûrement syʁmɑ̃, surpris syʁpʁi, surprise syʁpʁiz, surtout syʁtu, sympa sɛ̃pa
  ta ta, table tabl, tableau tablo, tante tɑ̃t, tard taʁ, te tə, téléphone telefɔn, téléphoné telefɔne
  téléphoner telefɔne, témoin temwɛ̃, temps tɑ̃, tes te, tête tɛt, thé te, tien tjɛ̃, tienne tjɛn
  timide timid, toi twa, toilettes twalɛt, tombé tɔ̃be, tomber tɔ̃be, ton tɔ̃, tort tɔʁ, tôt to
  toujours tuʒuʁ, tour tuʁ, tourner tuʁne, tous tu, tousse tus, tousser tuse, tout tu, toute tut, toutes tut
  train tʁɛ̃, travail tʁavaj, travaille tʁavaj, travaillé tʁavaje, travailler tʁavaje, treize tʁɛz
  trente tʁɑ̃t, très tʁɛ, trier tʁije, triste tʁist, tristesse tʁistɛs, trois tʁwa, troisième tʁwazjɛm
  trop tʁo, trouve tʁuv, trouvé tʁuve, trouver tʁuve, truc tʁyk, tu ty, tutoyer tytwaje
  un œ̃, une yn, université ynivɛʁsite
  va va, vacances vakɑ̃s, vais vɛ, valise valiz, valoir valwaʁ, vas va, vaut vo, vécu veky, veille vɛj
  vélo velo, vend vɑ̃, vendre vɑ̃dʁ, vendredi vɑ̃dʁədi, venez vəne, venions vənjɔ̃, venir vəniʁ
  venons vənɔ̃, vent vɑ̃, ventre vɑ̃tʁ, venu vəny, verra vɛʁa, verre vɛʁ, vert vɛʁ, verte vɛʁt, veulent vœl
  veut vø, veux vø, viande vjɑ̃d, vie vi, vieil vjɛj, vieille vjɛj, viendrai vjɛ̃dʁe, viendrais vjɛ̃dʁɛ
  viendrait vjɛ̃dʁɛ, viendras vjɛ̃dʁa, vienne vjɛn, viennent vjɛn, viennes vjɛn, viens vjɛ̃, vient vjɛ̃
  vieux vjø, ville vil, vin vɛ̃, vingt vɛ̃, vis vi, vite vit, vivre vivʁ, voilà vwala, voir vwaʁ, vois vwa
  voisin vwazɛ̃, voisine vwazin, voit vwa, voiture vwatyʁ, vol vɔl, volé vɔle, voler vɔle, voleur vɔlœʁ
  volontiers vɔlɔ̃tje, vont vɔ̃, vos vo, votre vɔtʁ, vôtre votʁ, voudraient vudʁɛ, voudrais vudʁɛ
  voudrait vudʁɛ, voudriez vudʁije, voudrions vudʁijɔ̃, voulais vulɛ, voulait vulɛ, voulez vule
  vouloir vulwaʁ, voulons vulɔ̃, voulu vuly, vous vu, voyage vwajaʒ, voyager vwajaʒe, vrai vʁɛ
  vraiment vʁɛmɑ̃, vu vy, vue vy, vus vy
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
  un oiseau = œ̃nwazo, jusqu’à = ʒyska, bon appétit = bɔnapeti, bon anniversaire = bɔnanivɛʁsɛʁ, c’est-à-dire = sɛtadiʁ, tout à fait = tutafɛ
  qu’est-ce qui = kɛski, de plus en plus = də plyzɑ̃ply, de moins en moins = də mwɛ̃zɑ̃mwɛ̃
  je te conseille = ʒə tə kɔ̃sɛj, pas été = pazete
  `,
  ' = ',
);

/** Small words whose quiet last letter is heard before a vowel: "les amis" is lez-ami. */
const linking = new Map(
  Object.entries({
    n: 'un on en mon ton son bien aucun',
    z: 'les des mes tes ses ces nos vos leurs aux nous vous ils elles deux trois six dix dans sans très chez quelques',
  }).flatMap(([sound, list]) => list.split(' ').map((one) => [one, sound] as const)),
);
/** An h that keeps its distance: "la honte" and not "l’honte". And eleven does so without one. */
const isApart = /^(?:honte|hâte|huit|haut|haute|hasard|onze|oui)/;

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
    if (rest.startsWith(' ')) {
      rest = rest.trimStart();
      const link = linked ? undefined : linking.get(word);
      const next = link && !isApart.test(rest) ? signsOf(rest.match(/^(?:\S+?’|\S+)/)![0]) : null;
      // "deux" before a vowel has a z, and the two words become one.
      all += next && /^[aeɛiouyøœəɔɑ]/.test(next) ? link : ' ';
    }
  }
  return all;
}
