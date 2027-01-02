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
  a a, à a, abord abɔʁ, absolument apsɔlymɑ̃, accident aksidɑ̃, accord akɔʁ, accorde akɔʁd, achat aʃa
  acheté aʃte, acheter aʃte, achèterais aʃɛtəʁɛ, acteur aktœʁ, action aksjɔ̃, actrice aktʁis
  actualité aktɥalite, actuellement aktɥɛlmɑ̃, addition adisjɔ̃, admettons admɛtɔ̃, adoré adɔʁe
  adorer adɔʁe, adresse adʁɛs, aéroport aeʁɔpɔʁ, affirmer afiʁme, afin afɛ̃, âge aʒ, agit aʒi
  agit-il aʒitil, agréer aɡʁee, ah a, ai e, aide ɛd, aider ede, aiderais ɛdəʁɛ, aie ɛ, aïe aj, aies ɛ
  aille aj, ailles aj, ailleurs ajœʁ, aime ɛm, aimé eme, aimer eme, aimerais ɛməʁɛ, aimerait ɛməʁɛ, aîné ene
  ainsi ɛ̃si, air ɛʁ, ait ɛ, ajouter aʒute, allait alɛ, allé ale, allée ale, aller ale, allés ale, allez ale
  alliez alje, allô alo, allons alɔ̃, allumer alyme, alors alɔʁ, amende amɑ̃d, ami ami, amie ami, amis ami
  amoureuse amuʁøz, amoureux amuʁø, amusé amyze, amuser amyze, an ɑ̃, ancienne ɑ̃sjɛn, anglais ɑ̃ɡlɛ
  année ane, années ane, anniversaire anivɛʁsɛʁ, annonce anɔ̃s, annulé anyle, annuler anyle, août ut
  appareil apaʁɛj, appartement apaʁtəmɑ̃, appel apɛl, appela apla, appelé aple, appeler aple, appelle apɛl
  appelles apɛl, appétit apeti, apporte apɔʁt, apporter apɔʁte, apprend apʁɑ̃, apprendrais apʁɑ̃dʁɛ
  apprendre apʁɑ̃dʁ, apprends apʁɑ̃, apprennes apʁɛn, après apʁɛ, arbre aʁbʁ, argent aʁʒɑ̃, argument aʁɡymɑ̃
  arrêt aʁɛ, arrête aʁɛt, arrêté aʁete, arrêter aʁete, arriva aʁiva, arrive aʁiv, arrivé aʁive
  arrivée aʁive, arriver aʁive, arrivera aʁivəʁa, arriveras aʁivəʁa, arrivés aʁive, arrosait aʁozɛ
  arroser aʁoze, article aʁtikl, artificielle aʁtifisjɛl, as a, ascenseur asɑ̃sœʁ, assez ase, assis asi
  assise asiz, assister asiste, assure asyʁ, attaché ataʃe, attacher ataʃe, attend atɑ̃, attendais atɑ̃dɛ
  attendant atɑ̃dɑ̃, attende atɑ̃d, attendez atɑ̃de, attendre atɑ̃dʁ, attends atɑ̃, attendu atɑ̃dy
  attente atɑ̃t, attention atɑ̃sjɔ̃, au o, au-delà odəla, au-dessous odsu, au-dessus odsy, aucun okœ̃
  aucune okyn, augmentent oɡmɑ̃t, augmenter oɡmɑ̃te, auquel okɛl, aura oʁa, aurai oʁe, aurais oʁɛ
  aurait oʁɛ, auras oʁa, aussi osi, aussitôt osito, autant otɑ̃, auteur otœʁ, autour otuʁ, autre otʁ
  autrement otʁəmɑ̃, autres otʁ, auxquels okɛl, avaient avɛ, avais avɛ, avait avɛ, avance avɑ̃s, avant avɑ̃
  avantage avɑ̃taʒ, avec avɛk, avenir avniʁ, avez ave, avion avjɔ̃, avis avi, avocat avɔka, avocate avɔkat
  avoir avwaʁ, avril avʁil, ayant ajɑ̃, ayez aje
  bagnole baɲɔl, bague baɡ, bain bɛ̃, baiser bɛze, baisse bɛs, baisser bɛse, baleine balɛn, banc bɑ̃
  banque bɑ̃k, bas ba, bateau bato, bateaux bato, beau bo, beau-frère bofʁɛʁ, beaucoup boku, beauté bote
  bébé bebe, bel bɛl, belle bɛl, ben bɛ̃, bénévole benevɔl, besoin bəzwɛ̃, bête bɛt, bêtise betiz
  beurre bœʁ, bibliothèque biblijɔtɛk, bien bjɛ̃, bientôt bjɛ̃to, billet bijɛ, bise biz, bises biz
  bisous bizu, blanc blɑ̃, blanche blɑ̃ʃ, blessé blese, bleu blø, blond blɔ̃, blonde blɔ̃d, boire bwaʁ
  bon bɔ̃, bonheur bɔnœʁ, bonjour bɔ̃ʒuʁ, bonne bɔn, bonsoir bɔ̃swaʁ, bosser bɔse, bouffer bufe, bouger buʒe
  boulanger bulɑ̃ʒe, boulangerie bulɑ̃ʒʁi, bouleversant bulvɛʁsɑ̃, boulot bulo, bouquin bukɛ̃, bout bu
  bouteille butɛj, bras bʁa, bravo bʁavo, bref bʁɛf, bruit bʁɥi, brun bʁœ̃, bruyant bʁɥijɑ̃, bureau byʁo
  bus bys, but byt
  ça sa, caché kaʃe, cacher kaʃe, cadeau kado, cafard kafaʁ, café kafe, calme kalm, calme-toi kalmtwa
  calmer kalme, campagne kɑ̃paɲ, canada kanada, canadien kanadjɛ̃, car kaʁ, carnet kaʁnɛ, carotte kaʁɔt
  carte kaʁt, cas ka, cassé kase, casser kase, catastrophe katastʁɔf, cause koz, causer koze, ce sə
  cela səla, célèbre selɛbʁ, celle sɛl, celles sɛl, celui səlɥi, celui-ci səlɥisi, cent sɑ̃
  centrale sɑ̃tʁal, cents sɑ̃, cependant səpɑ̃dɑ̃, certain sɛʁtɛ̃, certaine sɛʁtɛn, ces se, cesse sɛs
  cesser sese, cet sɛt, cette sɛt, ceux sø, chaise ʃɛz, chaleur ʃalœʁ, chambre ʃɑ̃bʁ, chance ʃɑ̃s
  changement ʃɑ̃ʒmɑ̃, changer ʃɑ̃ʒe, changera ʃɑ̃ʒəʁa, chanson ʃɑ̃sɔ̃, chapeau ʃapo, chaque ʃak, char ʃaʁ
  chasser ʃase, chat ʃa, chats ʃa, chaud ʃo, chauffage ʃofaʒ, chaussures ʃosyʁ, chelou ʃəlu, chemise ʃəmiz
  cher ʃɛʁ, cherchait ʃɛʁʃɛ, cherché ʃɛʁʃe, chercher ʃɛʁʃe, cherchèrent ʃɛʁʃɛʁ, chercheur ʃɛʁʃœʁ
  chercheuse ʃɛʁʃøz, cherchez ʃɛʁʃe, chère ʃɛʁ, cheveux ʃəvø, chez ʃe, chien ʃjɛ̃, chiffre ʃifʁ
  chocolat ʃɔkɔla, choisi ʃwazi, choisir ʃwaziʁ, choisis ʃwazi, choix ʃwa, chômage ʃomaʒ, chose ʃoz
  chum tʃɔm, ci-joint siʒwɛ̃, ciel sjɛl, cinéma sinema, cinq sɛ̃k, cinquante sɛ̃kɑ̃t, citoyen sitwajɛ̃
  citoyenne sitwajɛn, citron sitʁɔ̃, clair klɛʁ, classe klas, clavier klavje, clé kle, clés kle
  client klijɑ̃, climat klima, climatique klimatik, cœur kœʁ, coiffeur kwafœʁ, coiffeuse kwaføz
  colère kɔlɛʁ, collège kɔlɛʒ, collègue kɔlɛɡ, combien kɔ̃bjɛ̃, comme kɔm, commence kɔmɑ̃s
  commencer kɔmɑ̃se, commencez kɔmɑ̃se, comment kɔmɑ̃, compliqué kɔ̃plike, comprenais kɔ̃pʁənɛ
  comprendre kɔ̃pʁɑ̃dʁ, comprends kɔ̃pʁɑ̃, comprenne kɔ̃pʁɛn, comprennes kɔ̃pʁɛn, compris kɔ̃pʁi
  compte kɔ̃t, concerne kɔ̃sɛʁn, conclusion kɔ̃klyzjɔ̃, condamner kɔ̃dane, condition kɔ̃disjɔ̃
  conduire kɔ̃dɥiʁ, confiance kɔ̃fjɑ̃s, connais kɔnɛ, connaît kɔnɛ, connaître kɔnɛtʁ, connecter kɔnɛkte
  conseille kɔ̃sej, conseiller kɔ̃seje, conséquent kɔ̃sekɑ̃, constater kɔ̃state, construire kɔ̃stʁɥiʁ
  construit kɔ̃stʁɥi, construite kɔ̃stʁɥit, content kɔ̃tɑ̃, contester kɔ̃tɛste, continuer kɔ̃tinɥe
  contraire kɔ̃tʁɛʁ, contrairement kɔ̃tʁɛʁmɑ̃, contre kɔ̃tʁ, convaincre kɔ̃vɛ̃kʁ, convaincu kɔ̃vɛ̃ky
  corde kɔʁd, cordes kɔʁd, cordialement kɔʁdjalmɑ̃, correspondance kɔʁɛspɔ̃dɑ̃s, côté kote, couche kuʃ
  couché kuʃe, coucher kuʃe, coucou kuku, coup ku, coupable kupabl, coupé kupe, couper kupe, cour kuʁ
  courage kuʁaʒ, courant kuʁɑ̃, courir kuʁiʁ, courriel kuʁjɛl, cours kuʁ, courses kuʁs, court kuʁ
  cousin kuzɛ̃, cousine kuzin, coûte kut, coûté kute, coûter kute, couvert kuvɛʁ, cria kʁija, crie kʁi
  crier kʁije, crime kʁim, crise kʁiz, critique kʁitik, croire kʁwaʁ, crois kʁwa, croisé kʁwaze
  croiser kʁwaze, croissance kʁwasɑ̃s, croyable kʁwajabl, croyais kʁwajɛ, crue kʁy, cuisine kɥizin
  cuisiner kɥizine
  dame dam, dans dɑ̃, dansent dɑ̃s, danser dɑ̃se, de də, début deby, décembre desɑ̃bʁ, déception desɛpsjɔ̃
  décevant desvɑ̃, déchets deʃɛ, décidé deside, décider deside, décision desizjɔ̃, découvert dekuvɛʁ
  découverte dekuvɛʁt, découvrir dekuvʁiʁ, déçu desy, défaire defɛʁ, dehors dəɔʁ, déjà deʒa, déjeuner deʒœne
  demain dəmɛ̃, demanda dəmɑ̃da, demande dəmɑ̃d, demandé dəmɑ̃de, demander dəmɑ̃de, demie dəmi
  démontrer demɔ̃tʁe, dents dɑ̃, départ depaʁ, dépêché depɛʃe, dépêcher depɛʃe, dépend depɑ̃
  dépenser depɑ̃se, depuis dəpɥi, dernier dɛʁnje, dernière dɛʁnjɛʁ, derrière dɛʁjɛʁ, des de, dès dɛ
  désolé dezɔle, desquels dekɛl, dessert desɛʁ, détester detɛste, dette dɛt, deux dø, deuxième døzjɛm
  devant dəvɑ̃, devenir dəvniʁ, devenu dəvəny, devez dəve, deviens dəvjɛ̃, devoir dəvwaʁ, devoirs dəvwaʁ
  devrais dəvʁɛ, différence difeʁɑ̃s, difficile difisil, difficulté difikylte, dimanche dimɑ̃ʃ
  diminuer diminɥe, dîne din, dîner dine, diplôme diplom, dirais diʁɛ, dirait diʁɛ, dire diʁ, dis di
  disait dizɛ, dise diz, disent diz, dises diz, disons dizɔ̃, disparaissent dispaʁɛs, disparaître dispaʁɛtʁ
  dispo dispo, dispute dispyt, distingué distɛ̃ɡe, dit di, dix dis, dix-huit dizɥit, dix-neuf diznœf
  dix-sept disɛt, dois dwa, doit dwa, doivent dwav, dommage dɔmaʒ, donc dɔ̃k, donne dɔn, donné dɔne
  données dɔne, donner dɔne, dont dɔ̃, dormais dɔʁmɛ, dormait dɔʁmɛ, dorme dɔʁm, dormi dɔʁmi, dormir dɔʁmiʁ
  dormit dɔʁmi, dors dɔʁ, dort dɔʁ, dos do, dossier dosje, doubler duble, doucement dusmɑ̃, doute dut
  douter dute, douze duz, droit dʁwa, droite dʁwat, drôle dʁol, du dy, dû dy, duquel dykɛl, durable dyʁabl
  eau o, échanger eʃɑ̃ʒe, échec eʃɛk, éclater eklate, école ekɔl, économie ekɔnɔmi, économiser ekɔnɔmize
  écoute ekut, écouté ekute, écouter ekute, écoutez ekute, écran ekʁɑ̃, écrire ekʁiʁ, écris ekʁi, écrit ekʁi
  écrite ekʁit, écriture ekʁityʁ, écrivain ekʁivɛ̃, écrive ekʁiv, effet efɛ, égal eɡal, égalité eɡalite
  égard eɡaʁ, élection elɛksjɔ̃, élève elɛv, elle ɛl, elles ɛl, embrasser ɑ̃bʁase, émission emisjɔ̃
  emménager ɑ̃menaʒe, émouvant emuvɑ̃, empêche ɑ̃pɛʃ, emploi ɑ̃plwa, emprunter ɑ̃pʁœ̃te, en ɑ̃, encore ɑ̃kɔʁ
  endormi ɑ̃dɔʁmi, endormir ɑ̃dɔʁmiʁ, énergie enɛʁʒi, énerve enɛʁv, énervé enɛʁve, énerver enɛʁve
  enfance ɑ̃fɑ̃s, enfant ɑ̃fɑ̃, enfants ɑ̃fɑ̃, enfin ɑ̃fɛ̃, ennuyeuse ɑ̃nɥijøz, ennuyeux ɑ̃nɥijø
  énorme enɔʁm, enquête ɑ̃kɛt, enseigner ɑ̃sɛɲe, ensemble ɑ̃sɑ̃bl, ensuite ɑ̃sɥit, entendais ɑ̃tɑ̃dɛ
  entendre ɑ̃tɑ̃dʁ, entendu ɑ̃tɑ̃dy, entier ɑ̃tje, entra ɑ̃tʁa, entraîner ɑ̃tʁɛne, entre ɑ̃tʁ, entré ɑ̃tʁe
  entrée ɑ̃tʁe, entreprise ɑ̃tʁəpʁiz, entrer ɑ̃tʁe, entretien ɑ̃tʁətjɛ̃, envers ɑ̃vɛʁ, envie ɑ̃vi
  environ ɑ̃viʁɔ̃, environnement ɑ̃viʁɔnmɑ̃, envoie ɑ̃vwa, envoyé ɑ̃vwaje, envoyer ɑ̃vwaje, éolien eɔljɛ̃
  épargne epaʁɲ, épargner epaʁɲe, épice epis, époque epɔk, épousé epuze, épouser epuze, équipe ekip
  erreur ɛʁœʁ, es ɛ, escalier ɛskalje, espèce ɛspɛs, espère ɛspɛʁ, espérer ɛspeʁe, essai ɛsɛ, essaie ɛsɛ
  essayé eseje, essayer eseje, essence esɑ̃s, essencerie esɑ̃sʁi, essentiel esɑ̃sjɛl, essoufflé esufle
  est ɛ, et e, étage etaʒ, étais etɛ, était etɛ, étant etɑ̃, état eta, été ete, éteindre etɛ̃dʁ, êtes ɛt
  étonnant etɔnɑ̃, étonne etɔn, étonner etɔne, étonnes etɔn, étranger etʁɑ̃ʒe, être ɛtʁ, études etyd
  étudiant etydjɑ̃, étudiante etydjɑ̃t, eu y, euh ø, eurent øʁ, euro øʁo, euros øʁo, eut y, eux ø
  éventuellement evɑ̃tɥɛlmɑ̃, éviter evite, exactement ɛɡzaktəmɑ̃, exagérer ɛɡzaʒeʁe, exagères ɛɡzaʒɛʁ
  examen ɛɡzamɛ̃, excellent ɛksɛlɑ̃, excuse ɛkskyz, excuser ɛkskyze, excusez ɛkskyze, exemple ɛɡzɑ̃pl
  exister ɛɡziste, expérience ɛkspeʁjɑ̃s, expliqué ɛksplike, expliquer ɛksplike, exposition ɛkspozisjɔ̃
  exprès ɛkspʁɛ, expression ɛkspʁɛsjɔ̃
  fac fak, face fas, fâché faʃe, fâcher faʃe, facile fasil, façon fasɔ̃, facteur faktœʁ, facture faktyʁ
  faible fɛbl, faim fɛ̃, faire fɛʁ, fais fɛ, faisait fəzɛ, faisant fəzɑ̃, faisons fəzɔ̃, fait fɛ, faite fɛt
  faites fɛt, fallait falɛ, famille famij, fantôme fɑ̃tom, fasse fas, fatigant fatiɡɑ̃, fatigante fatiɡɑ̃t
  fatiguant fatiɡɑ̃, fatigué fatiɡe, fatiguée fatiɡe, fatigués fatiɡe, faudrait fodʁɛ, faut fo, faute fot
  félicitations felisitasjɔ̃, femme fam, fenêtre fənɛtʁ, fera fəʁa, ferai fəʁe, ferais fəʁɛ, férié feʁje
  ferme fɛʁm, fermé fɛʁme, fermer fɛʁme, fête fɛt, feuille fœj, février fevʁije, fichier fiʃje, fier fjɛʁ
  fière fjɛʁ, fièvre fjɛvʁ, fille fij, fillette fijɛt, film film, fils fis, fin fɛ̃, fini fini, finir finiʁ
  finis fini, finisse finis, finissent finis, finisses finis, finissiez finisje, finissons finisɔ̃
  finit fini, fit fi, fleur flœʁ, flotte flɔt, fois fwa, fond fɔ̃, font fɔ̃, force fɔʁs, forêt fɔʁɛ, fou fu
  français fʁɑ̃sɛ, france fʁɑ̃s, franchement fʁɑ̃ʃmɑ̃, frappé fʁape, frapper fʁape, fraternité fʁatɛʁnite
  frein fʁɛ̃, frère fʁɛʁ, fric fʁik, froid fʁwa, fromage fʁɔmaʒ, fruit fʁɥi, fumer fyme, fur fyʁ, furent fyʁ
  furieux fyʁjø, fut fy
  gagnait ɡaɲɛ, gagné ɡaɲe, gagner ɡaɲe, garçon ɡaʁsɔ̃, gare ɡaʁ, garer ɡaʁe, gaspillage ɡaspijaʒ
  gaspiller ɡaspije, gâteau ɡato, gauche ɡoʃ, général ʒeneʁal, gens ʒɑ̃, gentil ʒɑ̃ti, gentille ʒɑ̃tij
  gentillesse ʒɑ̃tijɛs, gorge ɡɔʁʒ, gosse ɡɔs, gouvernement ɡuvɛʁnəmɑ̃, grâce ɡʁas, grand ɡʁɑ̃, grande ɡʁɑ̃d
  grandi ɡʁɑ̃di, grandir ɡʁɑ̃diʁ, grands-parents ɡʁɑ̃paʁɑ̃, gratuit ɡʁatɥi, grave ɡʁav, grève ɡʁɛv
  guéri ɡeʁi, guérir ɡeʁiʁ
  habiller abije, habit abi, habitais abitɛ, habitant abitɑ̃, habite abit, habité abite, habiter abite
  habites abit, habitude abityd, habituer abitɥe, hasard azaʁ, hâte at, hausse os, hein ɛ̃, hésite ezit
  hésiter ezite, heure œʁ, heures œʁ, heureuse œʁøz, heureusement œʁøzmɑ̃, heureux œʁø, hier jɛʁ
  histoire istwaʁ, homme ɔm, honte ɔ̃t, hôpital ɔpital, horloge ɔʁlɔʒ, hors ɔʁ, hôte ot, hôtel otɛl
  huit ɥit, huitante ɥitɑ̃t, humeur ymœʁ
  ici isi, idée ide, il il, île il, illisible ilizibl, ils il, immeuble imœbl, important ɛ̃pɔʁtɑ̃
  importe ɛ̃pɔʁt, impossible ɛ̃pɔsibl, impôt ɛ̃po, incendie ɛ̃sɑ̃di, inconvénient ɛ̃kɔ̃venjɑ̃
  incroyable ɛ̃kʁwajabl, inégalité ineɡalite, informations ɛ̃fɔʁmasjɔ̃, injuste ɛ̃ʒyst, innocent inɔsɑ̃
  inondation inɔ̃dasjɔ̃, inquiet ɛ̃kjɛ, inquiète ɛ̃kjɛt, insupportable ɛ̃sypɔʁtabl, intelligence ɛ̃teliʒɑ̃s
  interdire ɛ̃tɛʁdiʁ, interdit ɛ̃tɛʁdi, intéressant ɛ̃teʁɛsɑ̃, intéresse ɛ̃teʁɛs, invité ɛ̃vite
  inviter ɛ̃vite, ira iʁa, irai iʁe, irais iʁɛ, irait iʁɛ
  jalouse ʒaluz, jaloux ʒalu, jamais ʒamɛ, jambe ʒɑ̃b, janvier ʒɑ̃vje, jardin ʒaʁdɛ̃, jaune ʒon, jauni ʒoni
  jaunie ʒoni, jaunir ʒoniʁ, je ʒə, jeter ʒəte, jeudi ʒødi, jeune ʒœn, jeunesse ʒœnɛs, jointe ʒwɛ̃t
  jouait ʒwɛ, joué ʒwe, jouer ʒwe, jouerai ʒuʁe, jour ʒuʁ, journal ʒuʁnal, journaliste ʒuʁnalist
  journée ʒuʁne, jours ʒuʁ, juge ʒyʒ, juillet ʒɥijɛ, juin ʒɥɛ̃, jus ʒy, juste ʒyst, justement ʒystəmɑ̃
  justice ʒystis
  kilo kilo
  la la, là la, là-bas laba, là-dessus ladsy, lac lak, laissé lɛse, laisser lɛse, laissez-moi lesemwa
  lait lɛ, lampe lɑ̃p, langue lɑ̃ɡ, lapin lapɛ̃, laquelle lakɛl, lave lav, lavé lave, laver lave, le lə
  légèrement leʒɛʁmɑ̃, légume leɡym, légumes leɡym, lendemain lɑ̃dmɛ̃, lent lɑ̃, lente lɑ̃t
  lentement lɑ̃tmɑ̃, lequel ləkɛl, les le, lesquelles lekɛl, lesquels lekɛl, lettre lɛtʁ, leur lœʁ
  leurs lœʁ, levé ləve, lève lɛv, levée ləve, lever ləve, liberté libɛʁte, librairie libʁɛʁi, libre libʁ
  lieu ljø, ligne liɲ, limite limit, lire liʁ, lis li, lisais lizɛ, lisant lizɑ̃, lises liz, lisible lizibl
  lit li, livre livʁ, livres livʁ, locataire lɔkatɛʁ, location lɔkasjɔ̃, logiciel lɔʒisjɛl, logique lɔʒik
  loi lwa, loin lwɛ̃, long lɔ̃, longtemps lɔ̃tɑ̃, louche luʃ, louer lwe, lourd luʁ, loyer lwaje, lu ly
  lue ly, lui lɥi, lumière lymjɛʁ, lundi lœ̃di, lunettes lynɛt, lutter lyte, lycée lise
  ma ma, machine maʃin, madame madam, magasiner maɡazine, magazine maɡazin, mai mɛ, mail mɛl, main mɛ̃
  mains mɛ̃, maintenant mɛ̃tnɑ̃, mais mɛ, maison mɛzɔ̃, majorité maʒɔʁite, mal mal, malade malad
  maladie maladi, malgré malɡʁe, malin malɛ̃, maman mamɑ̃, mamie mami, mange mɑ̃ʒ, mangé mɑ̃ʒe
  mangeait mɑ̃ʒɛ, mangeant mɑ̃ʒɑ̃, mangent mɑ̃ʒ, mangeons mɑ̃ʒɔ̃, manger mɑ̃ʒe, mangera mɑ̃ʒəʁa
  manifestation manifɛstasjɔ̃, manquait mɑ̃kɛ, manque mɑ̃k, manquer mɑ̃ke, manques mɑ̃k, manteau mɑ̃to
  marchaient maʁʃɛ, marche maʁʃ, marché maʁʃe, marcher maʁʃe, mardi maʁdi, mari maʁi, mariage maʁjaʒ
  marie maʁi, marié maʁje, marier maʁje, marre maʁ, marrer maʁe, mars maʁs, match matʃ, matin matɛ̃
  mauvais movɛ, me mə, mec mɛk, mécontent mekɔ̃tɑ̃, médecin medsɛ̃, médecine medsin, médicament medikamɑ̃
  meilleur mɛjœʁ, meilleure mɛjœʁ, même mɛm, menti mɑ̃ti, mentir mɑ̃tiʁ, mer mɛʁ, merci mɛʁsi
  mercredi mɛʁkʁədi, mère mɛʁ, mes me, message mɛsaʒ, mesure məzyʁ, météo meteo, métier metje, mettre mɛtʁ
  meuble mœbl, meublé mœble, meuf mœf, midi midi, mien mjɛ̃, mienne mjɛn, mieux mjø, milieu miljø, mille mil
  million miljɔ̃, minuit minɥi, minute minyt, minutes minyt, miroir miʁwaʁ, mis mi, mise miz, mises miz
  mit mi, moi mwa, moine mwan, moins mwɛ̃, mois mwa, moitié mwatje, moment mɔmɑ̃, mon mɔ̃, monde mɔ̃d
  monnaie mɔnɛ, monsieur məsjø, montagne mɔ̃taɲ, montent mɔ̃t, monter mɔ̃te, montre mɔ̃tʁ, montrer mɔ̃tʁe
  moquer mɔke, morceau mɔʁso, mort mɔʁ, morte mɔʁt, mot mo, mouillé muje, mourut muʁy, moyen mwajɛ̃
  moyenne mwajɛn, mûr myʁ, mûre myʁ, musée myze, musique myzik
  nager naʒe, naissance nɛsɑ̃s, naître nɛtʁ, naquit naki, nation nasjɔ̃, nature natyʁ, navré navʁe, ne nə
  né ne, néanmoins neɑ̃mwɛ̃, née ne, neige nɛʒ, neigé nɛʒe, neiger nɛʒe, nerveux nɛʁvø, nettoyage nɛtwajaʒ
  nettoyer nɛtwaje, neuf nœf, ni ni, nid ni, noir nwaʁ, noire nwaʁ, noirs nwaʁ, noix nwa, nom nɔ̃, non nɔ̃
  nonante nɔnɑ̃t, normal nɔʁmal, nos no, note nɔt, noté nɔte, noter nɔte, notre nɔtʁ, nôtre notʁ, nous nu
  nouveau nuvo, nouvel nuvɛl, nouvelle nuvɛl, nouvelles nuvɛl, novembre nɔvɑ̃bʁ, nuage nɥaʒ, nuages nɥaʒ
  nuance nɥɑ̃s, nuit nɥi, nulle nyl, numéro nymeʁo
  obligé ɔbliʒe, octobre ɔktɔbʁ, œil œj, œuf œf, œuvre œvʁ, offert ɔfɛʁ, offrir ɔfʁiʁ, oiseau wazo, on ɔ̃
  oncle ɔ̃kl, onze ɔ̃z, or ɔʁ, orage ɔʁaʒ, ordinateur ɔʁdinatœʁ, ordonnance ɔʁdɔnɑ̃s
  organisation ɔʁɡanizasjɔ̃, organiser ɔʁɡanize, original ɔʁiʒinal, ose oz, oser oze, ou u, où u, ouais wɛ
  oublié ublije, oublier ublije, ouf uf, oui wi, ours uʁs, outre utʁ, ouvert uvɛʁ, ouverte uvɛʁt
  ouvrage uvʁaʒ, ouvre uvʁ, ouvrir uvʁiʁ, ouvrit uvʁi
  page paʒ, paies pɛ, pain pɛ̃, pâle pal, panne pan, panneau pano, pantalon pɑ̃talɔ̃, par paʁ, paraît paʁɛ
  parapluie paʁaplɥi, parce paʁs, pardon paʁdɔ̃, pardonner paʁdɔne, parents paʁɑ̃, parfait paʁfɛ
  parfaite paʁfɛt, parfois paʁfwa, paris paʁi, parking paʁkiŋ, parla paʁla, parlant paʁlɑ̃, parle paʁl
  parlé paʁle, parlent paʁl, parler paʁle, parlera paʁləʁa, parlerai paʁləʁe, parleras paʁləʁa
  parlèrent paʁlɛʁ, parlerez paʁləʁe, parlerons paʁləʁɔ̃, parleront paʁləʁɔ̃, parles paʁl, parlez paʁle
  parlions paʁljɔ̃, parlons paʁlɔ̃, parmi paʁmi, parole paʁɔl, pars paʁ, part paʁ, parte paʁt, partes paʁt
  parti paʁti, partie paʁti, partions paʁtjɔ̃, partir paʁtiʁ, partirais paʁtiʁɛ, partout paʁtu, pas pa
  passait pasɛ, passe pas, passé pase, passeport paspɔʁ, passer pase, passionnant pasjɔnɑ̃
  patrimoine patʁimwan, patron patʁɔ̃, patronne patʁɔn, pauvre povʁ, pauvreté povʁəte, payé peje, payer peje
  peau po, peindre pɛ̃dʁ, peine pɛn, pendant pɑ̃dɑ̃, pensais pɑ̃sɛ, pense pɑ̃s, penser pɑ̃se, perdre pɛʁdʁ
  perdu pɛʁdy, père pɛʁ, permets pɛʁmɛ, permettre pɛʁmɛtʁ, permis pɛʁmi, personnage pɛʁsɔnaʒ
  personne pɛʁsɔn, pèse pɛz, peser pəze, petit pəti, petite pətit, petits pəti, peu pø, peur pœʁ, peut pø
  peut-être pøtɛtʁ, peuvent pœv, peux pø, pharmacie faʁmasi, photo fɔto, piano pjano, pièce pjɛs, pied pje
  pieds pje, piger piʒe, pire piʁ, pis pi, place plas, plage plaʒ, plaignent plɛɲ, plaindre plɛ̃dʁ
  plainte plɛ̃t, plaire plɛʁ, plaisir pleziʁ, plaît plɛ, planète planɛt, planté plɑ̃te, planter plɑ̃te
  plat pla, plate plat, plein plɛ̃, pleine plɛn, pleut plø, pleuvait pløvɛ, pleuve plœv, pleuvoir pløvwaʁ
  pleuvra pløvʁa, pleuvrait pløvʁɛ, plié plije, pliée plije, plier plije, plongé plɔ̃ʒe, plongée plɔ̃ʒe
  plu ply, pluie plɥi, plupart plypaʁ, plus ply, plusieurs plyzjœʁ, plutôt plyto, poche pɔʃ, point pwɛ̃
  poisson pwasɔ̃, poli pɔli, police pɔlis, polie pɔli, polluer pɔlɥe, pollution pɔlysjɔ̃, pomme pɔm
  pommes pɔm, pommier pɔmje, pont pɔ̃, portable pɔʁtabl, porte pɔʁt, porter pɔʁte, posé poze, poser poze
  possible pɔsibl, pote pɔt, poulet pulɛ, pour puʁ, pourquoi puʁkwa, pourrais puʁɛ, pourrait puʁɛ
  pourriez puʁje, pourtant puʁtɑ̃, pourvu puʁvy, pouvez puve, pouvoir puvwaʁ, pouvons puvɔ̃, préfère pʁefɛʁ
  préférer pʁefeʁe, préfères pʁefɛʁ, premier pʁəmje, première pʁəmjɛʁ, prend pʁɑ̃, prendre pʁɑ̃dʁ
  prends pʁɑ̃, preniez pʁənje, prenne pʁɛn, prennent pʁɛn, prennes pʁɛn, prenons pʁənɔ̃, préparer pʁepaʁe
  prépariez pʁepaʁje, près pʁɛ, presque pʁɛsk, prêt pʁɛ, prête pʁɛt, prêter pʁɛte, prétexte pʁetɛkst
  prêts pʁɛ, preuve pʁœv, prévenir pʁevniʁ, prier pʁije, principe pʁɛ̃sip, pris pʁi, prise pʁiz
  prison pʁizɔ̃, prit pʁi, privée pʁive, prix pʁi, probable pʁɔbabl, probablement pʁɔbabləmɑ̃
  problème pʁɔblɛm, procès pʁɔsɛ, prochaine pʁɔʃɛn, professeur pʁɔfesœʁ, promet pʁɔmɛ, promettre pʁɔmɛtʁ
  promis pʁɔmi, promit pʁɔmi, propos pʁɔpo, proposer pʁɔpoze, propre pʁɔpʁ, propriétaire pʁɔpʁijetɛʁ
  protéger pʁɔteʒe, prouver pʁuve, provoquer pʁɔvɔke, pu py, public pyblik, publier pyblije, puis pɥi
  puisque pɥiskə, puisse pɥis, puisses pɥis, put py
  quai kɛ, qualité kalite, quand kɑ̃, quant kɑ̃, quarante kaʁɑ̃t, quart kaʁ, quatorze katɔʁz, quatre katʁ
  quatre-vingts katʁəvɛ̃, que kə, quel kɛl, quelle kɛl, quelles kɛl, quelque kɛlk, quelquefois kɛlkəfwa
  quelques kɛlk, quels kɛl, question kɛstjɔ̃, qui ki, quinze kɛ̃z, quittait kitɛ, quitter kite, quittez kite
  quoi kwa, quoique kwak
  raconter ʁakɔ̃te, radio ʁadjo, raison ʁɛzɔ̃, raisonnable ʁɛzɔnabl, ranger ʁɑ̃ʒe, rapide ʁapid
  rappeler ʁaple, rappelle ʁapɛl, rappellerai ʁapɛləʁe, rapport ʁapɔʁ, rarement ʁaʁmɑ̃, raté ʁate
  rater ʁate, réalisateur ʁealizatœʁ, réalité ʁealite, recevoir ʁəsəvwaʁ, réchauffement ʁeʃofmɑ̃
  réchauffer ʁeʃofe, recherche ʁəʃɛʁʃ, reconnaissant ʁəkɔnɛsɑ̃, reconnaître ʁəkɔnɛtʁ, reconnu ʁəkɔny
  reconnue ʁəkɔny, reçu ʁəsy, recycler ʁəsikle, réduire ʁedɥiʁ, réduisions ʁedɥizjɔ̃, refaire ʁəfɛʁ
  refuser ʁəfyze, regarda ʁəɡaʁda, regardant ʁəɡaʁdɑ̃, regarde ʁəɡaʁd, regardé ʁəɡaʁde, regarder ʁəɡaʁde
  regretter ʁəɡʁɛte, reine ʁɛn, relire ʁəliʁ, relit ʁəli, relou ʁəlu, relu ʁəly, remboursé ʁɑ̃buʁse
  rembourser ʁɑ̃buʁse, remercier ʁəmɛʁsje, remettre ʁəmɛtʁ, rencontré ʁɑ̃kɔ̃tʁe, rencontrer ʁɑ̃kɔ̃tʁe
  rencontrés ʁɑ̃kɔ̃tʁe, rend ʁɑ̃, rendez-vous ʁɑ̃devu, rendre ʁɑ̃dʁ, rendu ʁɑ̃dy, renouvelable ʁənuvlabl
  rentrant ʁɑ̃tʁɑ̃, rentre ʁɑ̃tʁ, rentré ʁɑ̃tʁe, rentrée ʁɑ̃tʁe, rentrer ʁɑ̃tʁe, réparé ʁepaʁe
  réparer ʁepaʁe, répéter ʁepete, répond ʁepɔ̃, répondit ʁepɔ̃di, répondre ʁepɔ̃dʁ, répondu ʁepɔ̃dy
  réponse ʁepɔ̃s, reposé ʁəpoze, reposer ʁəpoze, reprendre ʁəpʁɑ̃dʁ, réseau ʁezo, réseaux ʁezo
  réserver ʁezɛʁve, responsable ʁɛspɔ̃sabl, restaurant ʁɛstɔʁɑ̃, reste ʁɛst, resté ʁɛste, restée ʁɛste
  rester ʁɛste, resterait ʁɛstəʁɛ, résultat ʁezylta, résumé ʁezyme, résumer ʁezyme, retard ʁətaʁ
  retour ʁətuʁ, retourné ʁətuʁne, retraite ʁətʁɛt, retrouve ʁətʁuv, retrouver ʁətʁuve, réunion ʁeynjɔ̃
  réunir ʁeyniʁ, réunis ʁeyni, réussi ʁeysi, réussir ʁeysiʁ, revanche ʁəvɑ̃ʃ, rêve ʁɛv, réveille ʁevɛj
  réveillé ʁevɛje, réveiller ʁevɛje, revenir ʁəvniʁ, revenons ʁəvnɔ̃, revenu ʁəvəny, revoir ʁəvwaʁ
  rhume ʁym, ri ʁi, riche ʁiʃ, rien ʁjɛ̃, rire ʁiʁ, rit ʁi, rivière ʁivjɛʁ, robe ʁɔb, roi ʁwa, rôle ʁol
  roman ʁɔmɑ̃, rose ʁoz, roue ʁu, rouge ʁuʒ, rougir ʁuʒiʁ, rue ʁy
  sa sa, sac sak, sachant saʃɑ̃, sache saʃ, saches saʃ, sage saʒ, sais sɛ, saisir seziʁ, sait sɛ
  salade salad, salaire salɛʁ, sale sal, salle sal, salon salɔ̃, salut saly, salutation salytasjɔ̃
  samedi samdi, sans sɑ̃, santé sɑ̃te, satisfait satisfɛ, sauf sof, savais savɛ, savait savɛ, savez save
  savoir savwaʁ, scénario senaʁjo, scène sɛn, science sjɑ̃s, se sə, sécheresse sɛʃʁɛs, secret səkʁɛ
  sécurité sekyʁite, sein sɛ̃, seize sɛz, sel sɛl, selle sɛl, selon səlɔ̃, semaine səmɛn, semaines səmɛn
  semble sɑ̃bl, sembler sɑ̃ble, sens sɑ̃, sensible sɑ̃sibl, sentir sɑ̃tiʁ, séparé sepaʁe, séparer sepaʁe
  sept sɛt, septante sɛptɑ̃t, septembre sɛptɑ̃bʁ, sera səʁa, serai səʁe, serais səʁɛ, serait səʁɛ
  seras səʁa, série seʁi, serrer sɛʁe, ses se, seul sœl, seule sœl, seulement sœlmɑ̃, sévère sevɛʁ, si si
  sien sjɛ̃, simple sɛ̃pl, sinon sinɔ̃, site sit, six sis, sociaux sɔsjo, société sɔsjete, sœur sœʁ
  soient swa, soif swaf, soigner swaɲe, soin swɛ̃, soir swaʁ, soirée swaʁe, sois swa, soit swa
  soixante swasɑ̃t, soixante-dix swasɑ̃tdis, soldat sɔlda, soleil sɔlɛj, solide sɔlid, solution sɔlysjɔ̃
  sommes sɔm, son sɔ̃, sondage sɔ̃daʒ, sonner sɔne, sont sɔ̃, sorte sɔʁt, sorti sɔʁti, sortie sɔʁti
  sortir sɔʁtiʁ, sortira sɔʁtiʁa, sortirent sɔʁtiʁ, sortis sɔʁti, sortit sɔʁti, souci susi, soudain sudɛ̃
  souhaits swɛ, souligner suliɲe, soupe sup, souper supe, soupiré supiʁe, soupirer supiʁe, souri suʁi
  sourire suʁiʁ, souris suʁi, sous su, soutenir sutniʁ, soutient sutjɛ̃, souvenir suvniʁ, souvent suvɑ̃
  souviens suvjɛ̃, soyez swaje, soyons swajɔ̃, stable stabl, su sy, succès syksɛ, sucre sykʁ, suffit syfi
  suis sɥi, suite sɥit, suivant sɥivɑ̃, suivante sɥivɑ̃t, sujet syʒɛ, super sypɛʁ, supporter sypɔʁte
  supposer sypoze, sur syʁ, sûr syʁ, sûrement syʁmɑ̃, surpris syʁpʁi, surprise syʁpʁiz, surtout syʁtu
  sympa sɛ̃pa
  ta ta, table tabl, tableau tablo, taire tɛʁ, tandis tɑ̃di, tant tɑ̃, tante tɑ̃t, tard taʁ, te tə
  télécharger teleʃaʁʒe, téléphone telefɔn, téléphoné telefɔne, téléphoner telefɔne, tellement tɛlmɑ̃
  témoin temwɛ̃, temps tɑ̃, tendance tɑ̃dɑ̃s, tenir təniʁ, termes tɛʁm, terrasse tɛʁas, terrible tɛʁibl
  tes te, tête tɛt, teuf tœf, texte tɛkst, texto tɛksto, thé te, tien tjɛ̃, tienne tjɛn, tiens tjɛ̃
  tiens-moi tjɛ̃mwa, tiers tjɛʁ, timide timid, tiroir tiʁwaʁ, toi twa, toilettes twalɛt, tomate tɔmat
  tombe tɔ̃b, tombé tɔ̃be, tomber tɔ̃be, ton tɔ̃, tort tɔʁ, tôt to, touché tuʃe, toucher tuʃe
  toujours tuʒuʁ, tour tuʁ, tourner tuʁne, tous tu, tousse tus, tousser tuse, tout tu, toute tut
  toutefois tutfwa, toutes tut, train tʁɛ̃, traitement tʁɛtmɑ̃, tranquillement tʁɑ̃kilmɑ̃, travail tʁavaj
  travaille tʁavaj, travaillé tʁavaje, travailler tʁavaje, travers tʁavɛʁ, treize tʁɛz, trente tʁɑ̃t
  très tʁɛ, triangle tʁijɑ̃ɡl, trier tʁije, triste tʁist, tristesse tʁistɛs, trois tʁwa, troisième tʁwazjɛm
  trop tʁo, trottoir tʁɔtwaʁ, trouva tʁuva, trouve tʁuv, trouvé tʁuve, trouver tʁuve, trouverait tʁuvəʁɛ
  truc tʁyk, tu ty, tué tɥe, tuer tɥe, tutoyer tytwaje
  un œ̃, une yn, université ynivɛʁsite, urgent yʁʒɑ̃
  va va, vacances vakɑ̃s, vaccin vaksɛ̃, vais vɛ, vaisselle vɛsɛl, valise valiz, valoir valwaʁ, vas va
  vaut vo, vécu veky, vécurent vekyʁ, véhicule veikyl, veille vɛj, vélo velo, venais vənɛ, vend vɑ̃
  vendent vɑ̃d, vendeur vɑ̃dœʁ, vendre vɑ̃dʁ, vendredi vɑ̃dʁədi, vendu vɑ̃dy, vénère venɛʁ, venez vəne
  venions vənjɔ̃, venir vəniʁ, venons vənɔ̃, vent vɑ̃, ventre vɑ̃tʁ, venu vəny, vérité veʁite, verlan vɛʁlɑ̃
  verra vɛʁa, verre vɛʁ, vers vɛʁ, vert vɛʁ, verte vɛʁt, veuillez vœje, veulent vœl, veut vø, veux vø
  viande vjɑ̃d, vide vid, vie vi, vieil vjɛj, vieille vjɛj, viendrai vjɛ̃dʁe, viendrais vjɛ̃dʁɛ
  viendrait vjɛ̃dʁɛ, viendras vjɛ̃dʁa, vienne vjɛn, viennent vjɛn, viennes vjɛn, viens vjɛ̃, vient vjɛ̃
  vieux vjø, village vilaʒ, ville vil, vin vɛ̃, vingt vɛ̃, vint vɛ̃, vis vi, viser vize, visité vizite
  visiter vizite, vit vi, vite vit, vivait vivɛ, vivra vivʁa, vivre vivʁ, voilà vwala, voir vwaʁ, vois vwa
  voisin vwazɛ̃, voisine vwazin, voit vwa, voiture vwatyʁ, voix vwa, vol vɔl, volé vɔle, voler vɔle
  voleur vɔlœʁ, volontiers vɔlɔ̃tje, vont vɔ̃, vos vo, voté vɔte, voter vɔte, votre vɔtʁ, vôtre votʁ
  voudraient vudʁɛ, voudrais vudʁɛ, voudrait vudʁɛ, voudriez vudʁije, voudrions vudʁijɔ̃, voulais vulɛ
  voulait vulɛ, voulez vule, vouloir vulwaʁ, voulons vulɔ̃, voulu vuly, voulurent vulyʁ, voulut vuly
  vous vu, voyage vwajaʒ, voyager vwajaʒe, vrai vʁɛ, vraiment vʁɛmɑ̃, vu vy, vue vy, vues vy, vus vy
  week-end wikɛnd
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
  de temps en temps = də tɑ̃zɑ̃ tɑ̃, de plus = də plys, à plus = a plys, d’autant plus que = dotɑ̃ plys kə
  plus ou moins = plyzu mwɛ̃, plus que je = plys kə ʒə, à tous = a tus, mais aussi = mɛzosi
  après avoir = apʁɛzavwaʁ, après être = apʁɛzɛtʁ, c’est un fait = sɛtœ̃ fɛ, qui est-ce qui = ki ɛs ki
  dix minutes = di minyt, dix pour cent = di puʁ sɑ̃, un chef-d’œuvre = œ̃ ʃɛdœvʁ
  tout de suite = tutsɥit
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
