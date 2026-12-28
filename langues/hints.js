"use strict";
// Un indice par exercice de grammaire, dans l'ordre des exercices. Il montre où regarder, sans donner la réponse.
const HINT={ru:{
genre:["Regarde la dernière lettre de книга.","Regarde la dernière lettre de окно.","стол finit par une consonne.","время a l'air féminin, mais c'est une exception."],
present:["Le sujet est мы (nous). Quelle terminaison va avec « nous » ?","Le sujet est они (ils) : une seule terminaison finit par -т avec у, ю, а ou я.","Le sujet est ты (tu) : cherche le ш.","Le sujet est она (elle), au singulier."],
prep:["On dit où l'on est, sans bouger. Россия finit par -ия : cas particulier.","Le livre est posé, il ne bouge pas : « sur » + lieu.","о veut dire « au sujet de ». Quel cas suit о ?"],
acc:["Que lit-on ? Le livre est l'objet direct, et c'est un mot en -а.","On va quelque part : c'est une direction, pas un lieu.","Un frère est un être vivant masculin : il emprunte la forme d'un autre cas.","Une maison n'est pas vivante, et le mot est masculin."],
gen:["нет exprime l'absence. Quel cas marque l'absence ?","La maison de qui ? C'est la possession.","Après 5, il faut un pluriel d'un cas précis.","Après 2, 3 et 4, le nom reste au singulier, mais pas au nominatif."],
dat:["On téléphone à quelqu'un : « à qui ? »","En russe on dit « à moi il est froid ».","Cherche le vrai sujet : c'est le film, pas « lui ».","к veut dire « vers, chez ». Quel cas suit к ?"],
instr:["Avec quoi écrit-il ? C'est l'outil.","с veut dire « avec ». Le mot est masculin.","Devenir quelque chose : стать demande le même cas que l'outil."],
aspect:["« Chaque jour » : habitude ou action unique ?","наконец = enfin. L'action est-elle arrivée à son résultat ?","долго = longtemps. On insiste sur la durée ou sur le résultat ?","C'est une promesse pour demain, une seule fois.","за + durée : le temps qu'il a fallu. Quel cas après за ici ?"],
motion:["Regarde maintenant, il arrive : un seul trajet, une seule direction.","« Chaque été » : c'est une habitude, et la mer est loin à pied.","Il n'est plus là. Quel préfixe veut dire « partir » ?","Les invités sont là. Quel préfixe veut dire « arriver » ?"],
cond:["Avec бы, le verbe prend la forme du passé.","Je veux que toi, tu viennes : deux sujets, donc чтобы + quelle forme ?","C'est une vraie possibilité, pas un rêve. Le russe met alors le même temps des deux côtés."],
kotor:["J'ai vu qui ? который est l'objet, et c'est un homme (être vivant).","Regarde с (avec) : il commande un cas. Le mot repris est féminin.","J'habite dans la maison : в + lieu sans mouvement."],
part:["Il a d'abord lu, ensuite rendu : la première action est finie.","Elle marche et écoute en même temps.","La lettre n'écrit pas, elle est écrite : actif ou passif ?","L'étudiant a lui-même répondu : actif ou passif ?"]},
sv:{
enett:["ett est déjà là : faut-il encore un article à la fin ?","On parle d'une voiture précise. en bil : quelle fin ?","äpple finit déjà par une voyelle, et c'est un mot « ett ».","bok est un mot du groupe le plus fréquent."],
pres:["Le verbe a la même forme pour tout le monde. Cherche le -r.","Cherche la forme qui finit par -r.","bo est court : on ajoute une seule lettre.","« Tu es fatigué » : être ou avoir ? Et le verbe est irrégulier."],
v2:["« I dag » occupe la première place. Qu'est-ce qui doit venir en deuxième ?","« Nu » est en première place : le sujet doit attendre.","C'est une question à laquelle on répond oui ou non. Par quoi commence-t-elle ?","« Efter middagen » compte pour un seul élément."],
adj:["ett kök : l'adjectif prend une lettre de plus.","Regarde « Den … bilen » : c'est une voiture précise.","Deux enfants : liten change complètement au pluriel.","Après « Det gamla », le nom garde aussi son article à la fin."],
plur:["flicka finit par -a.","äpple est un mot « ett » qui finit par une voyelle.","hus est un mot « ett » qui finit par une consonne.","bil est un mot « en » court, sans -a à la fin."],
past:["köpa : la lettre avant la fin est un p, un son sourd.","bo est un verbe très court : la consonne double.","skriva est un verbe fort : c'est la voyelle qui change.","tala fait partie du groupe 1, le plus régulier."],
perf:["Après har, il faut le supin, pas le prétérit.","Elle habite encore ici : le lien avec maintenant compte.","« i går » donne un moment précis. Quel temps va avec ?"],
bisats:["att ouvre une subordonnée : où se place inte ?","eftersom ouvre une subordonnée, comme att.","Toute la partie « Om det regnar » occupe la première place.","C'est une phrase simple, sans att ni eftersom."],
part:["Quelle particule transforme « penser » en « aimer » ?","Il fait sombre : allumer ou éteindre ?","Rendre visite : hälsa + une petite particule très courante."],
sin:["À qui est le frère ? À Anna, qui est le sujet.","La voiture est à Per, pas au sujet.","La maison est la leur. hus est-il un mot « en » ou « ett » ?","« sa femme » fait partie du sujet. sin y est-il permis ?"],
pass:["La maison ne construit pas, elle est construite. Et c'était en 1920.","Au passif présent, le -r disparaît devant -s.","« par une femme » : quelle préposition introduit celui qui agit ?"],
kond:["Si j'avais… : c'est irréel. En français on dirait « je voyagerais ».","skulle demande un infinitif, même devant kommit.","Un petit mot qui veut dire « comme tu le sais bien ».","« Il paraît que… » : on rapporte une rumeur."]}};
for(const l in HINT)for(const g of GRAM[l])if((HINT[l][g[0]]||[]).length!==g[4].length)console.error('indices',l,g[0]);
