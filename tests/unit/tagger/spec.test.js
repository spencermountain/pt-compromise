// lines that have been fixed, moved here from tests/_hmm/tagger.hmm.js by `pnpm spec:promote`
import test from 'tape'
import nlp from '../../_lib.js'
import { checkSpec } from 'compromise/shared'
nlp.plugin(checkSpec)
const here = '[tagger/spec] '

// one sentence per line, with one base tag for each term
// - every verb is Vb (auxiliaries, infinitives, participles and gerunds too), and a pronoun is a Noun
// - contractions are two terms: 'do' (de + o) is {Prep,Det}, and so are 'na', 'ao', 'à', 'pelo', 'num', 'neste'
//   - 'dele', 'dela' (de + ele) are {Prep,Noun}
// - a hyphenated clitic is its own term: 'levanta-se' is {Vb,Noun}
// - possessives are Poss, after their article: 'a minha mãe' is {Det,Poss,Noun}
// - 'este', 'esse', 'aquele', 'todo' and 'muito' before a noun are Det - 'muito' before an adjective is Adv
// - 'não' and 'nunca' are Negative, and 'ninguém' is a Noun
// - 'hoje', 'ontem', 'amanhã', weekdays and months are Date
const spec = `
# at home
Eu acordo às sete horas. {Noun,Vb,Prep,Det,Val,Noun} # I wake up at seven o'clock.
Ela toma um banho quente. {Noun,Vb,Det,Noun,Adj} # She takes a hot bath.
A cozinha está limpa. {Det,Noun,Vb,Adj} # The kitchen is clean.
A sala é muito grande. {Det,Noun,Vb,Adv,Adj} # The living room is very big.
Ele arruma o quarto. {Noun,Vb,Det,Noun} # He tidies the bedroom.
As chaves estão na mesa. {Det,Noun,Vb,Prep,Det,Noun} # The keys are on the table.
Nós jantamos na cozinha. {Noun,Vb,Prep,Det,Noun} # We have dinner in the kitchen.
A minha cama é confortável. {Det,Poss,Noun,Vb,Adj} # My bed is comfortable.
Ela limpa a casa de banho. {Noun,Vb,Det,Noun,Prep,Noun} # She cleans the bathroom.
O gato dorme no sofá. {Det,Noun,Vb,Prep,Det,Noun} # The cat sleeps on the couch.
Eu lavo a louça. {Noun,Vb,Det,Noun} # I wash the dishes.
Ele acende a luz. {Noun,Vb,Det,Noun} # He turns on the light.
Ela rega as plantas. {Noun,Vb,Det,Noun} # She waters the plants.
O despertador toca muito cedo. {Det,Noun,Vb,Adv,Adv} # The alarm clock rings very early.
Nós dormimos bem aqui. {Noun,Vb,Adv,Adv} # We sleep well here.
A porta está aberta. {Det,Noun,Vb,Adj} # The door is open.
O jardim é pequeno mas bonito. {Det,Noun,Vb,Adj,Conj,Adj} # The garden is small but pretty.
Eu lavo o cabelo. {Noun,Vb,Det,Noun} # I wash my hair.
Ele escova os dentes. {Noun,Vb,Det,Noun} # He brushes his teeth.
A geladeira está vazia. {Det,Noun,Vb,Adj} # The fridge is empty.
As paredes são brancas. {Det,Noun,Vb,Adj} # The walls are white.
Eles pintam o teto. {Noun,Vb,Det,Noun} # They paint the ceiling.
O sofá é novo. {Det,Noun,Vb,Adj} # The couch is new.
Ela faz a cama todas as manhãs. {Noun,Vb,Det,Noun,Det,Det,Noun} # She makes the bed every morning.
O aquecimento funciona bem. {Det,Noun,Vb,Adv} # The heating works well.
Tu apagas a luz. {Noun,Vb,Det,Noun} # You turn off the light.
Nós alugamos um apartamento. {Noun,Vb,Det,Noun} # We rent an apartment.
A escada é estreita. {Det,Noun,Vb,Adj} # The staircase is narrow.
O vizinho bate à porta. {Det,Noun,Vb,Prep,Det,Noun} # The neighbour knocks on the door.
Ele conserta a torneira. {Noun,Vb,Det,Noun} # He fixes the tap.
As cortinas são verdes. {Det,Noun,Vb,Adj} # The curtains are green.
Eu guardo a roupa no armário. {Noun,Vb,Det,Noun,Prep,Det,Noun} # I put the clothes in the closet.
A janela dá para a rua. {Det,Noun,Vb,Prep,Det,Noun} # The window looks onto the street.
O cão dorme debaixo da mesa. {Det,Noun,Vb,Adv,Prep,Det,Noun} # The dog sleeps under the table.
A casa é calma. {Det,Noun,Vb,Adj} # The house is quiet.

# food and cooking
Eu corto as cebolas. {Noun,Vb,Det,Noun} # I chop the onions.
Ela prepara uma sopa. {Noun,Vb,Det,Noun} # She makes a soup.
O pão está fresco. {Det,Noun,Vb,Adj} # The bread is fresh.
Nós bebemos um suco de laranja. {Noun,Vb,Det,Noun,Prep,Noun} # We drink an orange juice.
Ele põe sal na comida. {Noun,Vb,Noun,Prep,Det,Noun} # He puts salt in the food.
A sopa está muito quente. {Det,Noun,Vb,Adv,Adj} # The soup is very hot.
Tu gostas de chocolate. {Noun,Vb,Prep,Noun} # You like chocolate.
Os tomates estão maduros. {Det,Noun,Vb,Adj} # The tomatoes are ripe.
Ela come uma salada verde. {Noun,Vb,Det,Noun,Adj} # She eats a green salad.
Este queijo é excelente. {Det,Noun,Vb,Adj} # This cheese is excellent.
Nós pedimos uma pizza. {Noun,Vb,Det,Noun} # We order a pizza.
O garçom traz o cardápio. {Det,Noun,Vb,Det,Noun} # The waiter brings the menu.
Eu misturo a farinha e o açúcar. {Noun,Vb,Det,Noun,Conj,Det,Noun} # I mix the flour and the sugar.
O forno está quente. {Det,Noun,Vb,Adj} # The oven is hot.
Eles provam o vinho tinto. {Noun,Vb,Det,Noun,Adj} # They taste the red wine.
A carne cozinha devagar. {Det,Noun,Vb,Adv} # The meat cooks slowly.
Tu bebes o café sem açúcar. {Noun,Vb,Det,Noun,Prep,Noun} # You drink your coffee without sugar.
Ela compra frutas no mercado. {Noun,Vb,Noun,Prep,Det,Noun} # She buys fruit at the market.
O almoço estava delicioso. {Det,Noun,Vb,Adj} # The lunch was delicious.
Ele descasca as batatas. {Noun,Vb,Det,Noun} # He peels the potatoes.
A manteiga derrete na frigideira. {Det,Noun,Vb,Prep,Det,Noun} # The butter melts in the frying pan.
Eu prefiro peixe. {Noun,Vb,Noun} # I prefer fish.
A padeira vende bolos. {Det,Noun,Vb,Noun} # The baker sells cakes.
As crianças adoram sorvete. {Det,Noun,Vb,Noun} # The children love ice cream.
Ela deita o leite numa tigela. {Noun,Vb,Det,Noun,Prep,Det,Noun} # She pours the milk into a bowl.
O arroz está pronto. {Det,Noun,Vb,Adj} # The rice is ready.
Nós jantamos às oito horas. {Noun,Vb,Prep,Det,Val,Noun} # We have dinner at eight o'clock.
Tu pões a mesa. {Noun,Vb,Det,Noun} # You set the table.
O cozinheiro tira o bolo do forno. {Det,Noun,Vb,Det,Noun,Prep,Det,Noun} # The cook takes the cake out of the oven.
Ele come muito depressa. {Noun,Vb,Adv,Adv} # He eats very fast.
Eu bebo um copo de leite. {Noun,Vb,Det,Noun,Prep,Noun} # I drink a glass of milk.
O restaurante está cheio. {Det,Noun,Vb,Adj} # The restaurant is full.
Nós dividimos uma sobremesa. {Noun,Vb,Det,Noun} # We share a dessert.
O chá ainda está quente. {Det,Noun,Adv,Vb,Adj} # The tea is still hot.
O molho está muito salgado. {Det,Noun,Vb,Adv,Adj} # The sauce is very salty.

# work
Eu trabalho num escritório. {Noun,Vb,Prep,Det,Noun} # I work in an office.
Ela envia uma mensagem. {Noun,Vb,Det,Noun} # She sends a message.
O diretor assina o contrato. {Det,Noun,Vb,Det,Noun} # The director signs the contract.
Nós temos uma reunião importante. {Noun,Vb,Det,Noun,Adj} # We have an important meeting.
A secretária imprime o documento. {Det,Noun,Vb,Det,Noun} # The secretary prints the document.
Tu escreves um relatório. {Noun,Vb,Det,Noun} # You write a report.
Os funcionários chegam cedo. {Det,Noun,Vb,Adv} # The employees arrive early.
O meu colega está doente. {Det,Poss,Noun,Vb,Adj} # My colleague is sick.
Ela procura um novo emprego. {Noun,Vb,Det,Adj,Noun} # She is looking for a new job.
A empresa contrata dez pessoas. {Det,Noun,Vb,Val,Noun} # The company is hiring ten people.
Eu termino este projeto amanhã. {Noun,Vb,Det,Noun,Date} # I finish this project tomorrow.
O cliente espera uma resposta. {Det,Noun,Vb,Det,Noun} # The customer is waiting for an answer.
Ele ganha um bom salário. {Noun,Vb,Det,Adj,Noun} # He earns a good salary.
O computador está quebrado. {Det,Noun,Vb,Adj} # The computer is broken.
Ela lidera uma pequena equipa. {Noun,Vb,Det,Adj,Noun} # She leads a small team.
Tu fazes uma pausa. {Noun,Vb,Det,Noun} # You take a break.
O chefe fala com os operários. {Det,Noun,Vb,Prep,Det,Noun} # The boss talks with the workers.
A fábrica produz carros. {Det,Noun,Vb,Noun} # The factory makes cars.
Ela tem uma entrevista amanhã. {Noun,Vb,Det,Noun,Date} # She has an interview tomorrow.
Nós trabalhamos muito esta semana. {Noun,Vb,Adv,Det,Noun} # We are working a lot this week.
O carteiro entrega as cartas. {Det,Noun,Vb,Det,Noun} # The mail carrier delivers the letters.
A enfermeira cuida dos doentes. {Det,Noun,Vb,Prep,Det,Noun} # The nurse takes care of the sick.
O padeiro levanta-se muito cedo. {Det,Noun,Vb,Noun,Adv,Adv} # The baker gets up very early.
Eles constroem um prédio. {Noun,Vb,Det,Noun} # They are building an apartment block.
A jornalista faz uma pergunta. {Det,Noun,Vb,Det,Noun} # The journalist asks a question.
O mecânico conserta o motor. {Det,Noun,Vb,Det,Noun} # The mechanic fixes the engine.
Eu divido o escritório com a Júlia. {Noun,Vb,Det,Noun,Prep,Det,Noun} # I share the office with Júlia.
O advogado defende o cliente. {Det,Noun,Vb,Det,Noun} # The lawyer defends the client.
O bombeiro apaga o fogo. {Det,Noun,Vb,Det,Noun} # The firefighter puts out the fire.
Tu começas às nove horas. {Noun,Vb,Prep,Det,Val,Noun} # You start at nine o'clock.

# school
O aluno abre o caderno. {Det,Noun,Vb,Det,Noun} # The pupil opens the notebook.
A professora escreve no quadro. {Det,Noun,Vb,Prep,Det,Noun} # The teacher writes on the board.
Nós aprendemos uma canção. {Noun,Vb,Det,Noun} # We are learning a song.
Tu fazes os exercícios. {Noun,Vb,Det,Noun} # You do the exercises.
A aula começa logo. {Det,Noun,Vb,Adv} # The class starts soon.
Os alunos levantam a mão. {Det,Noun,Vb,Det,Noun} # The pupils raise their hands.
Ela estuda medicina. {Noun,Vb,Noun} # She studies medicine.
Eu leio um capítulo todas as noites. {Noun,Vb,Det,Noun,Det,Det,Noun} # I read a chapter every night.
O exame é fácil. {Det,Noun,Vb,Adj} # The exam is easy.
Ele esquece sempre a caneta. {Noun,Vb,Adv,Det,Noun} # He always forgets his pen.
A biblioteca é silenciosa. {Det,Noun,Vb,Adj} # The library is quiet.
Nós revemos as lições. {Noun,Vb,Det,Noun} # We review the lessons.
O professor corrige as provas. {Det,Noun,Vb,Det,Noun} # The teacher marks the tests.
Tu entendes a regra. {Noun,Vb,Det,Noun} # You understand the rule.
As crianças desenham uma árvore. {Det,Noun,Vb,Det,Noun} # The children draw a tree.
Ela recita um poema. {Noun,Vb,Det,Noun} # She recites a poem.
O meu filho aprende a ler. {Det,Poss,Noun,Vb,Prep,Vb} # My son is learning to read.
O sino toca às dez horas. {Det,Noun,Vb,Prep,Det,Val,Noun} # The bell rings at ten o'clock.
Eles brincam no pátio. {Noun,Vb,Prep,Det,Noun} # They play in the schoolyard.
Eu procuro uma palavra no dicionário. {Noun,Vb,Det,Noun,Prep,Det,Noun} # I look up a word in the dictionary.
A escola está fechada em agosto. {Det,Noun,Vb,Adj,Prep,Date} # The school is closed in August.
A minha filha gosta de matemática. {Det,Poss,Noun,Vb,Prep,Noun} # My daughter likes mathematics.
O diretor recebe os pais. {Det,Noun,Vb,Det,Noun} # The principal welcomes the parents.
Nós ouvimos uma história. {Noun,Vb,Det,Noun} # We listen to a story.
Tu fazes uma boa pergunta. {Noun,Vb,Det,Adj,Noun} # You ask a good question.
A estudante toma notas. {Det,Noun,Vb,Noun} # The student takes notes.
Ele passa no exame. {Noun,Vb,Prep,Det,Noun} # He passes the exam.
A lição é longa e difícil. {Det,Noun,Vb,Adj,Conj,Adj} # The lesson is long and difficult.
Os lápis estão no estojo. {Det,Noun,Vb,Prep,Det,Noun} # The pencils are in the pencil case.
Ela fala três línguas. {Noun,Vb,Val,Noun} # She speaks three languages.

# travel and transport
Nós apanhamos o comboio para o Porto. {Noun,Vb,Det,Noun,Prep,Det,Noun} # We take the train to Porto.
O avião parte às seis horas. {Det,Noun,Vb,Prep,Det,Val,Noun} # The plane leaves at six o'clock.
Ela compra um bilhete. {Noun,Vb,Det,Noun} # She buys a ticket.
O ônibus está atrasado. {Det,Noun,Vb,Adj} # The bus is late.
Eu reservo um quarto. {Noun,Vb,Det,Noun} # I book a room.
Ele conduz um carro velho. {Noun,Vb,Det,Noun,Adj} # He drives an old car.
Os turistas visitam a catedral. {Det,Noun,Vb,Det,Noun} # The tourists visit the cathedral.
Tu levas uma mala pesada. {Noun,Vb,Det,Noun,Adj} # You carry a heavy suitcase.
O barco deixa o porto. {Det,Noun,Vb,Det,Noun} # The boat leaves the harbour.
Nós atravessamos a fronteira. {Noun,Vb,Det,Noun} # We cross the border.
A estrada é longa. {Det,Noun,Vb,Adj} # The road is long.
Eles alugam bicicletas. {Noun,Vb,Noun} # They rent bicycles.
Eu procuro a estação. {Noun,Vb,Det,Noun} # I am looking for the station.
O hotel fica perto da praia. {Det,Noun,Vb,Adv,Prep,Det,Noun} # The hotel is near the beach.
O motorista espera na entrada. {Det,Noun,Vb,Prep,Det,Noun} # The driver waits at the entrance.
Nós caminhamos até a aldeia. {Noun,Vb,Prep,Det,Noun} # We walk to the village.
Tu mostras o passaporte. {Noun,Vb,Det,Noun} # You show your passport.
O voo dura duas horas. {Det,Noun,Vb,Val,Noun} # The flight lasts two hours.
Ela chama um táxi. {Noun,Vb,Det,Noun} # She calls a taxi.
Os passageiros esperam na plataforma. {Det,Noun,Vb,Prep,Det,Noun} # The passengers wait on the platform.
Ele estaciona o carro. {Noun,Vb,Det,Noun} # He parks the car.
O mapa está na minha mochila. {Det,Noun,Vb,Prep,Det,Poss,Noun} # The map is in my backpack.
O guia fala inglês. {Det,Noun,Vb,Noun} # The guide speaks English.
Eu visito Roma em junho. {Noun,Vb,Noun,Prep,Date} # I am visiting Rome in June.
O caminhão bloqueia a rua. {Det,Noun,Vb,Det,Noun} # The truck is blocking the street.
Eles chegam a Lisboa esta noite. {Noun,Vb,Prep,Noun,Det,Noun} # They arrive in Lisbon tonight.
Ela desce na próxima estação. {Noun,Vb,Prep,Det,Adj,Noun} # She gets off at the next station.
O piloto cumprimenta os passageiros. {Det,Noun,Vb,Det,Noun} # The pilot greets the passengers.
A viagem é cansativa. {Det,Noun,Vb,Adj} # The trip is tiring.
Nós dormimos numa tenda. {Noun,Vb,Prep,Det,Noun} # We sleep in a tent.

# weather and nature
O céu está azul. {Det,Noun,Vb,Adj} # The sky is blue.
As nuvens são cinzentas. {Det,Noun,Vb,Adj} # The clouds are grey.
O vento está frio. {Det,Noun,Vb,Adj} # The wind is cold.
A chuva cai no telhado. {Det,Noun,Vb,Prep,Det,Noun} # The rain falls on the roof.
Hoje faz sol. {Date,Vb,Noun} # It is sunny today.
A tempestade aproxima-se. {Det,Noun,Vb,Noun} # The storm is coming.
A lua brilha no céu. {Det,Noun,Vb,Prep,Det,Noun} # The moon shines in the sky.
As folhas caem no outono. {Det,Noun,Vb,Prep,Det,Noun} # The leaves fall in autumn.
O sol nasce cedo. {Det,Noun,Vb,Adv} # The sun rises early.
O rio corre para o mar. {Det,Noun,Vb,Prep,Det,Noun} # The river flows to the sea.
As montanhas são altas. {Det,Noun,Vb,Adj} # The mountains are high.
Um pássaro voa no céu. {Det,Noun,Vb,Prep,Det,Noun} # A bird flies in the sky.
A floresta é escura. {Det,Noun,Vb,Adj} # The forest is dark.
As estrelas brilham à noite. {Det,Noun,Vb,Prep,Det,Noun} # The stars shine at night.
Faz muito calor em julho. {Vb,Det,Noun,Prep,Date} # It is very hot in July.
As abelhas gostam das flores. {Det,Noun,Vb,Prep,Det,Noun} # Bees like flowers.
O jardineiro planta rosas. {Det,Noun,Vb,Noun} # The gardener plants roses.
A relva está molhada. {Det,Noun,Vb,Adj} # The grass is wet.
O mar está calmo esta manhã. {Det,Noun,Vb,Adj,Det,Noun} # The sea is calm this morning.
As vacas dormem no prado. {Det,Noun,Vb,Prep,Det,Noun} # The cows sleep in the meadow.
Um esquilo sobe à árvore. {Det,Noun,Vb,Prep,Det,Noun} # A squirrel climbs the tree.
O nevoeiro esconde a estrada. {Det,Noun,Vb,Det,Noun} # The fog hides the road.
A tempestade chega amanhã. {Det,Noun,Vb,Date} # The storm arrives tomorrow.
Os peixes nadam no rio. {Det,Noun,Vb,Prep,Det,Noun} # The fish swim in the river.
A neve cobre os campos. {Det,Noun,Vb,Det,Noun} # The snow covers the fields.
As árvores perdem as folhas. {Det,Noun,Vb,Det,Noun} # The trees lose their leaves.
A raposa atravessa o caminho. {Det,Noun,Vb,Det,Noun} # The fox crosses the path.
O inverno é longo aqui. {Det,Noun,Vb,Adj,Adv} # Winter is long here.
O agricultor alimenta as galinhas. {Det,Noun,Vb,Det,Noun} # The farmer feeds the hens.
Chove muito em abril. {Vb,Adv,Prep,Date} # It rains a lot in April.

# health and the body
Eu tenho febre alta. {Noun,Vb,Noun,Adj} # I have a high fever.
O médico examina o paciente. {Det,Noun,Vb,Det,Noun} # The doctor examines the patient.
Ela toma os remédios. {Noun,Vb,Det,Noun} # She takes her medication.
Ele tosse muito. {Noun,Vb,Adv} # He coughs a lot.
O meu joelho está inchado. {Det,Poss,Noun,Vb,Adj} # My knee is swollen.
Tu deves dormir mais. {Noun,Vb,Vb,Adv} # You should sleep more.
O dentista trata um dente. {Det,Noun,Vb,Det,Noun} # The dentist treats a tooth.
Nós caminhamos todos os dias. {Noun,Vb,Det,Det,Noun} # We walk every day.
A farmácia está aberta. {Det,Noun,Vb,Adj} # The pharmacy is open.
Ela sente-se melhor. {Noun,Vb,Noun,Adv} # She feels better.
Ele tem o braço partido. {Noun,Vb,Det,Noun,Adj} # He has a broken arm.
As crianças estão doentes. {Det,Noun,Vb,Adj} # The children are sick.
Eu bebo muita água. {Noun,Vb,Det,Noun} # I drink a lot of water.
O doente fica na cama. {Det,Noun,Vb,Prep,Det,Noun} # The patient stays in bed.
Ela corre todas as manhãs. {Noun,Vb,Det,Det,Noun} # She runs every morning.
Os meus olhos estão cansados. {Det,Poss,Noun,Vb,Adj} # My eyes are tired.
O cirurgião opera amanhã. {Det,Noun,Vb,Date} # The surgeon operates tomorrow.
Tu respiras devagar. {Noun,Vb,Adv} # You breathe slowly.
Ele usa óculos redondos. {Noun,Vb,Noun,Adj} # He wears round glasses.
As minhas costas doem. {Det,Poss,Noun,Vb} # My back hurts.
Nós chamamos uma ambulância. {Noun,Vb,Det,Noun} # We call an ambulance.
O hospital é moderno. {Det,Noun,Vb,Adj} # The hospital is modern.
Ela tem o cabelo comprido. {Noun,Vb,Det,Noun,Adj} # She has long hair.
Eu lavo as mãos. {Noun,Vb,Det,Noun} # I wash my hands.
O bebé chora à noite. {Det,Noun,Vb,Prep,Det,Noun} # The baby cries at night.

# shopping and money
Ela experimenta um casaco preto. {Noun,Vb,Det,Noun,Adj} # She tries on a black coat.
A loja abre às nove horas. {Det,Noun,Vb,Prep,Det,Val,Noun} # The store opens at nine o'clock.
Eu pago com cartão. {Noun,Vb,Prep,Noun} # I pay by card.
Esta calça é muito pequena. {Det,Noun,Vb,Adv,Adj} # These pants are very small.
Nós compramos um presente para o Lucas. {Noun,Vb,Det,Noun,Prep,Det,Noun} # We are buying a gift for Lucas.
O vendedor é simpático. {Det,Noun,Vb,Adj} # The salesman is friendly.
Os preços sobem todos os anos. {Det,Noun,Vb,Det,Det,Noun} # Prices go up every year.
Tu procuras uma camisa branca. {Noun,Vb,Det,Noun,Adj} # You are looking for a white shirt.
Ele conta o dinheiro. {Noun,Vb,Det,Noun} # He counts the money.
A caixa devolve o troco. {Det,Noun,Vb,Det,Noun} # The cashier gives back the change.
Este relógio custa cem euros. {Det,Noun,Vb,Val,Noun} # This watch costs a hundred euros.
Eu quero este casaco cinzento. {Noun,Vb,Det,Noun,Adj} # I want this grey coat.
O mercado está cheio de gente. {Det,Noun,Vb,Adj,Prep,Noun} # The market is full of people.
Ela gasta demasiado. {Noun,Vb,Adv} # She spends too much.
Nós comparamos os preços. {Noun,Vb,Det,Noun} # We compare the prices.
O saco é muito pesado. {Det,Noun,Vb,Adv,Adj} # The bag is very heavy.
Eles vendem a casa. {Noun,Vb,Det,Noun} # They are selling the house.
O banco fecha às três horas. {Det,Noun,Vb,Prep,Det,Val,Noun} # The bank closes at three o'clock.
Tu poupas para uma viagem. {Noun,Vb,Prep,Det,Noun} # You are saving for a trip.
O cliente pede um desconto. {Det,Noun,Vb,Det,Noun} # The customer asks for a discount.
Estas botas são caras. {Det,Noun,Vb,Adj} # These boots are expensive.
Eu visto uma camisola quente. {Noun,Vb,Det,Noun,Adj} # I put on a warm sweater.
A loja vende joias. {Det,Noun,Vb,Noun} # The shop sells jewellery.
Ele compra dois bilhetes. {Noun,Vb,Val,Noun} # He buys two tickets.
Os saldos começam amanhã. {Det,Noun,Vb,Date} # The sales start tomorrow.
Ela escolhe um vestido comprido. {Noun,Vb,Det,Noun,Adj} # She picks a long dress.
O livreiro recomenda um romance. {Det,Noun,Vb,Det,Noun} # The bookseller recommends a novel.
Nós pagamos a renda. {Noun,Vb,Det,Noun} # We pay the rent.
Este livro custa dez euros. {Det,Noun,Vb,Val,Noun} # This book costs ten euros.
A conta é alta. {Det,Noun,Vb,Adj} # The bill is high.

# family and people
A minha irmã tem dois filhos. {Det,Poss,Noun,Vb,Val,Noun} # My sister has two children.
O meu tio mora no campo. {Det,Poss,Noun,Vb,Prep,Det,Noun} # My uncle lives in the countryside.
Os meus primos chegam no sábado. {Det,Poss,Noun,Vb,Prep,Det,Date} # My cousins arrive on Saturday.
A tia dele é muito engraçada. {Det,Noun,Prep,Noun,Vb,Adv,Adj} # His aunt is very funny.
O bebé sorri para a mãe. {Det,Noun,Vb,Prep,Det,Noun} # The baby smiles at his mother.
Os nossos pais estão orgulhosos. {Det,Poss,Noun,Vb,Adj} # Our parents are proud.
O teu irmão é mais novo. {Det,Poss,Noun,Vb,Adv,Adj} # Your brother is younger.
Ela é parecida com o pai. {Noun,Vb,Adj,Prep,Det,Noun} # She looks like her father.
Eles casam em maio. {Noun,Vb,Prep,Date} # They are getting married in May.
O meu marido cozinha bem. {Det,Poss,Noun,Vb,Adv} # My husband cooks well.
A mulher dele é médica. {Det,Noun,Prep,Noun,Vb,Noun} # His wife is a doctor.
Os gémeos têm oito anos. {Det,Noun,Vb,Val,Noun} # The twins are eight years old.
A minha sobrinha canta num coro. {Det,Poss,Noun,Vb,Prep,Det,Noun} # My niece sings in a choir.
Nós convidamos os nossos amigos. {Noun,Vb,Det,Poss,Noun} # We invite our friends.
O menino ajuda o pai. {Det,Noun,Vb,Det,Noun} # The boy helps his father.
A vossa filha é muito educada. {Det,Poss,Noun,Vb,Adv,Adj} # Your daughter is very polite.
Eu telefono à minha mãe. {Noun,Vb,Prep,Det,Poss,Noun} # I phone my mother.
O filho deles estuda em Londres. {Det,Noun,Prep,Noun,Vb,Prep,Noun} # Their son studies in London.
A Sofia beija o marido. {Det,Noun,Vb,Det,Noun} # Sofia kisses her husband.
Os vizinhos organizam uma festa. {Det,Noun,Vb,Det,Noun} # The neighbours are throwing a party.
O meu sobrinho é tímido. {Det,Poss,Noun,Vb,Adj} # My nephew is shy.
Ela cuida das crianças esta noite. {Noun,Vb,Prep,Det,Noun,Det,Noun} # She is looking after the children tonight.
O Pedro é um velho amigo. {Det,Noun,Vb,Det,Adj,Noun} # Pedro is an old friend.
Tu conheces a minha prima. {Noun,Vb,Det,Poss,Noun} # You know my cousin.
O homem velho caminha devagar. {Det,Noun,Adj,Vb,Adv} # The old man walks slowly.
A menina ri muito. {Det,Noun,Vb,Adv} # The girl laughs a lot.
Nós somos uma família grande. {Noun,Vb,Det,Noun,Adj} # We are a big family.
O Tomás liga à irmã todos os domingos. {Det,Noun,Vb,Prep,Det,Noun,Det,Det,Date} # Tomás calls his sister every Sunday.
O meu irmão mais velho é engenheiro. {Det,Poss,Noun,Adv,Adj,Vb,Noun} # My older brother is an engineer.
A Camila e o Hugo são amigos. {Det,Noun,Conj,Det,Noun,Vb,Noun} # Camila and Hugo are friends.

# around town
A prefeitura está fechada hoje. {Det,Noun,Vb,Adj,Date} # The town hall is closed today.
A ponte é muito antiga. {Det,Noun,Vb,Adv,Adj} # The bridge is very old.
Nós moramos no centro. {Noun,Vb,Prep,Det,Noun} # We live downtown.
A rua é calma à noite. {Det,Noun,Vb,Adj,Prep,Det,Noun} # The street is quiet at night.
Ele atravessa a praça. {Noun,Vb,Det,Noun} # He crosses the square.
O cinema mostra um filme italiano. {Det,Noun,Vb,Det,Noun,Adj} # The cinema is showing an Italian film.
As lojas fecham ao domingo. {Det,Noun,Vb,Prep,Det,Date} # The stores close on Sundays.
Ela espera perto dos correios. {Noun,Vb,Adv,Prep,Det,Noun} # She waits near the post office.
O parque está cheio de flores. {Det,Noun,Vb,Adj,Prep,Noun} # The park is full of flowers.
Eu passeio na cidade velha. {Noun,Vb,Prep,Det,Noun,Adj} # I stroll in the old town.
A polícia prende um ladrão. {Det,Noun,Vb,Det,Noun} # The police arrest a thief.
Um museu abre no nosso bairro. {Det,Noun,Vb,Prep,Det,Poss,Noun} # A museum is opening in our neighbourhood.
As ruas são estreitas. {Det,Noun,Vb,Adj} # The streets are narrow.
A aldeia é tranquila. {Det,Noun,Vb,Adj} # The village is peaceful.
Tu moras num prédio grande. {Noun,Vb,Prep,Det,Noun,Adj} # You live in a big building.
Os sinos tocam de manhã. {Det,Noun,Vb,Prep,Noun} # The bells ring in the morning.
O castelo domina o vale. {Det,Noun,Vb,Det,Noun} # The castle overlooks the valley.
Nós visitamos Paris em abril. {Noun,Vb,Noun,Prep,Date} # We are visiting Paris in April.
A fonte enfeita a praça. {Det,Noun,Vb,Det,Noun} # The fountain decorates the square.
Eles constroem uma escola nova. {Noun,Vb,Det,Noun,Adj} # They are building a new school.
O presidente inaugura o estádio. {Det,Noun,Vb,Det,Noun} # The president opens the stadium.
A cidade é barulhenta. {Det,Noun,Vb,Adj} # The city is noisy.
Ela trabalha em Coimbra. {Noun,Vb,Prep,Noun} # She works in Coimbra.
O mercado fica perto do rio. {Det,Noun,Vb,Adv,Prep,Det,Noun} # The market is near the river.
Os passeios são largos. {Det,Noun,Vb,Adj} # The sidewalks are wide.
Eu conheço bem este bairro. {Noun,Vb,Adv,Det,Noun} # I know this neighbourhood well.
Um café abre na esquina. {Det,Noun,Vb,Prep,Det,Noun} # A café is opening on the corner.
O Brasil é um país enorme. {Det,Noun,Vb,Det,Noun,Adj} # Brazil is a huge country.
Portugal produz muito vinho. {Noun,Vb,Det,Noun} # Portugal produces a lot of wine.
Lisboa é a capital de Portugal. {Noun,Vb,Det,Noun,Prep,Noun} # Lisbon is the capital of Portugal.

# leisure, sport and culture
Nós jogamos futebol. {Noun,Vb,Noun} # We play soccer.
Ela nada muito depressa. {Noun,Vb,Adv,Adv} # She swims very fast.
Ele vê um jogo na televisão. {Noun,Vb,Det,Noun,Prep,Det,Noun} # He watches a game on television.
Eu leio o jornal. {Noun,Vb,Det,Noun} # I read the newspaper.
Tu ouves rádio. {Noun,Vb,Noun} # You listen to the radio.
As crianças fazem um castelo de areia. {Det,Noun,Vb,Det,Noun,Prep,Noun} # The children build a sandcastle.
Ela pinta uma paisagem. {Noun,Vb,Det,Noun} # She paints a landscape.
O cantor tem uma voz bonita. {Det,Noun,Vb,Det,Noun,Adj} # The singer has a beautiful voice.
Ele joga cartas com os amigos. {Noun,Vb,Noun,Prep,Det,Noun} # He plays cards with his friends.
O filme é aborrecido. {Det,Noun,Vb,Adj} # The movie is boring.
Eu tiro fotografias. {Noun,Vb,Noun} # I take photos.
A equipa ganha muitas vezes. {Det,Noun,Vb,Det,Noun} # The team often wins.
Ela corre uma maratona. {Noun,Vb,Det,Noun} # She runs a marathon.
O concerto acaba tarde. {Det,Noun,Vb,Adv} # The concert ends late.
Tu cantas uma canção antiga. {Noun,Vb,Det,Noun,Adj} # You sing an old song.
Eles pescam no lago. {Noun,Vb,Prep,Det,Noun} # They fish in the lake.
Nós damos um passeio. {Noun,Vb,Det,Noun} # We go for a walk.
O jogador marca um golo. {Det,Noun,Vb,Det,Noun} # The player scores a goal.
Ela tricota um cachecol. {Noun,Vb,Det,Noun} # She knits a scarf.
Eu coleciono selos. {Noun,Vb,Noun} # I collect stamps.
O músico afina a guitarra. {Det,Noun,Vb,Det,Noun} # The musician tunes the guitar.
O público aplaude. {Det,Noun,Vb} # The audience applauds.
Ele escreve poemas. {Noun,Vb,Noun} # He writes poems.
Nós visitamos uma exposição. {Noun,Vb,Det,Noun} # We visit an exhibition.
O teatro está cheio esta noite. {Det,Noun,Vb,Adj,Det,Noun} # The theatre is full tonight.
Tu atiras a bola. {Noun,Vb,Det,Noun} # You throw the ball.
O cavalo salta a cerca. {Det,Noun,Vb,Det,Noun} # The horse jumps the fence.
A peça dura três horas. {Det,Noun,Vb,Val,Noun} # The play lasts three hours.
O pintor expõe os quadros. {Det,Noun,Vb,Det,Noun} # The painter exhibits his paintings.
Ela toca piano. {Noun,Vb,Noun} # She plays the piano.

# feelings and descriptions
Eu estou contente. {Noun,Vb,Adj} # I am happy.
Ela está triste hoje. {Noun,Vb,Adj,Date} # She is sad today.
Ele é muito simpático. {Noun,Vb,Adv,Adj} # He is very nice.
Nós estamos cansados. {Noun,Vb,Adj} # We are tired.
Tu és corajoso. {Noun,Vb,Adj} # You are brave.
As crianças estão alegres. {Det,Noun,Vb,Adj} # The children are cheerful.
Esta história é verdadeira. {Det,Noun,Vb,Adj} # This story is true.
O problema é simples. {Det,Noun,Vb,Adj} # The problem is simple.
A resposta dela é clara. {Det,Noun,Prep,Noun,Vb,Adj} # Her answer is clear.
O meu cão é fiel. {Det,Poss,Noun,Vb,Adj} # My dog is loyal.
O quarto é escuro. {Det,Noun,Vb,Adj} # The bedroom is dark.
Este filme é divertido. {Det,Noun,Vb,Adj} # This movie is fun.
Ela parece preocupada. {Noun,Vb,Adj} # She seems worried.
Ele fica calmo. {Noun,Vb,Adj} # He stays calm.
A tua ideia é excelente. {Det,Poss,Noun,Vb,Adj} # Your idea is excellent.
O chá é amargo. {Det,Noun,Vb,Adj} # The tea is bitter.
A mala é leve. {Det,Noun,Vb,Adj} # The suitcase is light.
Eles são muito ricos. {Noun,Vb,Adv,Adj} # They are very rich.
Esta cadeira é forte. {Det,Noun,Vb,Adj} # This chair is strong.
O caminho é perigoso. {Det,Noun,Vb,Adj} # The path is dangerous.
Eu tenho certeza da resposta. {Noun,Vb,Noun,Prep,Det,Noun} # I am sure of the answer.
Ela está orgulhosa do filho. {Noun,Vb,Adj,Prep,Det,Noun} # She is proud of her son.
A faca é afiada. {Det,Noun,Vb,Adj} # The knife is sharp.
A água está fria. {Det,Noun,Vb,Adj} # The water is cold.
O rapaz é alto e magro. {Det,Noun,Vb,Adj,Conj,Adj} # The boy is tall and thin.
A música é suave. {Det,Noun,Vb,Adj} # The music is soft.
A casa é velha mas bonita. {Det,Noun,Vb,Adj,Conj,Adj} # The house is old but pretty.
O carro é rápido. {Det,Noun,Vb,Adj} # The car is fast.
As ruas estão vazias. {Det,Noun,Vb,Adj} # The streets are empty.
A pergunta é difícil. {Det,Noun,Vb,Adj} # The question is difficult.

# past
Eu perdi a carteira. {Noun,Vb,Det,Noun} # I lost my wallet.
Ela vendeu o carro. {Noun,Vb,Det,Noun} # She sold the car.
Nós visitamos Roma ontem. {Noun,Vb,Noun,Date} # We visited Rome yesterday.
Choveu o dia todo. {Vb,Det,Noun,Det} # It rained all day.
Tu dormiste bem. {Noun,Vb,Adv} # You slept well.
Eles comeram no restaurante. {Noun,Vb,Prep,Det,Noun} # They ate at the restaurant.
Ela saiu esta manhã. {Noun,Vb,Det,Noun} # She left this morning.
Nós fomos à praia. {Noun,Vb,Prep,Det,Noun} # We went to the beach.
O comboio chegou atrasado. {Det,Noun,Vb,Adj} # The train arrived late.
Eu recebi uma carta. {Noun,Vb,Det,Noun} # I received a letter.
Ele escreveu um livro. {Noun,Vb,Det,Noun} # He wrote a book.
Vocês escolheram um bom vinho. {Noun,Vb,Det,Adj,Noun} # You chose a good wine.
Ela morava em Faro. {Noun,Vb,Prep,Noun} # She used to live in Faro.
Nós brincávamos na rua. {Noun,Vb,Prep,Det,Noun} # We used to play in the street.
Estava frio ontem. {Vb,Adj,Date} # It was cold yesterday.
Eu comprei um carro novo. {Noun,Vb,Det,Noun,Adj} # I bought a new car.
Ele partiu o copo. {Noun,Vb,Det,Noun} # He broke the glass.
Elas chegaram ontem à noite. {Noun,Vb,Date,Prep,Det,Noun} # They arrived last night.
O menino caiu da bicicleta. {Det,Noun,Vb,Prep,Det,Noun} # The boy fell off his bike.
Eu vi um filme ontem. {Noun,Vb,Det,Noun,Date} # I saw a movie yesterday.
Ela nasceu em março. {Noun,Vb,Prep,Date} # She was born in March.
A equipa ganhou o jogo. {Det,Noun,Vb,Det,Noun} # The team won the game.
Tu esqueceste as chaves. {Noun,Vb,Det,Noun} # You forgot the keys.
O professor explicou a lição. {Det,Noun,Vb,Det,Noun} # The teacher explained the lesson.
Eu tenho estudado muito. {Noun,Vb,Vb,Adv} # I have been studying a lot.
Ele tinha saído cedo. {Noun,Vb,Vb,Adv} # He had left early.
A casa foi construída depressa. {Det,Noun,Vb,Vb,Adv} # The house was built quickly.
Os meus avós viviam numa aldeia. {Det,Poss,Noun,Vb,Prep,Det,Noun} # My grandparents used to live in a village.
Ela abriu a janela. {Noun,Vb,Det,Noun} # She opened the window.
Nós bebemos café depois do jantar. {Noun,Vb,Noun,Adv,Prep,Det,Noun} # We drank coffee after dinner.

# future
Eu virei amanhã. {Noun,Vb,Date} # I will come tomorrow.
Ela ligará esta noite. {Noun,Vb,Det,Noun} # She will call tonight.
Nós compraremos uma casa. {Noun,Vb,Det,Noun} # We will buy a house.
Fará sol no domingo. {Vb,Noun,Prep,Det,Date} # It will be sunny on Sunday.
Tu verás os teus amigos no sábado. {Noun,Vb,Det,Poss,Noun,Prep,Det,Date} # You will see your friends on Saturday.
Eles partirão em janeiro. {Noun,Vb,Prep,Date} # They will leave in January.
Eu vou comprar leite. {Noun,Vb,Vb,Noun} # I am going to buy milk.
Ela vai cantar esta noite. {Noun,Vb,Vb,Det,Noun} # She is going to sing tonight.
Nós vamos comer fora. {Noun,Vb,Vb,Adv} # We are going to eat out.
O médico virá amanhã de manhã. {Det,Noun,Vb,Date,Prep,Noun} # The doctor will come tomorrow morning.
Vou visitar a minha avó. {Vb,Vb,Det,Poss,Noun} # I am going to visit my grandmother.
Eles vão viajar em agosto. {Noun,Vb,Vb,Prep,Date} # They are going to travel in August.
O filme vai começar agora. {Det,Noun,Vb,Vb,Adv} # The movie is going to start now.
Tu vais gostar deste livro. {Noun,Vb,Vb,Prep,Det,Noun} # You are going to like this book.
Amanhã vai chover. {Date,Vb,Vb} # It is going to rain tomorrow.
Nós vamos mudar de casa. {Noun,Vb,Vb,Prep,Noun} # We are going to move house.
Ela vai estudar em Paris. {Noun,Vb,Vb,Prep,Noun} # She is going to study in Paris.
Eu vou ligar mais tarde. {Noun,Vb,Vb,Adv,Adv} # I am going to call later.
O comboio vai chegar tarde. {Det,Noun,Vb,Vb,Adv} # The train is going to arrive late.
Vocês vão adorar a cidade. {Noun,Vb,Vb,Det,Noun} # You are going to love the city.

# negation
Ele não come carne. {Noun,Negative,Vb,Noun} # He does not eat meat.
Eu não conheço esta cidade. {Noun,Negative,Vb,Det,Noun} # I do not know this city.
Ela não trabalha ao sábado. {Noun,Negative,Vb,Prep,Det,Date} # She does not work on Saturdays.
Nós não saímos esta noite. {Noun,Negative,Vb,Det,Noun} # We are not going out tonight.
Tu não dormes bastante. {Noun,Negative,Vb,Adv} # You do not sleep enough.
Eles nunca veem televisão. {Noun,Negative,Vb,Noun} # They never watch television.
A loja não está aberta. {Det,Noun,Negative,Vb,Adj} # The store is not open.
Eu não gosto de café. {Noun,Negative,Vb,Prep,Noun} # I do not like coffee.
Não tenho dinheiro. {Negative,Vb,Noun} # I have no money.
Ela não fala inglês. {Noun,Negative,Vb,Noun} # She does not speak English.
Não entendo a pergunta. {Negative,Vb,Det,Noun} # I do not understand the question.
O carro não funciona. {Det,Noun,Negative,Vb} # The car does not work.
Nós não temos tempo. {Noun,Negative,Vb,Noun} # We do not have time.
Ele não sabe nadar. {Noun,Negative,Vb,Vb} # He cannot swim.
Não chove hoje. {Negative,Vb,Date} # It is not raining today.
Eu nunca vi o mar. {Noun,Negative,Vb,Det,Noun} # I have never seen the sea.
As crianças não querem dormir. {Det,Noun,Negative,Vb,Vb} # The children do not want to sleep.
Tu não bebes vinho. {Noun,Negative,Vb,Noun} # You do not drink wine.
Não há leite. {Negative,Vb,Noun} # There is no milk.
Ela não mora aqui. {Noun,Negative,Vb,Adv} # She does not live here.
O comboio não chegou. {Det,Noun,Negative,Vb} # The train has not arrived.
Eles não vêm amanhã. {Noun,Negative,Vb,Date} # They are not coming tomorrow.
Eu não posso sair agora. {Noun,Negative,Vb,Vb,Adv} # I cannot go out now.
Ninguém atende o telefone. {Noun,Vb,Det,Noun} # Nobody answers the phone.
Não é verdade. {Negative,Vb,Noun} # It is not true.

# questions
Onde moras? {QuestionWord,Vb} # Where do you live?
Quando chega o comboio? {QuestionWord,Vb,Det,Noun} # When does the train arrive?
Por que estás triste? {Prep,QuestionWord,Vb,Adj} # Why are you sad?
Como está a tua mãe? {QuestionWord,Vb,Det,Poss,Noun} # How is your mother?
Quem cuida das crianças? {QuestionWord,Vb,Prep,Det,Noun} # Who looks after the children?
Quanto custa este pão? {QuestionWord,Vb,Det,Noun} # How much is this bread?
Onde estão os meus sapatos? {QuestionWord,Vb,Det,Poss,Noun} # Where are my shoes?
Gostas de música? {Vb,Prep,Noun} # Do you like music?
Onde fica a biblioteca? {QuestionWord,Vb,Det,Noun} # Where is the library?
Quando começam as férias? {QuestionWord,Vb,Det,Noun} # When do the holidays start?
Como te chamas? {QuestionWord,Noun,Vb} # What is your name?
Quem comeu o bolo? {QuestionWord,Vb,Det,Noun} # Who ate the cake?
Qual é o teu nome? {QuestionWord,Vb,Det,Poss,Noun} # What is your name?
Quantos anos tens? {QuestionWord,Noun,Vb} # How old are you?
Onde trabalhas? {QuestionWord,Vb} # Where do you work?
Que horas são? {QuestionWord,Noun,Vb} # What time is it?
Quem é aquele homem? {QuestionWord,Vb,Det,Noun} # Who is that man?
Como vais para o trabalho? {QuestionWord,Vb,Prep,Det,Noun} # How do you get to work?
Quando é o teu aniversário? {QuestionWord,Vb,Det,Poss,Noun} # When is your birthday?
Onde compraste esse casaco? {QuestionWord,Vb,Det,Noun} # Where did you buy that coat?
Você fala português? {Noun,Vb,Noun} # Do you speak Portuguese?
Queres um café? {Vb,Det,Noun} # Do you want a coffee?
Qual é a tua cor preferida? {QuestionWord,Vb,Det,Poss,Noun,Adj} # What is your favourite colour?
Por que choras? {Prep,QuestionWord,Vb} # Why are you crying?
Quanto tempo dura a viagem? {QuestionWord,Noun,Vb,Det,Noun} # How long does the trip take?
Onde posso comprar selos? {QuestionWord,Vb,Vb,Noun} # Where can I buy stamps?
Quem telefonou ontem? {QuestionWord,Vb,Date} # Who phoned yesterday?
Como se escreve esta palavra? {QuestionWord,Noun,Vb,Det,Noun} # How do you spell this word?
Tens irmãos? {Vb,Noun} # Do you have siblings?
Quando voltas para casa? {QuestionWord,Vb,Prep,Noun} # When are you coming home?

# imperatives
Fecha a porta. {Vb,Det,Noun} # Close the door.
Abre a janela. {Vb,Det,Noun} # Open the window.
Dá-me o teu endereço. {Vb,Noun,Det,Poss,Noun} # Give me your address.
Não toques no quadro. {Negative,Vb,Prep,Det,Noun} # Do not touch the painting.
Espera um momento. {Vb,Det,Noun} # Wait a moment.
Vem cá. {Vb,Adv} # Come here.
Senta-te aqui. {Vb,Noun,Adv} # Sit down here.
Lava as mãos. {Vb,Det,Noun} # Wash your hands.
Come a sopa. {Vb,Det,Noun} # Eat the soup.
Fala mais devagar. {Vb,Adv,Adv} # Speak more slowly.
Escreve o teu nome. {Vb,Det,Poss,Noun} # Write your name.
Traz o pão. {Vb,Det,Noun} # Bring the bread.
Apaga a luz. {Vb,Det,Noun} # Turn off the light.
Não corras na rua. {Negative,Vb,Prep,Det,Noun} # Do not run in the street.
Ouve esta música. {Vb,Det,Noun} # Listen to this music.
Liga para a tua mãe. {Vb,Prep,Det,Poss,Noun} # Call your mother.
Compra dois pães. {Vb,Val,Noun} # Buy two loaves of bread.
Põe o casaco. {Vb,Det,Noun} # Put on your coat.
Vira à direita. {Vb,Prep,Det,Noun} # Turn right.
Arruma o quarto. {Vb,Det,Noun} # Tidy the bedroom.
Bebe muita água. {Vb,Det,Noun} # Drink a lot of water.
Não fales tão alto. {Negative,Vb,Adv,Adv} # Do not speak so loudly.
Mostra-me a fotografia. {Vb,Noun,Det,Noun} # Show me the photo.
Toma o remédio. {Vb,Det,Noun} # Take the medicine.
Olha para mim. {Vb,Prep,Noun} # Look at me.
Entra, por favor. {Vb,Prep,Noun} # Come in, please.
Ajuda o teu irmão. {Vb,Det,Poss,Noun} # Help your brother.
Lê este livro. {Vb,Det,Noun} # Read this book.
Diz a verdade. {Vb,Det,Noun} # Tell the truth.
Desliga a televisão. {Vb,Det,Noun} # Turn off the television.

# ===== level 2: slightly longer sentences =====

# level 2: at home
O meu vizinho idoso rega as flores do jardim todas as tardes. {Det,Poss,Noun,Adj,Vb,Det,Noun,Prep,Det,Noun,Det,Det,Noun} # My elderly neighbour waters the garden flowers every afternoon.
A velha máquina de lavar faz um barulho estranho à noite. {Det,Adj,Noun,Prep,Vb,Vb,Det,Noun,Adj,Prep,Det,Noun} # The old washing machine makes a strange noise at night.
Ela pendurou as cortinas novas na janela da sala. {Noun,Vb,Det,Noun,Adj,Prep,Det,Noun,Prep,Det,Noun} # She hung the new curtains on the living room window.
Nós guardamos os cobertores grossos numa gaveta grande do armário. {Noun,Vb,Det,Noun,Adj,Prep,Det,Noun,Adj,Prep,Det,Noun} # We keep the thick blankets in a big drawer of the wardrobe.
O canalizador vai consertar a torneira da cozinha amanhã de manhã. {Det,Noun,Vb,Vb,Det,Noun,Prep,Det,Noun,Date,Prep,Noun} # The plumber is going to fix the kitchen tap tomorrow morning.
Eu costumo varrer o chão da varanda antes do jantar. {Noun,Vb,Vb,Det,Noun,Prep,Det,Noun,Adv,Prep,Det,Noun} # I usually sweep the balcony floor before dinner.
As crianças deixaram os brinquedos espalhados pelo corredor. {Det,Noun,Vb,Det,Noun,Adj,Prep,Det,Noun} # The children left the toys scattered along the hallway.
Ele está a pintar a parede do quarto com tinta azul. {Noun,Vb,Prep,Vb,Det,Noun,Prep,Det,Noun,Prep,Noun,Adj} # He is painting the bedroom wall with blue paint.
A minha avó está tricotando um casaco de lã cinzento. {Det,Poss,Noun,Vb,Vb,Det,Noun,Prep,Noun,Adj} # My grandmother is knitting a grey wool cardigan.
Quando chego a casa, tiro logo os sapatos molhados. {Conj,Vb,Prep,Noun,Vb,Adv,Det,Noun,Adj} # When I get home, I take off my wet shoes right away.
O espelho grande do corredor caiu e partiu-se ontem. {Det,Noun,Adj,Prep,Det,Noun,Vb,Conj,Vb,Noun,Date} # The big hallway mirror fell and broke yesterday.
Nós precisamos de comprar uma lâmpada nova para o candeeiro. {Noun,Vb,Prep,Vb,Det,Noun,Adj,Prep,Det,Noun} # We need to buy a new bulb for the lamp.
A gata cinzenta esconde-se sempre debaixo da cama. {Det,Noun,Adj,Vb,Noun,Adv,Adv,Prep,Det,Noun} # The grey cat always hides under the bed.
Ele esqueceu-se de fechar a janela do sótão. {Noun,Vb,Noun,Prep,Vb,Det,Noun,Prep,Det,Noun} # He forgot to close the attic window.
O tapete vermelho da entrada está muito sujo e gasto. {Det,Noun,Adj,Prep,Det,Noun,Vb,Adv,Adj,Conj,Adj} # The red rug at the entrance is very dirty and worn.
Eu arrumei a despensa porque estava completamente desorganizada. {Noun,Vb,Det,Noun,Conj,Vb,Adv,Adj} # I tidied the pantry because it was completely disorganised.
Os meus pais compraram uma mesa redonda de madeira escura. {Det,Poss,Noun,Vb,Det,Noun,Adj,Prep,Noun,Adj} # My parents bought a round table of dark wood.
A chaleira elétrica que comprámos ontem já não funciona. {Det,Noun,Adj,Noun,Vb,Date,Adv,Negative,Vb} # The electric kettle that we bought yesterday no longer works.
Ela dobra a roupa lavada e guarda-a no roupeiro. {Noun,Vb,Det,Noun,Adj,Conj,Vb,Noun,Prep,Det,Noun} # She folds the washed clothes and puts them in the wardrobe.
O nosso prédio antigo não tem elevador nem garagem. {Det,Poss,Noun,Adj,Negative,Vb,Noun,Conj,Noun} # Our old building has neither a lift nor a garage.
Tu podes pôr os pratos sujos dentro da máquina. {Noun,Vb,Vb,Det,Noun,Adj,Adv,Prep,Det,Noun} # You can put the dirty plates inside the machine.
O cheiro do pão quente espalhou-se pela casa inteira. {Det,Noun,Prep,Det,Noun,Adj,Vb,Noun,Prep,Det,Noun,Adj} # The smell of warm bread spread through the whole house.
Eles mudaram os móveis pesados para o outro quarto. {Noun,Vb,Det,Noun,Adj,Prep,Det,Det,Noun} # They moved the heavy furniture to the other room.
A porta da garagem range quando alguém a abre. {Det,Noun,Prep,Det,Noun,Vb,Conj,Noun,Noun,Vb} # The garage door creaks when someone opens it.
Eu acendi a lareira porque a sala estava gelada. {Noun,Vb,Det,Noun,Conj,Det,Noun,Vb,Adj} # I lit the fireplace because the living room was freezing.

# level 2: food and cooking
A cozinheira cortou as cenouras em fatias muito finas. {Det,Noun,Vb,Det,Noun,Prep,Noun,Adv,Adj} # The cook cut the carrots into very thin slices.
Eu gosto de beber um chá de camomila depois do almoço. {Noun,Vb,Prep,Vb,Det,Noun,Prep,Noun,Adv,Prep,Det,Noun} # I like to drink a camomile tea after lunch.
O empregado simpático trouxe-nos uma garrafa de água fresca. {Det,Noun,Adj,Vb,Noun,Det,Noun,Prep,Noun,Adj} # The friendly waiter brought us a bottle of cool water.
Ela mistura os ovos com o açúcar numa taça grande. {Noun,Vb,Det,Noun,Prep,Det,Noun,Prep,Det,Noun,Adj} # She mixes the eggs with the sugar in a big bowl.
Nós vamos assar um frango inteiro com batatas pequenas. {Noun,Vb,Vb,Det,Noun,Adj,Prep,Noun,Adj} # We are going to roast a whole chicken with small potatoes.
O bolo de chocolate que fizeste estava mesmo delicioso. {Det,Noun,Prep,Noun,Noun,Vb,Vb,Adv,Adj} # The chocolate cake that you made was really delicious.
Ele tempera sempre a salada com azeite e vinagre. {Noun,Vb,Adv,Det,Noun,Prep,Noun,Conj,Noun} # He always dresses the salad with olive oil and vinegar.
A minha tia prepara um arroz de marisco muito saboroso. {Det,Poss,Noun,Vb,Det,Noun,Prep,Noun,Adv,Adj} # My aunt makes a very tasty seafood rice.
As maçãs verdes da feira são mais ácidas que as peras. {Det,Noun,Adj,Prep,Det,Noun,Vb,Adv,Adj,Conj,Det,Noun} # The green apples from the market are more sour than the pears.
Eu descasquei os alhos e piquei a cebola roxa. {Noun,Vb,Det,Noun,Conj,Vb,Det,Noun,Adj} # I peeled the garlic and chopped the red onion.
O padeiro começa a amassar o pão antes do amanhecer. {Det,Noun,Vb,Prep,Vb,Det,Noun,Adv,Prep,Det,Noun} # The baker starts kneading the bread before dawn.
Tu queres provar esta sopa de abóbora com gengibre? {Noun,Vb,Vb,Det,Noun,Prep,Noun,Prep,Noun} # Do you want to taste this pumpkin soup with ginger?
A manteiga derreteu porque ficou fora do frigorífico. {Det,Noun,Vb,Conj,Vb,Adv,Prep,Det,Noun} # The butter melted because it stayed out of the fridge.
Eles pediram dois cafés e uma fatia de tarte de amêndoa. {Noun,Vb,Val,Noun,Conj,Det,Noun,Prep,Noun,Prep,Noun} # They ordered two coffees and a slice of almond tart.
Ela está fritando os pastéis numa frigideira funda. {Noun,Vb,Vb,Det,Noun,Prep,Det,Noun,Adj} # She is frying the pastries in a deep frying pan.
O peixe grelhado do restaurante estava demasiado seco. {Det,Noun,Adj,Prep,Det,Noun,Vb,Adv,Adj} # The grilled fish at the restaurant was too dry.
Nós comemos pão torrado com queijo fresco ao lanche. {Noun,Vb,Noun,Adj,Prep,Noun,Adj,Prep,Det,Noun} # We eat toasted bread with fresh cheese at snack time.
Se juntas muita farinha, a massa fica demasiado dura. {Conj,Vb,Det,Noun,Det,Noun,Vb,Adv,Adj} # If you add a lot of flour, the dough gets too hard.
O cozinheiro lavou cuidadosamente as folhas de alface. {Det,Noun,Vb,Adv,Det,Noun,Prep,Noun} # The cook carefully washed the lettuce leaves.
A sobremesa preferida do meu filho é gelado de morango. {Det,Noun,Adj,Prep,Det,Poss,Noun,Vb,Noun,Prep,Noun} # My son's favourite dessert is strawberry ice cream.
Eu acabei de pôr a lasanha no forno quente. {Noun,Vb,Prep,Vb,Det,Noun,Prep,Det,Noun,Adj} # I have just put the lasagne in the hot oven.
As crianças não quiseram comer os legumes cozidos. {Det,Noun,Negative,Vb,Vb,Det,Noun,Adj} # The children did not want to eat the boiled vegetables.
Ela serviu-me um prato fundo de caldo verde. {Noun,Vb,Noun,Det,Noun,Adj,Prep,Noun,Adj} # She served me a deep plate of kale soup.
O sumo de laranja natural é melhor que o refrigerante. {Det,Noun,Prep,Noun,Adj,Vb,Adj,Conj,Det,Noun} # Fresh orange juice is better than the soft drink.
Nós temos de comprar leite, ovos e farinha de trigo. {Noun,Vb,Prep,Vb,Noun,Noun,Conj,Noun,Prep,Noun} # We have to buy milk, eggs and wheat flour.

# level 2: work
A nova gerente apresentou o plano anual à equipa inteira. {Det,Adj,Noun,Vb,Det,Noun,Adj,Prep,Det,Noun,Adj} # The new manager presented the annual plan to the whole team.
Eu tenho de entregar o relatório final antes de sexta. {Noun,Vb,Prep,Vb,Det,Noun,Adj,Adv,Prep,Date} # I have to hand in the final report before Friday.
O técnico de informática instalou um programa novo no meu computador. {Det,Noun,Prep,Noun,Vb,Det,Noun,Adj,Prep,Det,Poss,Noun} # The IT technician installed a new program on my computer.
Os funcionários mais antigos recebem um aumento pequeno em janeiro. {Det,Noun,Adv,Adj,Vb,Det,Noun,Adj,Prep,Date} # The longest-serving employees get a small raise in January.
Ela costuma almoçar com os colegas numa cantina barulhenta. {Noun,Vb,Vb,Prep,Det,Noun,Prep,Det,Noun,Adj} # She usually has lunch with her colleagues in a noisy canteen.
O carpinteiro mediu a tábua comprida e cortou-a ao meio. {Det,Noun,Vb,Det,Noun,Adj,Conj,Vb,Noun,Prep,Det,Noun} # The carpenter measured the long board and cut it in half.
Nós estamos a preparar uma proposta para um cliente estrangeiro. {Noun,Vb,Prep,Vb,Det,Noun,Prep,Det,Noun,Adj} # We are preparing a proposal for a foreign client.
A enfermeira do turno da noite chegou muito cansada. {Det,Noun,Prep,Det,Noun,Prep,Det,Noun,Vb,Adv,Adj} # The night-shift nurse arrived very tired.
Ele mudou de emprego porque o salário era baixo. {Noun,Vb,Prep,Noun,Conj,Det,Noun,Vb,Adj} # He changed jobs because the salary was low.
O motorista do autocarro escolar conduz com muito cuidado. {Det,Noun,Prep,Det,Noun,Adj,Vb,Prep,Det,Noun} # The school bus driver drives very carefully.
A empresa onde trabalho vai abrir uma loja nova. {Det,Noun,Conj,Vb,Vb,Vb,Det,Noun,Adj} # The company where I work is going to open a new shop.
Eu respondi a todas as mensagens urgentes antes da reunião. {Noun,Vb,Prep,Det,Det,Noun,Adj,Adv,Prep,Det,Noun} # I answered all the urgent messages before the meeting.
Os pedreiros estão levantando um muro alto de tijolo. {Det,Noun,Vb,Vb,Det,Noun,Adj,Prep,Noun} # The bricklayers are putting up a tall brick wall.
A minha chefe pediu-me um resumo curto do projeto. {Det,Poss,Noun,Vb,Noun,Det,Noun,Adj,Prep,Det,Noun} # My boss asked me for a short summary of the project.
Ele ficou no escritório até tarde para terminar a apresentação. {Noun,Vb,Prep,Det,Noun,Prep,Adv,Prep,Vb,Det,Noun} # He stayed at the office until late to finish the presentation.
A costureira coseu os botões dourados no casaco comprido. {Det,Noun,Vb,Det,Noun,Adj,Prep,Det,Noun,Adj} # The seamstress sewed the golden buttons onto the long coat.
Nós contratámos dois estagiários que falam alemão e francês. {Noun,Vb,Val,Noun,Noun,Vb,Noun,Conj,Noun} # We hired two interns who speak German and French.
O agricultor colhe as uvas maduras no fim do verão. {Det,Noun,Vb,Det,Noun,Adj,Prep,Det,Noun,Prep,Det,Noun} # The farmer picks the ripe grapes at the end of summer.
A recepcionista atende o telefone e anota os recados importantes. {Det,Noun,Vb,Det,Noun,Conj,Vb,Det,Noun,Adj} # The receptionist answers the phone and notes down the important messages.
Eu quero pedir uma semana de férias em agosto. {Noun,Vb,Vb,Det,Noun,Prep,Noun,Prep,Date} # I want to ask for a week of holiday in August.
O eletricista substituiu os fios velhos da instalação. {Det,Noun,Vb,Det,Noun,Adj,Prep,Det,Noun} # The electrician replaced the old wires of the installation.
Ela foi promovida porque trabalha muito bem em grupo. {Noun,Vb,Vb,Conj,Vb,Adv,Adv,Prep,Noun} # She was promoted because she works very well in a group.
Os operários da fábrica usam luvas grossas e capacetes amarelos. {Det,Noun,Prep,Det,Noun,Vb,Noun,Adj,Conj,Noun,Adj} # The factory workers wear thick gloves and yellow helmets.
O contabilista verificou cuidadosamente as despesas do último mês. {Det,Noun,Vb,Adv,Det,Noun,Prep,Det,Adj,Noun} # The accountant carefully checked last month's expenses.
Tu podes enviar o contrato assinado pelo correio? {Noun,Vb,Vb,Det,Noun,Adj,Prep,Det,Noun} # Can you send the signed contract by post?

# level 2: school
A professora de geografia mostrou um mapa antigo aos alunos. {Det,Noun,Prep,Noun,Vb,Det,Noun,Adj,Prep,Det,Noun} # The geography teacher showed the pupils an old map.
Os alunos mais novos visitaram um museu de ciência. {Det,Noun,Adv,Adj,Vb,Det,Noun,Prep,Noun} # The youngest pupils visited a science museum.
Eu preciso de estudar bastante para o teste de química. {Noun,Vb,Prep,Vb,Adv,Prep,Det,Noun,Prep,Noun} # I need to study a lot for the chemistry test.
Ela escreveu uma redação comprida sobre as férias de verão. {Noun,Vb,Det,Noun,Adj,Prep,Det,Noun,Prep,Noun} # She wrote a long essay about the summer holidays.
O rapaz tímido sentou-se na última fila da sala. {Det,Noun,Adj,Vb,Noun,Prep,Det,Adj,Noun,Prep,Det,Noun} # The shy boy sat down in the last row of the room.
Nós temos aulas de música duas vezes por semana. {Noun,Vb,Noun,Prep,Noun,Val,Noun,Prep,Noun} # We have music lessons twice a week.
O professor explicou o exercício difícil com muita paciência. {Det,Noun,Vb,Det,Noun,Adj,Prep,Det,Noun} # The teacher explained the difficult exercise with a lot of patience.
A biblioteca da escola empresta livros novos todas as semanas. {Det,Noun,Prep,Det,Noun,Vb,Noun,Adj,Det,Det,Noun} # The school library lends new books every week.
Ele esqueceu-se do caderno de matemática em casa. {Noun,Vb,Noun,Prep,Det,Noun,Prep,Noun,Prep,Noun} # He forgot his maths notebook at home.
As meninas estão a ensaiar uma peça para a festa. {Det,Noun,Vb,Prep,Vb,Det,Noun,Prep,Det,Noun} # The girls are rehearsing a play for the party.
Quando a campainha toca, os alunos correm para o recreio. {Conj,Det,Noun,Vb,Det,Noun,Vb,Prep,Det,Noun} # When the bell rings, the pupils run to the playground.
A diretora falou calmamente com os pais do aluno. {Det,Noun,Vb,Adv,Prep,Det,Noun,Prep,Det,Noun} # The headmistress spoke calmly with the pupil's parents.
Eu sublinhei as frases importantes com um marcador amarelo. {Noun,Vb,Det,Noun,Adj,Prep,Det,Noun,Adj} # I underlined the important sentences with a yellow marker.
O meu irmão mais velho estuda engenharia numa universidade pública. {Det,Poss,Noun,Adv,Adj,Vb,Noun,Prep,Det,Noun,Adj} # My older brother studies engineering at a public university.
Ela tirou uma nota excelente porque estudou todos os dias. {Noun,Vb,Det,Noun,Adj,Conj,Vb,Det,Det,Noun} # She got an excellent mark because she studied every day.
Os estudantes fizeram muitas perguntas interessantes durante a palestra. {Det,Noun,Vb,Det,Noun,Adj,Prep,Det,Noun} # The students asked many interesting questions during the talk.
O livro que o professor recomendou é bastante caro. {Det,Noun,Noun,Det,Noun,Vb,Vb,Adv,Adj} # The book that the teacher recommended is quite expensive.
Nós aprendemos a contar até cem em inglês. {Noun,Vb,Prep,Vb,Prep,Val,Prep,Noun} # We learned to count to a hundred in English.
A turma inteira cantou uma canção alegre no pátio. {Det,Noun,Adj,Vb,Det,Noun,Adj,Prep,Det,Noun} # The whole class sang a cheerful song in the courtyard.
Tu consegues resolver este problema sem a calculadora? {Noun,Vb,Vb,Det,Noun,Prep,Det,Noun} # Can you solve this problem without the calculator?
A minha colega emprestou-me os apontamentos da aula passada. {Det,Poss,Noun,Vb,Noun,Det,Noun,Prep,Det,Noun,Adj} # My classmate lent me the notes from the last lesson.
Ele desenhou um castelo enorme numa folha de papel branco. {Noun,Vb,Det,Noun,Adj,Prep,Det,Noun,Prep,Noun,Adj} # He drew a huge castle on a sheet of white paper.
O exame de história começa às nove e termina às onze. {Det,Noun,Prep,Noun,Vb,Prep,Det,Val,Conj,Vb,Prep,Det,Val} # The history exam starts at nine and ends at eleven.
As crianças pequenas aprendem as letras com jogos simples. {Det,Noun,Adj,Vb,Det,Noun,Prep,Noun,Adj} # Small children learn the letters with simple games.
Eu gostava de aprender japonês, mas não tenho tempo. {Noun,Vb,Prep,Vb,Noun,Conj,Negative,Vb,Noun} # I would like to learn Japanese, but I have no time.

# level 2: travel and transport
O comboio rápido para o Porto parte da estação central. {Det,Noun,Adj,Prep,Det,Noun,Vb,Prep,Det,Noun,Adj} # The fast train to Porto leaves from the central station.
Nós alugámos um carro pequeno para visitar as aldeias vizinhas. {Noun,Vb,Det,Noun,Adj,Prep,Vb,Det,Noun,Adj} # We rented a small car to visit the neighbouring villages.
A senhora idosa pediu ajuda ao motorista do táxi. {Det,Noun,Adj,Vb,Noun,Prep,Det,Noun,Prep,Det,Noun} # The elderly lady asked the taxi driver for help.
Eu perdi o meu cartão de embarque no aeroporto. {Noun,Vb,Det,Poss,Noun,Prep,Noun,Prep,Det,Noun} # I lost my boarding pass at the airport.
Os turistas alemães tiraram muitas fotografias da ponte antiga. {Det,Noun,Adj,Vb,Det,Noun,Prep,Det,Noun,Adj} # The German tourists took many photographs of the old bridge.
Ela vai viajar sozinha pela costa durante duas semanas. {Noun,Vb,Vb,Adj,Prep,Det,Noun,Prep,Val,Noun} # She is going to travel alone along the coast for two weeks.
O avião aterrou com uma hora de atraso por causa do nevoeiro. {Det,Noun,Vb,Prep,Det,Noun,Prep,Noun,Prep,Noun,Prep,Det,Noun} # The plane landed an hour late because of the fog.
Nós ficámos num hotel modesto perto da praia. {Noun,Vb,Prep,Det,Noun,Adj,Adv,Prep,Det,Noun} # We stayed in a modest hotel near the beach.
O guia local levou-nos a uma cascata escondida na serra. {Det,Noun,Adj,Vb,Noun,Prep,Det,Noun,Adj,Prep,Det,Noun} # The local guide took us to a waterfall hidden in the hills.
Tu tens de mostrar o bilhete ao revisor do comboio. {Noun,Vb,Prep,Vb,Det,Noun,Prep,Det,Noun,Prep,Det,Noun} # You have to show the ticket to the train conductor.
A estrada estreita da montanha tem muitas curvas perigosas. {Det,Noun,Adj,Prep,Det,Noun,Vb,Det,Noun,Adj} # The narrow mountain road has many dangerous bends.
Eles esperaram pelo barco durante quase uma hora. {Noun,Vb,Prep,Det,Noun,Prep,Adv,Det,Noun} # They waited for the boat for almost an hour.
Eu guardei os passaportes numa bolsa pequena dentro da mochila. {Noun,Vb,Det,Noun,Prep,Det,Noun,Adj,Adv,Prep,Det,Noun} # I kept the passports in a small pouch inside the backpack.
O ônibus estava tão cheio que viajamos em pé. {Det,Noun,Vb,Adv,Adj,Conj,Vb,Prep,Noun} # The bus was so full that we travelled standing up.
A cidade que visitámos no verão passado era lindíssima. {Det,Noun,Noun,Vb,Prep,Det,Noun,Adj,Vb,Adj} # The city that we visited last summer was gorgeous.
Nós queremos conhecer as ilhas dos Açores no próximo ano. {Noun,Vb,Vb,Det,Noun,Prep,Det,Noun,Prep,Det,Adj,Noun} # We want to see the Azores islands next year.
O ciclista atravessou a ponte e seguiu pela ciclovia. {Det,Noun,Vb,Det,Noun,Conj,Vb,Prep,Det,Noun} # The cyclist crossed the bridge and carried on along the cycle path.
Ela comprou um mapa detalhado e um guia de bolso. {Noun,Vb,Det,Noun,Adj,Conj,Det,Noun,Prep,Noun} # She bought a detailed map and a pocket guide.
Os passageiros desceram do metro e subiram as escadas rolantes. {Det,Noun,Vb,Prep,Det,Noun,Conj,Vb,Det,Noun,Adj} # The passengers got off the metro and went up the escalator.
O voo foi cancelado porque havia uma tempestade forte. {Det,Noun,Vb,Vb,Conj,Vb,Det,Noun,Adj} # The flight was cancelled because there was a strong storm.
Eu costumo levar apenas uma mala leve quando viajo. {Noun,Vb,Vb,Adv,Det,Noun,Adj,Conj,Vb} # I usually take only a light suitcase when I travel.
A balsa atravessa o rio largo em vinte minutos. {Det,Noun,Vb,Det,Noun,Adj,Prep,Val,Noun} # The ferry crosses the wide river in twenty minutes.
Eles pararam numa bomba de gasolina para encher o depósito. {Noun,Vb,Prep,Det,Noun,Prep,Noun,Prep,Vb,Det,Noun} # They stopped at a petrol station to fill the tank.
O hotel onde ficámos tinha uma vista maravilhosa sobre o vale. {Det,Noun,Conj,Vb,Vb,Det,Noun,Adj,Prep,Det,Noun} # The hotel where we stayed had a wonderful view over the valley.
Nós chegámos tarde porque o trânsito estava completamente parado. {Noun,Vb,Adv,Conj,Det,Noun,Vb,Adv,Adj} # We arrived late because the traffic was completely stopped.

# level 2: weather and nature
O vento forte derrubou vários ramos secos do pinheiro. {Det,Noun,Adj,Vb,Det,Noun,Adj,Prep,Det,Noun} # The strong wind knocked down several dry branches of the pine tree.
As nuvens escuras cobriram o céu durante a tarde inteira. {Det,Noun,Adj,Vb,Det,Noun,Prep,Det,Noun,Adj} # The dark clouds covered the sky for the whole afternoon.
Um rebanho de ovelhas brancas pastava calmamente na encosta. {Det,Noun,Prep,Noun,Adj,Vb,Adv,Prep,Det,Noun} # A flock of white sheep was grazing calmly on the hillside.
A chuva miudinha molhou a roupa estendida no quintal. {Det,Noun,Adj,Vb,Det,Noun,Adj,Prep,Det,Noun} # The drizzle wet the washing hung out in the yard.
Os pássaros pequenos fazem os ninhos nas árvores altas. {Det,Noun,Adj,Vb,Det,Noun,Prep,Det,Noun,Adj} # Small birds make their nests in the tall trees.
O rio transbordou porque choveu durante três dias seguidos. {Det,Noun,Vb,Conj,Vb,Prep,Val,Noun,Adj} # The river overflowed because it rained for three days in a row.
Nós vimos um veado jovem a correr pela floresta. {Noun,Vb,Det,Noun,Adj,Prep,Vb,Prep,Det,Noun} # We saw a young deer running through the forest.
As andorinhas voltam sempre à nossa aldeia na primavera. {Det,Noun,Vb,Adv,Prep,Det,Poss,Noun,Prep,Det,Noun} # The swallows always come back to our village in spring.
O sol de inverno aquece pouco, mas ilumina a cozinha. {Det,Noun,Prep,Noun,Vb,Adv,Conj,Vb,Det,Noun} # The winter sun gives little warmth, but it lights up the kitchen.
Uma camada fina de gelo cobria o lago de manhã. {Det,Noun,Adj,Prep,Noun,Vb,Det,Noun,Prep,Noun} # A thin layer of ice covered the lake in the morning.
O jardineiro podou as roseiras e regou a horta. {Det,Noun,Vb,Det,Noun,Conj,Vb,Det,Noun} # The gardener pruned the rose bushes and watered the vegetable garden.
As ondas altas batiam com força contra as rochas. {Det,Noun,Adj,Vb,Prep,Noun,Prep,Det,Noun} # The high waves beat hard against the rocks.
Hoje o céu está limpo e a temperatura é agradável. {Date,Det,Noun,Vb,Adj,Conj,Det,Noun,Vb,Adj} # Today the sky is clear and the temperature is pleasant.
Um gato preto subiu ao telhado da casa vizinha. {Det,Noun,Adj,Vb,Prep,Det,Noun,Prep,Det,Noun,Adj} # A black cat climbed onto the roof of the house next door.
As folhas amarelas caem lentamente das árvores do parque. {Det,Noun,Adj,Vb,Adv,Prep,Det,Noun,Prep,Det,Noun} # The yellow leaves fall slowly from the trees in the park.
O trovão assustou o cão, que se escondeu logo. {Det,Noun,Vb,Det,Noun,Noun,Noun,Vb,Adv} # The thunder scared the dog, which hid straight away.
Nós apanhámos cogumelos frescos num bosque húmido e sombrio. {Noun,Vb,Noun,Adj,Prep,Det,Noun,Adj,Conj,Adj} # We picked fresh mushrooms in a damp and shady wood.
A neve derreteu depressa quando o sol apareceu. {Det,Noun,Vb,Adv,Conj,Det,Noun,Vb} # The snow melted quickly when the sun came out.
Os pescadores saem para o mar antes da madrugada. {Det,Noun,Vb,Prep,Det,Noun,Adv,Prep,Det,Noun} # The fishermen go out to sea before dawn.
Uma abelha pousou na flor roxa e ficou imóvel. {Det,Noun,Vb,Prep,Det,Noun,Adj,Conj,Vb,Adj} # A bee landed on the purple flower and stayed still.
O verão passado foi muito quente e bastante seco. {Det,Noun,Adj,Vb,Adv,Adj,Conj,Adv,Adj} # Last summer was very hot and quite dry.
As cabras selvagens sobem facilmente as encostas rochosas. {Det,Noun,Adj,Vb,Adv,Det,Noun,Adj} # The wild goats easily climb the rocky slopes.
Vai chover amanhã, por isso leva um casaco impermeável. {Vb,Vb,Date,Prep,Noun,Vb,Det,Noun,Adj} # It is going to rain tomorrow, so take a waterproof coat.
O pastor levou o gado para um campo mais verde. {Det,Noun,Vb,Det,Noun,Prep,Det,Noun,Adv,Adj} # The shepherd took the cattle to a greener field.
A lua cheia iluminava o caminho estreito entre as vinhas. {Det,Noun,Adj,Vb,Det,Noun,Adj,Prep,Det,Noun} # The full moon lit up the narrow path between the vineyards.

# level 2: health and the body
A médica receitou um xarope amargo para a tosse. {Det,Noun,Vb,Det,Noun,Adj,Prep,Det,Noun} # The doctor prescribed a bitter syrup for the cough.
Eu torci o tornozelo esquerdo durante o treino de ontem. {Noun,Vb,Det,Noun,Adj,Prep,Det,Noun,Prep,Date} # I twisted my left ankle during yesterday's training.
O dentista arrancou-lhe um dente estragado sem dor. {Det,Noun,Vb,Noun,Det,Noun,Adj,Prep,Noun} # The dentist pulled out his bad tooth without pain.
Ela tem de tomar dois comprimidos depois de cada refeição. {Noun,Vb,Prep,Vb,Val,Noun,Adv,Prep,Det,Noun} # She has to take two tablets after each meal.
O menino caiu da bicicleta e arranhou os joelhos. {Det,Noun,Vb,Prep,Det,Noun,Conj,Vb,Det,Noun} # The boy fell off his bike and scraped his knees.
Nós fazemos exercício físico três vezes por semana. {Noun,Vb,Noun,Adj,Val,Noun,Prep,Noun} # We do physical exercise three times a week.
A enfermeira mediu a febre e a tensão do doente. {Det,Noun,Vb,Det,Noun,Conj,Det,Noun,Prep,Det,Noun} # The nurse measured the patient's temperature and blood pressure.
Ele deixou de fumar porque tinha muita falta de ar. {Noun,Vb,Prep,Vb,Conj,Vb,Det,Noun,Prep,Noun} # He stopped smoking because he was very short of breath.
Eu sinto uma dor aguda nas costas quando me levanto. {Noun,Vb,Det,Noun,Adj,Prep,Det,Noun,Conj,Noun,Vb} # I feel a sharp pain in my back when I get up.
O cirurgião explicou a operação à família com calma. {Det,Noun,Vb,Det,Noun,Prep,Det,Noun,Prep,Noun} # The surgeon calmly explained the operation to the family.
Ela começou a correr devagar para fortalecer as pernas. {Noun,Vb,Prep,Vb,Adv,Prep,Vb,Det,Noun} # She started running slowly to strengthen her legs.
O avô usa óculos grossos porque vê muito mal. {Det,Noun,Vb,Noun,Adj,Conj,Vb,Adv,Adv} # Grandfather wears thick glasses because he sees very badly.
A ferida pequena no dedo já está quase curada. {Det,Noun,Adj,Prep,Det,Noun,Adv,Vb,Adv,Adj} # The small wound on the finger is already almost healed.
Tu deves beber bastante água e descansar mais. {Noun,Vb,Vb,Det,Noun,Conj,Vb,Adv} # You should drink plenty of water and rest more.
O farmacêutico recomendou uma pomada suave para a pele seca. {Det,Noun,Vb,Det,Noun,Adj,Prep,Det,Noun,Adj} # The pharmacist recommended a mild ointment for dry skin.
Eu marquei uma consulta para a próxima terça de manhã. {Noun,Vb,Det,Noun,Prep,Det,Adj,Date,Prep,Noun} # I booked an appointment for next Tuesday morning.
A criança doente dormiu a tarde inteira no sofá. {Det,Noun,Adj,Vb,Det,Noun,Adj,Prep,Det,Noun} # The sick child slept the whole afternoon on the couch.
Ele sente-se fraco porque não comeu nada hoje. {Noun,Vb,Noun,Adj,Conj,Negative,Vb,Noun,Date} # He feels weak because he has eaten nothing today.
Os médicos do hospital trabalham muitas horas seguidas. {Det,Noun,Prep,Det,Noun,Vb,Det,Noun,Adj} # The hospital doctors work many hours in a row.
Ela partiu o braço direito quando escorregou no gelo. {Noun,Vb,Det,Noun,Adj,Conj,Vb,Prep,Det,Noun} # She broke her right arm when she slipped on the ice.
O meu pai faz uma caminhada longa todas as manhãs. {Det,Poss,Noun,Vb,Det,Noun,Adj,Det,Det,Noun} # My father goes for a long walk every morning.
A vacina protege as crianças contra várias doenças graves. {Det,Noun,Vb,Det,Noun,Prep,Det,Noun,Adj} # The vaccine protects children against several serious diseases.
Eu estou constipado e tenho a garganta muito inflamada. {Noun,Vb,Adj,Conj,Vb,Det,Noun,Adv,Adj} # I have a cold and my throat is very inflamed.
O fisioterapeuta ensinou-me alguns exercícios simples para o ombro. {Det,Noun,Vb,Noun,Det,Noun,Adj,Prep,Det,Noun} # The physiotherapist taught me some simple exercises for the shoulder.
Ela lava sempre as mãos com sabão antes de comer. {Noun,Vb,Adv,Det,Noun,Prep,Noun,Adv,Prep,Vb} # She always washes her hands with soap before eating.

# level 2: shopping and money
A vendedora embrulhou o presente num papel brilhante. {Det,Noun,Vb,Det,Noun,Prep,Det,Noun,Adj} # The shop assistant wrapped the gift in shiny paper.
Eu comprei um par de sapatilhas confortáveis para caminhar. {Noun,Vb,Det,Noun,Prep,Noun,Adj,Prep,Vb} # I bought a pair of comfortable trainers for walking.
O casaco de couro castanho custa quase duzentos euros. {Det,Noun,Prep,Noun,Adj,Vb,Adv,Val,Noun} # The brown leather jacket costs almost two hundred euros.
Ela trocou a blusa azul por uma camisola mais larga. {Noun,Vb,Det,Noun,Adj,Prep,Det,Noun,Adv,Adj} # She exchanged the blue blouse for a looser sweater.
Nós fomos ao supermercado e enchemos o carrinho de compras. {Noun,Vb,Prep,Det,Noun,Conj,Vb,Det,Noun,Prep,Noun} # We went to the supermarket and filled the shopping trolley.
O talho da esquina vende carne fresca a bom preço. {Det,Noun,Prep,Det,Noun,Vb,Noun,Adj,Prep,Adj,Noun} # The butcher's on the corner sells fresh meat at a good price.
Tu podes pagar em dinheiro ou com cartão de crédito. {Noun,Vb,Vb,Prep,Noun,Conj,Prep,Noun,Prep,Noun} # You can pay in cash or by credit card.
A loja de brinquedos estava cheia de crianças barulhentas. {Det,Noun,Prep,Noun,Vb,Adj,Prep,Noun,Adj} # The toy shop was full of noisy children.
Eu devolvi o telemóvel porque o ecrã estava riscado. {Noun,Vb,Det,Noun,Conj,Det,Noun,Vb,Adj} # I returned the mobile phone because the screen was scratched.
Ele gastou todo o ordenado em roupa e sapatos caros. {Noun,Vb,Det,Det,Noun,Prep,Noun,Conj,Noun,Adj} # He spent his whole wage on clothes and expensive shoes.
A florista preparou um ramo bonito de tulipas amarelas. {Det,Noun,Vb,Det,Noun,Adj,Prep,Noun,Adj} # The florist made up a pretty bunch of yellow tulips.
Os preços da fruta subiram bastante este mês. {Det,Noun,Prep,Det,Noun,Vb,Adv,Det,Noun} # Fruit prices went up quite a lot this month.
Nós encontrámos uma cadeira antiga numa feira de velharias. {Noun,Vb,Det,Noun,Adj,Prep,Det,Noun,Prep,Noun} # We found an old chair at a flea market.
Ela experimentou três vestidos, mas não gostou de nenhum. {Noun,Vb,Val,Noun,Conj,Negative,Vb,Prep,Noun} # She tried on three dresses, but did not like any of them.
O relógio que queres comprar é demasiado caro. {Det,Noun,Noun,Vb,Vb,Vb,Adv,Adj} # The watch that you want to buy is too expensive.
A mercearia do bairro fecha mais cedo ao sábado. {Det,Noun,Prep,Det,Noun,Vb,Adv,Adv,Prep,Det,Date} # The neighbourhood grocery closes earlier on Saturdays.
Eu procuro uma estante estreita para o meu escritório. {Noun,Vb,Det,Noun,Adj,Prep,Det,Poss,Noun} # I am looking for a narrow bookcase for my study.
O empregado da livraria encomendou o dicionário que eu queria. {Det,Noun,Prep,Det,Noun,Vb,Det,Noun,Noun,Noun,Vb} # The bookshop assistant ordered the dictionary that I wanted.
Eles venderam a mota velha por um preço razoável. {Noun,Vb,Det,Noun,Adj,Prep,Det,Noun,Adj} # They sold the old motorbike for a reasonable price.
A cliente pediu um desconto porque a caixa estava amassada. {Det,Noun,Vb,Det,Noun,Conj,Det,Noun,Vb,Adj} # The customer asked for a discount because the box was dented.
Nós vamos poupar dinheiro para comprar uma casa maior. {Noun,Vb,Vb,Noun,Prep,Vb,Det,Noun,Adj} # We are going to save money to buy a bigger house.
O sapateiro colou a sola e engraxou as botas. {Det,Noun,Vb,Det,Noun,Conj,Vb,Det,Noun} # The cobbler glued the sole and polished the boots.
Ela escolheu um perfume suave para oferecer à madrinha. {Noun,Vb,Det,Noun,Adj,Prep,Vb,Prep,Det,Noun} # She chose a mild perfume to give to her godmother.
As lojas do centro comercial abrem às dez da manhã. {Det,Noun,Prep,Det,Noun,Adj,Vb,Prep,Det,Val,Prep,Det,Noun} # The shops in the shopping centre open at ten in the morning.
Eu paguei a conta da luz com atraso este mês. {Noun,Vb,Det,Noun,Prep,Det,Noun,Prep,Noun,Det,Noun} # I paid the electricity bill late this month.

# level 2: family and people
A minha prima mais nova casou-se com um músico italiano. {Det,Poss,Noun,Adv,Adj,Vb,Noun,Prep,Det,Noun,Adj} # My youngest cousin married an Italian musician.
O avô contava-nos histórias engraçadas da sua infância. {Det,Noun,Vb,Noun,Noun,Adj,Prep,Det,Poss,Noun} # Grandfather used to tell us funny stories from his childhood.
Os nossos vizinhos novos convidaram-nos para um churrasco. {Det,Poss,Noun,Adj,Vb,Noun,Prep,Det,Noun} # Our new neighbours invited us to a barbecue.
Ela parece-se muito com a irmã mais velha. {Noun,Vb,Noun,Adv,Prep,Det,Noun,Adv,Adj} # She looks a lot like her older sister.
O bebé pequenino dorme tranquilamente no colo da mãe. {Det,Noun,Adj,Vb,Adv,Prep,Det,Noun,Prep,Det,Noun} # The tiny baby sleeps peacefully on his mother's lap.
Nós visitamos os avós maternos todos os domingos. {Noun,Vb,Det,Noun,Adj,Det,Det,Date} # We visit our maternal grandparents every Sunday.
O meu cunhado ajudou-me a carregar as caixas pesadas. {Det,Poss,Noun,Vb,Noun,Prep,Vb,Det,Noun,Adj} # My brother-in-law helped me carry the heavy boxes.
A filha do casal estuda medicina numa cidade distante. {Det,Noun,Prep,Det,Noun,Vb,Noun,Prep,Det,Noun,Adj} # The couple's daughter studies medicine in a distant city.
Eles discutiram ontem, mas já fizeram as pazes. {Noun,Vb,Date,Conj,Adv,Vb,Det,Noun} # They argued yesterday, but they have already made up.
O tio Manuel trouxe um presente enorme para o afilhado. {Det,Noun,Noun,Vb,Det,Noun,Adj,Prep,Det,Noun} # Uncle Manuel brought a huge present for his godson.
A madrinha da noiva chorou durante a cerimónia inteira. {Det,Noun,Prep,Det,Noun,Vb,Prep,Det,Noun,Adj} # The bride's godmother cried through the whole ceremony.
Eu telefono à minha irmã quando tenho saudades dela. {Noun,Vb,Prep,Det,Poss,Noun,Conj,Vb,Noun,Prep,Noun} # I phone my sister when I miss her.
Os gémeos gostam de vestir roupas iguais na escola. {Det,Noun,Vb,Prep,Vb,Noun,Adj,Prep,Det,Noun} # The twins like to wear matching clothes at school.
A senhora que mora ao lado é muito simpática. {Det,Noun,Noun,Vb,Prep,Det,Noun,Vb,Adv,Adj} # The lady who lives next door is very nice.
O meu sogro reformou-se depois de quarenta anos de trabalho. {Det,Poss,Noun,Vb,Noun,Adv,Prep,Val,Noun,Prep,Noun} # My father-in-law retired after forty years of work.
Ela cuida do pai doente com muita dedicação. {Noun,Vb,Prep,Det,Noun,Adj,Prep,Det,Noun} # She looks after her sick father with great dedication.
As crianças abraçaram a avó quando ela chegou. {Det,Noun,Vb,Det,Noun,Conj,Noun,Vb} # The children hugged their grandmother when she arrived.
O rapaz alto de camisa verde é o meu primo. {Det,Noun,Adj,Prep,Noun,Adj,Vb,Det,Poss,Noun} # The tall boy in the green shirt is my cousin.
Nós jantamos juntos sempre que a família se reúne. {Noun,Vb,Adj,Adv,Conj,Det,Noun,Noun,Vb} # We have dinner together whenever the family gets together.
A minha mãe ensinou-me a coser e a bordar. {Det,Poss,Noun,Vb,Noun,Prep,Vb,Conj,Prep,Vb} # My mother taught me to sew and to embroider.
O casal jovem adotou um cão abandonado no mês passado. {Det,Noun,Adj,Vb,Det,Noun,Adj,Prep,Det,Noun,Adj} # The young couple adopted an abandoned dog last month.
Ele escreve cartas compridas à namorada que vive longe. {Noun,Vb,Noun,Adj,Prep,Det,Noun,Noun,Vb,Adv} # He writes long letters to his girlfriend who lives far away.
Os pais dela ofereceram-lhe uma viagem pelo aniversário. {Det,Noun,Prep,Noun,Vb,Noun,Det,Noun,Prep,Det,Noun} # Her parents gave her a trip for her birthday.
A nossa bisavó tem noventa anos e ainda cozinha sozinha. {Det,Poss,Noun,Vb,Val,Noun,Conj,Adv,Vb,Adj} # Our great-grandmother is ninety and still cooks on her own.
O irmão mais novo imita todos os meus gestos. {Det,Noun,Adv,Adj,Vb,Det,Det,Poss,Noun} # The youngest brother copies all my gestures.

# level 2: around town and leisure
A câmara municipal plantou árvores novas ao longo da avenida. {Det,Noun,Adj,Vb,Noun,Adj,Prep,Det,Noun,Prep,Det,Noun} # The town council planted new trees along the avenue.
Os bombeiros apagaram rapidamente o incêndio no armazém abandonado. {Det,Noun,Vb,Adv,Det,Noun,Prep,Det,Noun,Adj} # The firefighters quickly put out the fire in the abandoned warehouse.
Nós passeamos de bicicleta pela margem do rio ao domingo. {Noun,Vb,Prep,Noun,Prep,Det,Noun,Prep,Det,Noun,Prep,Det,Date} # We go cycling along the river bank on Sundays.
O café da praça serve uns bolos caseiros muito bons. {Det,Noun,Prep,Det,Noun,Vb,Det,Noun,Adj,Adv,Adj} # The café on the square serves some very good homemade cakes.
A banda da vila tocou músicas tradicionais na festa. {Det,Noun,Prep,Det,Noun,Vb,Noun,Adj,Prep,Det,Noun} # The village band played traditional tunes at the festival.
Eu gosto de ler romances policiais antes de adormecer. {Noun,Vb,Prep,Vb,Noun,Adj,Adv,Prep,Vb} # I like to read detective novels before falling asleep.
Os rapazes jogam futebol num campo de terra batida. {Det,Noun,Vb,Noun,Prep,Det,Noun,Prep,Noun,Adj} # The boys play football on a dirt pitch.
Ela está aprendendo a tocar violino numa escola de música. {Noun,Vb,Vb,Prep,Vb,Noun,Prep,Det,Noun,Prep,Noun} # She is learning to play the violin at a music school.
O teatro velho da cidade vai reabrir em setembro. {Det,Noun,Adj,Prep,Det,Noun,Vb,Vb,Prep,Date} # The city's old theatre is going to reopen in September.
Nós assistimos a um concerto fantástico ao ar livre. {Noun,Vb,Prep,Det,Noun,Adj,Prep,Det,Noun,Adj} # We went to a fantastic open-air concert.
A piscina municipal fecha durante os meses mais frios. {Det,Noun,Adj,Vb,Prep,Det,Noun,Adv,Adj} # The municipal swimming pool closes during the coldest months.
Ele pinta paisagens coloridas e vende-as na feira. {Noun,Vb,Noun,Adj,Conj,Vb,Noun,Prep,Det,Noun} # He paints colourful landscapes and sells them at the market.
O polícia mandou parar o carro que seguia depressa. {Det,Noun,Vb,Vb,Det,Noun,Noun,Vb,Adv} # The policeman ordered the car that was going fast to stop.
As ruas estreitas do bairro antigo enchem-se de turistas. {Det,Noun,Adj,Prep,Det,Noun,Adj,Vb,Noun,Prep,Noun} # The narrow streets of the old quarter fill up with tourists.
Eu vou correr no parque quando o tempo melhora. {Noun,Vb,Vb,Prep,Det,Noun,Conj,Det,Noun,Vb} # I go running in the park when the weather improves.
A equipa local ganhou o jogo com dois golos tardios. {Det,Noun,Adj,Vb,Det,Noun,Prep,Val,Noun,Adj} # The local team won the game with two late goals.
O mercado coberto vende peixe fresco todas as manhãs. {Det,Noun,Adj,Vb,Noun,Adj,Det,Det,Noun} # The covered market sells fresh fish every morning.
Nós costumamos jogar xadrez à noite depois do jantar. {Noun,Vb,Vb,Noun,Prep,Det,Noun,Adv,Prep,Det,Noun} # We usually play chess at night after dinner.
Ela tirou fotografias lindas do castelo iluminado. {Noun,Vb,Noun,Adj,Prep,Det,Noun,Adj} # She took beautiful photographs of the floodlit castle.
O museu que abriu no centro tem entrada gratuita. {Det,Noun,Noun,Vb,Prep,Det,Noun,Vb,Noun,Adj} # The museum that opened in the centre has free admission.
Os miúdos construíram uma cabana pequena com tábuas velhas. {Det,Noun,Vb,Det,Noun,Adj,Prep,Noun,Adj} # The kids built a small hut with old boards.
Eu queria ver o filme novo, mas a sala estava esgotada. {Noun,Vb,Vb,Det,Noun,Adj,Conj,Det,Noun,Vb,Adj} # I wanted to see the new film, but the screening was sold out.
A orquestra ensaia duas vezes por semana no salão paroquial. {Det,Noun,Vb,Val,Noun,Prep,Noun,Prep,Det,Noun,Adj} # The orchestra rehearses twice a week in the parish hall.
Ele nadou até à outra margem do lago sem parar. {Noun,Vb,Prep,Prep,Det,Det,Noun,Prep,Det,Noun,Prep,Vb} # He swam to the other shore of the lake without stopping.
O jardim público fica mesmo atrás da igreja matriz. {Det,Noun,Adj,Vb,Adv,Adv,Prep,Det,Noun,Noun} # The public garden is right behind the parish church.
`

test('tagger-spec:', function (t) {
  nlp.assertSpec(t, spec, here)
  t.end()
})
