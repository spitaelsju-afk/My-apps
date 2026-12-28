"use strict";
// niveau : 1=A1 2=A2 3=B1 4=B2. Lignes : mot|français|exemple|traduction
const RAW={ru:{
1:`здра́вствуйте|bonjour (formel)|Здравствуйте, как вас зовут?|Bonjour, comment vous appelez-vous ?
спаси́бо|merci|Большое спасибо за помощь.|Merci beaucoup pour l'aide.
пожа́луйста|s'il vous plaît, de rien|Один кофе, пожалуйста.|Un café, s'il vous plaît.
вода́|l'eau|Можно стакан воды?|Puis-je avoir un verre d'eau ?
хлеб|le pain|Я покупаю хлеб каждый день.|J'achète du pain chaque jour.
дом|la maison|Наш дом старый.|Notre maison est vieille.
рабо́та|le travail|Моя работа интересная.|Mon travail est intéressant.
друг|l'ami|Это мой друг Антон.|C'est mon ami Anton.
говори́ть|parler|Я немного говорю по-русски.|Je parle un peu russe.
жить|habiter, vivre|Я живу в Бельгии.|J'habite en Belgique.
знать|savoir, connaître|Я не знаю этого человека.|Je ne connais pas cette personne.
хоте́ть|vouloir|Я хочу есть.|J'ai faim.
большо́й|grand|Москва очень большой город.|Moscou est une très grande ville.
хорошо́|bien|Всё хорошо, не волнуйся.|Tout va bien, ne t'inquiète pas.
сего́дня|aujourd'hui|Сегодня очень холодно.|Il fait très froid aujourd'hui.
где|où (sans mouvement)|Где находится вокзал?|Où se trouve la gare ?`,
1.5:`за́втра|demain|Завтра я иду к врачу.|Demain je vais chez le médecin.
вре́мя|le temps, l'heure|У меня нет времени.|Je n'ai pas le temps.
магази́н|le magasin|Магазин открыт до десяти.|Le magasin est ouvert jusqu'à dix heures.
у́лица|la rue|Дети играют на улице.|Les enfants jouent dehors.
де́ньги|l'argent|У тебя есть деньги?|Tu as de l'argent ?
чита́ть|lire|Вечером я читаю книгу.|Le soir, je lis un livre.
понима́ть|comprendre|Я вас не понимаю.|Je ne vous comprends pas.
рабо́тать|travailler|Она работает в больнице.|Elle travaille à l'hôpital.
купи́ть|acheter (une fois)|Мне нужно купить билет.|Je dois acheter un billet.
сестра́|la sœur|Моя сестра живёт в Риге.|Ma sœur habite à Riga.
но́вый|nouveau|У него новая машина.|Il a une nouvelle voiture.
пло́хо|mal|Я плохо спал.|J'ai mal dormi.
всегда́|toujours|Он всегда опаздывает.|Il est toujours en retard.
почему́|pourquoi|Почему ты молчишь?|Pourquoi te tais-tu ?
биле́т|le billet|Сколько стоит билет?|Combien coûte le billet ?
уста́л|(je suis) fatigué, masc.|Я очень устал сегодня.|Je suis très fatigué aujourd'hui.`,
2:`пого́да|le temps qu'il fait|Какая сегодня погода?|Quel temps fait-il aujourd'hui ?
по́езд|le train|Поезд отправляется в девять.|Le train part à neuf heures.
самолёт|l'avion|Самолёт уже приземлился.|L'avion a déjà atterri.
ко́мната|la pièce, la chambre|В комнате стоит стол.|Il y a une table dans la pièce.
неде́ля|la semaine|Я приеду через неделю.|J'arriverai dans une semaine.
здоро́вье|la santé|Спорт полезен для здоровья.|Le sport est bon pour la santé.
помога́ть|aider|Она помогает маме готовить.|Elle aide sa mère à cuisiner.
ждать|attendre|Я жду тебя у входа.|Je t'attends à l'entrée.
забы́ть|oublier|Я забыл ключи дома.|J'ai oublié les clés à la maison.
встреча́ться|se retrouver, sortir avec|Мы встречаемся каждую пятницу.|Nous nous retrouvons chaque vendredi.
лёгкий|facile, léger|Это лёгкий вопрос.|C'est une question facile.
тру́дный|difficile|Экзамен был очень трудный.|L'examen était très difficile.
дешёвый|bon marché|Это самый дешёвый билет.|C'est le billet le moins cher.
обы́чно|d'habitude|Обычно я встаю рано.|D'habitude je me lève tôt.
иногда́|parfois|Иногда мы ходим в кино.|Parfois nous allons au cinéma.
ря́дом|à côté|Аптека совсем рядом.|La pharmacie est juste à côté.`,
2.5:`путеше́ствие|le voyage|Путешествие было долгим.|Le voyage a été long.
сосе́д|le voisin|Мой сосед играет на гитаре.|Mon voisin joue de la guitare.
о́тпуск|les congés|Летом у меня отпуск.|En été, je suis en congé.
язы́к|la langue|Русский язык очень красивый.|La langue russe est très belle.
оши́бка|l'erreur|В тексте есть ошибка.|Il y a une erreur dans le texte.
объясня́ть|expliquer|Учитель хорошо объясняет.|Le professeur explique bien.
реши́ть|décider, résoudre|Мы решили остаться дома.|Nous avons décidé de rester à la maison.
боле́ть|être malade, avoir mal|У меня болит голова.|J'ai mal à la tête.
нра́виться|plaire|Мне нравится этот город.|Cette ville me plaît.
боя́ться|avoir peur|Она боится собак.|Elle a peur des chiens.
гото́вый|prêt|Ужин уже готов.|Le dîner est déjà prêt.
за́нят|occupé|Извини, я сейчас занят.|Désolé, je suis occupé en ce moment.
ско́ро|bientôt|Скоро будет весна.|Ce sera bientôt le printemps.
вме́сте|ensemble|Давай пойдём вместе.|Allons-y ensemble.
уже́|déjà|Он уже ушёл домой.|Il est déjà rentré chez lui.
поэ́тому|c'est pourquoi|Шёл дождь, поэтому мы остались.|Il pleuvait, c'est pourquoi nous sommes restés.`,
3:`о́пыт|l'expérience|У неё большой опыт работы.|Elle a une grande expérience professionnelle.
возмо́жность|la possibilité, l'occasion|Это отличная возможность.|C'est une excellente occasion.
мне́ние|l'opinion|Я хочу узнать твоё мнение.|Je veux connaître ton opinion.
цель|le but|Моя цель свободно говорить.|Mon but est de parler couramment.
окружа́ющая среда́|l'environnement|Надо защищать окружающую среду.|Il faut protéger l'environnement.
здоро́ваться|saluer|Он всегда здоровается с соседями.|Il salue toujours ses voisins.
привы́кнуть|s'habituer|Я быстро привык к холоду.|Je me suis vite habitué au froid.
обсужда́ть|discuter de|Мы обсуждаем новый проект.|Nous discutons du nouveau projet.
сове́товать|conseiller|Врач советует больше спать.|Le médecin conseille de dormir plus.
наде́яться|espérer|Я надеюсь на лучшее.|J'espère que ça ira mieux.
договори́ться|se mettre d'accord|Мы договорились о встрече.|Nous avons convenu d'un rendez-vous.
сло́жный|complexe|Это довольно сложная задача.|C'est un problème assez complexe.
изве́стный|connu, célèbre|Он известный учёный.|C'est un scientifique célèbre.
наприме́р|par exemple|Я люблю фрукты, например яблоки.|J'aime les fruits, par exemple les pommes.
да́же|même|Даже дети это знают.|Même les enfants le savent.
чтобы|pour que, afin de|Я учусь, чтобы найти работу.|J'étudie pour trouver un travail.`,
3.5:`о́бщество|la société|Общество быстро меняется.|La société change rapidement.
разви́тие|le développement|Развитие техники нельзя остановить.|On ne peut pas arrêter le progrès technique.
иссле́дование|la recherche, l'étude|Исследование длилось три года.|L'étude a duré trois ans.
усло́вие|la condition|Какие у вас условия?|Quelles sont vos conditions ?
двига́тель|le moteur|Двигатель самолёта работает нормально.|Le moteur de l'avion fonctionne normalement.
крыло́|l'aile|Инженер проверяет левое крыло.|L'ingénieur vérifie l'aile gauche.
предложи́ть|proposer|Он предложил интересную идею.|Il a proposé une idée intéressante.
дости́гнуть|atteindre (un but)|Она достигла своей цели.|Elle a atteint son but.
сомнева́ться|douter|Я сомневаюсь в его словах.|Je doute de ses paroles.
влия́ть|influencer|Погода влияет на настроение.|Le temps influence l'humeur.
уве́ренный|sûr, confiant|Я уверен в этом решении.|Je suis sûr de cette décision.
необходи́мый|indispensable|Вода необходима для жизни.|L'eau est indispensable à la vie.
несмотря́ на|malgré|Несмотря на дождь, мы гуляли.|Malgré la pluie, nous nous sommes promenés.
одна́ко|cependant|План хороший, однако дорогой.|Le plan est bon, cependant il est cher.
постепе́нно|peu à peu|Постепенно всё наладилось.|Peu à peu, tout s'est arrangé.
впро́чем|d'ailleurs, du reste|Впрочем, это не так важно.|Du reste, ce n'est pas si important.`,
4:`после́дствие|la conséquence|Последствия оказались серьёзными.|Les conséquences se sont révélées graves.
преиму́щество|l'avantage|У этого метода есть преимущество.|Cette méthode a un avantage.
недоста́ток|le défaut, le manque|Главный недостаток проекта цена.|Le principal défaut du projet est le prix.
подхо́д|l'approche|Нам нужен другой подход.|Il nous faut une autre approche.
обраща́ть внима́ние|prêter attention|Обращайте внимание на детали.|Prêtez attention aux détails.
утвержда́ть|affirmer|Автор утверждает обратное.|L'auteur affirme le contraire.
предпочита́ть|préférer|Я предпочитаю работать утром.|Je préfère travailler le matin.
спосо́бствовать|favoriser, contribuer à|Чтение способствует развитию памяти.|La lecture favorise le développement de la mémoire.
избежа́ть|éviter|Нам удалось избежать ошибки.|Nous avons réussi à éviter l'erreur.
учи́тывать|tenir compte de|Надо учитывать все факторы.|Il faut tenir compte de tous les facteurs.
противоречи́вый|contradictoire|Мы получили противоречивые данные.|Nous avons reçu des données contradictoires.
значи́тельный|considérable|Это значительный шаг вперёд.|C'est un pas en avant considérable.
сле́довательно|par conséquent|Следовательно, расчёт неверен.|Par conséquent, le calcul est faux.
зато́|en revanche|Дорого, зато надёжно.|C'est cher, mais en revanche fiable.
вряд ли|il est peu probable que|Он вряд ли придёт сегодня.|Il est peu probable qu'il vienne aujourd'hui.
в це́лом|dans l'ensemble|В целом я согласен с вами.|Dans l'ensemble, je suis d'accord avec vous.`},
sv:{
1:`hej|salut, bonjour|Hej, vad heter du?|Salut, comment t'appelles-tu ?
tack|merci|Tack så mycket för hjälpen.|Merci beaucoup pour l'aide.
ja|oui|Ja, jag kommer från Belgien.|Oui, je viens de Belgique.
inte|ne... pas|Jag förstår inte.|Je ne comprends pas.
en man|un homme|Mannen dricker kaffe.|L'homme boit du café.
en kvinna|une femme|Kvinnan läser en bok.|La femme lit un livre.
ett barn|un enfant|Barnet äter ett äpple.|L'enfant mange une pomme.
ett hus|une maison|Huset är rött.|La maison est rouge.
vatten|l'eau|Kan jag få ett glas vatten?|Puis-je avoir un verre d'eau ?
att vara|être|Jag är student.|Je suis étudiant.
att ha|avoir|Vi har en katt.|Nous avons un chat.
att heta|s'appeler|Jag heter Erik.|Je m'appelle Erik.
att äta|manger|Vi äter middag klockan sex.|Nous dînons à six heures.
stor|grand|Stockholm är en stor stad.|Stockholm est une grande ville.
bra|bien, bon|Det är mycket bra.|C'est très bien.
var|où|Var ligger stationen?|Où se trouve la gare ?`,
1.5:`i dag|aujourd'hui|I dag är det kallt.|Aujourd'hui il fait froid.
i morgon|demain|Vi ses i morgon.|On se voit demain.
en dag|un jour|Jag arbetar hela dagen.|Je travaille toute la journée.
en vän|un ami|Min vän bor i Malmö.|Mon ami habite à Malmö.
ett arbete|un travail|Hon söker ett nytt arbete.|Elle cherche un nouveau travail.
mat|la nourriture|Maten är god.|La nourriture est bonne.
ett bröd|un pain|Jag köper bröd på morgonen.|J'achète du pain le matin.
att bo|habiter|Var bor du?|Où habites-tu ?
att tala|parler|Talar du engelska?|Parles-tu anglais ?
att dricka|boire|Hon dricker te utan socker.|Elle boit du thé sans sucre.
att gå|marcher, aller à pied|Jag går till skolan.|Je vais à l'école à pied.
att köpa|acheter|Jag vill köpa en biljett.|Je veux acheter un billet.
liten|petit|De bor i en liten lägenhet.|Ils habitent dans un petit appartement.
ny|nouveau|Han har en ny cykel.|Il a un nouveau vélo.
mycket|beaucoup, très|Jag arbetar mycket.|Je travaille beaucoup.
varför|pourquoi|Varför skrattar du?|Pourquoi ris-tu ?`,
2:`ett väder|un temps (météo)|Vädret är fint i dag.|Il fait beau aujourd'hui.
ett tåg|un train|Tåget går klockan nio.|Le train part à neuf heures.
ett flygplan|un avion|Flygplanet landar snart.|L'avion atterrit bientôt.
en vecka|une semaine|Jag reser om en vecka.|Je pars dans une semaine.
en affär|un magasin|Affären stänger klockan åtta.|Le magasin ferme à huit heures.
en nyckel|une clé|Jag har glömt min nyckel.|J'ai oublié ma clé.
att hjälpa|aider|Kan du hjälpa mig?|Peux-tu m'aider ?
att vänta|attendre|Vi väntar på bussen.|Nous attendons le bus.
att glömma|oublier|Glöm inte jackan!|N'oublie pas la veste !
att träffa|rencontrer|Jag träffade henne i går.|Je l'ai rencontrée hier.
att tycka om|aimer bien|Jag tycker om att läsa.|J'aime lire.
lätt|facile, léger|Provet var ganska lätt.|L'examen était assez facile.
svår|difficile|Det är en svår fråga.|C'est une question difficile.
billig|bon marché|Biljetten var billig.|Le billet était bon marché.
ofta|souvent|Vi går ofta på bio.|Nous allons souvent au cinéma.
ibland|parfois|Ibland lagar jag mat.|Parfois je cuisine.`,
2.5:`en resa|un voyage|Resan tog fem timmar.|Le voyage a duré cinq heures.
en granne|un voisin|Min granne har en hund.|Mon voisin a un chien.
en semester|des vacances (congés)|Vi har semester i juli.|Nous sommes en congé en juillet.
ett språk|une langue|Hon talar fyra språk.|Elle parle quatre langues.
ett misstag|une erreur|Alla gör misstag.|Tout le monde fait des erreurs.
en fika|une pause-café|Ska vi ta en fika?|On prend un café ?
att förklara|expliquer|Kan du förklara det igen?|Peux-tu l'expliquer encore ?
att bestämma sig|se décider|Jag har bestämt mig.|Je me suis décidé.
att bruka|avoir l'habitude de|Jag brukar vakna tidigt.|J'ai l'habitude de me réveiller tôt.
att behöva|avoir besoin de|Du behöver inte vänta.|Tu n'as pas besoin d'attendre.
att börja|commencer|Mötet börjar klockan tio.|La réunion commence à dix heures.
färdig|prêt, terminé|Middagen är färdig.|Le dîner est prêt.
upptagen|occupé|Tyvärr är jag upptagen.|Malheureusement, je suis occupé.
snart|bientôt|Våren kommer snart.|Le printemps arrive bientôt.
tillsammans|ensemble|Vi åkte dit tillsammans.|Nous y sommes allés ensemble.
eftersom|parce que, puisque|Jag stannar hemma eftersom det regnar.|Je reste à la maison parce qu'il pleut.`,
3:`en erfarenhet|une expérience|Hon har lång erfarenhet.|Elle a une longue expérience.
en möjlighet|une possibilité|Det är en bra möjlighet.|C'est une bonne occasion.
en åsikt|une opinion|Vad är din åsikt?|Quelle est ton opinion ?
ett mål|un but|Mitt mål är att tala flytande.|Mon but est de parler couramment.
en miljö|un environnement|Vi måste skydda miljön.|Nous devons protéger l'environnement.
en utbildning|une formation|Utbildningen tar tre år.|La formation dure trois ans.
att vänja sig|s'habituer|Man vänjer sig vid mörkret.|On s'habitue à l'obscurité.
att diskutera|discuter|Vi diskuterar ett nytt projekt.|Nous discutons d'un nouveau projet.
att föreslå|proposer|Jag föreslår en annan lösning.|Je propose une autre solution.
att hoppas|espérer|Jag hoppas att du mår bra.|J'espère que tu vas bien.
att komma överens|se mettre d'accord|De kom överens till slut.|Ils se sont finalement mis d'accord.
att lyckas|réussir|Hon lyckades med provet.|Elle a réussi l'examen.
känd|connu|Han är en känd forskare.|C'est un chercheur connu.
till exempel|par exemple|Jag gillar frukt, till exempel äpplen.|J'aime les fruits, par exemple les pommes.
fortfarande|encore, toujours|Han bor fortfarande hemma.|Il habite encore chez ses parents.
annars|sinon|Skynda dig, annars missar vi bussen.|Dépêche-toi, sinon nous raterons le bus.`,
3.5:`ett samhälle|une société|Samhället förändras snabbt.|La société change vite.
en utveckling|un développement|Utvecklingen går framåt.|Le développement progresse.
en undersökning|une étude, une enquête|Undersökningen visar något annat.|L'étude montre autre chose.
ett villkor|une condition|Vi accepterar era villkor.|Nous acceptons vos conditions.
en motor|un moteur|Motorn behöver ny olja.|Le moteur a besoin d'huile neuve.
en vinge|une aile|Ingenjören kontrollerar vingen.|L'ingénieur contrôle l'aile.
att påverka|influencer|Vädret påverkar humöret.|Le temps influence l'humeur.
att uppnå|atteindre (un but)|Vi har uppnått målet.|Nous avons atteint le but.
att tvivla|douter|Jag tvivlar på hans ord.|Je doute de ses paroles.
att undvika|éviter|Försök att undvika stress.|Essaie d'éviter le stress.
säker|sûr|Är du säker på det?|En es-tu sûr ?
nödvändig|nécessaire|Det är inte nödvändigt.|Ce n'est pas nécessaire.
trots|malgré|Trots regnet gick vi ut.|Malgré la pluie, nous sommes sortis.
däremot|en revanche|Jag gillar däremot te.|En revanche, j'aime le thé.
så småningom|peu à peu, à la longue|Så småningom blev det bättre.|Avec le temps, ça s'est amélioré.
faktiskt|en fait, vraiment|Det var faktiskt roligt.|C'était vraiment amusant.`,
4:`en konsekvens|une conséquence|Beslutet fick stora konsekvenser.|La décision a eu de grandes conséquences.
en fördel|un avantage|Metoden har flera fördelar.|La méthode a plusieurs avantages.
en nackdel|un inconvénient|Den största nackdelen är priset.|Le plus grand inconvénient est le prix.
ett förhållningssätt|une approche, une attitude|Vi behöver ett nytt förhållningssätt.|Nous avons besoin d'une nouvelle approche.
att påstå|affirmer, prétendre|Författaren påstår motsatsen.|L'auteur affirme le contraire.
att föredra|préférer|Jag föredrar att arbeta på morgonen.|Je préfère travailler le matin.
att bidra|contribuer|Alla kan bidra med något.|Chacun peut contribuer.
att ta hänsyn till|tenir compte de|Vi måste ta hänsyn till vädret.|Nous devons tenir compte du temps.
att ifrågasätta|remettre en question|Forskaren ifrågasätter resultaten.|Le chercheur remet en question les résultats.
att förutsätta|présupposer|Planen förutsätter mer pengar.|Le plan présuppose plus d'argent.
motsägelsefull|contradictoire|Uppgifterna är motsägelsefulla.|Les données sont contradictoires.
betydande|considérable|Det är en betydande skillnad.|C'est une différence considérable.
följaktligen|par conséquent|Följaktligen är beräkningen fel.|Par conséquent, le calcul est faux.
visserligen|certes|Den är visserligen dyr, men pålitlig.|Elle est certes chère, mais fiable.
knappast|à peine, guère|Han kommer knappast i dag.|Il ne viendra sans doute pas aujourd'hui.
på det hela taget|dans l'ensemble|På det hela taget är jag nöjd.|Dans l'ensemble, je suis satisfait.`}};
// Grammaire : [id, niveau, titre, explication, [[phrase, réponse, leurres, traduction, pourquoi]…]]
const GRAM={ru:[
['genre',1,'Le genre des noms',`Le russe a trois genres, visibles à la fin du mot. **Masculin** : consonne ou й (стол, чай). **Féminin** : а, я (книга, земля). **Neutre** : о, е (окно, море). Les noms en ь sont masculins ou féminins : à apprendre avec le mot. Exceptions courantes : папа est masculin, время est neutre.`,[
['Это ___ книга.','моя',['мой','моё'],"C'est mon livre.",'книга finit par а : féminin.'],['Это ___ окно.','моё',['моя','мой'],"C'est ma fenêtre.",'окно finit par о : neutre.'],['Где ___ стол?','твой',['твоя','твоё'],'Où est ta table ?','стол finit par une consonne : masculin.'],['У меня мало ___ времени.','свободного',['свободной','свободный'],"J'ai peu de temps libre.",'время est neutre, ici au génitif.']]],
['present',1.2,'Le présent : deux conjugaisons',`**1re conjugaison** (читать) : читаю, читаешь, читает, читаем, читаете, читают. **2e conjugaison** (говорить) : говорю, говоришь, говорит, говорим, говорите, говорят. Le verbe « être » ne se dit pas au présent : Я студент.`,[
['Мы ___ по-русски.','говорим',['говорят','говорите'],'Nous parlons russe.','мы prend la terminaison -им en 2e conjugaison.'],['Они ___ газету.','читают',['читает','читаем'],'Ils lisent le journal.','они prend -ют en 1re conjugaison.'],['Ты ___ в банке?','работаешь',['работает','работаю'],'Tu travailles à la banque ?','ты prend -ешь.'],['Она ___ в Праге.','живёт',['живу','живут'],'Elle habite à Prague.','она prend -ёт.']]],
['prep',1.6,'Le prépositionnel : le lieu',`Avec **в** (dans) et **на** (sur, à), on utilise le prépositionnel pour dire où l'on est. La plupart des noms prennent **-е** : в городе, на столе. Les noms en -ия, -ие prennent **-ии** : в России. Avec **о** (au sujet de) aussi : о работе.`,[
['Я живу в ___.','России',['Россия','Россию'],"J'habite en Russie.",'Lieu sans mouvement, et -ия donne -ии.'],['Книга лежит на ___.','столе',['стол','стола'],'Le livre est sur la table.','на + lieu fixe : prépositionnel en -е.'],['Мы говорим о ___.','работе',['работу','работа'],'Nous parlons du travail.','о demande le prépositionnel.']]],
['acc',1.8,"L'accusatif : l'objet et la direction",`L'objet direct est à l'accusatif : **-а devient -у**, **-я devient -ю**. Les masculins inanimés et les neutres ne changent pas. Les masculins animés prennent la forme du génitif : я вижу брата. Avec в/на, l'accusatif indique une **destination** : я еду в Москву.`,[
['Я читаю ___.','книгу',['книга','книге'],'Je lis un livre.','Objet direct féminin : -а devient -у.'],['Завтра мы едем в ___.','Москву',['Москве','Москва'],'Demain nous allons à Moscou.','Destination : accusatif.'],['Я вижу ___.','брата',['брат','брату'],'Je vois mon frère.','Masculin animé : accusatif = génitif.'],['Он купил новый ___.','дом',['дома','доме'],'Il a acheté une nouvelle maison.','Masculin inanimé : pas de changement.']]],
['gen',2.1,"Le génitif : absence et possession",`Le génitif marque la possession (дом брата), l'absence (**нет** + génitif) et suit les quantités (много, мало, 5 et plus). Masculin et neutre : **-а/-я**. Féminin : **-ы/-и**. Après 2, 3, 4 : génitif singulier. Après 5 et plus : génitif pluriel.`,[
['У меня нет ___.','машины',['машина','машину'],"Je n'ai pas de voiture.",'нет demande le génitif.'],['Это дом моего ___.','брата',['брат','брату'],"C'est la maison de mon frère.",'Possession : génitif.'],['Здесь пять ___.','столов',['стола','столы'],'Il y a cinq tables ici.','Après 5 : génitif pluriel.'],['Я купил два ___.','билета',['билетов','билеты'],"J'ai acheté deux billets.",'Après 2, 3, 4 : génitif singulier.']]],
['dat',2.3,'Le datif : à qui, et les états',`Le datif désigne le destinataire : masculin et neutre **-у/-ю**, féminin **-е**. Il sert aussi aux états et à l'âge : мне холодно, мне двадцать лет, мне нравится. Prépositions : к (vers), по (le long de, selon).`,[
['Я звоню ___.','сестре',['сестру','сестра'],"J'appelle ma sœur.",'звонить est suivi du datif.'],['___ холодно.','Мне',['Я','Меня'],"J'ai froid.",'Les états se disent au datif.'],['Ему ___ этот фильм.','нравится',['нравлюсь','нравятся'],'Ce film lui plaît.','Le sujet grammatical est « фильм », singulier.'],['Мы идём к ___.','врачу',['врача','врачом'],'Nous allons chez le médecin.','к demande le datif.']]],
['instr',2.5,"L'instrumental : avec quoi, avec qui",`Il indique l'outil (писать ручкой), l'accompagnement avec **с** (с другом) et le métier après быть/стать (я стал инженером). Masculin et neutre : **-ом/-ем**. Féminin : **-ой/-ей**.`,[
['Он пишет ___.','ручкой',['ручку','ручке'],'Il écrit au stylo.',"L'outil est à l'instrumental, sans préposition."],['Я пью чай с ___.','лимоном',['лимон','лимона'],'Je bois du thé au citron.','с (avec) + instrumental.'],['Она хочет стать ___.','инженером',['инженер','инженера'],'Elle veut devenir ingénieure.','стать demande l’instrumental.']]],
['aspect',2.8,"L'aspect : le cœur du verbe russe",`Presque chaque verbe va par paire. **Imperfectif** (читать) : processus, habitude, répétition. **Perfectif** (прочитать) : action unique vue comme achevée, avec un résultat. Le perfectif n'a pas de présent : sa forme conjuguée est un **futur** (я прочитаю). Indices d'imperfectif : каждый день, долго, часто. Indices de perfectif : вдруг, наконец, за час.`,[
['Каждый день я ___ газету.','читаю',['прочитаю','прочитал'],'Chaque jour je lis le journal.','Habitude : imperfectif.'],['Наконец я ___ эту книгу!','прочитал',['читал','читаю'],"J'ai enfin terminé ce livre !",'Résultat atteint : perfectif.'],['Он долго ___ письмо.','писал',['написал','напишет'],'Il a longtemps écrit la lettre.','долго insiste sur la durée : imperfectif.'],['Я ___ тебе завтра, обещаю.','позвоню',['звоню','звонил'],"Je t'appellerai demain, promis.",'Action unique future : perfectif conjugué.'],['Она решила задачу за ___.','час',['часа','часом'],'Elle a résolu le problème en une heure.','за + accusatif : durée pour obtenir le résultat.']]],
['motion',3,'Les verbes de mouvement',`Deux oppositions. À pied : **идти / ходить**. En véhicule : **ехать / ездить**. Le premier de chaque paire décrit un trajet en cours, dans une direction. Le second décrit une habitude ou un aller-retour. Les préfixes précisent : **при-** (arriver), **у-** (partir), **вы-** (sortir), **в-** (entrer), **пере-** (traverser).`,[
['Смотри, автобус ___!','идёт',['ходит','ездит'],'Regarde, le bus arrive !','Trajet en cours, une direction (идти se dit pour un bus).'],['Каждое лето мы ___ на море.','ездим',['едем','идём'],'Chaque été nous allons à la mer.','Habitude, en véhicule.'],['Он уже ___ домой.','ушёл',['пришёл в','шёл'],'Il est déjà parti chez lui.','у- : départ.'],['Гости ___ в семь часов.','пришли',['ушли от','ходили'],'Les invités sont arrivés à sept heures.','при- : arrivée.']]],
['cond',3.2,'Le conditionnel avec бы',`Verbe au **passé + бы** : я бы купил (j'achèterais). Une hypothèse irréelle met бы dans les deux parties : **Если бы** я знал, я **бы** сказал. Le contexte seul distingue présent et passé. Après хотеть, si le sujet change : **чтобы** + passé.`,[
['Если бы у меня было время, я бы ___.','поехал',['поеду','ехать'],"Si j'avais le temps, j'irais.",'бы demande la forme du passé.'],['Я хочу, чтобы ты ___.','пришёл',['придёшь','прийти'],'Je veux que tu viennes.','Sujets différents : чтобы + passé.'],['Если ___ хорошая погода, мы пойдём гулять.','будет',['была бы','есть'],"S'il fait beau, nous irons nous promener.",'Condition réelle : futur dans les deux parties.']]],
['kotor',3.4,'Le relatif который',`который prend le **genre et le nombre** du nom qu'il reprend, mais le **cas** voulu par sa fonction dans la relative : человек, которого я видел (objet), человек, с которым я говорил (après с).`,[
['Человек, ___ я видел, врач.','которого',['который','которому'],"L'homme que j'ai vu est médecin.",'Objet animé de видел : accusatif = génitif.'],['Девушка, с ___ я работаю, из Киева.','которой',['которая','которую'],'La fille avec qui je travaille est de Kiev.','с + instrumental féminin.'],['Дом, в ___ я живу, старый.','котором',['который','которого'],"La maison où j'habite est vieille.",'в + prépositionnel.']]],
['part',4,'Participes et gérondifs',`Le **participe** remplace une relative, surtout à l'écrit : читающий (qui lit), прочитавший (qui a lu), прочитанный (lu). Le **gérondif** relie deux actions du même sujet : **читая** (en lisant, simultané), **прочитав** (ayant lu, antérieur).`,[
['___ книгу, он вернул её в библиотеку.','Прочитав',['Читая','Прочитанный'],"Ayant lu le livre, il l'a rendu à la bibliothèque.",'Action antérieure : gérondif perfectif.'],['___ по улице, она слушала музыку.','Идя',['Идущая','Пройдя'],'En marchant dans la rue, elle écoutait de la musique.','Actions simultanées : gérondif imperfectif.'],['Письмо, ___ вчера, уже отправлено.','написанное',['написавшее','пишущее'],'La lettre écrite hier est déjà envoyée.','La lettre subit l’action : participe passif.'],['Студент, ___ на вопрос, сел.','ответивший',['отвеченный','отвечая'],"L'étudiant qui avait répondu à la question s'est assis.",'L’étudiant agit : participe actif passé.']]]
],sv:[
['enett',1,'En ou ett, et l’article collé à la fin',`Deux genres : **en** (environ 3 noms sur 4) et **ett**. L'article défini se colle à la fin : en bil, bil**en** (la voiture) ; ett hus, hus**et** (la maison). Si le nom finit par une voyelle, on ajoute seulement -n ou -t : flicka, flickan ; äpple, äpplet.`,[
['Jag bor i ett ___.','hus',['huset','husen'],"J'habite dans une maison.",'Après ett : forme indéfinie.'],['___ är röd. (en bil)','Bilen',['Bilet','Bil'],'La voiture est rouge.','en bil donne bilen.'],['Barnet äter ___ . (ett äpple)','äpplet',['äpplen','äpple'],"L'enfant mange la pomme.",'Voyelle finale : on ajoute -t.'],['Hon har ___ bok.','en',['ett','den'],'Elle a un livre.','bok est un mot en « en ».']]],
['pres',1.1,'Le présent : une seule forme',`Le verbe ne change pas avec la personne : jag talar, du talar, vi talar. Terminaisons : **-ar** (talar), **-er** (läser), ou **-r** (bor). Irréguliers à savoir : är (être), har (avoir), vet (savoir), kan (pouvoir), vill (vouloir). « Je mange » et « je suis en train de manger » se disent pareil.`,[
['Vi ___ svenska.','talar',['tala','talat'],'Nous parlons suédois.','Présent en -ar, à toutes les personnes.'],['Hon ___ en bok.','läser',['läsa','läs'],'Elle lit un livre.','läsa donne läser.'],['Jag ___ i Lund.','bor',['bo','bodde i'],"J'habite à Lund.",'Verbe court : on ajoute -r.'],['Du ___ mycket trött.','är',['vara','har'],'Tu es très fatigué.','vara donne är.']]],
['v2',1.6,'Le verbe en deuxième position',`La règle d'or du suédois : dans une phrase principale, le verbe conjugué est **toujours le 2e élément**. Si tu commences par autre chose que le sujet, le sujet passe **après** le verbe : Jag äter nu. Nu **äter jag**. Pour une question fermée, le verbe vient en premier : Äter du?`,[
['I dag ___ till jobbet.','cyklar jag',['jag cyklar','jag cykla'],"Aujourd'hui je vais au travail à vélo.",'« I dag » occupe la 1re place, le verbe la 2e.'],['Nu ___ hem.','går vi',['vi går','vi gå'],'Maintenant nous rentrons.','Le sujet passe après le verbe.'],['___ kaffe?','Dricker du',['Du dricker inte','Dricka du'],'Tu bois du café ?','Question fermée : verbe en tête.'],['Efter middagen ___ TV.','tittar de på',['de tittar på','de titta på'],'Après le dîner, ils regardent la télé.','« Efter middagen » compte pour un seul élément.']]],
['adj',1.9,"L'accord de l'adjectif",`Trois formes : **en** stor bil, **ett** stor**t** hus, **stora** bilar (pluriel). À la forme définie, tout se double : **den** stor**a** bil**en**, **det** stor**a** hus**et**, **de** stor**a** husen. Irrégulier : liten, litet, små, lilla.`,[
['Vi har ett ___ kök.','stort',['stor','stora'],'Nous avons une grande cuisine.','ett : l’adjectif prend -t.'],['Den ___ bilen är min.','röda',['röd','rött'],'La voiture rouge est à moi.','Forme définie : adjectif en -a.'],['De har två ___ barn.','små',['liten','litet'],'Ils ont deux petits enfants.','liten devient små au pluriel.'],['Det gamla ___ är vackert.','huset',['hus','husen'],'La vieille maison est belle.','Double définition : det gamla huset.']]],
['plur',2,'Les pluriels',`Cinq groupes : **-or** (flicka, flickor), **-ar** (bil, bilar), **-er** (stad, städer), **-n** (äpple, äpplen), et **rien** (hus, hus ; barn, barn). Repère : les mots en « en » finissant par -a font -or ; les mots en « ett » finissant par une consonne ne changent pas.`,[
['Två ___ leker ute. (flicka)','flickor',['flickar','flickan'],'Deux filles jouent dehors.','-a donne -or.'],['Hon köpte tre ___. (äpple)','äpplen',['äpplor','äpplet'],'Elle a acheté trois pommes.','ett + voyelle : -n.'],['Det finns många ___ här. (hus)','hus',['husar','huser'],'Il y a beaucoup de maisons ici.','ett + consonne : invariable.'],['Jag har två ___. (bil)','bilar',['bilor','bil'],"J'ai deux voitures.",'Groupe -ar.']]],
['past',2.3,'Le prétérit',`Pour une action passée et terminée, avec un moment précis (i går, förra året). Groupe 1 : **-ade** (talade). Groupe 2 : **-de / -te** (ringde, köpte ; -te après k, p, s, t). Groupe 3 : **-dde** (bodde). Groupe 4, verbes forts : la voyelle change (dricka, drack ; skriva, skrev ; gå, gick).`,[
['I går ___ jag en bok. (köpa)','köpte',['köpde','köpt'],"Hier j'ai acheté un livre.",'Après p : -te.'],['Vi ___ i Paris förra året. (bo)','bodde',['bode','bott'],"Nous habitions à Paris l'an dernier.",'Verbe court : -dde.'],['Han ___ ett brev. (skriva)','skrev',['skrivde','skrivit'],'Il a écrit une lettre.','Verbe fort : i devient e.'],['De ___ hela kvällen. (tala)','talade',['talde','talat'],'Ils ont parlé toute la soirée.','Groupe 1 : -ade.']]],
['perf',2.6,'Le parfait avec har',`**har + supin** : pour un résultat ou un lien avec le présent, sans moment précis. Supin : talat, köpt, bott, skrivit, druckit. On dit **Jag har ätit** (j'ai mangé, donc je n'ai plus faim), mais **Jag åt i går** (hier). On utilise har pour tous les verbes, y compris « aller » : jag har gått.`,[
['Jag har ___ den filmen.','sett',['såg','ser'],"J'ai vu ce film.",'har + supin (se, såg, sett).'],['Hon har ___ i tio år.','bott här',['bodde här','bor här'],'Elle habite ici depuis dix ans.','Ça dure encore : parfait.'],['Vi ___ honom i går.','träffade',['har träffat','träffar'],"Nous l'avons rencontré hier.",'i går impose le prétérit.']]],
['bisats',2.9,"L'ordre des mots dans la subordonnée",`Après att, eftersom, när, om, som, l'ordre change. Le sujet vient d'abord, et **inte se place avant le verbe** (règle BIFF) : Jag vet att han **inte kommer**. Dans la principale c'est l'inverse : Han **kommer inte**.`,[
['Jag vet att han ___.','inte kommer',['kommer inte','inte komma'],"Je sais qu'il ne vient pas.",'Subordonnée : inte avant le verbe.'],['Hon stannar hemma eftersom hon ___ frisk.','inte är',['är inte','inte vara'],"Elle reste chez elle parce qu'elle n'est pas en forme.",'eftersom ouvre une subordonnée.'],['Om det regnar ___ hemma.','stannar vi',['vi stannar','stanna vi'],"S'il pleut, nous restons à la maison.",'La subordonnée occupe la 1re place : verbe ensuite.'],['Han ___ kaffe.','dricker inte',['inte dricker','dricka inte'],'Il ne boit pas de café.','Principale : inte après le verbe.']]],
['part',3.1,'Les verbes à particule',`Une petite particule **accentuée** change le sens : tycka (penser), **tycka om** (aimer) ; hälsa (saluer), **hälsa på** (rendre visite) ; slå, **slå på / av** (allumer / éteindre). inte se glisse avant la particule : Jag tycker **inte om** det.`,[
['Jag tycker ___ kaffe.','om',['på','av'],"J'aime le café.",'tycka om : aimer.'],['Kan du slå ___ lampan? Det är mörkt.','på',['av','om'],'Peux-tu allumer la lampe ? Il fait sombre.','slå på : allumer.'],['Vi ska hälsa ___ mormor.','på',['till','om'],'Nous allons rendre visite à grand-mère.','hälsa på : rendre visite.']]],
['sin',3.3,'Sin, sitt, sina ou hans, hennes',`**sin / sitt / sina** renvoie au sujet de la même proposition : Han älskar **sin** fru (sa propre femme). **hans** renvoie à un autre homme : Han älskar **hans** fru (celle d'un autre !). sin ne peut jamais faire partie du sujet.`,[
['Anna ringer ___ bror. (son propre frère)','sin',['hennes','sina'],'Anna appelle son frère.','Renvoie au sujet Anna.'],['Han tvättar ___ bil. (la voiture de Per)','hans',['sin','sitt'],'Il lave sa voiture (celle de Per).','Un autre propriétaire : hans.'],['De säljer ___ hus. (le leur)','sitt',['sin','deras eget'],'Ils vendent leur maison.','hus est un mot « ett » : sitt.'],['Erik och ___ fru bor här.','hans',['sin','sina'],'Erik et sa femme habitent ici.','Dans le sujet, sin est impossible.']]],
['pass',3.7,'Le passif en -s',`On ajoute **-s** au verbe : Dörren **öppnas** (la porte s'ouvre, est ouverte). Au présent, le -r tombe : säljer, **säljs**. Prétérit : såldes. Avec **bli + participe**, on insiste sur l'événement : Han blev vald. L'agent est introduit par **av**.`,[
['Huset ___ 1920. (bygga)','byggdes',['byggde','byggs'],'La maison a été construite en 1920.','Passif prétérit : byggde + s.'],['Biljetter ___ här. (sälja)','säljs',['säljer','sålde'],'On vend des billets ici.','Le -er tombe devant -s.'],['Boken skrevs ___ en kvinna.','av',['från','med'],'Le livre a été écrit par une femme.','Agent : av.']]],
['kond',4,'Hypothèses et nuances',`Irréel présent : **om + prétérit, skulle + infinitif** : Om jag hade tid **skulle jag resa**. Irréel passé : **om + hade + supin, skulle ha + supin**. Pour le supposé : **torde** (devrait), **lär** (paraît-il). Petits mots de dialogue : **ju** (tu le sais bien), **väl** (n'est-ce pas), **nog** (sans doute).`,[
['Om jag hade tid ___ jag resa mer.','skulle',['ska','vill'],"Si j'avais le temps, je voyagerais plus.",'Irréel : skulle + infinitif.'],['Om du hade ringt skulle jag ___ kommit.','ha',['har','hade'],'Si tu avais appelé, je serais venu.','Irréel passé : skulle ha + supin.'],['Du vet ___ att jag inte äter kött.','ju',['nog','väl'],"Tu sais bien que je ne mange pas de viande.",'ju : un savoir partagé.'],['Han ___ vara mycket rik.','lär',['torde att','ska att'],'Il paraît qu’il est très riche.','lär : information rapportée.']]]
]};
const SCENES=[['Au café','commander et bavarder avec le serveur'],['Rencontre','faire connaissance avec quelqu’un à une soirée'],['Voyage','demander son chemin et acheter un billet'],['Entretien','parler de ses études et de son projet professionnel'],['Aviation','parler d’avions et d’hélicoptères avec un ingénieur'],['Débat','défendre une opinion et répondre à des objections']];
