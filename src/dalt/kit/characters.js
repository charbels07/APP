/** Dālt · Personnages CAA. Générateur SVG sans dépendance, dessin en coordonnées locales.
 * Le portrait, l'expression, les mains et les objets de la scène restent séparés.
 */
export const choices=Object.freeze({
 age:['child','teen','adult','senior'],
 gender:['neutral','woman','man'],
 hairStyle:['short','side','coils','bob','long','pony','crop','bald'],
 headwear:['none','hijab','ghutra','shemagh','kufi'],
 glasses:['none','round','square'],
 beard:['none','short','full','moustache'],
 outfit:['tee','polo','long','tunic']
});
export const defaultColors=Object.freeze({skin:'#f3ab72',hair:'#583637',eyes:'#623c27',clothes:'#00b5ac',pants:'#364566',cover:'#f8f7f2',checks:'#d6474f'});
export function avatar(input={}){
 if(!input||typeof input!=='object'||Array.isArray(input))throw Error('Profil de personnage incorrect');
 const a={};
 for(const [key,values] of Object.entries(choices)){
   const val=input[key]??values[0];
   if(!values.includes(val))throw Error('Option incorrecte '+key);
   a[key]=val;
 }
 a.agal=input.agal??true;if(typeof a.agal!=='boolean')throw Error('Agal incorrect');
 a.colors={...defaultColors};
 if(a.age==='senior')a.colors.hair='#bec0cd';
 if(a.headwear==='hijab')a.colors.cover='#853f78';
 if(input.colors!=null){
  for(const [k,v]of Object.entries(input.colors)){
   if(!Object.hasOwn(defaultColors,k)||typeof v!=='string'||!/^#[\da-fA-F]{6}$/.test(v))throw Error('Couleur incorrecte '+k);
   a.colors[k]=v.toLowerCase()
  }
 }
 return a
}
export const presets={
 child:{hairStyle:'coils',colors:{skin:'#b96c3c',hair:'#40323b',clothes:'#ffca16'}},
 pony:{hairStyle:'pony',gender:'woman',colors:{hair:'#754338',skin:'#ffbc81',clothes:'#f95b59'}},
 school:{hairStyle:'side',glasses:'round',colors:{hair:'#68413a',skin:'#ffb979'}},
 teen:{age:'teen',hairStyle:'short',colors:{skin:'#da8854',hair:'#322833',clothes:'#569ae3'}},
 woman:{age:'adult',gender:'woman',hairStyle:'long',outfit:'polo',colors:{clothes:'#e25b4c',hair:'#60372a'}},
 man:{age:'adult',gender:'man',hairStyle:'side',outfit:'polo',colors:{clothes:'#659ad5',skin:'#e9a469'}},
 hijab:{age:'adult',gender:'woman',headwear:'hijab',outfit:'long',colors:{skin:'#e9a267',clothes:'#117e84',cover:'#8b427c'}},
 ghutra:{age:'adult',gender:'man',beard:'short',headwear:'ghutra',outfit:'tunic',colors:{clothes:'#fbfaf6',skin:'#ec9e61',hair:'#2a2831'}},
 shemagh:{age:'adult',gender:'man',beard:'short',headwear:'shemagh',outfit:'tunic',colors:{clothes:'#f6f5ef',skin:'#bf7146',hair:'#262434'}},
 kufi:{age:'adult',gender:'man',headwear:'kufi',hairStyle:'crop',outfit:'tunic',colors:{skin:'#89452c',hair:'#24202a',clothes:'#178997'}},
 senior:{age:'senior',gender:'woman',hairStyle:'bob',glasses:'round',colors:{skin:'#f1ad72',clothes:'#986493'}},
 elder:{age:'senior',gender:'man',hairStyle:'crop',glasses:'square',beard:'full',outfit:'polo',colors:{skin:'#ce804c',clothes:'#138f88'}}
};
export function initialAvatar(key){return avatar(presets[key]||presets.child)}
export function presetForArt(id){
 const k=id.replace(/\.person$/,'');
 if(k==='wake.alarm')return 'man';if(k==='read.tablet')return 'senior';if(k==='blow.candle')return 'hijab';
 if(['run','sit','down','look','quiet','wave','push','yawn','brush.teeth','blow','draw','paint','glue','erase'].includes(k))return 'pony';
 if(['jump','squat','lie.down','speak','laugh','clap','stretch','blow.nose','read','colour','build'].includes(k))return 'school';
 if(k==='wash.face')return 'teen';
 return 'child'
}
export const poseIds=['walk','run','jump','sit','stand','squat','up','down','lie.down','look','listen','speak','smile','laugh','quiet','clap','wave','point','push','pull','wake','wake.alarm','yawn','stretch','brush.teeth','comb','wash.face','dry.face','blow.nose','cough','blow','blow.candle','read','read.tablet','write','erase','draw','colour','paint','cut.paper','glue','fold','build','this','not.this','other','which','little','many','enough','all.of.it','nothing','with','without','hot','cold','too.much','hungry','thirsty','like','dislike','thanks','please','refuse','tasty','taste','bite','chew','swallow','lick','pour','fill','empty.out','slice','peel','mix','spread','squeeze','crack.egg','knead','cook','serve','rinse','dishes','wipe.table','like.heart','dislike.heart','hot.soup','cold.water','with.straw','without.straw','little.water','many.water','enough.water','too.much.water','bite.bread','pour.juice','slice.bread','rinse.plate','where','here','there','elsewhere','inside','outside','on.top','under','in.front','behind','beside','between','near','far','left.side','right.side','high','low','opened','closed','light.on','light.off','big','small','clean.state','dirty','full','empty','same','different','together','alone','mine','yours','cant.find','dont.know','need.quiet','go.home','my.turn','your.turn','open','close','turn.on','turn.off','search','find','take','put.down','put.in','take.out','tidy','carry','clean','sweep','vacuum','make.bed','knock','enter','leave','come','inside.box','outside.home','on.top.chair','under.chair','in.front.chair','behind.chair','beside.chair','between.chairs','open.door','close.door','turn.on.tv','turn.off.tv','search.keys','find.keys','take.book','put.down.book','who','what','when','why','how','how.many','hour','duration','now','soon','before','after','today','tomorrow','yesterday','always','first','last','fast','slow','easy','hard','correct','incorrect','and','or','not','also','you','he','she','we','you.plural','mum','dad','hello','evening.hi','sorry','happy','sad','tired','sick','angry','calm','choose','ask','answer','explain','learn','count','repeat','circle.item','underline','sort','compare','assemble','play','throw','catch','roll','win','lose.game','lend','give.back','slide','understand','pedal','share','before.sequence','after.sequence','today.single','tomorrow.single','easy.puzzle','hard.puzzle','and.tools','or.tools','choose.game','count.blocks','sort.colour','play.cards','throw.die','roll.car','lend.pencil','give.back.book','n06.intense','n06.weak','n06.soft','n06.rough','n06.wet','n06.dry','n06.less','n06.urgent','n06.good','n06.bad','n06.pain','n06.fear','n06.dizzy','n06.nausea','n06.itch','n06.fever','n06.noise','n06.silence','n06.hunger','n06.thirst','n06.body','n06.head','n06.face','n06.hair','n06.eye','n06.ear','n06.nose','n06.mouth','n06.tooth','n06.tongue','n06.cheek','n06.chin','n06.neck','n06.shoulder','n06.arm','n06.elbow','n06.hand','n06.finger','n06.nail','n06.chest','n06.belly','n06.back','n06.leg','n06.knee','n06.foot','n06.ankle','n06.toe','n06.can','n06.need','n06.touch','n06.show','n06.move','n06.rest','n06.breathe','n06.sneeze','n06.spit','n06.vomit','n06.scratch','n06.rub','n06.wipe','n06.dryoff','n06.showering','n06.bathing','n06.treat','n06.heal','n06.hurt','n06.fall','n06.bleed','n06.measure','n06.weigh','n06.protect','n06.pain.head','n06.pain.belly','n06.pain.ear','n06.pain.tooth','n06.touch.hand','n06.measure.temp','n06.move.wheel','n07.but','n07.maybe','n07.every','n07.both','n07.only','n07.one','n07.another','n07.some','n07.everyone','n07.nobody','n07.they','n07.theyf','n07.someone','n07.your','n07.our','n07.their','n07.shy','n07.proud','n07.surprised','n07.worried','n07.family','n07.parents','n07.baby','n07.child','n07.girl','n07.boy','n07.teen','n07.adult','n07.woman','n07.man','n07.sister','n07.brother','n07.grandma','n07.grandpa','n07.friend','n07.group','n07.teacher','n07.student','n07.doctor','n07.nurse','n07.dentist','n07.chef','n07.driver','n07.fire','n07.police','n07.hairdresser','n07.be','n07.have','n07.make','n07.meet','n07.visit','n07.call','n07.hug','n07.kiss','n07.hold','n07.bring','n07.send','n07.receive','n07.offer','n07.help','n07.join','n07.wear','n07.remove','n07.tie','n07.untie','n07.buttoning','n07.hang','n07.change','n07.wear.shoe','n07.remove.shoe','n07.hold.hand','n07.bring.book','n07.send.mail','n07.receive.mail','n07.help.wheel','n08.never','n08.often','n08.sometimes','n08.rare','n08.early','n08.late','n08.long','n08.during','n08.day','n08.night','n08.morning','n08.noon','n08.afternoon','n08.evening','n08.week','n08.month','n08.year','n08.minute','n08.sun','n08.moon','n08.star','n08.cloud','n08.rain','n08.snow','n08.wind','n08.storm','n08.rainbow','n08.sky','n08.early.clock','n08.late.clock','n08.day.cal','n08.night.cal','n08.morning.clock','n08.noon.clock','n08.afternoon.clock','n08.evening.clock','n08.sun.sky','n08.moon.sky','n08.rain.sky','n08.snow.sky','n08.ready','n08.busy','n08.free','n08.bored','n08.relieved','n08.curious','n08.lost','n08.safe','n08.see','n08.hear','n08.notice','n08.prefer','n08.know','n08.remember','n08.start','n08.continue','n08.finish','n08.swim','n08.plant','n08.water','n08.pick','n08.dig','n08.feed','n08.stroke','n08.see.moon','n08.hear.rain','n08.notice.flower','n08.prefer.fruit','n08.remember.day','n08.start.game','n08.continue.game','n08.finish.game','n08.pick.fruit','n08.feed.cat','n08.stroke.dog','n08.water.tree','n08.feed.wheel','n09.there','n09.toward','n09.around','n09.everywhere','n09.against','n09.until','n09.place','n09.side','n09.middle','n09.corner','n09.begin','n09.end','n09.departure','n09.arrival','n09.direction','n09.path','n09.up','n09.seated','n09.lie','n09.hurry','n09.still','n09.careful','n09.attention','n09.danger','n09.forbidden','n09.allowed','n09.heavy','n09.light','n09.leave','n09.arrive','n09.return','n09.stay','n09.advance','n09.back','n09.cross','n09.follow','n09.pass','n09.detour','n09.drive','n09.travel','n09.fly','n09.takeoff','n09.land','n09.brake','n09.park','n09.slow','n09.speed','n09.overtake','n09.carry','n09.fasten','n09.unfasten','n09.stop','n09.leave.home','n09.arrive.school','n09.stay.home','n09.advance.car','n09.back.car','n09.cross.bridge','n09.follow.path','n09.drive.bus','n09.travel.air','n09.carry.box','n09.fasten.belt','n09.unfasten.belt','n09.advance.wheel','n09.back.wheel','n09.cross.wheel','n09.travel.wheel','n09.stay.wheel','n09.seated.wheel','n10.color','n10.red','n10.yellow','n10.blue','n10.green','n10.orange','n10.purple','n10.pink','n10.brown','n10.white','n10.black','n10.grey','n10.round','n10.square','n10.triangle','n10.rectangle','n10.beautiful','n10.funny','n10.favorite','n10.new','n10.old','n10.broken','n10.fun','n10.boring','n10.pleasant','n10.unpleasant','n10.disappointed','n10.interesting','n10.click','n10.phone','n10.film','n10.photo','n10.type','n10.print','n10.connect','n10.disconnect','n10.charge','n10.try','n10.succeed','n10.fail','n10.buy','n10.pay','n10.cost','n10.spend','n10.save','n10.wrap','n10.unwrap','n10.repair','n10.break','n10.hide','n10.discover','n10.use','n10.work','n10.phone.video','n10.photo.phone','n10.type.phone','n10.charge.battery','n10.try.game','n10.succeed.game','n10.fail.game','n10.buy.food','n10.pay.card','n10.repair.toy','n10.hide.self','n10.use.tablet','n10.work.wheel','n10.color.wheelchart','n11.question','n11.answer','n11.choice','n11.error','n11.problem','n11.solution','n11.important','n11.possible','n11.impossible','n11.true','n11.word','n11.line','n11.page','n11.dot','n11.example','n11.name','n11.i','n11.you','n11.we','n11.my','n11.his','n11.your','n11.him','n11.them','n11.hi','n11.welcome','n11.well','n11.sorry','n11.ok','n11.refusal','n11.wish','n11.idea','n11.voice','n11.secret','n11.gesture','n11.opinion','n11.turn','n11.friend','n11.leader','n11.partner','n11.help','n11.accept','n11.refuse','n11.say','n11.talk','n11.chat','n11.tell','n11.whisper','n11.shout','n11.sign','n11.point','n11.invite','n11.suggest','n11.decide','n11.agree','n11.deny','n11.wait','n11.interrupt','n11.participate','n11.copy','n11.imitate','n11.match','n11.find','n11.correct','n11.check','n11.study','n11.read','n11.answerverb','n11.help.box','n11.help.wheelchair','n11.accept.toy','n11.refuse.toy','n11.talk.tablet','n11.talk.sign','n11.say.aac','n11.tell.book','n11.sign.hand','n11.point.device','n11.copy.shape','n11.match.color','n12.half','n12.whole','n12.quarter','n12.piece','n12.slice','n12.portion','n12.drop','n12.few','n12.several','n12.none','n12.almost','n12.equal','n12.solid','n12.liquid','n12.meal','n12.drink','n12.yummy','n12.bad','n12.sweet','n12.salty','n12.sour','n12.bitter','n12.spicy','n12.warm','n12.crisp','n12.soft','n12.full','n12.disgust','n12.like','n12.love','n12.hate','n12.ask','n12.prepare','n12.cook','n12.heat','n12.cool','n12.add','n12.dip','n12.bite','n12.suck','n12.sip','n12.spill','n12.scoop','n12.save','n12.freeze','n12.melt','n12.stir','n12.toast','n12.wash','n12.clear','n12.cut','n12.spread','n12.like.apple','n12.like.game','n12.hate.noise','n12.prepare.table','n12.cook.pan','n12.add.water','n12.dip.bread','n12.bite.apple','n12.spill.cup','n12.scoop.toy','n12.save.food','n12.wash.fruit','n12.wash.dish','n12.heat.cup','n12.melt.ice','n12.ask.menu','n13.zero','n13.three','n13.four','n13.five','n13.six','n13.seven','n13.eight','n13.nine','n13.ten','n13.date','n13.next','n13.previous','n13.weekend','n13.mon','n13.tue','n13.wed','n13.thu','n13.fri','n13.sat','n13.sun','n13.jan','n13.feb','n13.mar','n13.apr','n13.may','n13.jun','n13.jul','n13.aug','n13.sep','n13.oct','n13.nov','n13.dec','n13.early','n13.late','n13.free','n13.busy','n13.present','n13.guest','n13.age','n13.birthday','n13.appointment','n13.memory','n13.happy','n13.proud','n13.plan','n13.organize','n13.note','n13.reserve','n13.delay','n13.cancel','n13.remind','n13.hurry','n13.ring','n13.getup','n13.doze','n13.dream','n13.last','n13.restart','n13.end','n13.celebrate','n13.decorate','n13.congratulate','n13.thank','n13.wish','n13.blow','n13.grow','n13.ageverb','n13.gather','n13.come','n13.plan.trip','n13.note.day','n13.reserve.table','n13.delay.meet','n13.cancel.meet','n13.remind.call','n13.ring.bell','n13.restart.game','n13.end.game','n13.celebrate.birth','n13.decorate.home','n13.congratulate.medal','n13.thank.gift','n13.blow.ball','n13.gather.family','n13.zero.digit','n13.three.digit','n13.four.digit','n13.five.digit','n13.six.digit','n13.seven.digit','n13.eight.digit','n13.nine.digit','n13.ten.digit','n13.weekend.friday','n14.long','n14.short','n14.wide','n14.narrow','n14.thick','n14.thin','n14.high','n14.low','n14.straight','n14.curved','n14.sharp','n14.flat','n14.inside','n14.outside','n14.up','n14.down','n14.hard','n14.smooth','n14.sticky','n14.fragile','n14.tidy','n14.messy','n14.locked','n14.unlocked','n14.useful','n14.missing','n14.stuck','n14.housework','n14.put','n14.move','n14.lift','n14.lower','n14.stack','n14.separate','n14.empty','n14.rec','n14.press','n14.slide','n14.lock','n14.unlock','n14.stick','n14.ironverb','n14.hang','n14.fold','n14.sweep','n14.scrub','n14.sprayverb','n14.wring','n14.hammerverb','n14.tight','n14.loose','n14.fold2','n14.put.shelf','n14.put.shirt','n14.move.seat','n14.lift.arm','n14.lower.volume','n14.stack.dish','n14.separate.blocks','n14.empty.paper','n14.press.switch','n14.press.wheelchair','n14.lock.door','n14.unlock.door','n14.fold.paper','n14.scrub.pan','n14.tight.lid','n14.loose.lid','n15.light','n15.shadow','n15.bright','n15.dark','n15.sunshield','n15.volume','n15.quiet','n15.loud','n15.quick','n15.slow','n15.close','n15.far','n15.space','n15.access','n15.exit','n15.rest','n15.comfortable','n15.uncomfortable','n15.upset','n15.sensitive','n15.scared','n15.safe','n15.annoyed','n15.angry','n15.frustrated','n15.overwhelmed','n15.excited','n15.drowsy','n15.safe2','n15.awake','n15.asleep','n15.ready','n15.walk','n15.approach','n15.distance','n15.avoid','n15.go','n15.stop','n15.warn','n15.signal','n15.wait','n15.climb','n15.swingverb','n15.splash','n15.float','n15.dive','n15.move','n15.lightup','n15.cover','n15.shake','n15.vibe','n15.calm','n15.relax','n15.bother','n15.escape','n15.rescue','n15.walk.dog','n15.walk.wheelchair','n15.approach.person','n15.distance.person','n15.go.home','n15.warn.phone','n15.signal.aac','n15.climb.ladder','n15.swingverb.swing','n15.float.ring','n15.cover.ears','n15.cover.eyes','n15.calm.ear','n15.bother.light','n15.rescue.ring','n16.pee','n16.poop','n16.blood','n16.period','n16.sweat','n16.tear','n16.foam','n16.smell','n16.stain','n16.private','n16.closed','n16.vacant','n16.shower','n16.health','n16.wound','n16.bruise','n16.sick','n16.cough','n16.cramp','n16.tremor','n16.dizzy','n16.tired','n16.allergy','n16.breath','n16.brow','n16.eyebrow','n16.lip','n16.throat','n16.skin','n16.wrist','n16.hip','n16.thigh','n16.shin','n16.heel','n16.thumb','n16.palm','n16.index','n16.heart','n16.lungs','n16.teeth','n16.peeact','n16.pooact','n16.wipe','n16.shave','n16.brushact','n16.comb','n16.scratch','n16.press','n16.squeeze','n16.release','n16.pinch','n16.itch','n16.massage','n16.sweatv','n16.shake','n16.inhale','n16.exhale','n16.snore','n16.blink','n16.rub','n16.inspect','n16.treat','n16.wrap','n16.heal','n16.hide','n16.protect','n16.consent','n16.interrupt','n16.wipe.face','n16.brushact.teeth','n16.brushact.hair','n16.squeeze.hand','n16.massage.foot','n16.inspect.throat','n16.inspect.ear','n16.treat.hands','n16.wrap.leg','n16.hide.room','n16.consent.aac','n16.interrupt.aac','n17.other','n17.same','n17.very','n17.better','n17.worse','n17.again','n17.next','n17.both','n17.for','n17.through','n17.together','n17.work','n17.salary','n17.task','n17.link','n17.peace','n17.friendship','n17.love','n17.trust','n17.quarrel','n17.alone','n17.stranger','n17.neighbor','n17.colleague','n17.uncle','n17.aunt','n17.cousin','n17.cousine','n17.son','n17.twin','n17.baker','n17.shop','n17.farmer','n17.builder','n17.post','n17.vet','n17.teacher','n17.therapist','n17.server','n17.musician','n17.know','n17.believe','n17.doubt','n17.dare','n17.must','n17.miss','n17.promise','n17.confide','n17.trade','n17.teach','n17.train','n17.greet','n17.hire','n17.deliver','n17.help','n17.comfort','n17.forgive','n17.argue','n17.laugh','n17.protest','n17.warn','n17.reconcile','n17.join','n17.earn','n17.meet','n17.count','n17.knock','n17.leave','n17.uncle.m','n17.aunt.m','n17.cousin.p','n17.cousin.u','n17.cousin.a','n17.cousine.p','n17.cousine.u','n17.cousine.a','n17.trade.cards','n17.trade.words','n17.teach.aac','n17.deliver.house','n17.knock.door','n17.leave.space','n18.price','n18.money','n18.free','n18.costly','n18.discount','n18.total','n18.change','n18.weight','n18.kilo','n18.litre','n18.number','n18.double','n18.rest','n18.list','n18.product','n18.meal','n18.shop','n18.customer','n18.line','n18.cashier','n18.rich','n18.debt','n18.appetite','n18.delicious','n18.fresh','n18.burnt','n18.spoiled','n18.taste','n18.sell','n18.owe','n18.refund','n18.borrow','n18.return','n18.scan','n18.order','n18.fill','n18.unload','n18.wrap','n18.peel','n18.split','n18.take','n18.finish','n18.check','n18.chill','n18.thaw','n18.boil','n18.fry','n18.season','n18.sweeten','n18.grate','n18.whisk','n18.drain','n18.sell.bread','n18.sell.market','n18.borrow.book','n18.borrow.money','n18.return.shop','n18.scan.code','n18.fill.cart','n18.unload.car','n18.peel.paper','n18.split.apple','n18.take.meal','n18.check.cost','n18.boil.water','n18.season.fry','n18.sweeten.coffee','n19.sport','n19.match','n19.win','n19.loss','n19.tie','n19.score','n19.side','n19.round','n19.half','n19.action','n19.speed','n19.balance','n19.music','n19.rhythm','n19.art','n19.play','n19.fun','n19.player','n19.coach','n19.ref','n19.opponent','n19.fan','n19.champ','n19.clumsy','n19.careful','n19.bored','n19.willing','n19.dance','n19.aim','n19.scorev','n19.dribble','n19.bounce','n19.kick','n19.block','n19.cheer','n19.practice','n19.skatev','n19.skiv','n19.swing','n19.stretch','n19.bend','n19.crawl','n19.spin','n19.juggle','n19.make','n19.create','n19.sculpt','n19.sew','n19.knit','n19.string','n19.collect','n19.perform','n19.aim.ball','n19.aim.wheel','n19.scorev.basket','n19.scorev.paper','n19.dribble.hand','n19.bounce.ball','n19.block.goal','n19.cheer.aac','n19.practice.toss','n19.stretch.legs','n19.bend.wheel','n19.make.tower','n19.sculpt.ball','n19.collect.shell','n19.perform.song','n20.weather','n20.nature','n20.air','n20.ground','n20.fire','n20.fog','n20.lightning','n20.thunder','n20.flake','n20.hail','n20.storm','n20.warm','n20.chill','n20.mud','n20.wave','n20.puddle','n20.picnic','n20.walk','n20.adventure','n20.wet','n20.sunburn','n20.shade','n20.rain','n20.snow','n20.shine','n20.grow','n20.bloom','n20.freeze','n20.watch','n20.explore','n20.approach','n20.point','n20.hike','n20.camp','n20.fish','n20.row','n20.sail','n20.dig','n20.unearth','n20.sow','n20.harvest','n20.plant','n20.mow','n20.pick','n20.climb','n20.shelter','n20.swat','n20.ride','n20.follow','n20.release','n20.look','n20.save','n20.watch.bird','n20.watch.ant','n20.explore.wheel','n20.point.path','n20.fish.boat','n20.dig.sand','n20.sow.pot','n20.harvest.apple','n20.plant.wheel','n20.pick.weed','n20.climb.rock','n20.shelter.sun','n20.swat.bug','n20.release.bird','n20.look.sun','n21.after','n21.before','n21.recent','n21.since','n21.times','n21.second','n21.midnight','n21.instant','n21.future','n21.heat','n21.power','n21.ceiling','n21.floor','n21.above','n21.vertical','n21.horizontal','n21.among','n21.hole','n21.dust','n21.smoke','n21.independent','n21.together','n21.visitor','n21.owner','n21.nightmare','n21.awake','n21.comfy','n21.calm','n21.position','n21.support','n21.accident','n21.risk','n21.hit','n21.burn','n21.busy','n21.covered','n21.wet','n21.air','n21.move','n21.live','n21.bed','n21.lift','n21.watch','n21.up','n21.hang','n21.dirty','n21.stain','n21.pop','n21.fall','n21.drop','n21.lean','n21.reach','n21.get','n21.place','n21.kneel','n21.unhook','n21.bump','n21.slam','n21.soap','n21.flat','n21.smooth','n21.undo','n21.clear','n21.cover','n21.fold','n21.supervise','n21.reuse','n21.overflow','n21.wet.shirt','n21.air.room','n21.live.flat','n21.lift.box','n21.hang.shirt','n21.drop.ball','n21.lean.table','n21.reach.wheel','n21.place.shelf','n21.soap.clothes','n21.cover.dish','n21.supervise.child','n22.eleven','n22.twelve','n22.thirteen','n22.fourteen','n22.fifteen','n22.sixteen','n22.seventeen','n22.eighteen','n22.nineteen','n22.twenty','n22.net','n22.wifi','n22.many','n22.alphabet','n22.rhombus','n22.that','n22.me','n22.self','n22.expression','n22.feelings','n22.anxious','n22.upset','n22.nervous','n22.distracted','n22.displeased','n22.shame','n22.jealousy','n22.delighted','n22.stress','n22.nice','n22.serious','n22.confused','n22.patient','n22.satisfied','n22.odd','n22.great','n22.express','n22.feel','n22.worry','n22.surprise','n22.mix','n22.dislike','n22.fear','n22.appear','n22.exist','n22.chat','n22.deceive','n22.copy','n22.list','n22.pass','n22.draw','n22.translate','n22.complete','n22.start','n22.lose','n22.solve','n22.gather','n22.download','n22.get','n22.own','n22.order','n22.represent','n22.yell','n22.locate','n22.guess','n22.giveout','n22.reward','n22.delete','n22.express.aac','n22.feel.body','n22.chat.wheel','n22.list.cards','n22.pass.note','n22.draw.line','n22.complete.form','n22.start.game','n22.gather.people','n22.download.mobile','n22.locate.map','n22.delete.text','n23.dark','n23.stripe','n23.grid','n23.flower','n23.similar','n23.varied','n23.unequal','n23.lower','n23.higher','n23.broken','n23.creased','n23.ironed','n23.size','n23.clothing','n23.cotton','n23.leather','n23.metal','n23.plastic','n23.gold','n23.diamond','n23.young','n23.old','n23.newborn','n23.adolescence','n23.strong','n23.dressed','n23.groomed','n23.costume','n23.moustache','n23.bun','n23.braid','n23.bangs','n23.people','n23.one','n23.sure','n23.perfect','n23.tense','n23.depressed','n23.discouraged','n23.nostalgic','n23.senses','n23.distress','n23.treatment','n23.personal','n23.dress','n23.disguise','n23.shoe','n23.unshoe','n23.unbutton','n23.zip','n23.off','n23.mend','n23.stitch','n23.dye','n23.buckle','n23.pluck','n23.file','n23.scent','n23.nose','n23.shampoo','n23.foam','n23.shine','n23.gargle','n23.feel','n23.nibble','n23.whiten','n23.scratch','n23.apply','n23.dress.child','n23.shoe.wheel','n23.unshoe.boot','n23.off.hat','n23.unbutton.cuff','n23.zip.bag','n23.dye.shirt','n23.buckle.bag','n23.foam.hands','n23.shine.boot','n23.feel.cloth','n23.apply.cream','n24.district','n24.suburbs','n24.avenue','n24.square','n24.hamlet','n24.lane','n24.route','n24.circuit','n24.jam','n24.uturn','n24.area','n24.transit','n24.distance','n24.limit','n24.shortcut','n24.fuel','n24.trip','n24.traveler','n24.passenger','n24.pedestrian','n24.cyclist','n24.tourist','n24.flat','n24.delivery','n24.mechanic','n24.pilot','n24.ticket','n24.sailor','n24.rescue','n24.space','n24.take','n24.enter','n24.go','n24.cover','n24.guide','n24.steer','n24.board','n24.leave','n24.rent','n24.checkin','n24.badge','n24.validate','n24.honk','n24.skid','n24.crash','n24.towv','n24.assist','n24.sink','n24.fly','n24.open','n24.stamp','n24.pray','n24.take.child','n24.take.car','n24.enter.wheel','n24.go.bike','n24.cover.walk','n24.guide.map','n24.steer.car','n24.board.plane','n24.board.boat','n24.leave.boat','n24.rent.bike','n24.checkin.bag','n24.assist.car','n24.sink.object','n24.fly.bird','n24.open.door','n25.like','n25.nor','n25.if','n25.totally','n25.best','n25.raw','n25.done','n25.fruits','n25.veggies','n25.dessert','n25.menu','n25.diet','n25.snack','n25.round','n25.crumb','n25.jar','n25.steam','n25.recipe','n25.ingredients','n25.sauce','n25.bite','n25.sweet','n25.vegetarian','n25.baker','n25.spicy','n25.drinkable','n25.spice','n25.buffet','n25.info','n25.buy','n25.joke','n25.vitamin','n25.simmer','n25.roast','n25.shake','n25.squash','n25.recommend','n25.sprinkle','n25.nibble','n25.crack','n25.season','n25.sift','n25.toast','n25.hold','n25.gnaw','n25.filter','n25.grind','n25.suckle','n25.drool','n25.salivate','n25.choke','n25.absorb','n25.simmer.soup','n25.shake.bottle','n25.shake.hand','n25.squash.potato','n25.recommend.menu','n25.sprinkle.sugar','n25.nibble.fruit','n25.crack.bread','n25.season.salad','n25.toast.water','n25.hold.bowl','n25.hold.wheel','n25.filter.tea','n25.grind.nuts','n25.absorb.towel','n25.roast.chicken','n26.le','n26.la','n26.les','n26.de','n26.du','n26.au','n26.en','n26.these','n26.according','n26.about','n26.some','n26.however','n26.period','n26.current','n26.text','n26.sheet','n26.verb','n26.math','n26.song','n26.middle','n26.high','n26.boarding','n26.doc','n26.file','n26.thism','n26.thatm','n26.thisf','n26.thatf','n26.himself','n26.herself','n26.action','n26.gestures','n26.unclear','n26.instruction','n26.exercise','n26.dictation','n26.adjustment','n26.exam','n26.pupil','n26.student','n26.experiment','n26.training','n26.contest','n26.success','n26.program','n26.eyecontrol','n26.interact','n26.imagine','n26.deny','n26.approve','n26.joke','n26.add','n26.group','n26.cross','n26.list','n26.adapt','n26.staple','n26.laminate','n26.tell','n26.rewrite','n26.include','n26.cheat','n26.practice','n26.register','n26.increase','n26.decrease','n26.zoom','n26.flash','n26.interact.aac','n26.imagine.wheel','n26.approve.work','n26.add.items','n26.group.cards','n26.cross.word','n26.adapt.text','n26.tell.class','n26.include.wheel','n26.practice.sport','n26.register.form','n26.increase.light','n26.decrease.light','n26.flash.car','n27.life','n27.death','n27.conflict','n27.change','n27.serious','n27.fantastic','n27.ceremony','n27.feast','n27.notice','n27.event','n27.funeral','n27.responsibility','n27.grandparents','n27.grandson','n27.granddaughter','n27.nephew','n27.niece','n27.husband','n27.couple','n27.guardian','n27.carer','n27.team','n27.wife','n27.stepdad','n27.younger','n27.orphan','n27.fiance','n27.single','n27.farewell','n27.kind','n27.cheerful','n27.aggressive','n27.inattentive','n27.unmotivated','n27.lost','n27.nosy','n27.exhausted','n27.fearful','n27.abuse','n27.fight','n27.psych','n27.boyfriend','n27.calm','n27.worry','n27.anger','n27.oppose','n27.occupy','n27.frighten','n27.bother','n27.suffer','n27.relieve','n27.mistreat','n27.force','n27.insult','n27.threaten','n27.accuse','n27.abandon','n27.lie','n27.die','n27.live','n27.adopt','n27.beg','n27.ignore','n27.scold','n27.cheer','n27.exclude','n27.win','n27.blame','n27.nephew.sister','n27.niece.sister','n27.grandson.son','n27.grandson.daughter','n27.granddaughter.son','n27.granddaughter.daughter','n27.stepdad.law','n27.occupy.child','n27.calm.wheel','n27.relieve.friend','n28.penis','n28.vulva','n28.vagina','n28.anus','n28.butt','n28.armpit','n28.vision','n28.hair','n28.acne','n28.eyelid','n28.lash','n28.navel','n28.calf','n28.ringfinger','n28.pinkie','n28.middle','n28.biceps','n28.pupil','n28.infection','n28.test','n28.fracture','n28.ulcer','n28.autism','n28.disability','n28.blind','n28.medical','n28.deaf','n28.mute','n28.flu','n28.tonsils','n28.pregnancy','n28.constip','n28.diarr','n28.tinnitus','n28.sedentary','n28.crisis','n28.physio','n28.ent','n28.gyn','n28.surgeon','n28.anesth','n28.ped','n28.pharm','n28.nurseaid','n28.psy','n28.cardio','n28.care','n28.faint','n28.itch','n28.hydrate','n28.exhaust','n28.shiver','n28.trip','n28.burn','n28.testv','n28.inject','n28.listen','n28.admit','n28.inhale','n28.born','n28.birth','n28.burp','n28.nurse','n28.graze','n28.operate','n28.dazzle','n28.shrug','n28.balance','n28.disability.hearing','n28.disability.visual','n28.disability.invisible','n28.blind.cane','n28.itch.arm','n28.hydrate.bottle','n28.hydrate.wheel','n28.burn.stove','n28.burn.sun','n28.testv.blood','n28.inject.arm','n28.inhale.mask','n28.operate.bed','n29.country','n29.region','n29.landscape','n29.countryside','n29.climate','n29.wild','n29.domestic','n29.animal','n29.paw','n29.beak','n29.wing','n29.horn','n29.snout','n29.fin','n29.stem','n29.silhouette','n29.horizon','n29.flood','n29.brave','n29.fearful','n29.sporty','n29.invisible','n29.gardener','n29.hiker','n29.climber','n29.fisher','n29.hunter','n29.shepherd','n29.rider','n29.runner','n29.swimmer','n29.diver','n29.guard','n29.camera','n29.barkv','n29.meow','n29.thunder','n29.wilt','n29.gallop','n29.neigh','n29.roar','n29.graze','n29.lay','n29.hatch','n29.hibernate','n29.plough','n29.prune','n29.lost','n29.picnic','n29.paddle','n29.step','n29.pollute','n29.gardener.water','n29.hiker.wheel','n29.hiker.forest','n29.fisher.boat','n29.fisher.wheel','n29.runner.track','n29.swimmer.pool','n29.guard.pool','n29.camera.wheel','n29.prune.pencil','n29.prune.tree','n29.lost.town','n29.lost.forest','n29.picnic.pair','n29.picnic.wheel','n29.paddle.kayak','n29.step.water','n29.step.rope','n29.pollute.water','n29.pollute.air','n29.wing.plane','n29.animal.pet','n29.animal.farm','n29.coast.rib','n29.coast.hill','n29.bay.berry','n30.euro','n30.cent','n30.brightness','n30.cost','n30.dollar','n30.tip','n30.cheque','n30.invoice','n30.bill','n30.ad','n30.counter','n30.window','n30.catalogue','n30.pad','n30.opening','n30.pay','n30.sales','n30.cheap','n30.responsible','n30.pro','n30.trader','n30.carpenter','n30.electrician','n30.plumber','n30.painter','n30.mason','n30.seam','n30.cobbler','n30.seller','n30.architect','n30.porter','n30.librarian','n30.jeweler','n30.banker','n30.reception','n30.boss','n30.obtain','n30.saw','n30.weave','n30.sand','n30.varnish','n30.polish','n30.drive','n30.build','n30.weld','n30.loosen','n30.sharpen','n30.display','n30.destroy','n30.raise','n30.produce','n30.handle','n30.painter.wall','n30.painter.wheel','n30.architect.wheel','n30.polish.shoe','n30.polish.metal','n30.drive.nail','n30.drive.key','n30.loosen.cap','n30.loosen.belt','n30.sharpen.scissors','n30.display.wheel','n30.destroy.tower','n30.raise.pet','n30.destroy.paper','n30.raise.up','n30.handle.clay','n30.handle.toy','n30.bill.math','n30.opening.hole','n30.pay.cash','n30.pay.card','n30.level.stage','n30.bit.hair','n31.quels','n31.quelles','n31.quelquesuns','n31.quiconque','n31.miennes','n31.notre','n31.tel','n31.surlendemain','n31.ulterieurement','n31.moyen','n31.objet','n31.meuble','n31.accessoires','n31.ordonne','n31.desordonne','n31.intact','n31.endommage','n31.defectueux','n31.eclaire','n31.dechargee','n31.plie','n31.rezdechaussee','n31.sanitaires','n31.residence','n31.voisins','n31.conjoint','n31.amoureuse','n31.aimable','n31.bienveillant','n31.independant','n31.dependant','n31.gaucher','n31.droitier','n31.blond','n31.roux','n31.chauve','n31.frise','n31.grisonnant','n31.boucle','n31.decoiffe','n31.chausse','n31.dechausse','n31.piedsnus','n31.frileux','n31.soucieux','n31.crispe','n31.embarrasse','n31.agripper','n31.froisser','n31.assouplir','n31.resserrer','n31.fouiller','n31.alterner','n31.remettre','n31.stocker','n31.renvoyer','n31.reguler','n31.ventiler','n31.illuminer','n31.zapper','n31.eventer','n31.demeurer','n31.sinteresser','n31.rejouir','n31.distraire','n31.fatiguer','n31.echapper','n31.attirer','n31.agripper.barre','n31.agripper.roue','n31.froisser.tissu','n31.resserrer.ceinture','n31.resserrer.lacet','n31.fouiller.tiroir','n31.remettre.habit','n31.remettre.main','n31.stocker.pc','n31.renvoyer.balle','n31.reguler.son','n31.reguler.soi','n31.zapper.roue','n31.demeurer.rester','n31.sinteresser.livre','n31.distraire.amuser','n31.attirer.aimant','n31.echapper.main','n31.moyen.outil','n31.moyen.note','n32.petitdej','n32.coinrepas','n32.bistrot','n32.selfservice','n32.recipient','n32.forme','n32.cone','n32.sucreries','n32.condiment','n32.avarie','n32.sain','n32.bouilli','n32.frit','n32.chauffe','n32.moisissure','n32.lactose','n32.gluten','n32.friable','n32.gousse','n32.gelatine','n32.repu','n32.gouteux','n32.ecoeure','n32.repugnance','n32.cuisiniste','n32.poissonnier','n32.chocolatier','n32.primeur','n32.barman','n32.bouchere','n32.regurgiter','n32.puer','n32.jeuner','n32.diluer','n32.dissoudre','n32.demouler','n32.garnir','n32.piler','n32.moudre','n32.emietter','n32.fariner','n32.dorer','n32.mouler','n32.paner','n32.surgeler','n32.repandre','n32.doser','n32.poeler','n32.faconner','n32.plaire','n32.ficeler','n32.orner','n32.diluer.sirop','n32.dissoudre.sucre','n32.garnir.pain','n32.garnir.gateau','n32.piler.glace','n32.moudre.cafe','n32.emietter.pain','n32.mouler.sable','n32.repandre.liquide','n32.doser.verre','n32.faconner.pate','n32.plaire.son','n32.plaire.jeu','n32.ficeler.colis','n32.orner.sapin','n32.poissonnier.roue','n32.cone.glace','n32.forme.physique','n32.moule.mer','n32.hotte.panier','n33.tiret','n33.phrase','n33.langage','n33.lecon','n33.pluriel','n33.francais','n33.anglais','n33.matiere','n33.epreuve','n33.etudes','n33.maternelle','n33.planning','n33.logopedie','n33.soustitre','n33.audiodescription','n33.balayage','n33.correspondance','n33.contenu','n33.site','n33.questionnaire','n33.introduction','n33.description','n33.recit','n33.activites','n33.multilingue','n33.camarades','n33.compagnons','n33.malentendant','n33.comprehensible','n33.joyeuse','n33.assistant','n33.auxiliaire','n33.secretaire','n33.delegue','n33.logopede','n33.acteur','n33.comedien','n33.artiste','n33.guitariste','n33.saxophoniste','n33.danseuse','n33.conferencier','n33.traducteur','n33.mentor','n33.acquiescer','n33.affirmer','n33.sexclamer','n33.compatir','n33.converser','n33.papoter','n33.conter','n33.composer','n33.diffuser','n33.dupliquer','n33.numeroter','n33.etiqueter','n33.tinter','n33.biper','n33.siffler','n33.senregistrer','n33.former','n33.importer','n33.exporter','n33.coordonner','n33.amuser','n33.interviewer','n33.projeter','n33.experimenter','n33.converser.caa','n33.converser.roue','n33.papoter.tel','n33.conter.livre','n33.composer.numero','n33.composer.texte','n33.diffuser.radio','n33.siffler.sifflet','n33.senregistrer.video','n33.former.groupe','n33.projeter.balle','n33.danseuse.roue','n33.interviewer.micro','n33.balayage.sol','n33.correspondance.train','n33.matiere.tissu','n33.site.lieu','n34.commune','n34.metropole','n34.boulevard','n34.voie','n34.pente','n34.allee','n34.cabine','n34.conduite','n34.greve','n34.assurance','n34.amende','n34.clignotant','n34.galerie','n34.vehicule','n34.petrole','n34.accelerateur','n34.embrayage','n34.radar','n34.parachute','n34.ancre','n34.chaine','n34.sirene','n34.signal','n34.vol','n34.prison','n34.urgences','n34.dispensaire','n34.bagagerie','n34.dortoir','n34.hebergement','n34.consultation','n34.apeuree','n34.tremblant','n34.etourdie','n34.terrorise','n34.pompiste','n34.sapeurpompier','n34.gardien','n34.automobiliste','n34.copilote','n34.camionneur','n34.skipper','n34.matelote','n34.capitaine','n34.agent','n34.steward','n34.parachutiste','n34.gendarme','n34.navigatrice','n34.pepe','n34.valider','n34.franchir','n34.secraser','n34.sembourber','n34.scruter','n34.transferer','n34.sechapper','n34.expedier','n34.signaliser','n34.evacuer','n34.basculer','n34.acheminer','n34.retentir','n34.hisser','n34.inverser','n34.inspecter','n34.seffondrer','n34.senliser','n34.valider.carte','n34.valider.choix','n34.franchir.porte','n34.franchir.roue','n34.secraser.avion','n34.secraser.fruit','n34.scruter.jumelles','n34.transferer.fichier','n34.transferer.roue','n34.expedier.lettre','n34.evacuer.roue','n34.basculer.ecran','n34.hisser.drapeau','n34.inspecter.valise','n34.seffondrer.tour','n34.consultation.distance','n34.agent.accueil','n34.vol.objet','n34.voie.rail','n34.galerie.art','n34.chaine.tele','n34.barrage.route','n34.cabine.essayage','n35.faune','n35.insecte','n35.troupeau','n35.carapace','n35.fourrure','n35.brumeux','n35.enneige','n35.pluvieux','n35.orageux','n35.neigeux','n35.deuxieme','n35.troisieme','n35.quatrieme','n35.sixieme','n35.resultat','n35.slalom','n35.endurance','n35.echauffement','n35.yoga','n35.judo','n35.supporters','n35.vainqueur','n35.athlete','n35.footballeur','n35.basketteur','n35.skieur','n35.grimpeur','n35.golfeur','n35.boxeur','n35.coach','n35.patineur','n35.skateur','n35.surfeur','n35.sechauffer','n35.lutter','n35.affronter','n35.esquiver','n35.botter','n35.palmer','n35.surfer','n35.bronzer','n35.chronometrer','n35.trepigner','n35.pietiner','n35.cultiver','n35.rempoter','n35.desherber','n35.becher','n35.irriguer','n35.moissonner','n35.traire','n35.greler','n35.sechauffer.roue','n35.sechauffer.bras','n35.lutter.vent','n35.affronter.peur','n35.esquiver.balle','n35.botter.but','n35.surfer.web','n35.chronometrer.course','n35.pietiner.place','n35.cultiver.pot','n35.desherber.main','n35.irriguer.tuyau','n35.basketteur.roue','n35.athlete.roue','n35.vainqueur.roue','n35.coach.roue','n35.resultat.calcul','n35.resultat.test','n35.raie.cheveux','n36.bye','n36.bye.roue','n36.bof','n36.oups','n36.zut','n36.volontiers','n36.plutot','n36.surtout','n36.finalement','n36.exactement','n36.enfin','n36.voila','n36.probablement','n36.incomprehension','n36.incomprehension.ecrit','n36.malentendu','n36.betise','n36.moquerie','n36.empathie','n36.conseil','n36.appel','n36.appel.aide','n36.appel.ecole','n36.proches','n36.autant','n36.soudain','n36.adresse','n36.adresse.web','n36.numero','n36.numero.porte','n36.code','n36.sos','n36.connu','n36.neutre','n36.positif','n36.negatif','n36.incomplet','n36.serie','n36.serie.tv','n36.braille','n36.arobase','n36.hashtag','n36.asterisque','n36.virgule','n36.guillemets','n36.parenthese','n36.pourcentage','n36.ponctuation','n36.logo','n36.pseudo','n36.profil','n36.profil.visage','n36.identifiant','n36.bug','n36.soustitrage','n36.tutoriel','n36.technologie','n36.materiel','n36.materiel.classe','n36.emoji','n36.syllabe','n36.majuscule','n36.blog','n36.selfie','n36.journaliste','n36.ecrivain','n36.mediateur','n36.informaticien','n36.graphiste','n36.programmeur','n36.benevole','n36.temoin','n36.dessinateur','n36.reexpliquer','n36.reformuler','n36.preciser','n36.redemander','n36.redemander.caa','n36.insister','n36.negocier','n36.convaincre','n36.rassurer','n36.empecher','n36.sexcuser','n36.tchatter','n36.tchatter.mobile','n36.publier','n36.commenter','n36.joindre','n36.joindre.tel','n36.sauvegarder','n36.modifier','n36.modifier.caa','n36.epingler','n36.relire','n36.relire.ecran','n36.reactualiser','n36.ameliorer','n36.voter','n36.voter.main','n37.aie','n37.aie.main','n37.bobo','n37.bobo.tete','n37.genant','n37.genant.bruit','n37.enfle','n37.pale','n37.engourdi','n37.moite','n37.flou','n37.panique','n37.phobie','n37.hoquet','n37.picotement','n37.picotement.yeux','n37.fourmillement','n37.irritation','n37.courbature','n37.torticolis','n37.migraine','n37.pouls','n37.pression','n37.pression.social','n37.soin','n37.soin.peau','n37.toutpetit','n37.clavicule','n37.iris','n37.vertebres','n37.articulation','n37.cellule','n37.anticorps','n37.maternite','n37.echographie','n37.diabete','n37.electrocardiogramme','n37.chirurgie','n37.inflammation','n37.morve','n37.otite','n37.bronchite','n37.conjonctivite','n37.eczema','n37.varicelle','n37.appendicite','n37.tachycardie','n37.kinesitherapie','n37.reeducation','n37.reeducation.main','n37.poing','n37.specialiste','n37.ergotherapeute','n37.dermatologue','n37.ophtalmologue','n37.opticien','n37.neurologue','n37.nutritionniste','n37.podologue','n37.radiologue','n37.allergologue','n37.psychiatre','n37.sagefemme','n37.picoter','n37.consulter','n37.consulter.document','n37.prescrire','n37.diagnostiquer','n37.platrer','n37.reeduquer','n37.tolerer','n37.tolerer.texture','n37.hydrater','n37.hydrater.eau','n37.assourdir','n37.enrouler','n37.enrouler.cable','n37.tapoter','n37.stimuler','n37.endormir','n38.pincee','n38.cuilleree','n38.cuilleree.soupe','n38.demicuilleree','n38.texture','n38.texture.tissu','n38.gras','n38.pateux','n38.onctueux','n38.granuleux','n38.gluant','n38.gluant.main','n38.rassis','n38.fondant','n38.fondant.dessert','n38.saignant','n38.gourmandise','n38.tentant','n38.provision','n38.peremption','n38.salete','n38.salete.sol','n38.corvee','n38.jetable','n38.toxique','n38.arete','n38.ustensile','n38.epaississant','n38.mouliner','n38.mouliner.peche','n38.emincer','n38.poivrer','n38.huiler','n38.huiler.porte','n38.enrober','n38.enrober.chocolat','n38.napper','n38.napper.doux','n38.dresser','n38.dresser.assiette','n38.dresser.animal','n38.saucer','n38.racler','n38.racler.vitre','n38.eponger','n38.eponger.front','n38.degraisser','n38.degraisser.four','n38.engloutir','n38.fermenter','n38.rafraichir','n38.rafraichir.soi','n39.essai','n39.essai.vetement','n39.defi','n39.reprise','n39.reprise.match','n39.suite','n39.suite.histoire','n39.perdant','n39.chance','n39.malchance','n39.finale','n39.rassurant','n39.celebre','n39.foule','n39.foule.roue','n39.public','n39.public.lieu','n39.spectateur','n39.tapage','n39.chahut','n39.personnage','n39.heros','n39.heros.reel','n39.magique','n39.hasard','n39.kilometre','n39.tribune','n39.tribune.orateur','n39.fleche.direction','n39.arc.forme','n39.extraterrestre','n39.spirale','n39.acrobate','n39.roi','n39.reine','n39.prince','n39.princesse','n39.chevalier','n39.pirate','n39.fee','n39.sorcier','n39.sorciere','n39.lutin','n39.vampire','n39.geant','n39.superheros','n39.concert','n39.concert.roue','n39.orchestre','n39.chorale','n39.festival','n39.clown','n39.magicien','n39.animateur','n39.animateur.tv','n39.jongleur','n39.opera','n39.bal','n39.profiter','n39.animer','n39.animer.emission','n39.mimer','n39.annoncer','n39.annoncer.score','n39.chahuter','n39.relancer','n39.relancer.jeu','n39.relayer','n39.bluffer','n40.glissant','n40.glissant.sol','n40.profond','n40.profond.trou','n40.tordu','n40.tordu.cheville','n40.poilu','n40.poilu.animal','n40.epineux','n40.epine','n40.bord','n40.bord.eau','n40.bordure','n40.reflet','n40.reflet.miroir','n40.transparent','n40.opaque','n40.obscurite','n40.obscurite.chambre','n40.lueur','n40.rafale','n40.rafale.roue','n40.boueux','n40.deluge','n40.verglas','n40.givre','n40.beige','n40.ovale','n40.cycle','n40.rotation','n40.secheresse','n40.rosee','n40.ecume','n40.clairiere','n40.enclos','n40.verger','n40.taniere','n40.ronces','n40.petale','n40.elevage','n40.compost','n40.engrais','n40.toilettage','n40.tornade','n40.eclipse','n40.eclipse.lune','n40.avalanche','n40.apiculteur','n40.bucheron','n40.apprivoiser','n40.apprivoiser.oiseau','n40.ratisser','n40.ratisser.feuilles','n40.fertiliser','n40.faucher','n40.patauger','n40.patauger.mer','n40.degeler','n40.degeler.route','n40.devorer','n40.devorer.livre','n40.grogner','n40.grogner.chien','n40.bourdonner','n40.bourdonner.oreille','n40.beler','n40.coasser','n40.couver',"n41.duodance","n41.drink","n41.eat","n41.go","n41.sleep","n41.break","n41.thinkchin","n41.thinkside","n41.cry","n41.want","n41.applewant","n41.ballwant","n41.reachball","n41.sing","n41.mic","n41.turn","n41.dance","n41.wheel","n41.give","n41.giveball","n41.smell","n41.flower","n41.forget","n41.forgetbag","n41.stop","n41.raise","n41.help","n41.yes","n41.no","n41.me","n41.chest","n41.watch","n41.pair","n41.lostmeaning","n41.notthat","n41.alone","n41.because","n41.becauserain","n41.correct","n41.metoo","n41.you","n41.doneq","n41.duration","n41.undress","n41.tapopen","n41.tapclose","n41.washhands","n41.haircut","n41.fatherchristmas","n41.bride","n41.emerge","n41.trapeze","n41.gym","n41.attendant","n41.words","n41.apps","n41.mainboard","n41.youtube","n41.whatsapp","n41.spotify","n41.anghami","n41.handturnpage","n41.handturnkey","n41.handturndoorknob","n41.handturndial","n41.handturnsteering","n41.handopenbox","n41.handn41flush"];
const ink='#091527',white='#ffffff',gold='#ffcc14',coral='#ff5f59',aqua='#00bbb5',blue='#1487e7',lime='#89d537',ice='#bde9ff',gray='#bac6d8',none='none';
const num=n=>Math.round(n*100)/100;
function xml(text){return String(text).replace(/[<>&'"]/g,s=>({'<':'&lt;','>':'&gt;','&':'&amp;',"'":'&apos;','"':'&quot;'}[s]))}
const g=(name,s,tr='')=>'<g data-part="'+name+'"'+(tr?' transform="'+tr+'"':'')+'>'+s+'</g>';
const pos=(x,y,s=1,r=0,sy=s)=>'translate('+x+' '+y+') rotate('+num(r)+') scale('+num(s)+' '+num(sy)+')';
const tr=(s,...args)=>g('position',s,pos(...args));
const attrs=(f,w,c)=>' fill="'+f+'" stroke="'+(w?c:'none')+'" stroke-width="'+num(w)+'"';
const path=(d,f=none,w=7,c=ink)=>'<path d="'+d+'"'+attrs(f,w,c)+'/>';
const line=(d,w=7,c=ink)=>path(d,none,w,c);
const oval=(x,y,rx,ry,f,w=7,c=ink)=>'<ellipse cx="'+x+'" cy="'+y+'" rx="'+rx+'" ry="'+ry+'"'+attrs(f,w,c)+'/>';
const dot=(x,y,r,f=ink,w=0,c=ink)=>oval(x,y,r,r,f,w,c);
const box=(x,y,width,height,rx,f,w=7,c=ink)=>'<rect x="'+x+'" y="'+y+'" width="'+width+'" height="'+height+'" rx="'+rx+'"'+attrs(f,w,c)+'/>';
const pipe=(d,c,w=35,b=7)=>line(d,w+2*b)+line(d,w,c);
function shade(h,level=.76){return '#'+h.slice(1).match(/../g).map(v=>Math.round(parseInt(v,16)*level).toString(16).padStart(2,'0')).join('')}
const rays=(x,y,r=0,s=1,c=ink)=>tr(line('M0 -10L20 -22M4 0H30M0 10L20 22',7,c),x,y,s,r);
const arrow=(x,y,deg=0,s=1)=>tr(path('M-34 -10H1V-24L34 0L1 24V10H-34Z',lime,6),x,y,s,deg);
function clothPattern(a,id){
 const {checks}=a.colors;
 return '<defs><pattern id="'+id+'" width="20" height="20" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">'+box(0,0,20,20,0,a.colors.cover,0)+
 '<g opacity=".43">'+box(0,0,8,20,0,checks,0)+box(0,0,20,8,0,checks,0)+'</g>'+box(0,0,8,8,0,checks,0)+'</pattern></defs>'
}
function hairParts(a,id){
 const {headwear:h,hairStyle:k,agal}=a,{hair:f,cover:c}=a.colors;
 const fabric=h==='shemagh'?'url(#'+id+')':c;
 let back='',front='',drape='';
 if(h==='ghutra'||h==='shemagh'){
  back=path('M-90 -46Q-85 -118 0 -119Q85 -118 90 -46C107 -2 123 26 101 69L119 126Q86 141 53 111L0 80L-53 111Q-86 141 -119 126L-101 69C-123 26 -107 -2 -90 -46Z',fabric,8)+line('M-91 92Q-80 68 -84 25M91 92Q80 68 84 25',4);
  front=path('M-103 16Q-102 -43 -89 -65Q-71 -120 0 -119Q71 -120 89 -65Q102 -43 103 16Q83 -16 65 -42C37 -83 22 -52 0 -52C-22 -52 -37 -83 -65 -42Q-83 -16 -103 16Z',fabric,7);
  if(agal)front+=g('agal',pipe('M-88 -76Q0 -89 88 -76','#30323b',10,4)+pipe('M-92 -62Q0 -74 92 -62','#30323b',10,4));
 }else if(h==='hijab'){
  back=path('M-100 24Q-121 -102 -11 -117Q101 -123 104 -5Q108 41 80 75L98 109Q0 172 -98 109L-80 74Q-93 52 -100 24Z',c,8);
  front=path('M-98 32C-116 -61 -68 -116 0 -116C83 -116 117 -45 96 39Q84 83 43 96Q-21 126 -73 80Q-95 54 -98 32ZM-77 -2C-76 56 -46 90 0 90C46 90 79 57 77 -2C75 -46 36 -64 1 -64C-36 -64 -75 -46 -77 -2Z',c,6)+line('M-76 -18Q-58 -75 0 -74Q56 -74 76 -18',6,shade(c,.57));
  drape=path('M-88 65Q-55 96 -11 98Q51 103 86 63L97 106Q53 158 -17 141Q-59 134 -98 105Z',c,7)+line('M-49 113Q4 135 62 98',5,shade(c,.53));
 }else if(h==='kufi'){
  front=path('M-84 -5Q-84 -81 -77 -86Q-7 -126 77 -86Q85 -69 84 -5L71 -20L68 -43Q0 -63 -68 -43L-71 -20Z',k==='bald'?a.colors.skin:f,6);
  front+=path('M-91 -38L-86 -88C-66 -114 66 -114 86 -88L91 -38Q0 -70 -91 -38Z',c);
  front+=line('M-78 -62L-65 -77L-52 -66L-39 -81L-26 -68L-13 -84L0 -70L13 -84L26 -68L39 -81L52 -66L65 -77L78 -62',4,shade(c,.71));
 }else {
  const side=path('M-83 11Q-101 -26 -78 -69Q-53 -101 0 -102Q73 -100 85 -51Q96 -24 83 9L71 -8Q72 -45 44 -59C15 -34 -20 -22 -60 -35Q-73 -25 -73 4Z',f);
  if(k==='short')front=path('M-80 9Q-101 -22 -86 -53L-91 -69L-68 -67Q-68 -88 -42 -94L-47 -108L-21 -101Q1 -117 25 -102L46 -109L46 -95Q92 -85 87 -46L94 -39L78 7L70 -21Q55 -28 50 -57Q30 -40 3 -42L9 -54Q-20 -37 -49 -43L-62 -37L-71 -6Z',f);
  if(k==='side'||k==='pony'||k==='long'||k==='bob')front=side+line('M-57 -61Q-31 -51 -1 -70Q25 -88 48 -76',5,shade(f,.6));
  if(k==='pony')back=path('M-60 -76Q-105 -121 -123 -67C-138 -22 -107 38 -146 56Q-101 87 -81 43Q-85 68 -102 83Q-53 81 -56 21Z',f)+pipe('M-80 -76L-92 -50',gold,10,4);
  if(k==='long')back=path('M-88 -42C-111 7 -80 63 -116 119Q-70 156 -21 117L42 128Q78 149 114 115C88 70 112 -23 82 -57Q3 -143 -88 -42Z',f);
  if(k==='bob')back=path('M-87 -42Q-105 -15 -101 9Q-132 38 -98 61Q-112 96 -68 95Q-47 113 0 97Q38 119 71 94Q108 97 101 67Q128 39 102 10Q102 -27 82 -54Q-5 -140 -87 -42Z',f)+line('M-94 67Q-87 55 -88 35M96 46Q87 39 88 30',4,shade(f,.6));
  if(k==='coils')front=path('M-74 7Q-103 5 -93 -20Q-111 -40 -90 -56Q-94 -79 -71 -81Q-67 -107 -44 -98Q-32 -121 -10 -108Q8 -130 28 -108Q48 -116 59 -95Q91 -102 89 -72Q114 -52 94 -32Q105 -9 78 3L69 -18Q56 -24 58 -40Q40 -33 31 -52Q16 -39 0 -55Q-20 -36 -35 -51Q-38 -32 -58 -33Q-58 -19 -71 -15Z',f);
  if(k==='crop')front=path('M-80 7Q-102 -35 -71 -71Q-43 -103 0 -100Q73 -102 86 -51Q93 -17 80 8L70 -8L63 -46Q44 -70 14 -62Q-21 -54 -50 -64Q-70 -49 -71 -5Z',f);
 }
 return {back:g('hair-back',back),front:g(h==='none'?'hair':'headwear',front),drape:g('scarf',drape)}
}
function face(a,exp,turn,gaze){
 const {skin,hair,eyes}=a.colors,adult=['adult','senior'].includes(a.age),male=a.gender==='man',fem=a.gender==='woman',old=a.age==='senior';
 const closed=['rest5','weary5','laugh','cough','yawn','wash','stretch','sleep'].includes(exp);
 const x=turn?22:0,gx=gaze==='right'||turn?5:0,gy=gaze==='down'?6:gaze==='up'?-4:1;
 const chin=adult?(male?'Q78 70 41 86Q22 96 0 95Q-22 96 -41 86Q-78 70 -80 16':'C76 66 37 94 0 94C-37 94 -76 66 -80 16'):'C80 61 48 86 0 86C-48 86 -80 61 -80 16';
 let base=path('M-80 16C-88 -54 -54 -91 0 -91C54 -91 88 -54 80 16'+chin+'Z',skin,8);
 if(a.headwear!=='hijab'){
  const ear=path('M-76 -1C-107 -15 -112 39 -75 40',skin,7)+line('M-89 11Q-82 10 -79 19',4);
  base+=ear+(turn?'':tr(ear,0,0,-1,0,1))
 }
 let facial='';
 if(a.beard==='full'||a.beard==='short'){
 const full=a.beard==='full';
 facial+=path('M-78 17Q-64 49 -43 53C-28 30 28 30 43 53Q64 49 78 17Q83 '+(full?'104 0 110Q-83 104':'90 0 96Q-83 90')+' -78 17Z',hair,6);
 facial+=tr(path('M-37 39Q0 32 37 39C39 83 -39 83 -37 39Z',skin,0),turn?14:0,0);
 }
 if(a.beard==='moustache')facial+=tr(path('M0 28Q26 23 36 41Q16 42 0 36Q-16 42 -36 41Q-26 23 0 28Z',hair,3),x,0);
 let features='';
 for(const r of [-1,1]){
  const cx=x+r*(turn?28:33),z=(adult?.86:a.age==='teen'?.93:1)*(turn&&r>0?.9:1);
  let eye='';
  if(closed)eye=exp==='cough'?line(r<0?'M-12 -11L13 0L-12 10':'M12 -11L-13 0L12 10',8):line(exp==='laugh'?'M-15 2Q0 -16 15 2':'M-15 -1Q0 15 15 -1',7);
  else eye=oval(0,0,17,20,white,0)+line('M-17 -3C-16 -25 16 -26 17 -3',4.6)+oval(gx,gy,10.6,13.3,eyes,2.6)+oval(gx,gy+1,5.1,8,ink,0)+dot(gx-3,gy-5,2.6,white);
  if(fem&&!closed)eye+=line(r<0?'M-16 -8L-23 -12':'M16 -8L23 -12',4.5);
  const brow=exp==='angry5'?(r<0?'M-18 -40L14 -23':'M-14 -23L18 -40'):exp==='unsure'?(r<0?'M-17 -23L13 -38':'M-13 -38L17 -23'):exp==='cough'?(r<0?'M-16 -38L13 -27':'M16 -38L-13 -27'):'M-14 -30Q-3 -41 14 -33';
  eye+=line(brow,male?8.5:5.5,old?shade(hair,.63):ink);
  if(old)eye+=line('M-13 22Q0 30 12 22',3,shade(skin,.64));
  features+=tr(eye,cx,0,z);
 }
 if(old)features+=line('M-14 -45Q0 -42 14 -45',2.7,shade(skin,.68));
 features+=turn?line('M36 11Q56 21 37 23',5):adult?line('M2 12Q-9 23 6 23',5):oval(0,20,5.8,3.5,ink,0);
 const mouths={
  smile:line('M-27 42Q0 70 27 42',6.5),soft:line('M-15 46Q1 59 15 46',6),flat:line('M-11 47L11 47',6),
  hush:oval(0,48,6,8,ink,0),open:path('M-25 40Q0 44 25 40C21 81 -21 81 -25 40Z','#8e263c',6)+path('M-15 57Q0 49 15 57Q0 76 -15 57',coral,0),
  laugh:path('M-30 37Q0 41 30 37C27 86 -27 86 -30 37Z','#8c2942',6)+path('M-21 57Q1 48 20 57Q2 82 -21 57',coral,0),
  brush:box(-34,36,68,30,14,white,5)+line('M-31 51H31M-12 37V65M11 37V65',2.5,'#83939c'),
  cough:oval(0,49,14,16,'#ba4856',5),yawn:oval(0,50,15,20,'#9b2e48',6)+oval(1,58,10,6,coral,0),
  blow:line('M-6 34C10 30 12 43 2 45C12 47 10 60 -6 56',6)
 };
 const m=mouth03(exp)||mouths[exp]||mouths.soft;
 features+=tr(m,exp==='blow'?53:x,0,turn?.88:1,0,1);
 let glasses='';
 if(a.glasses!=='none'){
   const d=turn?28:33,fw=turn?23:26;
   glasses=line('M-78 -3L'+(x-d-fw)+' 0M'+(x-d+fw)+' 0Q'+x+' -7 '+(x+d-fw)+' 0M'+(x+d+fw)+' 0L79 -4',6);
   for(const t of [-1,1])glasses+=a.glasses==='round'?oval(x+d*t,0,fw,25,none,5.4):box(x+d*t-fw,-21,fw*2,42,9,none,5.4);
 }
 return {base:g('skin',base),features:g('beard',facial)+g('expression',features)+g('glasses',glasses)}
}
function head(a,id,x,y,size,exp='soft',turn=false,gaze='',ang=0,body=false){
 const k=body?({child:1.07,teen:.95,adult:.84,senior:.85})[a.age]:({child:1,teen:.96,adult:.92,senior:.93})[a.age];
 const s=size*k,yy=y+(size-s)*72,transform=pos(x,yy,s,ang);
 const hair=a.isNeutral?{front:'',back:'',drape:''}:hairParts(a,id),fc=a.isNeutral?blankFace(exp,turn,gaze):face(a,exp,turn,gaze);
 return {back:g('coiffure',hair.back,transform),main:g('head',fc.base+hair.drape+hair.front+fc.features,transform),x,y:yy,s,
  at:(v,dx,dy,z=1,rot=0)=>g('relative',tr(v,dx,dy,z,rot),transform)}
}
function torso(a,x,y,w,base){
 const {skin,clothes:c}=a.colors, t=a.outfit;
 let s=path('M-124 115Q-122 5 0 5Q122 5 124 115Z',c,7);
 s+=path('M-30 -38H30L31 10Q0 50 -31 10Z',skin,7);
 if(t==='polo')s+=path('M-31 4L0 26L-34 45L-50 15ZM31 4L0 26L34 45L50 15Z',c,5)+line('M0 26V63',4);
 if(t==='tunic')s+=path('M-32 3Q0 24 32 3L31 24Q0 45 -31 24Z',c,5)+line('M-5 34V79H5V34',3);
 s+=line('M-73 82L-77 113M73 82L77 113',6);
 return g('torso',s,pos(x,y,w/124,0,(base-y)/115))
}
function bust(a,id,{x=200,y=146,s=1.1,exp='soft',turn=false,gaze='',angle=0,base=368,wide=0}={}){
 const h=head(a,id,x,y,s,exp,turn,gaze,angle);
 const w=Math.min(x-15,385-x,wide||s*({child:121,teen:133,adult:a.gender==='man'?152:143,senior:142})[a.age]);
 const top=h.y+h.s*97;
 return {...h,body:h.back+torso(a,x,top,w,base)+h.main,w,top}
}
function hand(a,kind='fist'){
 const c=a.colors.skin;
 const shapes={
  fist:path('M-21 8C-26 -14 -21 -26 -11 -25Q-3 -33 6 -26Q17 -29 20 -19Q33 -15 27 -3L16 15Q-1 31 -21 8Z',c,6)+line('M-11 -24L-10 -14M5 -25L6 -15M19 -18L17 -10',4),
  hold:path('M-25 5Q-28 -12 -10 -24Q5 -33 23 -15C34 -5 24 4 17 0C30 11 17 20 10 13C17 28 1 30 -5 21Q-22 24 -25 5Z',c,6)+line('M17 0L6 -9M10 13L-2 3M-5 21L-12 14',4),
  palm:path('M-18 21Q-35 1 -34 -15Q-32 -24 -24 -19L-18 -11L-21 -39Q-18 -50 -10 -44L-5 -21L-5 -50Q1 -60 7 -50L9 -22L14 -45Q24 -52 26 -40L22 -16L29 -30Q39 -35 39 -23L31 5Q23 25 12 27L-4 31Z',c,6)+line('M-17 -9Q-2 -1 -1 11',4),
  point:path('M-23 16L-23 -16Q-21 -28 -10 -32L-11 -65C-11 -78 8 -78 8 -66L10 -28Q21 -31 24 -21Q38 -21 37 -8Q48 -4 40 10Q37 29 16 32Q-9 35 -23 16Z',c,6)+line('M10 -28L11 -11M24 -21L24 -8M37 -8L35 0',4),
  flat:path('M-21 27L-30 -2Q-33 -28 -25 -35Q-19 -40 -15 -31L-9 -44Q-2 -49 3 -42Q11 -48 15 -39Q26 -42 25 -31L24 -6L34 -18Q42 -20 42 -9Q39 10 18 30Q-4 40 -21 27Z',c,6)+line('M-15 -31L-14 -9M3 -42L2 -13M15 -39L14 -13',4),
  wave:''
 };
 return g('hand',shapes[kind]||shapes.hold)
}
function arm(a,points,width=35,opt={}){
 const [x,y,ex,ey,fx,fy]=points,d='M'+x+' '+y+'L'+ex+' '+ey+'L'+fx+' '+fy;
 const covered=['long','tunic'].includes(a.outfit);
 const c=a.colors.clothes,b=opt.edge||6;
 let l=pipe(d,covered?c:a.colors.skin,width,b);
 if(!covered){
  const p=opt.sleeve??.46;
  l+=pipe('M'+x+' '+y+'L'+num(x*(1-p)+ex*p)+' '+num(y*(1-p)+ey*p),c,width+5,b)
 }
 return g('arm',l)
}
function handAt(a,x,y,kind='hold',r=0,s=1,flip=false){return tr(hand(a,kind),x,y,flip?-s:s,r,s)}
function air(x,y,s=1){
 return tr(line('M0 -6Q24 -21 40 -19M0 2Q29 5 58 -3M1 11Q20 14 35 27',7,blue),x,y,s)
}
function movement(a,id,k){
 const {skin,clothes:shirt,pants}=a.colors;
 const w={child:34,teen:37,adult:41,senior:40}[a.age],wL=w-2;
 const leg=(d,footx,footy,ang=0,far=false)=>g('leg',pipe(d,far?shade(pants,.85):pants,wL,5)+tr(path('M-15 -10L0 -11Q7 -8 20 -7C39 -7 45 11 28 13H-16Q-22 7 -15 -10Z',white,5)+line('M-16 5H33',3,'#75849c'),footx,footy,1,ang));
 const shortArm=(p,grip,angle,flip=false)=>arm(a,p,21,{edge:5,sleeve:.44})+handAt(a,p[4],p[5],grip,angle,.57,flip);
 const stair=(dir)=>dir===1?path('M21 363V336H141V288H249V240H374V363Z',gray,6):path('M26 363V240H151V288H260V336H376V363Z',gray,6);
 const chair=path('M64 197Q62 188 71 186L83 184Q91 185 92 195L105 266H199V284H185L193 361H175L165 284H114L104 361H85L94 284H84Q78 282 78 274Z','#edac5c',6);
 if(k==='lie.down'){
  const h=head(a,id,89,214,.48,'soft',false,'',-82,true);
  return leg('M205 231L341 233',344,232,-86)+leg('M205 239L338 248',344,246,-86)+h.back+path('M113 221Q130 182 216 213L219 261H131Z',shirt)+h.main+shortArm([149,225,180,244,229,246],'fist',95)+box(12,267,376,27,12,aqua)
 }
 // Tête, nuque, bassin, appuis et trajectoire des bras de chaque pose.
 const moves={
  walk:[[189,96,182,147,177,234],['M184 228L145 292L110 339',111,342,26],['M182 231L220 284L249 342',250,346,-21],[198,166,234,198,263,190],[171,166,132,202,102,217]],
  run:[[225,94,204,150,167,224],['M167 222L119 284L61 263',56,264,-65],['M170 223L248 261L299 326',301,327,-39],[209,165,257,197,302,158],[184,159,136,151,111,202]],
  jump:[[201,101,201,154,201,224],['M184 231L161 258L180 301',175,303,-6],['M217 231L241 258L222 301',227,303,6],[176,169,139,158,111,115],[224,169,260,158,289,115]],
  sit:[[202,118,181,177,149,249],['M166 249L231 262L219 342',219,348,0],['M149 249L213 276L205 343',205,349,0],[192,190,226,219,252,224],[172,193,198,229,234,235]],
  stand:[[226,82,209,138,179,223],['M180 222L206 283L198 344',201,348,0],['M181 224L217 277L224 343',226,348,0],[224,161,243,196,246,233],[196,158,176,199,157,230]],
  squat:[[208,143,183,203,136,274],['M143 280L226 266L202 339',201,347,0],['M138 277L213 268L170 339',173,347,0],[204,211,257,222,307,216],[176,218,240,234,300,231]],
  up:[[190,86,172,143,151,207],['M147 205L115 263L88 319',93,321,11],['M156 209L210 217L206 268',206,274,0],[183,150,225,170,250,138],[153,151,117,182,103,219]],
  down:[[180,83,170,137,173,209],['M171 208L137 239L101 221',101,223,-7],['M176 209L207 248L221 272',221,273,0],[191,155,224,182,237,217],[157,159,124,188,92,174]],
  push:[[132,115,114,172,88,243],['M86 243L66 288L36 343',39,348,0],['M90 243L158 266L142 341',145,347,0],[126,179,179,193,224,187],[115,193,163,214,224,210]],
  pull:[[82,125,102,180,139,246],['M150 247L194 277L202 343',206,347,0],['M141 245L183 278L168 341',168,347,0],[104,186,140,207,173,222],[107,198,124,218,141,222]]
 };
 const [nodes,far,near,fa,na]=moves[k], [x,y,bx,by,hx,hy]=nodes;
 const h=head(a,id,x,y,k==='pull'?.453:.51,k==='jump'||k==='run'?'open':'soft',k!=='jump',k==='jump'?'':'right',k==='pull'?-13:k==='run'||k==='push'||k==='squat'?9:0,true);
 let back='',front='';
 if(k==='sit'||k==='stand')back=chair+arrow(k==='sit'?51:55,134,k==='sit'?90:-90,.96);
 if(k==='up'||k==='down')back=stair(k==='up'?1:-1)+arrow(307,137,k==='up'?-44:44,1.1);
 if(k==='jump')back=line('M134 367H266M181 330V347M202 324V343M223 330V347',7);
 if(k==='run')back=line('M20 142H95M36 172H78M18 202H64',7);
 if(k==='push'||k==='pull'){
  back+=box(239,183,113,178,4,aqua,6)+path('M239 183L266 162H381L352 183Z','#77e7dc',6)+path('M352 183L381 162V337L352 361Z','#009e9c',6)+arrow(304,111,k==='pull'?180:0,1.25);
  if(k==='pull')back+=pipe('M135 222H238','#e9ae61',10,4)+line('M195 218L190 226M210 218L205 226M225 218L220 226',2);
 }
 const neck=pipe('M'+x+' '+(y+20)+'L'+bx+' '+(by+13),skin,22,5);
 const torsoPath='M'+(bx-w*.75)+' '+(by+6)+'Q'+bx+' '+(by-21)+' '+(bx+w*.74)+' '+(by+6)+'L'+(hx+w*.82)+' '+(hy+7)+'Q'+hx+' '+(hy+18)+' '+(hx-w*.78)+' '+(hy+7)+'Z';
 let top=path(torsoPath,shirt,6);
 if(a.outfit==='polo')top+=tr(path('M-18 0L0 8L-11 19L-23 5ZM18 0L0 8L11 19L23 5Z',shirt,3),bx,by);
 if(a.outfit==='tunic')top+=tr(line('M0 5V33M-15 1Q0 13 15 1',3),bx,by);
 const f=k==='push'?'flat':'fist';
 const farLeg=leg(...far,true),nearLeg=leg(...near);
 front=shortArm(na,f,k==='push'?14:45,true);
 return back+farLeg+nearLeg+h.back+shortArm(fa,f,k==='push'?15:38)+g('shirt',top+neck)+h.main+front
}
function talk(a,id,k){
 const rp=k==='point',look=k==='look',lst=k==='listen',clap=k==='clap',wave=k==='wave',speak=k==='speak',laugh=k==='laugh',quiet=k==='quiet';
 let x=rp?140:clap?154:wave?161:lst?217:look||speak?161:200;
 const size=rp?.86:clap?.93:wave?.96:lst?1:look||speak?1.04:1.12;
 const u=bust(a,id,{x,y:rp?173:150,s:size,exp:quiet?'hush':laugh?'laugh':speak||wave||clap?'open':look||lst?'soft':'smile',turn:look||lst||clap||rp||speak,gaze:look||lst||clap||rp||speak?'right':'',angle:laugh?-12:lst?-7:0});
 let out=u.body;
 if(look)out+=tr(line('M0 -6L80 -18M0 6L80 18',9),273,144);
 if(speak)out+=rays(287,203,0,1.53);
 if(lst)out+=arm(a,[139,296,76,338,96,204],34)+handAt(a,100,183,'palm',-12,.98,true)+line('M39 132Q69 151 44 185M18 115Q56 146 23 203',7);
 if(quiet)out+=arm(a,[104,316,138,361,207,294],37)+handAt(a,200,281,'point',0,1.05);
 if(wave)out+=arm(a,[230,292,276,346,312,216],34)+handAt(a,316,201,'palm',14,1.16)+line('M327 108Q359 110 365 146M339 83Q379 92 386 128',7);
 if(rp)out+=arm(a,[198,296,244,277,294,259],34)+handAt(a,295,251,'point',78,1.08,true);
 if(laugh)out+=line('M63 235Q43 248 39 268M46 214Q18 235 16 257M337 235Q357 248 361 268M354 214Q382 235 384 257',7);
 if(clap)out+=arm(a,[212,282,261,347,304,283],36)+handAt(a,303,269,'flat',-25,1.18,true)+arm(a,[65,298,131,361,230,286],39)+handAt(a,252,264,'flat',39,1.24)+rays(298,181,-55,1.1);
 return out
}
function personal(a,id,k){
 const {skin,hair}=a.colors;
 const bustAt=(args)=>bust(a,id,args);
 if(k==='wake'||k==='wake.alarm'){
  let alarm=k==='wake.alarm',x=alarm?152:200;
  const h=bustAt({x,y:174,s:alarm?.91:1,exp:'open',turn:alarm});
  let o=box(x-133,132,266,219,44,white)+h.body;
  o+=path('M'+(x-133)+' 367Q'+(x-104)+' 270 '+x+' 294Q'+(x+111)+' 276 '+(x+133)+' 367Z','#55c2fb',8);
  if(!alarm)o+=rays(200,46,-90,1.02,'#f5a400');
  if(alarm)o+=tr(line('M-25 44L-38 59M25 44L38 59M-25 -29L-43 -49M25 -29L43 -49',9)+dot(0,0,51,blue,6)+dot(0,0,40,white,5)+line('M-19 -21L0 -2L21 -20',7)+dot(0,-1,6)+path('M-63 -38Q-64 -74 -29 -66Z M63 -38Q64 -74 29 -66Z',blue,5)+rays(0,-77,-90,.87),316,294,.98);
  return o
 }
 if(k==='stretch'){
  const h=bustAt({x:200,y:199,s:.86,exp:'stretch'});
  return h.body+arm(a,[127,312,55,189,177,61],34)+arm(a,[273,312,345,189,223,61],34)+handAt(a,177,62,'hold',15,.96)+handAt(a,218,58,'hold',-15,.96,true)+line('M83 74L68 60M317 74L332 60',6)
 }
 if(k==='comb'){
  const covered=a.headwear!=='none'||a.hairStyle==='bald';
  const h=bustAt({x:covered?139:157,y:covered?167:175,s:covered?.91:.98,turn:covered,gaze:covered?'right':'up'});
  const teeth=Array.from({length:8},(_,j)=>line('M'+(-37+j*10)+' 0v30',5)).join('');
  const comb=teeth+box(-44,-13,128,18,8,coral,5);
  if(covered){
   const lock=path('M276 109C318 138 245 188 288 268Q351 259 344 196C339 150 370 147 354 103Z',a.hairStyle==='bald'?'#945637':hair,6)+line('M302 246Q281 198 305 158',4,shade(hair,.63));
   return h.body+lock+tr(comb,312,167,.95,29)+arrow(362,238,90,.54)
  }
  return h.body+arm(a,[242,296,340,241,292,108],36)+tr(comb,220,70,1.18,28)+handAt(a,298,111,'hold',51,1.05)+line('M231 23Q277 26 293 53',6)
 }
 if(k==='blow'||k==='blow.candle'){
  const candle=k==='blow.candle';
  const h=bustAt({x:candle?134:168,y:candle?162:151,s:candle?.91:1.07,exp:'blow',turn:true,gaze:'right'});
  let o=h.body+air(candle?237:286,h.y+h.s*45,candle?.88:1.26);
  if(candle)o+=tr(path('M-46 51L-35 111H33L45 51Z','#db8652',7)+line('M-16 61L-12 108M16 61L12 108',4)+path('M-43 62Q-70 42 -41 27Q-34 2 -10 12Q16 -6 31 15Q63 21 51 49Q37 76 17 58Q1 75 -17 59Q-31 74 -43 62Z',white,6)+dot(-27,37,6,coral)+dot(26,36,6,aqua)+dot(0,47,6,gold)+box(-10,-45,20,70,3,coral,6)+line('M-6 -26L6 -37M-6 -2L6 -13',6,white)+line('M0 -45V-56',5)+path('M0 -58Q-6 -89 51 -96Q43 -60 0 -58Z',gold,5),316,254,.96);
  return o
 }
 const h=bustAt({x:k==='cough'?175:200,y:147,s:1.05,exp:({'wash.face':'wash','dry.face':'wash','brush.teeth':'brush',yawn:'yawn',cough:'cough','blow.nose':'sleep'})[k],turn:k==='cough',angle:k==='dry.face'?12:0});
 let o=h.body;
 if(k==='yawn')o+=arm(a,[286,305,319,354,258,253],35)+handAt(a,239,236,'flat',-24,1.03);
 if(k==='brush.teeth'){
  o+=arm(a,[101,309,61,339,82,255],36)+tr(box(-59,-9,166,18,9,blue,6)+box(54,-25,49,21,4,white,5)+line('M66 -21V-10M78 -21V-10M90 -21V-10',3),119,244,1,-14)+handAt(a,83,253,'hold',-22,1.07)+dot(233,220,9,ice,4,'#58a7d7')+dot(247,232,5,white,3,'#58a7d7');
 }
 if(k==='cough'){
  o+=arm(a,[268,303,302,216,145,300],40)+handAt(a,136,303,'fist',128,.88)+rays(320,191,-17,1.12);
 }
 if(k==='wash.face'){
  const drop=path('M0 0C-39 -4 -29 -33 -10 -17Q-4 -11 0 0Z',ice,4);
  for(const sign of [-1,1]){
   const x=200+sign*68;
   o+=tr(drop,200+sign*141,167,sign===1?-1.16:1.16,0,1.16)+tr(drop,200+sign*142,200,sign===1?-1.02:1.02,sign*48,1.02);
   o+=arm(a,[200+sign*88,302,200+sign*130,340,x,234],36)+dot(x,186,27,white,5,'#77c5de')+dot(x+22,191,15,white,4,'#77c5de')+dot(x-21,190,17,white,4,'#77c5de')+handAt(a,x,221,'flat',sign*13,1.08,sign>0)
  }
 }
 if(k==='dry.face'){
  o+=path('M249 189Q284 136 318 187L365 344Q365 370 341 360L305 347L249 365Q226 370 216 350Z',gold,7)+line('M228 323L300 306L353 320',11,'#ef8224');
  o+=arm(a,[110,303,141,355,236,242],38)+handAt(a,244,230,'flat',23,1.08)+arm(a,[302,300,341,329,324,226],32)+handAt(a,319,216,'hold',-14,1,true)
 }
 if(k==='blow.nose'){
  o+=path('M197 161Q164 135 134 177L100 278Q127 307 165 295Q193 345 238 304Q285 319 302 275L268 177Q226 144 197 161Z',white,7)+line('M198 167L183 225M201 186L222 227M211 270L234 299',4,'#849dac');
  for(const d of [-1,1])o+=arm(a,[200+d*92,305,200+d*117,346,200+d*73,245],36)+handAt(a,200+d*66,225,'flat',-d*31,.98,d>0)
 }
 return o
}
function star(x,y,r,f,w=6){
 return path(Array.from({length:10},(_,i)=>{const q=(i%2?.48:1)*r;return (i?'L':'M')+num(x+q*Math.sin(i*Math.PI/5))+' '+num(y-q*Math.cos(i*Math.PI/5))}).join('')+'Z',f,w)
}
function study(a,id,k){
 const reading=k.startsWith('read'),cut=k==='cut.paper',builder=k==='build';
 const h=bust(a,id,{x:reading?197:builder?147:cut?147:167,y:123,s:reading?.91:.86,exp:k==='paint'||builder?'open':'soft',gaze:'down',turn:!reading,base:343});
 let o=h.body;
 if(reading){
  if(k==='read')o+=path('M66 217Q125 203 200 244Q275 203 334 217L324 329Q261 314 200 357Q139 314 76 329Z',white,7)+path('M53 232Q113 221 199 259Q287 221 347 232L333 346Q261 334 200 369Q139 334 67 346Z',blue,7)+line('M200 260V366',8);
  else o+=tr(box(-116,-69,232,138,17,'#3d516d',8)+dot(86,-45,9,ink)+dot(0,0,18,'#6e89ad'),200,293,1,-6);
  for(const z of [-1,1]) o+=handAt(a,200+z*(k==='read'?135:111),300-z*(k==='read'?0:12),'hold',z*60,1.18,z>0);
  return o
 }
 if(cut){
  const scissors=tr(oval(-38,-23,24,18,blue,6)+oval(-38,23,24,18,blue,6)+oval(-39,-23,11,7,white,3)+oval(-39,23,11,7,white,3)+path('M-22 -19L3 -6L78 -30Q95 -30 58 -10L15 4L-20 -6Z',gray,5)+path('M-22 20L-10 4L66 15Q98 36 53 29L0 17Z',gray,5)+dot(2,4,7,white,4),197,282,1.19,-13);
  return o+arm(a,[219,268,275,283,343,272],30)+path('M245 191L360 179L340 353L207 366L222 292L266 276L225 280Z',white,7)+arm(a,[65,270,56,333,120,295],33)+scissors+handAt(a,120,299,'hold',20,.95)+handAt(a,349,276,'hold',46,.95,true)
 }
 if(builder){
  o+=arm(a,[211,259,356,253,321,100],32);
  o+=box(194,313,132,56,6,coral,7)+box(194,256,132,56,6,gold,7)+box(196,200,132,56,6,lime,7);
  o+=arm(a,[74,262,63,335,174,332],35)+handAt(a,180,333,'hold',50,1.02);
  o+=box(232,109,93,66,6,blue,7)+handAt(a,287,100,'hold',-19,1.12,true)+line('M249 181V190M307 181V190',5);
  return o
 }
 const sheet=path('M125 261L336 258L381 367L62 371Z',white,7);
 const farHand=handAt(a,321,263,'hold',-2,1.03,true);
 o+=arm(a,[232,268,285,281,320,267],27);
 const left=arm(a,[92,264,62,320,147,279],32);
 if(k==='fold'){
  return o+path('M112 249L320 254L378 366H73Z',ice,7)+path('M123 302Q172 216 243 223L365 318Q221 300 142 326Z','#7fcff7',7)+path('M268 170Q331 165 340 202L355 190L346 230L305 221L321 208Q309 180 268 170Z',lime,5)+left+handAt(a,137,291,'hold',12,1.09)+handAt(a,335,306,'hold',-15,1.02,true)
 }
 o+=sheet+farHand+left;
 if(k==='write')o+=line('M221 293Q231 283 244 293T269 293T293 293M169 322Q182 313 194 322T219 322T244 322T269 322T294 322T319 322M160 346H320',5);
 if(k==='draw'||k==='colour')o+=star(251,314,51,white,5)+(k==='colour'?line('M228 304L244 301L227 319L261 293L237 330L276 303L257 330L268 323',9,'#64c927'):'');
 if(k==='paint'){
  o+=line('M185 326C251 356 283 281 313 317',23,blue);
  o+=tr(box(-12,-92,24,134,11,'#b36935',6)+box(-13,28,26,24,3,gray,5)+path('M-12 52Q-33 86 0 91L15 92Q18 70 11 52Z','#f5b451',5)+path('M-17 71Q-4 78 14 70L13 91Q-23 94 -17 71Z',blue,2),143,267,1,-40)
 }
 if(k==='erase')o+=line('M230 318Q247 300 265 315T309 313M199 333L202 333M218 345L221 345M218 319L221 319',7,'#8993a2')+tr(box(-31,-20,62,40,4,'#ff6786',6)+line('M6 -16V16',4),174,307,.98,39);
 if(k==='glue')o+=path('M144 344L214 285L271 345Z',blue,6)+tr(box(-23,-66,46,108,8,gold,6)+box(-19,35,38,26,4,white,6)+oval(0,-60,23,8,'#f6a600',5),152,264,1,-30)+box(323,313,45,40,6,blue,5)+oval(345,314,23,8,'#86ccff',5);
 if(['draw','write','colour'].includes(k)){
  const fill=k==='colour'?'#6dd331':gold;
  const pen=box(-13,-82,26,133,7,fill,6)+box(-13,-77,26,21,4,k==='colour'?fill:coral,4)+line('M-12 -48H12',5)+path('M-13 48L0 79L13 48Z',k==='colour'?fill:'#ffc47a',5)+path('M-4 69L0 79L4 69Z',k==='colour'?fill:ink,4);
  o+=tr(pen,153,253,1.1,-40);
 }
 return o+handAt(a,151,264,'hold',13,1.13)
}
/** Chaque appel produit un fichier autonome. Utiliser une instance distincte pour chaque SVG en ligne. */
export function drawSVG(variant,profile,label='',instance='dalt'){
 const k=variant.replace(/\.(person|neutral|symbol)$/,'');
 if(!poseIds.includes(k))throw Error('Geste inconnu '+k);
 if(!/^[a-zA-Z][a-zA-Z0-9_-]{0,79}$/.test(instance))throw Error('Identifiant de dessin invalide');
 const a=avatar(profile===undefined?initialAvatar(presetForArt(variant)):profile);
 const id=instance+'-tissu',i=poseIds.indexOf(k);
 if(variant.endsWith('.neutral')){Object.assign(a,avatar({colors:{skin:white,clothes:aqua,pants:'#35425a'}}));a.isNeutral=true}
 const art=k.startsWith("n41.")?tr(atelier41(a,id,k.slice(4)),11,11,.945):/^n(0[6-9]|1[0-9]|2[0-9]|3[0-9]|40)\./.test(k)?tr(schoolArt(a,id,k),17,17,.915):schoolPoses.has(k)?tr(schoolArt(a,id,k),10,10,.95):homePoses.has(k)?tr(homeArt(a,id,k),9,9,.955):i>=43?meal(a,id,k):(i<9||k==='push'||k==='pull')?movement(a,id,k):i<20?talk(a,id,k):i<=poseIds.indexOf('blow.candle')?personal(a,id,k):study(a,id,k);
 return '<svg xmlns="http://www.w3.org/2000/svg" width="400" height="400" viewBox="-12 -12 424 424" stroke-linejoin="round" stroke-linecap="round" role="img" data-pose="'+k+'"><title>'+xml(label||k)+'</title>'+
  (a.headwear==='shemagh'?clothPattern(a,id):'')+g('action',art)+'</svg>'
}



// Niveau 03. Le symbole et la variante avec personnage partagent leurs objets et gestes.
const mealRed='#e94544',mandarin='#ff9721',green='#59bd48',waterBlue='#34bafa',steel='#d5deed',pink='#fc7480';
const redCross=(x,y,s=1)=>tr(line('M-42 -42L42 42M-42 42L42 -42',25,white)+line('M-42 -42L42 42M-42 42L42 -42',16,mealRed),x,y,s);
const checkMark=(x,y,s=1)=>tr(line('M-42 0L-13 31L46 -36',29,white)+line('M-42 0L-13 31L46 -36',18,'#159459'),x,y,s);
const love=(x,y,s=1)=>tr(path('M0 59C-12 49 -71 9 -71 -23C-71 -64 -22 -74 0 -40C20 -76 71 -62 71 -23C71 9 13 48 0 59Z',coral,7)+line('M-51 -24Q-48 -42 -34 -42',7,white),x,y,s);
const tear=(x,y,s=1)=>tr(path('M0 -37C-11 -15 -31 2 -27 17C-18 49 27 41 27 12Q27 -3 0 -37Z',waterBlue,5)+line('M-14 10Q-17 19 -8 23',5,white),x,y,s);
const steamAt=(x,y,s=1,col='#527283')=>tr(line('M-30 0C-12 -29 -50 -27 -32 -58M0 0C22 -26 -21 -33 -1 -70M32 0C53 -30 12 -32 33 -56',7,col),x,y,s);
const tempSymbol=(warm,x,y,s=1)=>{
 const fill=warm?mealRed:waterBlue;
 const thermometer=path('M-29 33V-111A29 29 0 0 1 29 -111V33A55 55 0 1 1 -29 33Z',white,10)+dot(0,82,36,fill)+line('M0 73V'+(warm?-105:9),24,fill)+line('M36 -100H64M36 -67H53M36 -33H64M36 0H53',7);
 const frost=Array.from({length:6},(_,i)=>tr(line('M0 0V-59M-14 -49L0 -35L14 -49',8,'#117cce'),0,0,1,i*60)).join('');
 return tr(thermometer+tr(warm?steamAt(0,31,1.45,mealRed):frost,-106,-32,.96),x+45*s,y,s)
};
function glassAt(x,y,level=.65,c=waterBlue,scale=1,r=0){
 const ph=52-110*level,pw=34+level*10;
 return tr(path('M-51 -64H51L38 57Q0 74 -38 57Z','#e9f8ff',7)+(level>0?path('M-'+pw+' '+ph+'Q0 '+(ph-9)+' '+pw+' '+ph+'L32 52Q0 65 -32 52Z',c,0):'')+oval(0,-65,51,10,'#edf6ff',6)+line('M-31 -38L-26 15',6,white),x,y,scale,r)
}
function symbols03(k){
 const circle=dot(0,0,50,gold,8),block=box(-48,-48,96,96,14,blue,8);
 const item=(x,y)=>dot(x,y,24,'#f09a2c',6);
 const groups=n=>Array.from({length:n},(_,i)=>item(99+(i%4)*67,270-Math.floor(i/4)*68)).join('');
 const border=box(43,79,314,242,33,'#f5f9fc',9);
 if(['this','not.this'].includes(k)){
  const h={colors:{skin:white}};
  return tr(block,200,101,1.25)+handAt(h,201,282,'point',0,1.89)+line('M95 111L122 131M89 159L117 158M304 111L278 131M311 159L283 158',9)+(k==='not.this'?redCross(205,113,1.65):'')
 }
 if(k==='other')return tr(circle,83,223,1.06)+tr(block,311,223,1.15)+path('M73 137Q145 4 293 112L308 78L338 173L238 160L262 140Q166 65 99 148Z',lime,9);
 if(k==='which')return tr(circle,107,277,1.15)+tr(block,290,277,1.16)+line('M149 68C150 3 270 13 250 78Q246 94 214 111Q198 119 198 138',20)+dot(198,179,14);
 if(k==='all.of.it')return border+groups(12)+box(24,59,352,281,42,none,10,'#078b6f')+checkMark(321,314,.95);
 if(k==='nothing')return border+dot(200,193,83,none,12,'#70899b')+line('M141 255L259 131',12,'#70899b');
 if(k==='with'||k==='without')return tr(circle,78,200,1.03)+line('M175 198H224M199 174V222',12)+tr(block,315,200,1.05)+(k==='without'?redCross(315,200,1.46):'');
 if(['little','many','enough','too.much'].includes(k)){
  const amount={little:2,many:11,enough:8,'too.much':16}[k];
  return border+groups(amount)+(k==='enough'||k==='too.much'?line('M33 167H367',9,k==='enough'?'#14976e':mealRed):'')+(k==='enough'?checkMark(282,100,1.03):'')
 }
 if(k==='hot'||k==='cold')return tempSymbol(k==='hot',200,195,1.11);
 if(k==='with.straw'||k==='without.straw'){
  const straw=tr(line('M0 86V-56L76 -108',27)+line('M0 86V-56L76 -108',14,coral)+line('M0 -30V-19M0 -1V10M23 -72L32 -78M46 -87L55 -93',13,white),231,152,.99,11);
  return glassAt(178,245,.68,mandarin,1.77)+straw+(k==='without.straw'?redCross(275,118,.92):'')
 }
 if(k==='little.water'||k==='many.water'||k==='enough.water'||k==='too.much.water'){
  const high=k==='too.much.water',ok=k==='enough.water';
  const cup=glassAt(194,210,k==='little.water'?.23:ok?.61:.96,waterBlue,2.25);
  return cup+(high||ok?line('M40 174H350',10,ok?'#00886f':mealRed):'')+(high?tear(342,242,.78)+tear(45,211,.52):ok?checkMark(305,79,.92):'')
 }
 if(k==='hot.soup')return bowlAt(200,256,1.7,mandarin)+steamAt(200,165,1.62,mealRed);
 if(k==='cold.water')return glassAt(135,225,.78,waterBlue,1.94)+tempSymbol(false,322,133,.54);
 if(k==='like.heart')return love(200,204,2.06);
 if(k==='dislike.heart')return love(200,204,2.06)+redCross(200,194,2.34);
 throw Error(k)
}
function blankFace(exp,turn,gaze){
 const x=turn?20:0;
 let f=dot(0,0,87,white,9);
 for(const e of [-1,1]){
  const i=x+e*30;
  f+=exp==='angry5'?line('M'+(i-15)+' '+(e<0?'-40l30 17':'-23l30 -17'),7):exp==='unsure'?line('M'+(i-14)+' '+(e<0?'-24l28 -13':'-37l28 13'),5):line('M'+(i-14)+' -28q12 -11 26 0',5);
  f+=['weary5','rest5','taste','tasty','thanks'].includes(exp)?line('M'+(i-13)+' 0q13 14 26 0',6):dot(i+(turn?4:0),gaze==='down'?6:0,10);
 }
 return {base:f,features:g('expression',tr(mouth03(exp)||line('M-18 39Q0 57 18 39',6),x,0))}
}
function mouth03(exp){
 const map={
  unsure:line('M-18 49Q0 31 18 49',6),
  angry5:line('M-21 51Q0 27 21 51',7),rest5:line('M-22 40Q0 62 22 40',6),weary5:oval(0,44,10,14,'#963b48',6),happy5:path('M-30 37Q0 47 30 37C25 80 -25 80 -30 37Z','#952e40',6)+path('M-17 57Q1 48 17 57Q1 73 -17 57',coral,0),
  taste:oval(0,44,13,10,'#bd4d5b',5),
  bite:path('M-26 35Q2 25 26 35Q27 66 2 67Q-19 67 -26 35Z','#a83a47',5)+box(-21,34,41,10,4,white,2),
  chew:line('M-13 42Q4 30 17 47',6)+line('M-47 23Q-58 34 -46 49M46 23Q57 34 47 49',5),
  swallow:line('M-14 40H14',6),
  lick:oval(0,42,15,9,'#9d233a',5)+path('M-7 43Q7 39 15 45C47 66 26 85 8 70Q-3 62 -7 43Z',pink,4),
  hungry:line('M-17 48Q0 33 17 48',6),
  thirsty:oval(0,47,11,14,'#ad424c',5),
  dislike:line('M-23 51Q0 29 23 51',6),
  refuse:line('M-20 43H20',6),
  tasty:line('M-27 38Q0 65 27 38',6)+path('M1 51Q20 51 24 43C34 69 8 73 1 51Z',pink,4),
  thanks:line('M-21 40Q0 59 21 40',6),
  mealSmile:line('M-26 37Q0 67 26 37',6)
 };
 return map[exp]||''
}
const fruit=(x,y,s=1)=>tr(path('M0 -25C-51 -48 -61 -10 -42 32C-31 57 -10 47 0 46C36 59 53 22 49 -5Q46 -39 0 -25Z',coral,6)+line('M2 -25Q3 -43 -9 -54',6)+path('M1 -33Q7 -61 35 -54Q32 -30 1 -33Z',green,5)+line('M-31 7Q-31 -9 -19 -10',6,white),x,y,s);
const breadAt=(x,y,s=1,r=0)=>tr(path('M-54 -24C-87 -63 -27 -77 0 -67C28 -78 89 -60 54 -24V44Q52 57 40 57H-41Q-55 57 -54 44Z','#cf8447',7)+path('M-43 -29C-69 -58 -22 -61 0 -55C24 -60 69 -56 43 -29V42H-43Z','#fff0c8',0),x,y,s,r);
const dish=(x,y,s=1)=>tr(oval(0,0,102,33,white,7)+oval(0,-1,77,19,'#dff3fb',4,'#4989a6'),x,y,s);
function bowlAt(x,y,s=1,fill='#ffd777'){
 return tr(path('M-93 -22Q-82 56 0 56Q82 56 93 -22Z','#00b4ad',7)+oval(0,-22,93,25,'#e0fcff',7)+oval(0,-17,79,14,fill,3),x,y,s)
}
function atTable(a,id,k){
 const need=k==='hungry'||k==='thirsty',like=k==='like'||k==='dislike',no=k==='refuse',tasty=k==='tasty',please=k==='please';
 const t=bust(a,id,{x:like||no||tasty||k==='thirsty'?147:200,y:need?120:149,s:need?.85:1,exp:please||k==='like'?'mealSmile':k,angle:no?-8:k==='thanks'?9:0,base:372});
 let z=t.body;
 if(like)z+=love(315,139,.94)+(k==='dislike'?redCross(316,133,1.14):'')+arm(a,[72,301,96,357,154,278],33)+handAt(a,166,270,'flat',45,.9);
 if(no)z+=arm(a,[227,306,308,335,319,220],36)+handAt(a,321,187,'palm',-2,1.48)+line('M234 30Q276 46 292 81M100 26Q63 38 41 76',6);
 if(k==='thanks')z+=arm(a,[97,303,127,351,202,277],35)+handAt(a,221,272,'flat',56,1.05)+love(324,85,.48);
 if(please)for(const d of [-1,1])z+=arm(a,[200+d*85,292,200+d*89,349,200+d*26,297],31)+handAt(a,200+d*25,279,'flat',d*4,.88,d>0);
 if(k==='hungry')z+=arm(a,[115,244,97,327,182,319],32)+handAt(a,204,316,'flat',84,.96)+line('M234 261Q266 271 266 302M243 242Q292 261 287 294M159 277Q144 287 144 303',7);
 if(k==='thirsty')z+=arm(a,[65,257,63,322,131,256],29)+handAt(a,145,248,'point',-5,.66)+tear(322,179,1.58);
 if(tasty)z+=arm(a,[67,310,65,357,95,237],30)+handAt(a,104,232,'point',18,.77)+tr(path('M-42 26V-24Q-18 -41 -12 -77Q-4 -92 9 -82Q19 -76 10 -39H38Q57 -36 49 -12L39 29Q36 44 11 44H-17Z',a.colors.skin,6)+box(-59,-28,22,68,5,a.colors.clothes,6)+line('M37 -13H51M33 6H45M31 24H40',4),317,182,.98);
 return z
}
function mouthAction(a,id,k){
 const type=k.split('.')[0], side=!['chew','swallow'].includes(type),x=side?152:185;
 const t=bust(a,id,{x,y:141,s:side?1.03:1.08,exp:type,turn:side,gaze:side?'down':''});
 let z=t.body;
 if(k==='swallow'){
   return z+tr(path('M-11 -48H11V13H29L0 49L-29 13H-11Z',blue,5,white)+line('M-10 -48H10V12H27L0 46L-27 12H-10Z',3),187,272,1.06)
 }
 if(k==='chew')return z+arrow(328,130,-90,.65)+arrow(328,195,90,.65)+arrow(44,130,-90,.65)+arrow(44,195,90,.65);
 z+=arm(a,[235,304,311,342,325,259],32);
 if(k==='taste')z+=tr(line('M0 0H103',16)+line('M0 0H104',7,steel)+oval(-19,0,32,14,steel,5)+path('M-43 -6Q-24 -32 3 -5Z',mandarin,4),238,211,1,19)+handAt(a,327,248,'hold',45,1.06,true);
 if(type==='bite')z+=(k==='bite.bread'?breadAt(249,210,1,18):fruit(248,210,1.18))+handAt(a,301,249,'hold',62,1.09,true);
 if(k==='lick')z+=tr(path('M-35 0H35L0 119Z','#edac5a',6)+line('M-19 15L12 54M-13 59L16 18',4,'#a86436')+dot(0,-14,44,'#ff9db0',6)+oval(-10,-30,9,6,white,0),248,233,1.04,-26)+handAt(a,307,298,'hold',58,1,true);
 return z
}

const choppedVeg=(x,y,sc=1)=>tr(path('M-48 -28H38C77 -29 65 31 38 31H-48Z','#24964a',6)+oval(-46,1,18,30,'#cbef90',5)+line('M-43 -6V9M-35 -14V4',3,'#749d49')+line('M-15 -14H30',5,'#79cb6c'),x,y,sc);
const waterTap=(x,y)=>tr(path('M0 112V28Q0 2 31 2H80Q117 2 117 39H86Q86 28 72 28H43Q28 28 28 44V112Z',steel,6)+box(-6,98,41,20,3,gray,5)+box(83,34,37,16,4,gray,5)+line('M49 0V-20M29 -20H69',10),x,y,.92);
const falls=(x,y,len)=>[0,12,24].map((v,i)=>line('M'+(x+v)+' '+y+'v'+(len-i%2*6),6,waterBlue)).join('');
function kitchen03(a,id,k){
 const x=['serve','dishes','cook','empty.out'].includes(k)?158:145;
 const t=bust(a,id,{x,y:119,s:.83,turn:true,gaze:'down',exp:'soft',base:354});
 const holding=(x,y,r=0,s=.93,flip=false)=>handAt(a,x,y,'hold',r,s,flip);
 const reach=(fx,fy,elx=56,ely=310)=>arm(a,[x-65,239,elx,ely,fx,fy],32);
 const far=(fx,fy)=>arm(a,[x+60,246,(x+fx)/2+37,264,fx,fy],28);
 const board=path('M82 292H344L382 364H37Z','#efb870',6)+line('M62 350H361',3,'#d8924d');
 let z=t.body;
 if(k==='pour'||k==='pour.juice'||k==='empty.out'){
   const v=k==='empty.out',j=k==='pour.juice',color=j?mandarin:waterBlue;
   z+=far(306,289);
   if(v){
     z+=bowlAt(273,339,1.07,'#9ce5ff')+glassAt(187,246,.28,color,.77,126)+path('M248 257Q292 273 282 321H263Q273 284 235 268Z',waterBlue,3,'#148cde')+arrow(339,251,90,.88);
     z+=reach(162,238,61,310)+holding(158,239,24,1.1);
   }else{
     z+=glassAt(302,316,.43,color,.82)+holding(342,316,72,.78,true);
     z+=path('M252 231Q315 214 309 307H294Q299 241 258 250Z',color,3,j?'#d36b21':'#158eda');
     const jug=path('M-34 -37Q-76 -39 -70 5Q-69 34 -38 30',none,14,ink)+line('M-34 -37Q-76 -39 -70 5Q-69 34 -38 30',6,ice)+path('M-44 -62H62L41 -39L51 32Q48 66 -35 57Q-55 54 -50 23L-40 -39Z','#f2fbff',6)+path('M-43 14L36 -37L42 37Q32 56 -32 50Q-45 49 -43 14Z',color,0)+line('M-23 -15L-29 14',5,white);
     z+=tr(jug,206,235,.84,51)+reach(157,225,58,313)+holding(156,224,17,1.02);
   }
   return z
 }
 if(k==='fill'||k==='rinse'||k==='rinse.plate'){
   const fill=k==='fill',p=k==='rinse.plate';
   z+=far(312,312)+waterTap(240,129)+falls(321,183,p?93:fill?122:68);
   if(fill){
    z+=glassAt(325,310,.68,waterBlue,.9)+arrow(224,303,-90,1.0);
    z+=reach(285,339,53,331)+holding(294,329,32,1);
   }else{
    z+=(p?tr(oval(0,0,73,64,white,6)+oval(0,0,55,46,'#e1f5ff',5,'#4a99c6'),282,299,1,-22):fruit(302,289,.98));
    z+=reach(231,310)+holding(p?225:249,304,24,1.08);
    z+=tear(357,329,.44)+tear(337,361,.35)+tear(296,358,.42);
   }
   return z
 }
 if(k==='slice'||k==='slice.bread'){
  const loaf=k==='slice.bread';
  z+=far(325,284)+board;
  if(loaf){
   z+=tr(path('M-62 33V-7C-54 -72 58 -72 69 -7V33Z','#cd7938',6)+line('M-29 -37L-16 -16M7 -42L19 -20M40 -33L52 -12',6,'#f3c27f'),279,300,.95)+breadAt(161,327,.52,70)
  }else{
   z+=choppedVeg(274,320,.92);
   for(const xx of [124,151,177])z+=oval(xx,327,15,22,'#c5f39c',5,'#1d7839')
  }
  z+=holding(310,loaf?261:284,-7,.8,true);
  z+=tr(box(-64,-9,86,20,7,'#065f73',5)+path('M12 -9H123Q120 32 12 27Z',steel,5)+line('M25 16H76',4,white),156,272,.95,12);
  return z+reach(120,262)+holding(118,261,26,1)+arrow(197,226,90,.54)
 }
 if(k==='peel'){
   z+=far(326,313)+path('M121 248Q123 201 173 215L336 320Q343 337 317 332L138 267Z','#ff882a',6)+path('M167 238L300 313L175 258Z','#ffce7f',0)+holding(322,321,80,.98,true);
   z+=path('M222 271C290 291 256 316 207 320Q143 330 230 357C118 370 106 317 194 306Q260 301 207 269Z','#ff9623',5);
   z+=tr(box(-58,-9,75,19,7,blue,6)+path('M14 0L34 -28H48V29H34ZM35 -19V19',steel,5),162,240,1.18,29)+reach(136,218)+holding(134,220,23,1.01);
   return z
 }
 if(k==='mix'){
   z+=far(312,298)+bowlAt(239,316,1.05,'#ffce71')+holding(320,298,53,.8,true);
   z+=tr(box(-8,-79,16,144,7,'#d4944c',5)+oval(0,64,17,11,'#bf7942',5),197,245,.94,-25);
   z+=reach(183,219)+holding(183,220,10,1.04);
   return z+path('M216 236C240 215 335 220 320 254L341 253L310 277L281 244L301 250C302 237 253 228 216 236Z',lime,5)
 }
 if(k==='spread'){
   z+=far(312,306)+board+tr(breadAt(0,0,.99),241,317,1.47,0,.72);
   z+=path('M184 319Q189 290 245 294Q313 309 261 327Q210 350 184 319Z',gold,4,'#df9327')+holding(315,321,28,.82,true);
   z+=tr(box(-66,-10,81,20,8,blue,5)+path('M10 -10H101Q128 -3 110 15L10 18Z',steel,5),153,264,.96,24)+reach(126,251)+holding(128,250,7,1);
   return z+arrow(278,246,-4,.87)
 }
 if(k==='squeeze'){
   z+=far(317,211)+bowlAt(250,330,.8,gold);
   z+=tr(path('M-46 5C-46 -64 46 -64 46 5L4 33Z',gold,6)+oval(0,7,46,15,'#fff0ae',5)+line('M-23 2L-7 10M4 0L6 14M26 2L18 11',4,'#e2a219'),252,212,1,7);
   z+=tear(237,258,.33)+tear(265,281,.28)+reach(210,217)+holding(207,213,22,.9)+holding(303,209,-55,.95,true);
   return z+arrow(347,153,161,.6)
 }
 if(k==='crack.egg'){
   z+=far(331,192)+bowlAt(234,325,.99,'#fff8df');
   z+=path('M179 220C221 220 208 265 213 285Q244 323 267 280Q261 235 288 217Q231 193 179 220Z','#fff1cc',4)+dot(240,270,24,mandarin,5);
   const half=path('M-21 -41Q-74 1 -21 44L18 43L5 19L20 0L7 -16L24 -39Z','#f1b37c',6);
   z+=tr(half,175,224,.79,16)+tr(half,297,219,-.79,-16,.79);
   return z+reach(138,225)+holding(139,224,28,.87)+holding(335,218,-30,.87,true)+rays(240,185,-90,.76)
 }
 if(k==='knead'){
   z+=board+path('M108 341Q86 280 159 283Q198 254 283 276Q355 293 323 346Q203 372 108 341Z','#ffe7ac',7)+line('M180 325Q215 296 256 322',5,'#bc8752');
   z+=reach(150,279,60,265)+far(285,279)+handAt(a,159,285,'flat',149,.88,true)+handAt(a,273,281,'flat',-148,.88);
   return z+arrow(182,221,90,.57)+arrow(250,211,90,.57)
 }
 if(k==='cook'){
   z+=far(344,268)+box(107,335,268,42,10,'#697a92',6)+dot(345,356,9,coral,4);
   for(const x of [177,215,253,291])z+=tr(path('M-15 12Q-23 -9 0 -31Q24 -4 14 12Q0 22 -15 12Z','#ff7a22',4),x,325,.82);
   z+=box(91,247,285,35,15,steel,7)+box(133,235,198,79,17,'#bfcad9',7)+oval(232,235,98,21,steel,6)+oval(231,236,83,12,'#f18848',3)+steamAt(284,193,.96);
   z+=tr(pipe('M-60 -32L49 28','#b37a46',14,4),184,207);
   return z+reach(139,185)+holding(145,184,20,1.1)
 }
 if(k==='serve'){
   z+=reach(176,337,62,333)+far(325,325)+handAt(a,183,337,'flat',77,.87)+handAt(a,327,329,'flat',-80,.85,true)+dish(240,298,1.23);
   z+=path('M155 294Q158 260 183 265Q193 229 223 250Q244 245 255 275L258 294Z','#fff1d7',6)+line('M197 267l-4 9M217 258l7 6M216 283l10 -4',4,'#917447')+dot(277,279,21,green,6)+dot(310,282,17,coral,5);
   return z+arrow(302,184,4,.93)
 }
 if(k==='dishes'){
   z+=far(323,288)+box(46,309,326,60,16,ice,7)+dot(310,301,27,white,5)+dot(287,299,24,white,5);
   z+=oval(223,274,90,81,white,7)+oval(223,274,64,58,ice,4,blue)+holding(315,288,57,.92,true);
   z+=dot(223,275,24,white,4,'#41aae0')+dot(247,246,18,white,4,'#41aae0')+dot(267,216,10,ice,4)+dot(277,175,16,ice,4);
   return z+tr(box(-42,-18,84,36,7,gold,6)+line('M-33 11H34',9,'#21855c'),181,260,1,-29)+reach(149,259)+holding(152,251,1,1.03)
 }
 if(k==='wipe.table'){
  return z+path('M61 259H342L386 337V364H14V337Z','#f6c378',7)+line('M15 337H385',6)+path('M111 320L155 270L256 274L273 320Z',aqua,6)+reach(171,285,50,276)+handAt(a,199,288,'flat',76,.93)+arrow(307,230,0,.95)+line('M69 307H104M74 323H95',5)
 }
 throw new Error(k)
}

function meal(a,id,k){if(["this","not.this","other","which","little","many","enough","all.of.it","nothing","with","without","hot","cold","too.much","hot.soup","cold.water","with.straw","without.straw","little.water","many.water","enough.water","too.much.water","like.heart","dislike.heart"].includes(k))return symbols03(k);if(["hungry","thirsty","like","dislike","thanks","please","refuse","tasty"].includes(k))return atTable(a,id,k);if(["taste","bite","chew","swallow","lick","bite.bread"].includes(k))return mouthAction(a,id,k);return kitchen03(a,id,k)}

// Niveau 04. Les gestes et les repères restent distincts des mots prononcés.
const homePoses=new Set(["where","here","there","elsewhere","inside","outside","on.top","under","in.front","behind","beside","between","near","far","left.side","right.side","high","low","opened","closed","light.on","light.off","big","small","clean.state","dirty","full","empty","same","different","together","alone","mine","yours","cant.find","dont.know","need.quiet","go.home","my.turn","your.turn","open","close","turn.on","turn.off","search","find","take","put.down","put.in","take.out","tidy","carry","clean","sweep","vacuum","make.bed","knock","enter","leave","come","inside.box","outside.home","on.top.chair","under.chair","in.front.chair","behind.chair","beside.chair","between.chairs","open.door","close.door","turn.on.tv","turn.off.tv","search.keys","find.keys","take.book","put.down.book"]);
/** Niveau 04. Conserver le sens des directions dans toutes les langues. */
function homeArt(a,id,k){
 const red='#f45b4e',wood='#e7a353',pale='#e9f5fa',sky='#80d9ff',dark='#315278';
 const chip=(x,y,s=1,c=red)=>tr(dot(0,0,50,c,8)+line('M-31 -11Q-25 -29 -10 -31',7,white),x,y,s);
 const cube=(x,y,s=1,c=blue)=>tr(box(-69,-69,138,138,13,c,9),x,y,s);
 const qmark=(x,y,s=1)=>tr(line('M-49 -42C-49 -113 64 -107 51 -42Q49 -31 24 -15Q0 -3 0 23',20)+dot(0,66,13),x,y,s);
 const star=(x,y,s=1)=>tr(path('M0 -40Q4 -5 33 0Q4 5 0 40Q-4 5 -33 0Q-4 -5 0 -40Z',gold,6),x,y,s);
 const home=(x,y,s=1)=>tr(path('M-86 -20V84H86V-20L0 -82Z','#fff0c8',9)+path('M-111 -27L0 -111L111 -27L96 -8L0 -81L-96 -8Z',red,9)+box(-24,4,48,80,4,wood,6)+dot(11,45,4),x,y,s);
 const light=(x,y,s,on)=>tr((on?Array.from({length:7},(_,j)=>tr(line('M0 -85V-108',10,mandarin),0,-17,1,(j-3)*40)).join(''):'')+box(-26,36,52,62,12,gray,7)+path('M-27 51Q-26 38 -46 23C-95 -24 -53 -87 0 -87C53 -87 95 -24 46 23Q26 38 27 51Z',on?gold:'#f1f5fa',8)+line('M-26 68H26M-26 84H26',5)+line('M-11 48V11L-23 -8M11 48V11L23 -8',6)+line('M-40 -32Q-35 -55 -14 -59',8,white),x,y,s);
 const tableChair=(x,y,s=1)=>tr(path('M-75 -107Q-75 -120 -61 -120H59Q73 -120 73 -105V18H53V-20H-55V18H-75Z',wood,8)+box(-75,17,24,99,5,wood,7)+box(51,17,24,99,5,wood,7)+box(-87,7,174,29,8,'#ffbf73',8),x,y,s);
 const cartonBack=(x,y,s)=>tr(path('M-114 -40L-78 -82H80L114 -40V80H-114Z','#81c3ff',8)+line('M-78 -82V-35M80 -82V-35',5),x,y,s);
 const cartonFace=(x,y,s)=>tr(box(-114,-40,228,120,5,blue,8)+line('M-22 -20H22',8,white),x,y,s);
 const redLine=(x,y,d)=>tr(path('M-68 -14H10V-39L72 0L10 39V14H-68Z',red,8),x,y,1.7,d);
 const miniature=(x,y,s=1,c=blue)=>tr(box(-31,-9,62,107,26,c,7)+dot(0,-54,32,c,7)+line('M0 57V96',6),x,y,s);

 if(k==='where')return path('M200 363C177 322 82 222 82 151A118 118 0 1 1 318 151C318 227 223 322 200 363Z',red,10)+dot(200,151,86,white,7)+qmark(200,160,.75);
 if(k==='here'||k==='there'||k==='elsewhere'){
   const here=k==='here',dx=here?151:320;
   let out=miniature(68,228,1.03,blue)+oval(66,341,49,6,gray,0);
   if(k!=='here')out+=line('M138 302H159M185 302H207M233 302H250',8,dark);
   out+=oval(dx,302,52,21,red,8)+tr(path('M-16 -90H16V12H43L0 76L-43 12H-16Z',red,8),dx,175,1.19);
   if(k==='elsewhere')out+=redCross(161,239,.84)+path('M127 151Q177 46 270 90L253 112Q198 79 152 157Z',lime,6);
   return here?tr(out,46,0):out
 }
 if(k==='inside'||k==='outside'){
   const ins=k==='inside',x=ins?200:130,s=ins?1.33:1;
   return tr(box(-96,-96,192,192,18,pale,10,blue),x,200,s)+chip(ins?200:315,200,ins?1.19:1.02)
 }
 if(k==='on.top'||k==='under'){
   let on=k==='on.top',y=on?226:79;
   return box(66,y+13,28,134,8,blue,9)+box(306,y+13,28,134,8,blue,9)+box(38,y,324,41,9,blue,9)+chip(200,on?149:206,1.42)
 }
 if(k==='in.front'||k==='behind'){
  const back=k==='behind',c=cube(177,201,1.48);
  return back?chip(254,131,1.33)+c:c+chip(254,277,1.33)
 }
 if(k==='beside')return cube(116,207,1.12)+chip(286,207,1.16);
 if(k==='between')return cube(70,203,.71)+cube(330,203,.71)+chip(200,203,1.02);
 if(k==='near'||k==='far'){
  const far=k==='far',x1=far?59:134,x2=400-x1;
  return cube(x1,231,.72)+chip(x2,231,.95)+line('M'+x1+' 144V113H'+x2+'V144',9,dark)+dot(x1,113,8,dark)+dot(x2,113,8,dark)
 }
 if(k==='left.side'||k==='right.side')return redLine(200,178,k==='left.side'?180:0)+line('M200 256V335',10,dark);
 if(k==='high'||k==='low'){
   const y=k==='high'?78:322;
   return box(52,28,296,344,18,pale,9)+line('M54 141H346M54 258H346',8)+chip(201,y,.95)
 }
 if(k==='opened'||k==='closed'){
   const open=k==='opened';
   return box(85,32,230,332,6,'#ebf6ff',10)+box(104,52,192,312,3,open?ice:wood,7)+(open?path('M296 52L220 88V389L296 363Z',wood,8)+dot(237,247,9,gold,5):box(133,83,134,98,6,none,5,'#98511d')+box(133,246,134,91,6,none,5,'#98511d')+dot(133,218,13,gold,6))
 }
 if(k==='light.on'||k==='light.off')return light(200,210,1.34,k==='light.on');
 if(k==='big'||k==='small'){
  const huge=k==='big';
  return cube(131,219,1.41,huge?red:steel)+cube(307,272,.62,huge?steel:red)+tr(arrow(0,0,90,1.03),huge?131:307,huge?63:169)
 }
 if(k==='clean.state'||k==='dirty'){
  let top=path('M133 65Q200 131 267 65L370 131L328 207L295 187V344H105V187L72 207L30 131Z',pale,10)+path('M133 65Q200 112 267 65Q199 203 133 65Z',sky,6);
  return top+(k==='dirty'?path('M151 214Q106 203 132 173Q151 150 177 179Q217 179 205 214Q214 248 177 247Q149 257 151 214Z','#985122',4)+dot(235,258,18,'#985122',4)+dot(245,143,12,'#985122',4)+dot(158,292,11,'#985122',4):star(106,133,1.07)+star(243,237,1.4)+star(305,86,.69))
 }
 if(k==='full'||k==='empty')return glassAt(200,199,k==='full'?.98:0,waterBlue,2.08);
 if(k==='same'||k==='different'){
  const diff=k==='different';return chip(94,152,1.26)+ (diff?cube(302,152,.88):chip(302,152,1.26))+line('M131 268H269M131 307H269',16)+(diff?line('M156 343L245 236',15,mealRed):'')
 }
 if(k==='alone'||k==='together'){
  if(k==='alone')return miniature(200,190,1.5,blue)+pipe('M170 209L131 267',blue,19,5)+pipe('M230 209L269 267',blue,19,5);
  return pipe('M129 194L200 240L273 194',ice,22,6)+miniature(116,187,1.35,blue)+miniature(284,187,1.35,red)+pipe('M81 204L49 264',blue,19,5)+pipe('M319 204L351 264',red,19,5)
 }
 if(k==='inside.box')return tr(path('M-127 -30L-93 -88H93L127 -30V89H-127Z','#c77735',8)+line('M-93 -88V-17M93 -88V-17',6)+chip(0,-54,1.18)+box(-127,-30,254,128,3,wood,8)+path('M-127 -30L-151 6H-17L0 -30L16 6H151L127 -30Z','#ffd190',7),200,224,1.15);
 if(k==='outside.home')return home(140,184,1.04)+chip(316,251,.97)+line('M30 308H372',7);
 if(k.endsWith('.chair')||k==='between.chairs'){
   if(k==='between.chairs')return tableChair(79,202,.8)+tableChair(321,202,.8)+chip(200,259,.8);
   if(k==='beside.chair')return tableChair(132,194,1.25)+chip(309,281,1.05);
   if(k==='on.top.chair')return tableChair(200,200,1.34)+chip(201,143,1.18);
   if(k==='under.chair')return tableChair(200,189,1.33)+chip(201,285,.94);
   const c=tableChair(177,193,1.25);
   return k==='behind.chair'?chip(269,170,1.13)+c:c+chip(235,282,1.38)
 }


 const glass=(x,y,s=1)=>tr(pipe('M31 38L83 92',blue,21,6)+dot(0,0,57,'#d7f7ff',9)+line('M-31 -14Q-27 -28 -9 -33',7,white),x,y,s);
 const keys=(x,y,s=1)=>tr(tr(path('M-10 -9H12V54H-13V45H-21V33H-11Z',gray,5)+dot(0,-21,23,gray,5)+dot(0,-21,9,white,4),-17,1,1,23)+tr(path('M-9 -6H12V58H-9V48H-20V37H-9Z',gold,5)+dot(0,-20,23,gold,5)+dot(0,-20,9,white,4),13,2,1,-17)+line('M-28 -16C-44 -67 47 -67 28 -16',7),x,y,s);
 const book=(x,y,s=1,r=0)=>tr(box(-61,-46,122,93,8,red,7)+box(-53,24,112,17,5,white,5)+line('M-43 -43V20',5,'#a12b33')+line('M-19 -20H39',6,white),x,y,s,r);
 const palmUp=(x,y,r=0,s=1,flip=false)=>tr(path('M-32 0C-28 -23 -7 -18 4 -29Q19 -36 19 -24L9 -13Q28 -14 45 -9C63 -5 59 8 46 10Q17 17 -5 16L-26 15Z',a.colors.skin,6)+line('M7 -12L22 -9M28 1L49 0',4),x,y,flip?-s:s,r,s);
 const signals=(x,y,s=1)=>tr(line('M0 0L0 -20M19 6L35 -11M-19 6L-35 -11',7),x,y,s);
 const sign=(x,y,s=1)=>tr(path('M-54 -14H-31L2 -43V43L-31 14H-54Z',sky,7)+line('M20 -16Q35 0 20 16M38 -34Q65 0 38 34',8),x,y,s);
 const ring=(x,y,s=1)=>tr(path('M-70 -19Q-58 -81 12 -75Q45 -70 64 -41L79 -55L79 -4L29 -9L48 -26Q31 -51 0 -51Q-41 -51 -47 -13Z',lime,6)+path('M70 19Q58 81 -12 75Q-45 70 -64 41L-79 55L-79 4L-29 9L-48 26Q-31 51 0 51Q41 51 47 13Z',blue,6),x,y,s);
 if(['mine','yours','my.turn','your.turn'].includes(k)){
   const me=k==='mine'||k==='my.turn',turn=k.endsWith('.turn');
   let o=bust(a,id,{x:133,y:152,s:.92,base:364,exp:'smile',turn:!me}).body;
   if(me)o+=arm(a,[47,279,58,343,113,288],28)+handAt(a,116,277,'flat',32,.77);
   else o+=arm(a,[203,275,258,325,313,289],30)+handAt(a,320,274,'point',43,.84);
   o+=turn?ring(307,101,.9):tr(path('M-52 -28L0 -55L52 -28V31L0 58L-52 31Z',gold,7)+path('M-52 -28L0 -2L52 -28L0 -55Z','#fff2ad',6)+line('M0 -2V58',6),307,96,1.04);
   return o+arrow(266,me?221:205,me?144:-26,1.23)
 }
 if(k==='cant.find'){
   const t=bust(a,id,{x:137,y:145,s:.96,base:365,angle:-6,exp:'unsure',turn:true});
   return t.body+arm(a,[212,279,249,343,311,271],29)+tr(glass(0,0,1.04),283,205,1,20)+handAt(a,316,289,'hold',20,.91,true)+qmark(310,67,.51)+redCross(281,205,.73)
 }
 if(k==='dont.know'){
   let t=bust(a,id,{x:200,y:159,s:.92,base:365,angle:6,exp:'unsure'}).body;
   for(const e of [-1,1])t+=arm(a,[200+e*84,284,200+e*109,336,200+e*141,258],25)+palmUp(200+e*142,241,-e*14,.79,e<0);
   return t+qmark(54,128,.54)+qmark(344,87,.7)
 }
 if(k==='need.quiet'){
  let t=bust(a,id,{x:168,y:166,s:.98,base:366,exp:'unsure'}).body;
  for(const e of [-1,1])t+=arm(a,[168+e*87,288,168+e*121,327,168+e*90,199],28)+handAt(a,168+e*89,179,'flat',e*6,1.07,e>0);
  return t+sign(334,85,.94)+redCross(331,84,1.06)
 }
 if(k==='go.home')return bust(a,id,{x:128,y:150,s:.88,base:365,exp:'soft',turn:true,gaze:'up'}).body+home(305,114,.72)+arrow(305,238,-64,1.16)+arm(a,[41,277,65,336,133,289],29)+handAt(a,143,280,'flat',52,.78);
 const frontDoor=(x,y,s=1,open=true)=>tr(box(-83,-134,167,288,4,'#c88850',8)+box(-67,-117,135,271,2,open?'#ddf3fe':'#efb666',6)+(open?path('M68 -117L4 -87V172L68 154Z',wood,7)+dot(19,42,9,gold,5):box(-46,-91,92,75,6,none,5,'#b26b37')+dot(-41,23,11,gold,5)),x,y,s);
 if(k==='enter'||k==='leave'){
  const enter=k==='enter',door=frontDoor(290,200,1.06);
  return door+tr(movement(a,id,'walk'),enter?-37:349,38,enter?.88:-.88,0,.88)+arrow(enter?254:91,enter?132:87,enter?0:180,1.14)
 }
 if(k==='come'){
  const t=bust(a,id,{x:143,y:149,s:.96,base:367,exp:'smile'});
  return t.body+arm(a,[239,293,298,337,322,227],33)+handAt(a,324,202,'palm',-24,1.18)+path('M379 119Q346 55 289 90L297 60L242 116L316 129L303 108Q342 87 363 129Z',lime,7);
 }
 const actor=(opts={})=>bust(a,id,{x:118,y:138,s:.84,base:365,exp:'soft',turn:true,gaze:'down',...opts}).body;
 if(k==='knock'||k.endsWith('.door')){
  const knock=k==='knock',out=k==='open.door';
  let t=frontDoor(305,198,1.01,!knock)+actor({x:116,y:134,s:.79,gaze:'right'});
  if(knock)return t+arm(a,[181,250,222,296,269,184],32)+handAt(a,272,164,'fist',28,1.03)+rays(298,147,-36,.91)+rays(261,123,-108,.8);
  return t+arm(a,[185,253,235,301,311,237],32)+handAt(a,315,237,'hold',25,.89,true)+arrow(263,129,out?0:180,1.18)
 }
 if(k==='open'||k==='close'){
  const op=k==='open';
  let t=actor({x:194,y:113,s:.83,turn:false,base:339});
  for(const e of [-1,1]){
   const x=194+e*(op?102:78);
   t+=arm(a,[194+e*81,243,194+e*134,302,x,300],24);
   t+=tr(box(-73,-71,146,142,11,sky,8)+box(-53,-52,106,104,6,'#eafaff',5)+line('M-35 -11L-8 -39M-37 17L10 -30',7,white)+box(-e*48-5,-15,10,34,5,gold,5),x,300);
   t+=handAt(a,x+e*63,308,'hold',e*73,.89,e>0);
   t+=arrow(194+e*142,165,op===(e===1)?0:180,.93)
  }return t
 }
 if(k.startsWith('turn.')){
  const on=k.startsWith('turn.on'),tv=k.endsWith('tv');
  let z=actor({x:116,y:134,s:.79,gaze:'right'});
  if(tv){
    z+=box(206,55,177,121,9,'#293b4e',7)+box(216,66,157,96,3,on?'#abe7ff':'#465063',5)+line('M239 177L224 194M350 177L365 194',8);
    if(on)z+=dot(325,93,15,gold,4)+path('M220 156L266 115L301 139L327 120L369 156Z',lime,4);
    z+=arm(a,[171,244,192,323,270,285],30)+tr(box(-21,-65,42,126,12,gray,6)+dot(0,-45,9,red,4)+line('M-6 -21H6M-6 -4H6',6),290,283,1.02,28)+handAt(a,280,295,'hold',6,.92,true)+line('M324 204L329 191M337 214L351 206M308 201L305 191',5);
    return z+(on?signals(293,35,.74):redCross(296,111,.73));
  }
  z+=light(301,104,.78,on);
  z+=box(257,214,111,141,12,pale,7)+path('M283 238H342V331H283Z',white,6)+path(on?'M283 294H342V331H283Z':'M283 238H342V277H283Z',gray,5);
  z+=arm(a,[185,249,192,328,244,296],32)+handAt(a,249,on?289:314,'point',on?59:93,.87,false);
  return z+(on?'':redCross(301,87,.70))
 }
 if(['search','find','search.keys','find.keys'].includes(k)){
  const found=k.startsWith('find'),key=k.endsWith('keys');
  let t=actor({x:120,y:131,s:.86,exp:found?'smile':'flat',gaze:'right'});
  t+=arm(a,[188,252,253,325,317,246],32);
  if(!found){
   t+=tr(glass(0,0,1.29),273,154,1,18)+handAt(a,318,254,'hold',16,1.03,true);
   t+=key?keys(273,155,.86):qmark(273,160,.58);
   return t+line('M223 61Q248 37 294 38M358 96Q376 120 375 153',7)
  }
  return t+palmUp(318,225,-9,.96)+ (key?keys(300,143,1.19):cube(303,143,.81,gold))+signals(304,56,1.13)
 }

 if(['take','put.down','take.book','put.down.book'].includes(k)){
  const lift=k.startsWith('take'),b=k.endsWith('book'),y=lift?239:278;
  let out=actor({x:112,y:129,s:.81})+box(119,338,265,28,7,wood,7);
  out+=arm(a,[183,240,207,312,256,y+9],30);
  out+=b?book(298,y,1.09,lift?-14:0):cube(298,y,.77,gold);
  return out+handAt(a,249,y+7,'hold',55,1,true)+arrow(300,113,lift?-90:90,1.42)
 }
 if(['put.in','take.out','tidy'].includes(k)){
  const take=k==='take.out',tidy=k==='tidy';
  let t=actor({x:116,y:133,s:.79})+cartonBack(274,299,.87);
  t+=arm(a,[178,245,215,278,242,201],28);
  if(tidy)t+=book(236,272,.66,-9)+book(306,269,.70,7)+book(276,189,.69,-7);
  else t+=chip(272,188,.82);
  t+=handAt(a,238,195,'hold',70,.88,true)+cartonFace(274,299,.87);
  if(tidy)t+=checkMark(275,319,.60);
  return t+arrow(274,77,take?-90:90,1.16);
 }
 if(k==='carry'){
  let t=actor({x:192,y:116,s:.81,turn:false,base:368});
  t+=box(94,216,196,131,6,wood,8)+box(171,216,44,43,2,'#ffe1b1',5)+line('M124 255H150M124 269H143',5,'#ad6f39');
  for(const e of [-1,1]){
    t+=arm(a,[192+e*107,251,192+e*136,325,192+e*101,337],31);
    t+=handAt(a,192+e*91,337,'hold',e*75,1.04,e>0);
  }
  return t+arrow(335,160,0,1.03)
 }
 if(k==='clean'){
  let t=actor({x:124,y:128,s:.83})+box(70,315,310,53,11,pale,8)+path('M264 348q20 -36 75 -20q33 21 -15 24Z','#8d5931',3);
  t+=arm(a,[61,246,89,313,221,298],32)+box(170,280,111,53,9,gold,6)+box(170,318,111,18,4,'#00ad84',5)+handAt(a,223,275,'hold',-17,1.02);
  return t+star(277,187,1.04)+star(341,232,.69)+line('M292 283H353M299 300H339',7)
 }
 if(k==='sweep'||k==='vacuum'){
   const sweep=k==='sweep';
   const h=head(a,id,118,91,.53,'soft',true,'down',9,true);
   const col=a.colors.clothes;
   let body=pipe('M83 227L58 336',a.colors.pants,36,5)+pipe('M104 228L136 330',a.colors.pants,36,5);
   for(const fx of [59,135])body+=tr(path('M-19 -9Q-4 -15 23 -5Q47 4 33 18H-21Z',white,6),fx,340);
   body+=h.back+path('M74 157Q98 122 146 157L134 239H52Z',col,7)+pipe('M112 126L109 143',a.colors.skin,19,4)+h.main;
   body+=arm(a,[134,169,184,193,209,142],23,{edge:5});
   if(sweep){
    body+=pipe('M191 88L264 302',wood,15,5)+tr(path('M-29 -38H29L59 33H-55Z',gold,6)+box(-29,-43,58,24,6,red,6)+line('M-24 7L-32 31M-8 6L-10 31M14 7L19 31M28 9L38 31',4),278,319,1, -14);
    body+=line('M184 313Q199 340 217 344M178 338Q188 355 204 361',6)+dot(351,328,7,dark)+dot(362,348,9,dark)+dot(338,355,5,dark);
   }else{
    body+=pipe('M188 99L270 330','#ccd9e5',17,5)+pipe('M188 99C198 32 281 50 312 262',dark,21,5)+box(264,248,108,85,29,blue,7)+dot(341,323,27,gray,7)+dot(341,323,8,ink)+box(206,329,110,30,9,dark,6)+line('M163 343H185M160 358H192',6)
   }
   return body+handAt(a,209,143,'hold',48,.65,true)+arm(a,[83,175,151,241,232,211],23,{edge:5})+handAt(a,233,210,'hold',44,.68)
 }
 if(k==='make.bed'){
   let z=actor({x:163,y:115,s:.80,turn:true,gaze:'down',base:315});
   z+=box(304,184,76,179,13,wood,7)+box(28,289,346,76,16,white,7)+box(238,239,129,55,24,'#e1f0f5',7);
   z+=path('M30 266H252L219 305V363H21V298Z',blue,8)+path('M30 266H252L219 305H21Z',sky,7)+path('M231 265H259L228 306V361H198V306Z',ice,6);
   z+=arm(a,[109,214,104,237,163,261],28)+handAt(a,168,265,'hold',23,.81)+arm(a,[231,208,270,224,236,257],27)+handAt(a,230,264,'hold',10,.83,true);
   return z+arrow(300,129,-3,1.18);
 }
 throw Error('Geste non disponible '+k)
}



// Niveau 05 · Mots courants, école et jeux.
const schoolPoses=new Set(["who","what","when","why","how","how.many","hour","duration","now","soon","before","after","today","tomorrow","yesterday","always","first","last","fast","slow","easy","hard","correct","incorrect","and","or","not","also","you","he","she","we","you.plural","mum","dad","hello","evening.hi","sorry","happy","sad","tired","sick","angry","calm","choose","ask","answer","explain","learn","count","repeat","circle.item","underline","sort","compare","assemble","play","throw","catch","roll","win","lose.game","lend","give.back","slide","understand","pedal","share","before.sequence","after.sequence","today.single","tomorrow.single","easy.puzzle","hard.puzzle","and.tools","or.tools","choose.game","count.blocks","sort.colour","play.cards","throw.die","roll.car","lend.pencil","give.back.book"]);
function schoolArt(a,id,k){
 const red='#f35148',dark='#315278',teal='#00a990',pale='#e1f4ff',orange='#ff9826',sand='#ffdc91';
 const q=(x,y,s=1,c=ink)=>tr(line('M-39 -27C-40 -84 51 -81 39 -26Q36 -14 18 -2Q0 10 0 24',18,c)+dot(0,57,11,c),x,y,s);
 const chip=(x,y,s=1,c=red)=>tr(dot(0,0,43,c,7)+line('M-25 -12Q-21 -24 -8 -25',6,white),x,y,s);
 const plus=(x,y,s=1)=>tr(path('M-16 -50H16V-16H50V16H16V50H-16V16H-50V-16H-16Z',green,7),x,y,s);
 const arr=(x,y,r=0,s=1,c=red)=>tr(path('M-62 -14H5V-39L63 0L5 39V14H-62Z',c,7),x,y,s,r);
 const silhouette=(x,y,s=1,c=steel)=>tr(path('M-78 83Q-78 -4 0 -4Q78 -4 78 83Z',c,8)+dot(0,-42,45,c,8),x,y,s);
 const heart5=(x,y,s=1)=>tr(path('M0 -17C-25 -58 -84 -23 -42 20L0 58L42 20C84 -23 25 -58 0 -17Z',red,7),x,y,s);
 const dial=(x,y,s,h=0,rim=blue,stroke=7)=>tr(dot(0,0,89,rim,stroke)+dot(0,0,73,white,5)+[0,90,180,270].map(i=>tr(line('M0 -60V-53',7),0,0,1,i)).join('')+line('M0 0V-44',9)+tr(line('M0 0V-34',10),0,0,1,h)+dot(0,0,7),x,y,s);
 const hourglass=(x,y,s=1)=>tr(path('M-67 -101C-67 -12 -10 -24 -10 0C-10 24 -67 12 -67 101H67C67 12 10 24 10 0C10 -24 67 -12 67 -101Z',pale,9)+path('M-47 -58H47Q38 -34 5 -17V12H-5V-17Q-38 -34 -47 -58ZM-52 91Q-36 64 0 44Q36 64 52 91Z',gold,0)+dot(0,26,5,gold)+box(-81,-114,162,22,6,orange,7)+box(-81,92,162,22,6,orange,7),x,y,s);
 const sun=(x,y,s=1)=>tr(Array.from({length:8},(_,i)=>tr(line('M0 -49V-65',8),0,0,1,45*i)).join('')+dot(0,0,35,gold,7),x,y,s);
 const moon=(x,y,s=1)=>tr(path('M13 -60A62 62 0 1 0 59 32Q-25 33 13 -60Z',gold,8)+path('M45 -50L51 -32L69 -26L51 -20L45 -2L39 -20L21 -26L39 -32Z',gold,5),x,y,s);
 const cal=(x,y,s,mid,active=true)=>tr(box(-74,-64,148,138,13,active?white:'#edf3f9',8)+path('M-74 -29V-51Q-74 -65 -61 -65H61Q74 -65 74 -51V-29Z',active?red:gray,6)+line('M-41 -82V-55M41 -82V-55',10)+mid,x,y,s);
 const star=(x,y,s=1,c=gold)=>tr(path('M0 -44L13 -14L46 -13L21 9L27 41L0 24L-27 41L-21 9L-46 -13L-13 -14Z',c,6),x,y,s);
 const pencil5=(x,y,s=1,r=0)=>tr(path('M-19 -81H19V59L0 102L-19 59Z',gold,7)+box(-19,-91,38,31,6,pink,6)+box(-20,-65,40,16,2,steel,5)+path('M-19 59Q0 48 19 59L0 102Z',sand,5)+path('M-8 86H8L0 102Z',ink,4)+line('M-7 -45V49',5,orange),x,y,s,r);
 const eraser=(x,y,s=1)=>tr(box(-53,-32,106,64,11,pink,6)+path('M-43 -32H-11V32H-43Q-53 32 -53 21V-21Q-53 -32 -43 -32Z',white,6),x,y,s,-22);
 const puzzle5=(x,y,s=1,n=2)=>tr(box(-93,-91,186,182,10,gold,8)+path('M0 -91H83Q93 -91 93 -81V81Q93 91 83 91H0V23C-72 51 -67 -51 0 -23Z',blue,7)+(n>2?line('M-93 0H-48M-48 0H28C12 44 70 44 54 0H93M-93 48H93M-93 -48H93M-52 -91V91M48 -91V-13M48 26V91',6):''),x,y,s);
 if(k==='who')return silhouette(147,212,1.52,ice)+q(313,133,1.18,red);
 if(k==='what')return box(33,175,141,142,16,blue,9)+chip(270,254,1.45)+q(197,100,1.06,red);
 if(k==='when')return cal(169,211,1.75,dot(0,20,30,teal,5))+dot(310,115,76,white,8)+q(310,114,.79,red);
 if(k==='why')return tr(path('M-69 -29L-10 -21L-47 -68L-7 -46L-4 -92L19 -40L65 -81L54 -26L91 -12L48 12L73 54L17 42L-16 74L-24 35L-76 47L-52 2Z',gold,8),106,238,.99)+arr(213,166,-33,.68,blue)+q(306,130,1.32,red);
 if(k==='how')return box(40,253,86,86,8,gold,8)+box(134,253,86,86,8,blue,8)+tr(box(-41,-41,82,82,9,red,8),130,138,1,-16)+arrow(134,211,90,.75)+q(303,183,1.32);
 if(k==='how.many')return q(200,128,1.23,red)+[86,200,314].map(x=>chip(x,287,1.07,blue)).join('');
 if(k==='hour')return dial(200,202,1.72,90);
 if(k==='duration')return hourglass(200,201,1.34);
 if(k==='now'||k==='soon'){
  let active=k==='now'?1:2;
  return line('M53 241H350',8,dark)+[65,200,335].map((x,j)=>dial(x,241,j===active?.69:.55,60+j*30,j===active?red:gray,9)).join('')+arr(active===1?200:335,109,90,.88)+(active===2?line('M194 148Q228 109 268 109',9,dark):'')
 }
 if(k==='before'||k==='after'){
  const early=k==='before';
  return dial(200,213,1.06,90,ice)+arr(early?64:336,213,early?180:0,.79)+line(early?'M75 304Q124 352 196 352':'M325 304Q276 352 204 352',9,dark)
 }
 if(k==='before.sequence'||k==='after.sequence'||k==='first'||k==='last'){
  const start=['before.sequence','first'].includes(k),seq=k.includes('.');
  return (seq?box(153,179,94,98,12,gold,8):chip(200,228,1,gray))+[72,328].map((x,i)=>chip(x,228,1.03,(i===0)===start?red:gray)).join('')+arr(start?72:328,98,90,.81)+arr(196,330,0,.93,blue)
 }
 if(['yesterday','today','tomorrow','always'].includes(k)){
  const j=['yesterday','today','tomorrow','always'].indexOf(k);
  return [69,200,331].map((x,t)=>cal(x,224,.76,t===j||j===3?dot(0,23,28,teal,6):line('M-31 21H31',8,gray),j===t||j===3)).join('')+(j===3?line('M70 131V104H331V131',11)+line('M200 104V131',11):arr([69,200,331][j],99,90,.75))+box(168,309,64,12,5,dark,1)
 }
 if(k==='today.single')return cal(200,203,1.75,sun(0,22,.58));
 if(k==='tomorrow.single')return cal(102,234,1.05,moon(0,19,.56),false)+cal(291,234,1.05,sun(0,19,.61))+line('M94 119Q186 26 275 107',12)+path('M282 125L234 119L270 79Z',ink,4);
 if(k==='fast')return line('M25 154H154M59 205H135M29 259H154',14,dark)+chip(268,207,2.36,orange)+line('M158 127L120 127M113 288H168',9,dark);
 if(k==='slow')return path('M34 303Q152 294 237 230Q242 162 297 165Q359 154 366 221Q367 266 317 273L312 314H47Z',lime,9)+line('M264 173L256 115M330 168L345 104',9)+dot(253,111,16,lime,6)+dot(347,104,16,lime,6)+dot(322,211,8)+line('M332 246Q348 251 358 240',6)+dot(154,192,100,orange,9)+line('M88 271C44 117 241 86 227 201C217 274 110 265 132 192C144 157 192 175 175 209',11);
 if(k==='easy'||k==='hard'){
  const hard=k==='hard';
  return line('M33 329H363',8)+path(hard?'M51 329L288 82H353V329Z':'M51 329L288 252H353V329Z',ice,9)+tr(arr(0,0,0,1.48,hard?orange:lime),162,hard?146:231,1,hard?-46:-18)+line('M322 '+(hard?'79V19':'249V153'),8)+path(hard?'M322 20H377L362 37L377 54H322Z':'M322 154H377L362 175L377 197H322Z',red,6)
 }
 if(k==='easy.puzzle'||k==='hard.puzzle')return puzzle5(199,201,1.53,k==='easy.puzzle'?2:12);
 if(k==='correct')return dot(200,200,150,'#e5f9e7',9)+checkMark(202,207,2.34);
 if(k==='incorrect')return dot(200,200,150,'#ffedeb',9)+redCross(200,200,2.03);
 if(k.startsWith('and')||k.startsWith('or')){
  const both=k.startsWith('and'),tools=k.endsWith('.tools'),y=both?204:243;
  return (tools?pencil5(86,y,1,21)+eraser(312,y,1.18):chip(78,y,1.23)+box(271,y-51,102,102,12,blue,8))+(both?plus(200,204,.73):line('M200 48V85M200 85L88 136M200 85L312 136',13)+path('M64 146L94 106L111 143ZM336 146L306 106L289 143Z',ink,5))
 }
 if(k==='not')return dot(200,200,135,none,37,ink)+dot(200,200,135,none,23,red)+pipe('M105 105L295 295',red,23,6);
 if(k==='also')return chip(91,235,1.55,blue)+plus(201,235,.62)+chip(310,235,1.55,blue)+arr(309,96,90,.76);

 const portrait=(x,y,s,exp='soft',turn=false,gaze='',angle=0,base=365)=>bust(a,id,{x,y,s,exp,turn,gaze,angle,base}).body;
 const gesture=(p,kind,r=0,size=1,flip=false)=>arm(a,p,31*size,{edge:5.7*size})+handAt(a,p[4],p[5],kind,r,size,flip);
 const chest=(exp,angle=0)=>portrait(199,157,1.12,exp,false,'',angle);
 const wave5=()=>gesture([197,272,257,322,296,224],'palm',14,1.11,true)+line('M267 138Q301 110 341 134M266 107Q314 67 364 116',8,dark);
 if(k==='you'||k==='you.plural'){
   const pl=k==='you.plural';
   const people=pl?[84,200,316].map(x=>x===200?portrait(x,207,.49,'soft',false,'',0,324):silhouette(x,247,.82,ice)).join(''):portrait(200,218,.95);
   return people+(pl?[84,200,316].map(x=>arr(x,87,90,.74)).join(''):arr(200,59,90,.72))
 }
 if(k==='we')return silhouette(94,199,.94,ice)+silhouette(306,199,.94,ice)+portrait(200,205,.81)+arr(106,71,63,.7)+arr(294,71,117,.7)+arr(200,53,90,.62);
 if(k==='he'||k==='she'){
  const left=k==='he';
  const actor=portrait(left?105:295,159,.73,'soft',false,'',0,288);
  return actor+arr(left?105:295,42,90,.58)+silhouette(200,291,.82,steel)+silhouette(left?313:87,291,.82,steel)
 }
 if(k==='mum'||k==='dad'){
  const mom=k==='mum',adult={...a,age:['adult','senior'].includes(a.age)?a.age:'adult'};
  const little={...avatar({hairStyle:'coils',colors:{skin:a.colors.skin,hair:a.colors.hair,eyes:a.colors.eyes,clothes:gold}}),isNeutral:!!a.isNeutral};
  const kid=bust(little,id,{x:mom?282:118,y:260,s:.66,exp:'smile',base:378}).body;
  return bust(adult,id,{x:mom?141:259,y:169,s:.98,exp:'smile',angle:mom?8:-8,base:378}).body+kid+heart5(mom?303:97,100,.89)+arr(mom?79:321,39,mom?55:125,.59)
 }
 if(k==='hello'||k==='evening.hi')return portrait(143,150,.95,'happy5')+wave5()+(k==='hello'?sun(286,44,.57):moon(286,44,.63));
 if(k==='sorry')return portrait(183,150,1.03,'unsure',false,'down',10)+gesture([98,284,99,338,188,295],'flat',49,1.04,true)+heart5(327,195,.70);
 if(k==='happy')return chest('happy5')+rays(46,147,-167,1.03,orange)+rays(354,147,-13,1.03,orange);
 if(k==='sad')return chest('unsure',-6);
 if(k==='calm')return chest('rest5')+line('M299 205Q312 211 327 201T368 194M319 229Q334 234 346 226T380 221',8,blue);
 if(k==='angry')return chest('angry5')+tr(line('M-24 -29Q-24 -5 -46 -6M-4 -29Q-4 -6 15 -6M15 12Q-3 9 -3 34M-46 13Q-24 8 -24 33',9,red),352,113,1,18);
 if(k==='tired')return portrait(164,159,1.01,'weary5',false,'down',12)+gesture([88,289,107,334,160,240],'flat',15,.89,true)+line('M303 103L328 127L353 103M303 145L328 169L353 145',8,dark);
 if(k==='sick'){
  const temp=tr(box(-16,-79,32,161,15,white,6)+dot(0,79,26,white,6)+line('M0 77V-30',11,red)+dot(0,79,15,red)+line('M5 -53H13M5 -27H13M5 0H13',4),333,228,1.14,18);
  return portrait(154,158,1.03,'unsure',false,'down',5)+temp+path('M275 53Q238 105 273 111Q307 107 275 53Z',ice,5)
 }
 const actor=(exp='soft',x=118,y=128,s=.85,gaze='right')=>portrait(x,y,s,exp,true,gaze,0,362);
 const bubble=(x,y,s,inside='',outgoing=true)=>tr(path(outgoing?'M-75 38Q-99 21 -99 -13Q-99 -83 0 -83Q99 -83 99 -13Q99 57 -19 54L-77 86Z':'M75 38Q99 21 99 -13Q99 -83 0 -83Q-99 -83 -99 -13Q-99 57 19 54L77 86Z',white,8)+inside,x,y,s);
 const talkdots=()=>[-36,0,36].map(x=>dot(x,-11,10,dark)).join('');
 const dice=(x,y,s=1,rot=0)=>tr(box(-60,-60,120,120,18,white,8)+[[-34,-34],[34,-34],[0,0],[-34,34],[34,34]].map(([i,j])=>dot(i,j,9)).join(''),x,y,s,rot);
 const pawn=(x,y,s=1,c=red)=>tr(path('M-32 -44H32Q12 5 52 42H-52Q-12 5 -32 -44Z',c,8)+box(-58,39,116,26,9,c,8)+dot(0,-49,35,c,8),x,y,s);
 const card5=(x,y,s=1,r=0,c=red)=>tr(box(-54,-75,108,150,10,white,8)+dot(-34,-55,7,c)+dot(34,55,7,c)+(c===red?heart5(0,-7,.68):path('M0 -39L32 0L0 39L-32 0Z',c,5)),x,y,s,r);
 const blocks=(x,y,s,c)=>tr(path('M-41 -20L-11 -42H48L23 -20Z',c,6)+path('M23 -20L48 -42V19L23 42Z',shade(c,.78),6)+box(-41,-20,64,62,2,c,6),x,y,s);
 const ball5=(x,y,s=1)=>tr(dot(0,0,58,red,8)+path('M-57 -11Q5 -43 36 44A58 58 0 0 0 53 19Q12 -52 -44 -39Z',gold,5)+line('M-41 2Q-37 30 -14 39',7,white),x,y,s);
 const book5=(x,y,s=1)=>tr(path('M-103 -67Q-57 -84 0 -60Q57 -84 103 -67V65Q54 46 0 77Q-54 46 -103 65Z',white,8)+line('M0 -60V77',6)+line('M-75 -35L-25 -28M-75 -11L-25 -4M-75 15L-25 22M25 -28L75 -35M25 -4L75 -11M25 22L75 15',6,dark),x,y,s);
 const bulb=(x,y,s=1)=>tr(box(-20,24,40,42,9,gray,6)+path('M-22 37C-22 10 -54 6 -54 -25A54 54 0 0 1 54 -25C54 6 22 10 22 37Z',gold,7)+line('M-20 51H20M0 32V3L-14 -14M0 3L14 -14',6)+line('M-72 -59L-86 -69M-79 -24H-96M72 -59L86 -69M79 -24H96M0 -98V-114',8,orange),x,y,s);
 if(k==='ask'||k==='answer'||k==='repeat'){
  const ask=k==='ask',repeat=k==='repeat';
  let out=actor(ask?'unsure':'open',124,143,.81)+bubble(302,115,.82,ask?q(0,-6,.75,red):talkdots());
  if(ask)return out+gesture([173,259,226,321,303,278],'flat',72,.92,true);
  if(repeat)return out+tr(line('M-26 42A58 58 0 1 1 44 31',13,teal)+path('M-58 10L1 51L-65 66Z',teal,4,teal),293,284,.98);
  return out+bubble(313,291,.69,q(0,-6,.75,blue),false)+arr(202,220,119,.46,teal)
 }
 if(k==='learn')return portrait(177,140,.95,'soft',false,'down')+bulb(322,119,.76)+book5(194,295,1.14)+handAt(a,77,320,'hold',-17,.86)+handAt(a,312,320,'hold',25,.86,true);
 if(k==='understand')return actor('happy5',141,151,.96,'up')+bulb(305,112,.88)+checkMark(307,262,1.16);
 if(k==='explain')return box(166,52,210,186,8,pale,8)+box(203,161,38,42,3,teal,5)+box(254,129,38,74,3,blue,5)+box(305,93,38,110,3,gold,5)+actor('open',104,144,.68)+rays(178,179,-11,.61)+gesture([124,257,207,297,263,232],'point',47,.96);
 if(k==='choose'||k==='choose.game'){
   const game=k==='choose.game';
   return actor('soft',98,144,.7)+gesture([144,258,194,287,237,199],'point',28,.91)+ (game?dice(299,81,.75,-9)+puzzle5(318,282,.56):chip(297,82,1.19)+box(270,232,99,99,12,blue,8))+rays(222,89,188,.8,teal)
 }
 if(k==='count'||k==='count.blocks'){
   let out=portrait(148,120,.78,'soft',true,'down',8,336)+gesture([90,224,123,258,219,212],'point',154,.89);
   for(const [i,x]of [100,210,320].entries())out+=k==='count'?chip(x,326,.91,blue):blocks(x,327,1,[gold,red,blue][i]);
   return out+tr(line('M-39 -17L-26 -30V15M-6 -22Q-1 -38 13 -29Q24 -22 -3 13H23M39 -27Q64 -39 58 -15L47 -8Q64 -9 60 6Q56 21 35 12',6,dark),289,86,1.36)
 }
 if(k==='circle.item'||k==='underline'){
   const round=k==='circle.item';
   return actor('soft',102,151,.69,'down')+box(179,102,198,245,11,white,7)+line('M213 147H338M214 295H330',7,gray)+star(277,216,.80)+ (round?oval(277,217,69,56,none,9,red):line('M207 266H346',10,red))+arm(a,[62,253,104,326,175,253],29)+pencil5(179,248,.91,round?-80:-78)+handAt(a,168,249,'hold',14,.98)
 }

 if(k==='sort'||k==='sort.colour'){
  const byColor=k==='sort.colour';
  let out=portrait(155,114,.73,'soft',true,'down',8,337);
  out+=gesture([91,230,193,274,296,169],'hold',33,.92);
  out+=chip(301,197,.62,red)+arrow(309,256,90,.68);
  for(const x of [103,295]){
    const c=x===103?blue:red;
    for(const dx of [-29,29])out+=x===103&&!byColor?box(x+dx-25,278,50,51,7,red,6):chip(x+dx,307,.61,c);
    out+=path('M'+(x-79)+' 314h158l-19 56h-120Z',byColor?c:gold,7)
  }
  return out
 }
 if(k==='compare'){
  return portrait(201,138,.88,'soft',false,'down',0,368)+gesture([134,250,97,323,71,253],'flat',54,.91,true)+gesture([264,250,303,323,329,253],'flat',-54,.91)+chip(60,164,.95)+chip(342,173,.76,blue)+arrow(69,85,121,.77)+arrow(331,85,59,.77)
 }
 if(k==='assemble'){
  return portrait(198,131,.88,'soft',false,'down')+arm(a,[121,240,64,306,111,323],28)+arm(a,[279,240,336,306,289,323],28)+path('M106 281H173V306C212 286 212 354 173 334V361H106Z',gold,6)+path('M232 281H297V360H232V335C273 353 273 286 232 306Z',blue,6)+handAt(a,99,315,'hold',15,.82)+handAt(a,302,315,'hold',-15,.82,true)+arrow(154,251,0,.73)+arrow(249,251,180,.73)
 }
 if(k==='play'||k==='play.cards'){
  const cards=k==='play.cards';
  let out=portrait(148,132,.87,'happy5',true,'down',7,365);
  if(cards)return out+arm(a,[79,240,83,333,178,302],28)+card5(181,266,.84,-22)+card5(220,260,.84,10,blue)+handAt(a,179,307,'hold',4,.95)+arm(a,[205,244,296,315,328,241],26)+card5(330,197,.8,10)+handAt(a,332,246,'hold',-14,.9,true);
  return out+box(53,311,323,61,13,pale,7)+line('M122 312V373M203 312V373M284 312V373',5)+arm(a,[209,233,253,264,307,210],29)+pawn(305,267,.83)+handAt(a,305,207,'hold',8,.96,true)+dice(204,321,.51,-7)+pawn(89,302,.66,blue)+arrow(311,138,90,.84)
 }
 if(k==='throw'||k==='throw.die'){
   let r=actor('happy5',104,163,.79,'up')+gesture([152,269,219,254,269,155],'palm',24,.99,true);
   r+=line('M184 164Q210 83 255 76M199 181Q216 121 253 105',8,dark);
   return r+(k==='throw'?ball5(317,83,.9):dice(318,83,.81,22))
 }
 if(k==='catch')return actor('open',106,150,.81,'right')+gesture([158,255,235,296,306,248],'palm',-18,.99,true)+gesture([59,267,148,341,240,259],'palm',15,1.07)+ball5(278,158,.79)+arrow(324,61,126,1.04);
 const car5=(x,y,s=1)=>tr(path('M-82 35V0Q-82 -23 -65 -25L-51 -55Q-44 -68 -24 -68H25Q43 -68 55 -26Q84 -21 84 6V35Z',red,8)+path('M-43 -26L-29 -50H19Q33 -50 36 -26Z',pale,5)+line('M-5 -49V-25',5)+dot(-50,38,23,dark,6)+dot(50,38,23,dark,6)+dot(-50,38,9,white)+dot(50,38,9,white),x,y,s);
 if(k==='roll'||k==='roll.car'){
   return actor('soft',110,144,.77,'down')+line('M42 363H378',7)+gesture([77,238,117,305,219,292],'flat',26,.94)+ (k==='roll'?ball5(301,293,1.12):car5(307,306,.87))+arrow(307,153,0,1.34)+line('M251 203Q295 182 330 211',7,dark)
 }
 if(k==='win'||k==='lose.game'){
  const win=k==='win',cup=tr(path('M-36 -42C-107 -75 -87 23 -29 15M36 -42C107 -75 87 23 29 15',none,11)+box(-8,3,16,60,6,gold,6)+path('M-51 -69H51Q49 19 0 24Q-49 19 -51 -69Z',gold,7)+box(-35,56,70,19,4,orange,7)+star(0,-26,.52,white),302,win?147:100,.97);
  if(win)return portrait(144,147,.93,'happy5')+arm(a,[207,261,281,309,302,189],33)+cup+handAt(a,302,186,'hold',1,.89,true)+rays(302,52,-90,1.05,orange)+rays(233,57,-126,1.08,orange);
  return portrait(125,178,.90,'unsure',false,'down',10)+cup+line('M223 169L376 28',15,red)+pawn(302,311,.74,blue)+line('M244 362H355',8)+arrow(303,211,90,.74)
 }
 if(k==='lend'||k==='lend.pencil'||k==='give.back'||k==='give.back.book'){
   const give=k.startsWith('give.back');
   let out=actor('soft',99,149,.75,'right');
   const second={...a,colors:{...a.colors,skin:a.isNeutral?white:'#d58a5b',clothes:a.isNeutral?aqua:orange}};
   const recipient=arm(second,[373,312,349,330,291,309],28,{edge:5})+handAt(second,280,294,'flat',-64,.84);
   out+=recipient+arm(a,[61,249,127,316,209,273],30);
   if(k==='lend.pencil')out+=pencil5(228,234,.91,44);
   else if(k==='give.back.book')out+=tr(box(-46,-59,92,119,7,'#3e95e6',7)+line('M-26 -54V58',6)+box(-10,-32,42,20,3,white,4),232,224,1,13);
   else out+=tr(box(-52,-51,104,102,9,blue,7)+star(0,-1,.67),230,224,.90,10);
   out+=handAt(a,200,270,'hold',5,.93);
   return out+(give?line('M299 56Q350 53 343 93Q332 147 257 143',11,teal)+path('M264 112L223 146L266 170Z',teal,5,teal):arr(276,99,0,1.1,lime)+line('M346 154H328M309 154H290M270 154H248',6,dark)+path('M251 140L229 154L251 168Z',dark,4,dark))
 }
 if(k==='share'){
  return portrait(193,119,.77,'soft',false,'down',0,350)+gesture([134,223,76,241,68,209],'hold',8,.74)+gesture([252,223,322,241,332,209],'hold',5,.74,true)+chip(69,232,.55,red)+chip(332,232,.55,red)+arrow(124,258,146,.81)+arrow(276,258,34,.81)+oval(87,331,74,25,pale,6)+oval(313,331,74,25,pale,6)+chip(76,313,.57)+chip(323,313,.57)
 }
 if(k==='slide'){
   const h=head(a,id,153,91,.52,'happy5',true,'right',-12,true);
   let r=pipe('M33 345L71 154M98 348L127 178',aqua,17,5)+line('M44 301H102M56 255H109M67 208H120',9)+path('M61 150H108C171 146 246 311 369 311V348C226 348 175 191 109 188H59Z',gold,8);
   r+=h.back+path('M130 144Q154 125 183 142L207 214L163 230Z',a.colors.clothes,6)+pipe('M166 127L169 143',a.colors.skin,15,4)+h.main;
   r+=pipe('M188 219L246 215L304 260',a.colors.pants,33,6)+pipe('M178 225L231 236L277 282',a.colors.pants,31,6);
   for(const [x,y]of [[310,259],[286,282]])r+=tr(box(-20,-28,37,57,12,white,6)+line('M10 -23V21',4,dark),x,y,1,36);
   return r+gesture([177,157,227,177,253,131],'palm',19,.66,true)+gesture([142,163,124,200,77,166],'flat',-34,.66)+arr(321,132,48,.82)
 }
 if(k==='pedal'){
  const h=head(a,id,198,78,.47,'soft',true,'right',10,true);
  let b=[88,316].map(x=>dot(x,301,73,white,12)+dot(x,301,57,none,4,dark)+dot(x,301,10,dark)).join('');
  b+=pipe('M180 196L90 300H201L177 196M196 293L282 206L178 212M318 300L267 163L254 159',blue,13,4)+line('M145 197H191M251 153H288',14);
  b+=pipe('M176 178L234 217L198 274',shade(a.colors.pants),25,5)+h.back+path('M165 121Q178 109 211 125L187 181L140 175Z',a.colors.clothes,6)+pipe('M187 104L186 122',a.colors.skin,14,4)+h.main;
  b+=gesture([193,129,224,165,266,152],'hold',10,.69)+dot(193,298,20,gray,6)+line('M214 264L174 334M157 334H189',8);
  b+=pipe('M155 179L210 236L171 310',a.colors.pants,25,5)+box(155,307,54,25,10,white,5);
  return b+line('M221 342Q249 334 248 300',8,teal)+path('M230 311L246 276L267 306Z',teal,4,teal)
 }
 // Dessins modulaires, niveaux 06 à 10
 const L=k.slice(0,3),z=k.slice(4),[root,detail]=z.split('.');
 const sk=a.colors.skin,shirt=a.colors.clothes,pants=a.colors.pants,pale5='#fff3cd';
 const rect=(x,y,w,h,c=blue,r=8,b=7)=>box(x-w/2,y-h/2,w,h,r,c,b);
 const join5=(xs,fn)=>xs.map(fn).join('');
 const P=(exp='soft',x=195,y=149,s=1,turn=false,gaze='',angle=0,base=368)=>portrait(x,y,s,exp,turn,gaze,angle,base);
 const side=(exp='soft',gaze='right')=>P(exp,121,150,.80,true,gaze);
 const G=(x,y,u,v,m,b,kind='hold',r=0,s=.88,inv=false)=>gesture([x,y,u,v,m,b],kind,r,s,inv);
 const reach=(x=255,y=269,kind='flat',r=74,s=.88)=>G(75,259,126,331,x,y,kind,r,s,true);
 const drop=(x,y,s=1,c=waterBlue)=>tr(path('M0 -42Q-12 -16 -24 2A29 29 0 1 0 24 2Q12 -16 0 -42Z',c,6)+line('M-14 9Q-17 18 -8 23',5,white),x,y,s);
 const burst=(x,y,s=1)=>tr(path('M-70 0L-30 -16L-44 -62L-3 -36L29 -73L34 -24L75 -18L41 16L61 61L8 42L-24 71L-31 30L-75 39L-47 8Z',red,7)+path('M-21 -8L-8 -41L20 -41L5 -11L26 -11L-13 41L-6 1H-24Z',gold,4),x,y,s);
 const ell=(x,y,s=1)=>tr(oval(0,0,71,39,white,7)+talkdots(),x,y,s);
 const noseArrow=(x,y,r=0,s=.78,c=red)=>tr(path('M-104 -13H-44V-31L0 0L-44 31V13H-104Z',c,6),x,y,s,r);
 const bank=(x,y,s,c)=>tr(rect(0,0,152,88,c||lime)+dot(0,0,25,white,6)+dot(-52,0,6)+dot(52,0,6),x,y,s);
 const cross5=(x,y,s=1,c=teal)=>tr(path('M-14 -49H14V-14H49V14H14V49H-14V14H-49V-14H-14Z',c,6),x,y,s);
 const carSmall=(x,y,s=1)=>tr(path('M-82 35V0Q-82 -23 -65 -25L-51 -55Q-44 -68 -24 -68H25Q43 -68 55 -26Q84 -21 84 6V35Z',red,8)+path('M-43 -26L-29 -50H19Q33 -50 36 -26Z',pale,5)+line('M-5 -49V-25',5)+dot(-50,38,23,dark,6)+dot(50,38,23,dark,6)+dot(-50,38,9,white)+dot(50,38,9,white),x,y,s);
 const top5=(x,y,s=1,c=blue)=>tr(path('M-46 -88Q0 -50 46 -88L110 -55L86 6L56 -10V94H-56V-10L-86 6L-110 -55Z',c,8)+path('M-46 -88Q0 -2 46 -88Q0 -60 -46 -88Z',white,6),x,y,s);
 const roof=(x,y,s=1,c=red)=>tr(path('M-73 -13V81H73V-13L0 -74Z',pale5,7)+path('M-96 -21L0 -96L96 -21L82 -4L0 -67L-82 -4Z',c,7)+rect(0,45,51,71,orange,2,6)+dot(11,46,5),x,y,s);
 const screen=(x,y,s=1,c=pale)=>tr(rect(0,0,177,125,dark,10,8)+rect(0,-3,150,92,c,4,4)+line('M0 65V87M-45 88H45',13),x,y,s);
 const bar=(x,y,s=1,r=0,c=teal)=>tr(path('M-60 19V-19H-33V19ZM-13 19V-38H14V19ZM34 19V-60H61V19Z',c,6),x,y,s,r);
 const phone5=(x,y,s=1,r=0)=>tr(rect(0,0,85,150,dark,13)+rect(0,-4,65,110,ice,4,3)+dot(0,62,5,white),x,y,s,r);
 const pointer=(x,y,s=1,c=red)=>tr(path('M0 76Q-33 27 -47 -6A52 52 0 1 1 47 -6Q36 24 0 76Z',c,7)+dot(0,-24,21,white,6),x,y,s);
 const sibling=(x,y,s=1,age='adult',gender='neutral',exp='soft',base=370,hairStyle='side',color=aqua)=>{
 const o={...avatar({age,gender,hairStyle:gender==='woman'&&hairStyle==='side'?'bob':hairStyle,colors:{skin:sk,hair:age==='senior'?'#c6c7cc':a.colors.hair,clothes:color}}),isNeutral:!!a.isNeutral};
 return bust(o,id,{x,y,s,exp,base}).body};
 const person2=(x=303,y=177,s=.68,exp='soft',base=357)=>tr(sibling(0+121,y,s,'adult','neutral',exp,base,'short',orange),x+121,0,-1,0,1);
 const mirror5=(v)=>tr(v,400,0,-1,0,1);
 const pair=(exp='soft',e2='soft')=>P(exp,102,190,.67,true,'right',0,355)+person2(301,190,.67,e2,355);
 const full=(x=187,y=2,s=1,opts={})=>{
  const h=head(a,id,0,75,.5,opts.exp||'soft',!!opts.turn,'',0,true);
  let v=pipe('M-29 217L-33 342M29 217L33 342',pants,38,6)+rect(-38,352,56,26,white,10,6)+rect(38,352,56,26,white,10,6);
  v+=h.back+path('M-42 146Q0 112 42 146L53 233H-53Z',shirt,7)+pipe('M0 112V134',sk,18,5)+h.main;
  for(const d of [-1,1])v+=opts[d]||G(d*39,160,d*64,203,d*75,249,'flat',d>0?164:196,.64,d>0);
  return tr(v,x,y,s)
 };
 const standing=(key,s=.88,x=12,y=20)=>tr(movement(a,id,key),x,y,s);
 const marker5=(x,y,c=red)=>dot(x,y,15,c,5)+dot(x,y,5,white);
 const progress=(count,total=4,x=200,y=300,s=1)=>tr(join5(Array.from({length:total},(_,i)=>i),i=>rect((i-(total-1)/2)*68,0,54,65,i<count?teal:white,6,6)),x,y,s);
 const water5=(x=0,y=0,s=1)=>tr(line('M-120 0q20 -20 40 0t40 0t40 0t40 0t40 0t40 0M-120 30q20 -20 40 0t40 0t40 0t40 0t40 0t40 0',12,blue),x,y,s);
 const sign5=(x,y,s=1)=>tr(dot(0,0,65,none,20,red)+line('M-43 -43L43 43',19,red),x,y,s);
 const circleArrow=(x,y,s=1,c=teal)=>tr(line('M-5 -59A60 60 0 1 1 -58 -9',14,c)+path('M-81 -6L-46 -47L-33 4Z',c,3,c),x,y,s);
 const wash5=(x,y,s=1)=>tr(dot(-12,0,22,ice,5)+dot(20,-25,15,pale,5)+dot(32,12,23,ice,5)+dot(-12,34,13,white,5),x,y,s);
 const bothhands=(exp='soft')=>P(exp,199,132,.87)+G(128,243,73,327,79,235,'palm',-29,.9)+G(270,243,325,327,321,235,'palm',29,.9,true);

 // Une variante garde le même verbe et le même profil.
 const seatedMobility=(x,y,s=1,reach9=false)=>{
   const h=head(a,id,147,92,.59,'smile',true,reach9?'down':'right',0,true);
   let chair=pipe('M42 147H74L94 260H243L284 351H328',gray,13,5)+path('M72 158H106L121 237H236V264H95Z',teal,8)
     +line('M190 262L221 341M113 262L207 328',10,dark)+dot(226,348,23,dark,7)+dot(226,348,9,white,3);
   let body=h.back+pipe('M148 212L241 220L275 315',pants,42,6)+tr(rect(0,0,67,30,white,11,6)+line('M-25 7H26',3,dark),295,328,1)
     +path('M112 151Q145 122 173 152L187 230H110Z',shirt,7)+pipe('M144 113L144 141',sk,22,5)+h.main;
   let wheel=dot(124,281,86,white,12)+dot(124,281,68,none,6,dark)+join5([0,30,60,90,120,150],r=>tr(line('M0 -66V66',3,dark),124,281,1,r))+dot(124,281,15,teal,6);
   return tr(chair+body+wheel+(reach9?G(131,171,190,207,251,190,'flat',83,.72,true):G(134,161,101,188,150,207,'hold',100,.74,true)),x,y,s)
 };
 if(detail==='wheel'&&L==='n06')return seatedMobility(19,10,.97)+circleArrow(311,107,.76);
 if(detail==='wheel'&&L==='n07')return tr(movement({...avatar({age:'adult',hairStyle:'short',colors:{skin:a.isNeutral?white:'#bc774d',clothes:orange}}),isNeutral:a.isNeutral},id+'s','walk'),-51,30,.88)+seatedMobility(134,102,.69)+arr(298,72,0,.89);
 if(detail==='wheel'&&L==='n08')return seatedMobility(4,69,.8,true)+join5([0,1,2],j=>dot(249+j*11,225+j*19,5,orange,2))+tr(path('M0 0L-47 18V-7Q-10 -18 17 -5Q62 -9 70 21Q7 63 0 0Z',blue,7)+path('M-47 18L-78 7L-47 -7Z',gold,6)+dot(-34,-2,5)+line('M-10 37V61H-26M22 39V61H6',6)+path('M6 8L47 13Q28 45 6 8Z',ice,4),326,275,.83)+line('M247 333H382',8,teal);
 if(detail==='wheel'&&L==='n09'){
  if(root==='advance'||root==='back')return seatedMobility(root==='back'?82:-7,35,.89)+arr(root==='back'?77:300,96,root==='back'?180:0,.94);
  if(root==='cross')return rect(200,278,349,139,gray)+join5([68,133,198,263,328],x=>rect(x,278,40,122,white,0,2))+seatedMobility(0,2,.75)+arr(302,129,0,1.06);
  if(root==='seated')return seatedMobility(19,8,.99);
  if(root==='travel')return seatedMobility(-2,46,.85)+rect(318,229,38,130,gray)+rect(319,288,105,112,blue,15)+line('M300 252V317M337 252V317',7,white)+dot(296,353,10)+dot(341,353,10)+pointer(299,100,.79);
  if(root==='stay')return oval(187,333,163,42,ice,7)+seatedMobility(25,32,.84)+pointer(309,109,.84);
 }
 if(detail==='wheel'&&L==='n10')return seatedMobility(0,33,.89,true)+line('M215 218H378M359 224V360',16,dark)+screen(305,139,.79)+line('M261 127H346M261 145H313',6)+rect(258,205,84,13,gray,3,4);
 if(L==='n10'&&z==='color.wheelchart')return join5([red,orange,gold,'#53c143',blue,'#8837c9'],(c,i)=>tr(path('M0 0L0 -157A157 157 0 0 1 135.97 -78.5Z',c,7),200,200,1,i*60))+dot(200,200,43,white,8);

 if(L==='n06'){
 const redspot=(x,y)=>dot(x,y,14,red,4);
 const th=(x,y,s=1)=>tr(rect(0,0,33,139,white,15)+dot(0,63,26,white,6)+line('M0 64V-38',11,red)+dot(0,63,14,red)+line('M8 -51h8M8 -23h8M8 4h8',4),x,y,s,18);
 const aches=(cx=192,cy=282)=>P('unsure')+G(98,289,119,344,cx,cy,'flat',55,1,true)+burst(cx+29,cy-20,.55);
 const faceSpots={head:[181,61,50],face:[99,210,0],eye:[154,160,42],ear:[92,190,0],nose:[192,196,-12],mouth:[179,225,-15],cheek:[143,214,0],chin:[196,274,-52],tooth:[181,226,0],tongue:[183,242,-19]};
 const bodySpots={neck:[184,133,0],shoulder:[151,154,0],arm:[120,181,8],elbow:[118,211,0],hand:[101,257,0],chest:[188,171,0],belly:[190,212,0],leg:[137,275,0],knee:[137,299,0],ankle:[138,333,0],foot:[123,362,0]};
 if(faceSpots[z]){
  let [x,y,r]=faceSpots[z];let h=head(a,id,205,172,1.17,z==='tooth'?'brush':z==='tongue'?'open':'soft');
  let ext='';
  if(z==='tooth')ext=h.at(rect(0,50,61,29,white,10,5)+line('M-29 50H29M-11 37V62M10 37V62',3),0,0);
  if(z==='tongue')ext=h.at(oval(0,49,25,14,ink,3)+path('M-17 52Q0 40 17 52V71Q0 94 -17 71Z',pink,4)+line('M0 52V63',3),0,0);
  if(z==='ear'&&(a.headwear!=='none'||a.isNeutral))return tr(path('M31 58Q34 84 4 84C-30 84 -6 42 -50 11C-100 -85 46 -122 59 -38C68 8 32 12 31 58Z',sk,7)+line('M-38 -26Q-27 -69 6 -50Q32 -39 11 -8Q-3 7 -4 28M-12 2Q-43 -17 -34 17',6),225,198,1.56)+noseArrow(122,197,0,.86);
  return h.back+h.main+ext+noseArrow(x,y,r,z==='ear'?.69:.85)
 }
 if(z==='hair')return a.isNeutral||a.headwear!=='none'||a.hairStyle==='bald'?path('M169 76Q305 17 316 137Q311 262 199 327Q223 252 136 275Q194 209 122 174Q127 105 169 76Z',a.isNeutral?dark:a.colors.hair,9)+line('M167 142Q279 74 259 228M178 165Q228 141 227 207',7,sand)+noseArrow(148,102,28,.75):P()+noseArrow(160,63,12,.9);
 if(z==='body')return full(197,2,1)+line('M305 29H336V364H305',10,red)+noseArrow(337,200,180,.54);
 if(bodySpots[z]){let [x,y,r]=bodySpots[z];return full(200,4,1)+redspot(x+9,y)+noseArrow(x,y,r,.85)}
 if(z==='back')return dot(200,96,62,a.isNeutral?white:a.headwear!=='none'?a.colors.cover:a.hairStyle==='bald'?sk:a.colors.hair,8)+path('M122 163Q200 127 278 163L317 316L270 329L259 218L260 365H140L141 218L130 329L83 316Z',shirt,8)+line('M160 155Q200 190 240 155',6)+redspot(200,243)+noseArrow(182,243,15,1.07);
 if(z==='toe')return oval(201,229,83,139,sk,9)+join5([0,1,2,3,4],i=>oval(138+i*35,62+i*i*3,25-i*3,35-i*4,sk,6))+noseArrow(103,80,-36,.84);
 if(z==='finger'||z==='nail')return tr(path('M-67 142L-69 5Q-67 -22 -45 -27V-130C-45 -173 -2 -173 -2 -130V-33Q19 -50 35 -26Q55 -30 64 -9Q91 -8 90 29L87 142Z',sk,7)+line('M-2 -33V17M35 -26V24M64 -9V31',5)+rect(-23,-123,27,40,pale5,10,4),207,210,1.05)+noseArrow(z==='finger'?150:175,z==='finger'?151:81,0,1);
 if(z==='intense'||z==='weak')return tr(path('M-108 -32H-75L-16 -88V88L-75 32H-108Z',blue,7)+join5(z==='intense'?[0,1,2]:[0],i=>line('M'+(9+29*i)+' '+(-26-22*i)+'q'+(23+14*i)+' '+(26+22*i)+' 0 '+(52+44*i),10)),209,201,1.47);
 if(z==='soft')return path('M63 304Q0 218 98 180Q86 133 146 126Q190 54 249 117Q330 87 322 176Q402 207 352 276Q356 330 271 310Q223 372 161 316Q101 346 63 304Z',pale,8)+line('M95 234Q121 212 139 238Q173 194 203 226M231 272Q253 239 286 263',8,blue);
 if(z==='rough')return path('M36 287L36 189L69 135L101 190L134 136L166 190L199 134L233 190L266 134L298 190L332 135L364 189V287Z',orange,9)+line('M67 226H333M67 254H333',8,dark);
 if(z==='wet'||z==='dry')return top5(188,220,1.31,z==='dry'?gold:ice)+(z==='wet'?drop(160,182,.9)+drop(226,237,.65)+drop(129,289,.56):sun(318,69,.91));
 if(z==='less')return progress(4,4,194,94)+arrow(198,193,90,1.25)+progress(2);
 if(z==='urgent')return path('M201 38L375 346H25Z',gold,10)+line('M201 143V238',26)+dot(201,291,16);
 if(z==='good'||z==='bad')return side(z==='good'?'happy5':'unsure')+(z==='good'?checkMark(298,211,1.29):redCross(302,219,1.2));
 if(root==='pain'){
  if(!detail)return side('unsure')+burst(298,193,1.03);
  const [x,y]={head:[183,65],belly:[199,304],ear:[297,160],tooth:[226,202]}[detail];
  return P('unsure')+burst(x,y,.56)
 }
 if(z==='fear')return P('unsure',195,150,.97)+G(108,274,81,349,127,219,'flat',24,.97)+G(281,274,309,349,266,219,'flat',-24,.97,true)+rays(59,115,205)+rays(332,116,-25);
 if(z==='dizzy')return P('unsure',191,211,.92,false,'',14)+oval(197,77,143,42,none,7,dark)+star(62,82,.65)+star(212,38,.54)+star(326,91,.74);
 if(z==='nausea')return P('unsure',176,146,.94)+G(83,275,86,322,170,211,'flat',68,1.08,true)+line('M161 315q12 -24 31 0t31 0t31 0',11,green)+drop(295,128,.48);
 if(z==='itch'||z==='scratch')return P(z==='itch'?'unsure':'soft',145,126,.88)+G(86,233,67,328,285,305,'fist',70,1.12)+dot(204,314,12,red)+dot(166,319,9,red)+dot(182,301,8,red)+(z==='itch'?rays(203,276,-90):G(211,227,309,248,202,284,'hold',-50,1,true)+arrow(326,173,-18,.92));
 if(z==='fever')return side('unsure')+drop(199,106,.45)+th(313,207,1.32);
 if(z==='noise')return P('unsure',200,158,.95)+G(123,275,75,297,99,166,'flat',16,1)+G(277,275,325,297,301,166,'flat',-16,1,true)+rays(48,165,180,1.3,red)+rays(352,165,0,1.3,red);
 if(z==='silence')return P('hush')+G(114,278,139,348,196,267,'point',1,1.13);
 if(z==='hunger'||z==='thirst')return side('unsure')+(z==='hunger'?tr(path('M-69 40Q-83 -43 -5 -51Q64 -58 71 40Z',sand,8)+line('M-32 -36L-18 -9M3 -47L16 -18',8,orange),302,167,1.03)+reach(151,303,'flat',61):drop(309,156,1.25)+reach(156,232,'point',14,.71));
 if(z==='can')return side('happy5')+G(182,272,292,304,300,212,'fist',15,1.1)+rays(300,156,-90)+checkMark(302,74,.83);
 if(z==='need')return side('unsure')+reach(264,267,'flat')+rect(308,170,108,92,white,12)+noseArrow(215,174,176,.53,teal);
 if(root==='touch'||z==='show')return side()+reach(z==='show'?191:218,238,'point',77,1.01)+(detail?handAt(a,309,217,'palm',-9,1.17):chip(326,212,z==='show'?1.06:.95,blue))+(z==='show'?arrow(269,124,54,.9):rays(285,177,-90,.66));
 if(z==='move')return standing('run',.95,4,18)+arrow(349,220,0,.92);
 if(z==='rest')return P('rest5',174,166,.98,false,'',20)+rect(303,258,120,175,ice,44)+G(99,281,159,330,243,227,'flat',25,.97);
 if(z==='breathe')return side('rest5')+air(207,174,1.18)+arrow(306,115,180,1)+arrow(307,261,0,1);
 if(z==='sneeze'||z==='spit'||z==='vomit'){
  let v=P(z==='sneeze'?'cough':z==='vomit'?'weary5':'hush',134,165,.87,true,'down',19);
  return v+(z==='sneeze'?tr(rect(0,0,107,96,white,9)+line('M-37 30L32 -25',5,steel),224,233,1,16)+reach(206,271,'hold',22)+rays(300,198,-10,1.32):path('M199 297Q287 320 377 297L351 358H228Z',ice,7)+(z==='spit'?line('M190 222Q249 212 269 260',7,blue)+drop(277,278,.38):path('M165 220Q255 212 264 288H234Q232 246 165 238Z','#a8c050',6)+drop(297,267,.40,green)))
 }
 if(z==='rub')return side()+reach(242,287,'flat',85,1.2)+G(183,255,314,302,252,246,'flat',-90,1.12)+arrow(283,159,0,.91)+arrow(261,358,180,.87);
 if(z==='wipe'||z==='dryoff')return side()+rect(268,278,203,117,z==='wipe'?gold:ice,18)+reach(258,258,'flat',60,1.12)+(z==='wipe'?arrow(304,140,0,1.25):drop(286,142,.76)+drop(350,170,.55));
 if(z==='showering'||z==='bathing')return P('rest5',169,184,.86)+(z==='bathing'?rect(200,322,346,99,ice,34)+rect(200,279,378,34,white,14)+wash5(88,221,.92)+wash5(282,222,1):pipe('M360 339V80Q360 29 274 48',gray,16,5)+path('M206 54Q226 3 284 36L310 70Z',gray,6)+join5([0,1,2],i=>drop(229+i*35,94+i*23,.41))+wash5(254,215,1));
 if(z==='treat'||z==='hurt'||z==='bleed'){
  let v=side('unsure')+G(66,254,107,331,310,281,'fist',77,1.15);
  return v+(z==='treat'?tr(rect(0,0,100,32,sand,13,5)+rect(0,0,33,32,white,1,4),225,303,1,-14)+cross5(304,149,.86):line('M211 291l19 19',9,red)+(z==='hurt'?burst(281,220,.59):drop(233,349,.49,red)))
 }
 if(z==='heal')return side('happy5')+cross5(308,139,.93)+checkMark(302,269,1.04);
 if(z==='fall')return tr(movement(a,id,'walk'),197,-30,.83,42)+line('M36 368H363',9)+arrow(336,205,90,1.31);
 if(root==='measure')return detail?P('flat',130,167,.85,true)+th(242,190,.97)+reach(232,238,'hold',27):full(155,21,.95)+rect(298,195,56,342,gold,4)+join5([0,1,2,3,4,5,6,7,8,9],j=>line('M271 '+(43+j*34)+'h'+(j%2?18:31),6))+line('M144 31H270',7,red);
 if(z==='weigh')return rect(199,330,247,94,ice,20)+full(199,4,.87)+rect(199,350,80,37,white,5)+line('M197 359L211 340',6,red);
 if(z==='protect')return P('soft',145,152,.92)+path('M268 155Q314 192 373 191Q371 312 268 363Q165 312 163 191Q221 192 268 155Z',blue,8)+checkMark(267,254,.93)
 }

 if(L==='n07'){
 const roles={baby:['child','neutral'],boy:['child','man'],girl:['child','woman'],teen:['teen','neutral'],adult:['adult','neutral'],child:['child','neutral'],man:['adult','man'],woman:['adult','woman'],sister:['child','woman'],brother:['child','man'],grandma:['senior','woman'],grandpa:['senior','man']};
 const group7=(xs=[92,200,308],y=213)=>join5(xs,(x,i)=>silhouette(x,y,.62,[ice,gold,teal][i]));
 const present=(x,y,s=1)=>tr(rect(0,0,122,101,blue)+rect(0,-46,141,28,red)+rect(0,0,22,100,gold,1,4)+path('M0 -62C-96 -105 -35 -136 0 -62C35 -136 96 -105 0 -62Z',gold,6),x,y,s);
 const env=(x,y,s=1)=>tr(rect(0,0,159,102,white)+path('M-76 -46L0 13L76 -46',ice,6),x,y,s);
 const shoe=(x,y,s=1)=>tr(path('M-88 26V-40Q-58 -62 -31 -45L-13 -67Q17 -24 76 -19Q98 -8 92 26Z',blue,7)+rect(1,27,186,22,white,8,5)+line('M-9 -13L12 -37M15 -4L36 -25',6,white),x,y,s);
 if(z==='but')return checkMark(88,202,1.09)+line('M220 98L181 302',13)+redCross(301,202,1.06);
 if(z==='maybe')return checkMark(76,252,.95)+q(200,137,1.4)+redCross(323,252,.95);
 if(z==='every')return join5([82,200,318],x=>chip(x,246,1.02,blue)+arrow(x,125,90,1.12));
 if(z==='both'||z==='one')return z==='both'?chip(114,201,1.48,blue)+chip(286,201,1.48,blue):chip(200,200,1.71,blue);
 if(z==='only'||z==='another')return chip(79,233,1,gray)+chip(199,233,1,z==='only'?red:gray)+chip(318,233,1,z==='only'?gray:blue)+(z==='only'?arr(199,106,90,.87):arrow(307,106,90,1.18)+redCross(82,232,.87));
 if(z==='some')return join5([0,1,2,3,4,5,6,7],i=>chip(63+i%4*91,142+Math.floor(i/4)*115,.84,i<3?blue:steel));
 if(z==='everyone'||z==='nobody')return z==='everyone'?oval(200,205,175,120,none,10,teal)+group7():group7()+sign5(200,213,1.94);
 if(z==='they'||z==='theyf'){
  const f=z==='theyf';
  return silhouette(195,321,.74,steel)+sibling(98,141,.62,'child',f?'woman':'man','soft',239,f?'pony':'short',blue)+P('soft',301,140,.62,false,'',0,239)+noseArrow(101,67,90,.64)+noseArrow(300,67,90,.64)
 }
 if(z==='someone')return P('soft',163,180,1)+q(309,117,.93,red);
 if(z==='your'||z==='our'||z==='their'){
  let b=z==='your'?P('soft',201,141,.84):sibling(79,158,.55,'adult','neutral','soft',302,'crop',blue)+P('soft',200,147,.65,false,'',0,302)+sibling(323,158,.55,'child','neutral','soft',302,'bob',orange);
  return b+ball5(200,317,.91)+(z==='your'?noseArrow(201,43,90,.46):z==='our'?noseArrow(111,278,29,.81)+noseArrow(286,278,150,.81):line('M68 61H333',7)+join5([78,197,327],x=>arrow(x,65,90,.71)))
 }
 if(z==='shy')return P('soft',193,152,1,false,'down',14)+G(108,279,93,337,140,191,'flat',12,1)+G(293,279,304,333,250,213,'flat',-10,1,true);
 if(z==='proud')return P('happy5',166,143,.92,false,'up',-5)+G(77,272,94,335,188,279,'flat',40,.98,true)+star(316,142,1.08);
 if(z==='surprised')return P('open')+rays(61,98,205,1.15,orange)+rays(334,97,-24,1.15,orange)+dot(200,195,17,ink,2);
 if(z==='worried')return P('unsure',161,164,1,false,'right',-6)+q(321,124,1.1,red)+G(96,293,85,335,159,252,'fist',23,1);
 if(z==='family'||z==='parents')return P('smile',110,160,.8,false,'',0,347)+sibling(290,162,.79,'adult','neutral','smile',347,'long',blue)+(z==='family'?sibling(200,273,.58,'child','neutral','smile',377,'coils',gold):'')+heart5(198,58,.71);
 if(roles[z]){
   const [age,g]=roles[z],little=age==='child',fam=['sister','brother','grandma','grandpa'].includes(z),baby=z==='baby';
   const who7={...a,age,gender:g==='neutral'?a.gender:g,beard:little?'none':a.beard,hairStyle:baby?'crop':a.hairStyle};
   const main=bust(who7,id,{x:fam?133:192,y:fam?180:173,s:fam?.94:1.14,exp:'smile'}).body;
   if(baby)return main+tr(path('M-91 -34Q-7 0 0 -10L89 -34L67 66Q0 99 -76 66Z',gold,7)+line('M-71 -26L54 54',6),193,307,1)+dot(191,227,23,ice,6)+dot(191,244,14,none,6);
   if(fam)return main+sibling(294,253,.64,'child','neutral','soft',368,'short',orange)+noseArrow(118,62,67,.58)+heart5(301,99,.74);
   const tier=little?1:age==='teen'?2:3;
   return main+tr(progress(tier,3,0,0,.5),326,307,1,-90)+((g==='neutral')?'':noseArrow(g==='woman'?270:117,65,g==='woman'?135:45,.64))
 }
 if(z==='friend')return pair('happy5','happy5')+star(201,71,.85)+pipe('M142 285Q196 348 255 285',sk,26,5);
 if(z==='group')return sibling(86,160,.57,'adult','neutral','smile',295,'crop',blue)+sibling(312,160,.57,'adult','neutral','smile',295,'long',orange)+P('happy5',201,239,.77);
 if(z==='teacher')return rect(255,136,237,179,'#14655c')+line('M182 95H317M182 133H283M182 172H304',8,white)+side('open')+reach(215,260,'point',42,.9);
 if(z==='student')return P('soft',183,119,.83,false,'down')+book5(195,299,1.07)+handAt(a,86,316,'hold',0,.84)+pencil5(305,247,.89,35)+handAt(a,304,253,'hold',0,.87);
 if(z==='doctor')return P('soft',174,140,.94)+line('M126 235Q112 332 169 327Q224 328 220 238M169 329Q244 398 285 302',10,dark)+dot(286,297,23,steel,7)+cross5(318,91,.82);
 if(z==='nurse')return P('smile',151,155,.93)+rect(297,265,133,170,white,17)+rect(296,179,76,26,gray)+cross5(296,250,.74)+line('M263 314H328',6,teal)+reach(230,308,'hold');
 if(z==='dentist')return side('smile')+tr(path('M0 -57C-95 -110 -58 12 -42 49C-20 108 -28 15 0 14C28 15 20 108 42 49C58 12 95 -110 0 -57Z',white,7),302,159,1.05)+line('M242 160L199 294',9,dark)+dot(239,151,20,ice,5)+reach(204,276,'hold');
 if(z==='chef')return P('smile',190,207,.87)+path('M117 147V101C35 74 125 5 155 49C161 -3 230 -3 235 47C303 2 340 97 267 104V146Z',white,7)+line('M120 112H263',6)+pipe('M304 224L281 349',orange,14,5)+oval(305,213,21,35,orange,6);
 if(z==='driver')return P('soft',196,125,.86)+dot(195,297,86,none,17,dark)+line('M118 272L196 297L273 272M196 297V377',16,dark)+handAt(a,115,272,'hold')+handAt(a,274,272,'hold',0,1,true);
 if(z==='fire'||z==='police')return P('soft',183,181,1)+path('M62 146Q63 22 183 22Q309 22 305 146Z',z==='fire'?red:dark,7)+rect(185,140,280,32,z==='fire'?gold:blue,14)+star(182,85,.8)+(z==='fire'?path('M292 343C244 266 322 248 307 184Q428 315 336 350Z',orange,7):star(298,298,.88));
 if(z==='hairdresser')return side()+dot(282,231,23,red,6)+dot(333,231,23,red,6)+line('M289 209L353 66M326 210L261 65',13,dark)+dot(307,163,11,white,5)+reach(252,235,'hold');
 if(z==='be')return P('soft',196,165,1.04)+oval(198,192,166,179,none,9,teal);
 if(z==='have'||root==='hold'&&!detail)return side()+reach(247,278)+chip(260,200,1.34,blue)+(z==='have'?arrow(273,110,154,1.05):G(165,254,333,267,319,217,'flat',-22,.92,true));
 if(z==='make')return side()+blocks(272,321,.91,red)+blocks(337,321,.91,blue)+blocks(303,246,.9,gold)+reach(256,231,'hold')+arrow(305,145,90,1);
 if(z==='meet'||z==='join'||z==='visit')return pair('smile','smile')+(z==='visit'?roof(199,78,.67):z==='join'?arrow(192,104,0,1.16)+silhouette(214,280,.66,ice):arrow(102,76,0,1.02)+arrow(298,76,180,1.02));
 if(z==='call')return side('open')+rays(218,187,0,1.11)+silhouette(328,157,.62,ice)+reach(195,216,'flat',24,1.07);
 if(z==='hug'||z==='kiss'||z==='help'||root==='hold'&&detail){
  let hug=z==='hug'||z==='kiss';
  return (hug?P('rest5',139,174,.82,true)+mirror5(sibling(136,173,.81,'adult','neutral','rest5',363,'bob',blue)):pair())+G(67,289,144,341,hug?287:202,285,'flat',63,.93,true)+(hug?(z==='kiss'?heart5(196,193,.43):heart5(205,55,.78)):G(329,291,274,340,207,284,'hold',-55,.95))+(z==='help'?arr(193,69,0,.85):'')
 }
 if(['bring','send','receive','offer'].includes(root)){
  const receiving=root==='receive';
  return side('smile')+reach(231,299)+(detail==='mail'?env(291,224,.97):detail==='book'?book5(287,230,.87):z==='offer'?present(283,237,1.06):rect(288,213,126,111,root==='bring'?gold:blue))+(z==='offer'?heart5(288,83,.63):arr(289,85,receiving?180:0,1.03))
 }
 if(root==='wear'||root==='remove')return side()+reach(225,261,'hold')+(detail?shoe(288,236,1):top5(284,246,.88,orange))+arr(294,83,root==='wear'?144:-36,.81);
 if(z==='tie'||z==='untie')return side()+shoe(283,290,1.06)+line(z==='tie'?'M247 234C146 164 303 166 246 234C306 122 363 257 249 235L220 284M248 235L296 272':'M229 230L186 158M263 240L338 174',9,red)+reach(202,236,'hold')+arrow(288,114,z==='tie'?90:-90,.9);
 if(z==='buttoning')return side()+top5(292,214,.92,gold)+line('M292 169V299',6)+join5([178,222,266],y=>dot(291,y,11,white,5))+reach(218,247,'point',71,1);
 if(z==='hang')return side()+line('M278 129Q222 45 290 39Q343 58 285 96V136L190 179H373L285 136',9)+top5(283,233,.88)+reach(208,209,'hold');
 if(z==='change')return side()+top5(296,104,.64,red)+top5(296,304,.64,blue)+arrow(264,202,90,.82)+arrow(327,202,-90,.82)+reach(211,301,'hold');
 }

 if(L==='n08'){
 const cloud8=(x,y,s=1,c=white)=>tr(path('M-92 32C-145 24 -129 -48 -78 -44Q-51 -109 16 -71Q63 -80 78 -29C127 -32 138 32 92 32Z',c,8),x,y,s);
 const flower=(x,y,s=1)=>tr(line('M0 0V99',10,teal)+path('M0 87Q-49 90 -57 43Q-7 41 0 87Z',lime,6)+join5([0,1,2,3,4],i=>tr(oval(0,-31,25,33,pink,6),0,0,1,72*i))+dot(0,0,20,gold,5),x,y,s);
 const sapling=(x,y,s=1)=>tr(line('M0 0V88',13,'#854f39')+dot(0,-35,58,green,7)+line('M0 7v-27m0 14l-22 -18',6),x,y,s);
 const cat8=(x,y,s=1,dog=false)=>tr(path(dog?'M-55 -52Q-106 -16 -71 31L-39 -6H39L71 31Q106 -16 55 -52Z':'M-62 -16L-64 -75L-5 -31L5 -31L64 -75L62 -16Z',dog?'#925e3e':gray,7)+oval(0,4,63,56,dog?sand:gray,7)+dot(-23,-5,7)+dot(23,-5,7)+oval(0,23,30,23,white,3)+oval(0,12,10,8,ink,3)+line('M-15 27Q-7 35 0 24Q9 35 16 27',5)+(dog?'':line('M-31 16l-52 -7M-31 26l-50 14M31 16l52 -7M31 26l50 14',4)),x,y,s);
 const snow=(x,y,s=1)=>tr(join5([0,1,2,3,4,5],i=>tr(line('M0 0V-74M-19 -54L0 -35L19 -54',9,blue),0,0,1,i*60)),x,y,s);
 const rain=(x,y,s=1,icey=false)=>tr(cloud8(0,-33,.91,steel)+join5([-1,0,1],i=>icey?snow(i*65,48-Math.abs(i)*14,.31):drop(i*65,49-Math.abs(i)*18,.45)),x,y,s);
 const earth=(y=300)=>line('M50 '+y+'H350',10,teal);
 if(['never','often','sometimes','rare'].includes(z)){
  const t={never:0,often:6,sometimes:3,rare:1}[z];
  return rect(200,203,340,233,white,20)+rect(200,124,337,66,red,14)+line('M104 63V114M296 63V114',15)+join5([0,1,2,3,4,5,6],i=>dot(68+44*i,230,16,(t===3?[0,3,6].includes(i):i<t)?teal:steel,5))+(t===0?redCross(200,228,1.46):'')
 }
 if(['early','late'].includes(root)){
  const e=root==='early';
  return detail?dial(200,196,1.57,e?180:330,blue)+(e?sun(315,92,.88):moon(310,92,.88)):dial(194,206,1,90,ice)+arr(e?71:325,140,e?225:-45,.84)+(e?sun(88,280,.77):moon(306,277,.8))
 }
 if(z==='long')return hourglass(200,160,.96)+line('M37 304H363M37 277V335M363 277V335',11)+arr(123,305,180,1.02,blue)+arr(277,305,0,1.02,blue);
 if(z==='during')return dial(201,129,.96,105)+rect(200,293,328,65,white)+rect(200,293,145,65,teal)+arrow(200,235,90,.6);
 if(['day','night','morning','noon','afternoon','evening'].includes(root)){
  const night=root==='night'||root==='evening',x={morning:86,noon:200,afternoon:300,evening:302}[root]||200;
  if(detail==='cal')return cal(200,205,1.83,night?moon(0,22,.5):sun(0,22,.58));
  if(detail==='clock')return dial(175,217,1.50,{morning:210,noon:0,afternoon:120,evening:240}[root])+(night?moon(314,97,.91):sun(314,97,.89));
  return rect(200,199,344,291,night?'#233863':ice,31)+(night?moon(x,root==='evening'?219:162,1.08)+star(104,118,.53)+star(191,192,.31)+star(285,101,.44):sun(x,root==='morning'?212:root==='afternoon'?196:143,x===200?1.08:.73))+path('M29 279Q113 201 215 268Q312 227 371 285V319Q370 345 341 345H59Q28 345 29 314Z',night?'#356360':lime,6)+(root==='morning'?arrow(185,163,-90,1.08):root==='evening'?arrow(187,169,90,1.04):root==='afternoon'?arr(191,129,20,.86):root==='noon'?line('M199 230V275',8,orange):'')
 }
 if(z==='week'||z==='month')return cal(199,210,2.07,join5(Array.from({length:28},(_,i)=>i),i=>rect(-54+18*(i%7),-7+19*Math.floor(i/7),13,14,z==='month'||(i>=7&&i<14)?teal:steel,2,1.7)));
 if(z==='year')return join5(Array.from({length:12},(_,i)=>i),i=>cal(68+87*(i%4),100+100*Math.floor(i/4),.46,rect(0,23,88,50,teal)));
 if(z==='minute')return dial(200,200,1.65,90)+join5(Array.from({length:60},(_,i)=>i),i=>tr(line('M0 -111V-104',2,dark),200,200,1,i*6))+path('M200 200V88L211.71 88.6Z',red,3,red)+line('M200 81V61M212 82L214 63',5,red);
 if(detail==='sky')return roof(199,274,1.03)+(root==='sun'?sun(171,98,1):root==='moon'?moon(174,102,1.04):rain(200,128,1.08,root==='snow'));
 if(z==='sun')return sun(200,200,2.36);
 if(z==='moon')return moon(196,198,2.28);
 if(z==='star')return star(196,199,3.22);
 if(z==='cloud')return cloud8(199,233,1.34,ice);
 if(z==='rain')return rain(201,218,1.44);
 if(z==='snow')return snow(200,200,1.99);
 if(z==='wind')return line('M34 152H251C349 152 337 45 271 61Q239 67 232 101M84 203H333Q387 203 363 145M37 254H217Q316 254 267 328Q234 364 194 317',18,blue);
 if(z==='storm')return cloud8(199,157,1.28,gray)+path('M183 185H264L211 253H268L142 374L179 280H130Z',gold,8);
 if(z==='rainbow')return join5([red,orange,gold,lime,blue,'#7646ba'],(c,i)=>{const r=163-21*i;return path('M'+(200-r)+' 273a'+r+' '+r+' 0 1 1 '+(2*r)+' 0',none,23,c)})+cloud8(92,300,.65)+cloud8(310,300,.65);
 if(z==='sky')return rect(200,196,338,289,ice,27)+cloud8(143,176,.74)+cloud8(274,256,.58)+arrow(230,148,-76,1);
 if(z==='ready')return bothhands('happy5')+checkMark(199,303,.91);
 if(z==='busy')return P('soft',141,137,.86,true,'down')+book5(193,296,1.01)+pencil5(285,244,.85,38)+reach(237,280,'hold')+dial(309,87,.76,90);
 if(z==='free')return side('happy5')+dial(300,161,.9,60)+checkMark(299,292,1.04);
 if(z==='bored')return P('flat',184,168,1,false,'',17)+G(106,286,80,352,141,226,'fist',16,1.1)+line('M50 369H343',8);
 if(z==='relieved')return P('rest5',167,165,1)+G(94,286,108,348,179,288,'flat',54,1,true)+air(263,192,1.4);
 if(z==='curious')return P('smile',159,162,.98,true,'right',12)+q(301,103,.8,teal)+rays(298,228,5,1);
 if(z==='lost')return side('unsure')+pointer(291,278,1.07)+q(301,92,.89);
 if(z==='safe')return P('smile')+path('M284 182Q308 210 372 215Q369 314 284 368Q199 314 196 215Q259 210 284 182Z',teal,7)+checkMark(283,262,.87);
 if(root==='see'||root==='notice')return side(root==='see'?'soft':'open')+line('M188 150L223 141M240 136L258 131',7,dark)+(detail==='moon'?moon(319,111,.80):detail?flower(317,137,.75):root==='see'?chip(319,119,1.01):star(319,126,1.0))+(root==='notice'?rays(193,91,-41,.91,orange):'');
 if(root==='hear')return mirror5(side())+(detail?rain(101,132,.78):bar(93,181,.91,0,blue))+arrow(150,208,0,1.06);
 if(root==='prefer')return side('happy5')+heart5(273,63,.61)+reach(212,248,'point',45)+ (detail?chip(303,150,.96,red)+line('M302 109l13 -32',6)+chip(311,297,1.09,orange):star(302,152,1.04)+rect(314,299,78,79,blue));
 if(z==='know'||root==='remember')return side('soft','up')+(root==='know'?bulb(309,133,.88)+checkMark(303,280,.92):circleArrow(300,103,.8)+(detail?cal(309,266,.87,star(0,19,.54)):G(73,265,53,211,81,159,'point',23,.71)));
 if(['start','continue','finish'].includes(root)){
 const j=['start','continue','finish'].indexOf(root);
 return side('smile')+(detail?pawn(297,112,.79):progress(j===0?1:j===1?2:4,4,289,111,.68))+(j===0?path('M257 201L356 269L257 330Z',green,8):j===1?arr(297,261,0,1.18,teal):checkMark(295,273,1.27))
 }
 if(z==='swim')return P('happy5',187,165,.78,true,'right',5,272)+G(175,259,278,157,338,229,'flat',119,.88)+rect(200,303,352,85,white,0,0)+water5(200,267,1.49);
 if(z==='plant'||z==='dig'||root==='water')return side('soft','down')+oval(276,347,106,23,'#b87840',6)+(z==='dig'?pipe('M210 139L285 312',sand,14,4)+path('M230 287L298 261L320 329L273 352Z',gray,7)+reach(246,241,'fist'): (detail?sapling(307,281,.68):flower(313,268,.67))+(root==='water'?tr(rect(0,0,84,66,blue)+path('M37 4L78 -39L89 -29L42 28Z',blue,5),244,136,.92,30)+G(171,261,192,170,223,145,'hold',13)+drop(311,188,.4):reach(271,310,'hold')));
 if(root==='pick')return side()+reach(270,247,'hold')+(detail?sapling(309,182,1.17)+chip(279,199,.78):flower(290,174,.88))+arrow(216,106,148,.97);
 if(root==='feed'||root==='stroke'){
  const feed=root==='feed';
  return side('smile','down')+cat8(303,226,.88,feed?!detail:!!detail)+(feed?path('M198 301H363L330 356H221Z',blue,8)+chip(253,285,.33,orange)+chip(288,292,.32,orange)+reach(201,269,'hold'):G(176,239,231,147,298,144,'flat',79,.91,true)+arrow(304,66,0,1.04))
 }
 }

 if(L==='n09'){
 const floor9=(y=348)=>line('M37 '+y+'H363',10,dark);
 const walk9=(x=0,y=77,s=.75)=>standing('walk',s,x,y);
 const target=(x,y,s=.68)=>tr(oval(0,58,73,20,ice,7)+pointer(0,-22,1),x,y,s);
 const plane9=(x,y,s=1,r=0)=>tr(path('M-110 -8L-125 -52H-95L-65 -15H-21L-57 -90H-25L41 -15H93Q124 -15 126 6Q113 19 83 19H42L-27 87H-59L-20 19H-93L-127 38H-143Z',ice,8)+line('M77 -10L85 5H112',7,dark),x,y,s,r);
 const bus9=(x,y,s=1)=>tr(rect(0,0,187,112,gold,20)+join5([-1,0,1],i=>rect(i*56,-19,44,42,ice,4,5))+dot(-56,50,22,dark,6)+dot(56,50,22,dark,6)+line('M-68 20H65',7,orange),x,y,s);
 const way9=()=>line('M64 245H337',9,dark)+dot(65,245,19,white,7)+dot(335,245,19,white,7);
 const school9=(x,y,s=.72)=>tr(roof(0,0,1,blue)+dot(0,-19,23,white,5)+line('M0 -34V-19L12 -12',4),x,y,s);
 const warning=(x,y,s=.85)=>tr(path('M0 -91L100 79H-100Z',gold,9)+line('M0 -26V17',16)+dot(0,46,10),x,y,s);
 const case9=(x,y,s=1,c=blue)=>tr(rect(0,-46,42,39,none,5,7)+rect(0,6,94,95,c,13)+line('M-21 -20V27M21 -20V27',6,white)+dot(-29,62,9)+dot(29,62,9),x,y,s);
 const pole=(x,y,s=1)=>tr(line('M0 0V155',11)+path('M0 2H90V69H0Z',white,7)+path('M0 2H30V34H0ZM60 2H90V34H60ZM30 34H60V69H30Z',ink,2),x,y,s);
 if(z==='there')return oval(243,286,127,45,ice,8)+dot(243,286,22,red,7)+arr(244,139,90,1.5)+line('M32 334L62 326M84 321L111 315M138 308L169 303',9);
 if(z==='toward')return target(308,194,.95)+arr(141,176,0,1.3)+dot(40,176,14,blue,6);
 if(z==='around')return circleArrow(200,200,2.1,blue)+chip(200,200,1.13);
 if(z==='everywhere')return rect(200,203,344,299,ice,23)+join5([[71,120],[195,126],[320,115],[93,289],[294,289],[193,254]],([x,y])=>pointer(x,y,.61));
 if(z==='against')return floor9(329)+rect(297,184,48,291,steel,5)+dot(186,242,85,red,7)+noseArrow(122,119,0,.85,blue);
 if(z==='until')return line('M43 240H319V91M319 240V317',12)+dot(44,240,18,teal,6)+arr(186,187,0,1.74);
 if(z==='place')return target(200,215,1.92);
 if(z==='side')return rect(164,207,210,236,ice,12)+line('M270 90V325',20,red)+noseArrow(286,205,180,.85,blue);
 if(z==='middle')return rect(200,202,310,285,ice,24)+line('M200 77V322M60 202H342',5,steel)+chip(200,202,1.02);
 if(z==='corner')return rect(174,225,258,245,ice)+line('M228 102H303V177',20,red)+noseArrow(318,90,135,.72,blue);
 if(z==='begin'||z==='end')return way9()+arr(201,315,0,.8,dark)+pointer(z==='begin'?65:335,142,.97);
 if(z==='departure')return roof(93,212,.76)+line('M45 301H352',9)+arr(260,215,0,1.42);
 if(z==='arrival')return pole(239,91,1.24)+line('M45 301H352',9)+arr(139,215,0,1.32);
 if(z==='direction')return rect(185,216,34,293,gray,5)+path('M62 56H265V32L370 96L265 159V135H62Z',red,9)+path('M320 187H124V162L24 226L124 288V266H320Z',blue,9);
 if(z==='path')return path('M34 366Q35 232 214 193Q351 166 138 54L197 54C401 156 384 211 271 245Q176 275 206 366Z',sand,8)+path('M43 194L36 152M49 190L72 155M314 334L299 293M318 325L343 287',none,10,teal);
 if(z==='up')return floor9(372)+full(196,7,.985);
 if(z==='seated')return standing('sit',.96,41,9).replace(/<g data-part="position" transform="translate\(51 134\)[^>]*>.*?<\/g>/,'');
 if(z==='lie')return standing('lie.down',.96,8,-25);
 if(z==='hurry')return standing('run',.9,2,22)+dial(320,91,.65,81,red);
 if(z==='still')return full(157,16,.95)+rect(312,195,132,137,ice,19)+line('M286 156V234M338 156V234',24,dark);
 if(z==='careful')return walk9(-28,67,.76)+warning(309,126,.61)+path('M216 339L240 270L314 285L355 339Z',gray,8)+line('M171 142L223 186M235 199L260 220',6);
 if(z==='attention')return side('open')+G(170,268,253,338,258,216,'point',5,1)+rays(188,90,-40,1.16,orange)+line('M328 58V142',20,red)+dot(328,177,12,red);
 if(z==='danger')return side('unsure')+warning(291,182,.94)+G(93,278,180,336,221,284,'palm',26,.8);
 if(z==='forbidden'||z==='allowed')return side(z==='allowed'?'smile':'flat')+(z==='allowed'?checkMark(292,133,1.37)+reach(229,300,'palm',80):sign5(292,133,1.16)+reach(240,297,'palm',0,1.07));
 if(z==='heavy')return side('unsure','down')+rect(282,236,152,143,dark,11)+rect(282,180,60,22,gray)+reach(227,320,'flat',83)+arr(283,93,90,.72)+rays(175,79,-49,.81);
 if(z==='light')return side('happy5','up')+reach(238,292,'flat',86)+path('M238 233Q242 140 335 103Q380 205 238 233Z',white,7)+line('M224 252L313 143M275 191L273 157M275 191L316 185',6)+arr(204,71,-87,.61,teal);
 if(root==='leave'||root==='arrive'){
 const out=root==='leave';
 return (detail?(out?roof(95,211,.88):school9(308,222,.87)):rect(out?81:313,217,119,234,pale5)+rect(out?81:313,220,91,200,orange)+dot(out?111:283,225,7))+walk9(out?110:-7,87,.73)+arr(out?311:216,72,0,.93)+floor9(352)
 }
 if(z==='return')return walk9(-36,83,.74)+roof(298,235,.92)+line('M76 83Q165 -7 272 97',14,red)+path('M222 114L301 126L285 52Z',red,5)+floor9(345);
 if(root==='stay')return oval(183,342,139,34,ice,7)+(detail?roof(294,120,.89):pointer(301,105,.82))+full(152,15,.91);
 if(root==='advance'||root==='back'){
 const rev=root==='back';
 return detail?side()+carSmall(293,252,.99)+arr(292,102,rev?180:0,1.21):walk9(rev?65:4,41,.88)+arr(rev?71:314,188,rev?180:0,1.03)+floor9(364)
 }
 if(root==='cross')return (detail?water5(202,348,1.36)+path('M29 343V284Q200 226 371 284V343H304Q201 265 96 343Z',sand,7):rect(200,287,308,125,gray)+join5([72,135,198,261,324],x=>rect(x,288,37,109,white,1,2)))+walk9(12,9,.71)+arr(297,145,0,1.09);
 if(z==='follow')return tr(movement({...a,colors:{...a.colors,clothes:orange}},id+'b','walk'),147,88,.72)+walk9(-45,88,.72)+arr(186,110,0,.72);
 if(z==='follow.path'||z==='detour')return walk9(-64,88,.72)+(detail?line('M124 350Q374 365 265 235Q192 164 320 82',43,sand)+noseArrow(354,57,-33,.75):rect(277,301,142,123,blue)+line('M159 302Q164 118 337 184',14,red)+path('M292 212L373 205L331 137Z',red,6));
 if(z==='pass')return rect(306,193,102,296,steel,5)+walk9(4,78,.77)+arr(246,210,0,1.13);
 if(root==='drive')return P('soft',162,127,.84,true,'right')+(detail?bus9(317,93,.67):carSmall(314,92,.79))+dot(224,299,80,none,19,ink)+line('M151 285L224 312L297 285M224 312V371',15)+dot(224,312,20,gray,7)+G(239,235,311,328,294,263,'fist',-20,.82)+G(95,237,77,322,151,271,'fist',21,.88,true);
 if(root==='travel')return walk9(-17,45,.87)+case9(80,292,.88)+(detail?plane9(286,119,.72,-21):pointer(310,130,1));
 if(['fly','takeoff','land'].includes(z))return side('smile','up')+plane9(282,166,.77,z==='fly'?0:z==='land'?29:-29)+(z==='fly'?line('M225 264H277M262 292H333',8,blue):line('M202 341H379',12,dark)+arr(268,264,z==='land'?37:-37,.78));
 if(z==='brake')return side('flat')+carSmall(280,277,.9)+line('M370 197V345',14,red)+line('M195 330l-40 13M207 351l-36 17',7,dark)+arr(281,137,0,.88);
 if(z==='park')return side()+line('M201 196V346H380V196',10,dark)+carSmall(289,274,.87)+arr(293,113,90,.99,teal);
 if(z==='slow'||z==='speed')return side()+carSmall(292,275,.95)+tr(dot(0,0,79,ice,8)+join5([-65,-33,0,33,65],r=>tr(line('M0 -63V-52',7,dark),0,0,1,r))+tr(line('M0 19V-47',12,red),0,12,1,z==='speed'?62:-62)+dot(0,12,10),291,106,1)+(z==='speed'?line('M182 266H143M178 289H163',8):'');
 if(z==='overtake')return side()+carSmall(316,145,.77)+carSmall(260,287,.78).replaceAll(red,blue)+arr(227,62,0,.88);
 if(root==='carry')return side('soft','down')+(detail?rect(270,242,173,146,sand)+rect(270,204,36,73,orange,3):case9(275,288,1.16))+reach(221,detail?325:218,detail?'flat':'hold',detail?87:24);
 if(root==='fasten'||root==='unfasten'){
 const on=root==='fasten',d=on?0:33;
 return P('soft',188,125,.82,false,'down')+(detail?pipe('M86 217L163 298M280 347L313 366',dark,30,6):'')+tr(rect(-52,0,74,44,blue,6)+rect(-3,0,43,19,steel,4,4),185-d,302,1)+rect(235+d,302,76,67,dark)+rect(234+d,302,36,31,red,4)+G(96,249,64,333,118-d,308,'hold',60,.8)+G(269,249,333,333,282+d,304,'hold',-63,.8,true)+arr(150,242,on?0:180,.56)+arr(249,242,on?180:0,.56)
 }
 if(z==='stop')return P('flat',144,146,.9)+G(211,262,294,346,297,209,'palm',4,1.48,true)+rays(345,117,-32,1.04,red);
 }

 if(L==='n10'){
 const colors10={red:'#ED262C',yellow:'#ffe226',blue:'#1472ed',green:'#19af55',orange:'#ff8703',purple:'#8736bf',pink:'#ff88ba',brown:'#884a26',white:'#ffffff',black:'#101215',grey:'#92979f'};
 const sparkle=(x,y,s=1)=>tr(path('M0 -44Q4 -5 38 0Q4 6 0 44Q-5 5 -38 0Q-5 -5 0 -44Z',gold,5),x,y,s);
 const balloon10=(x,y,s=.81,c=orange)=>tr(path('M0 54Q32 84 3 121',none,6)+path('M0 41L-14 63H14Z',c,5)+oval(0,-20,62,75,c,7)+line('M-37 -24Q-35 -55 -13 -63',7,white),x,y,s);
 const gift10=(x,y,s=1,opened=false)=>tr(rect(0,12,146,113,'#8a50d1')+rect(0,12,28,111,gold,3,5)+tr(rect(0,0,163,33,gold)+path('M0 -16C-106 -60 -27 -116 0 -16C18 -107 115 -78 0 -16Z',gold,6),opened?30:0,opened?-102:-54,1,opened?23:0),x,y,s);
 const coin10=(x,y,s=1)=>tr(dot(0,0,37,gold,6)+dot(0,0,25,none,4,orange)+star(0,0,.31,orange),x,y,s);
 const glass10=(x,y,s=1,broken=false)=>tr(path('M-53 -64H53L37 66H-37Z',ice,7)+line('M-30 -44L-25 22',9,white)+(broken?line('M7 -64L-12 -23L21 -12L-19 36L6 65M-12 -23L-45 -2',7):''),x,y,s);
 const plug10=(x,y,s=1)=>tr(line('M10 -14H60M10 14H60',11)+rect(-12,0,65,70,teal,14)+rect(-53,0,22,38,dark)+line('M-68 0H-89',10),x,y,s);
 const camera10=(x,y,s=1)=>tr(rect(-5,-44,57,40,dark)+rect(0,0,168,107,red,17)+dot(4,0,44,ink,4)+dot(4,0,31,blue,6)+dot(-5,-9,9,white)+rect(57,-30,23,13,white,4,3),x,y,s);
 const key10=(x,y,s=1)=>tr(rect(0,0,193,90,gray)+join5([0,1,2,3,4,5],j=>rect(j*28-70,-19,20,19,white,3,3)+rect(j*28-70,6,20,18,white,4,3))+rect(0,27,91,13,white,2,3),x,y,s);
 const tool10=(x,y,s=1,r=32)=>tr(path('M-31 -94Q-62 -30 -14 -20V73A24 24 0 1 0 14 73V-20Q62 -30 31 -94L13 -57H-13Z',gray,7)+dot(0,89,8,white,4),x,y,s,r);
 const charge10=(x,y,s=1)=>tr(rect(84,0,24,44,dark)+rect(0,0,162,91,white)+rect(-4,0,134,69,green,2,0)+path('M6 -32L-26 7H-3L-13 37L27 -5H3L16 -32Z',gold,5),x,y,s);
 const lightning=(x,y,s=1)=>tr(path('M-13 -48H21L6 -12H31L-17 51L-4 11H-33Z',gold,5),x,y,s);
 const wire10=(x,y,s=1)=>tr(rect(0,0,125,130,white,12)+dot(0,0,50,ice,6)+dot(-19,0,8)+dot(19,0,8),x,y,s);
 const box10=(x,y,s=1,opened=false)=>tr(rect(0,10,151,111,orange)+line('M-74 -39H74',5,dark)+(opened?path('M-73 -45L-106 -81L-38 -101L0 -49L32 -101L108 -81L73 -45Z',sand,7):rect(0,-44,164,27,sand)),x,y,s);
 const target10=(x,y,s=1)=>tr(dot(0,0,78,red,7)+dot(0,0,54,white,5)+dot(0,0,28,red,5),x,y,s);
 const f10=(x,y,s=1)=>tr(line('M0 0V96',11,teal)+path('M0 77Q-54 76 -54 32Q-9 33 0 77Z',lime,6)+join5([0,1,2,3,4,5],i=>tr(oval(0,-31,23,33,pink,6),0,0,1,60*i))+dot(0,0,23,gold,5),x,y,s);
 if(z==='color')return join5(Object.values(colors10).slice(0,9),(c,i)=>dot(88+i%3*112,88+Math.floor(i/3)*112,47,c,7));
 if(Object.hasOwn(colors10,z))return tr(rect(0,0,257,257,colors10[z],37,9),200,200,1,-10);
 if(z==='round')return dot(200,200,147,ice,10);
 if(z==='square')return rect(200,200,273,273,ice,3,10);
 if(z==='triangle')return path('M200 50L364 335H36Z',ice,10);
 if(z==='rectangle')return rect(200,200,338,189,ice,3,10);
 if(z==='beautiful')return side('smile')+f10(293,218,1.07)+sparkle(235,95,.78)+sparkle(331,97,.61);
 if(z==='funny')return P('laugh',171,165,1,false,'',-11)+rays(293,184,2,1.66,orange)+G(96,287,69,330,173,309,'flat',64,.97,true);
 if(z==='favorite')return side('happy5')+ball5(294,201,1.12)+heart5(292,71,.94)+reach(229,285,'hold');
 if(z==='new'||z==='old')return side('soft')+top5(280,227,.94,z==='new'?blue:'#b5a592')+(z==='new'?sparkle(234,98,.86)+sparkle(332,73,.77):tr(rect(0,0,49,43,sand,2,5)+line('M-16 -27V-16M5 -27V-16M-15 16V28M5 16V28',4),287,259,1,-12)+line('M263 154l4 19 17 -8 6 15M257 302l10 -15 12 24',6));
 if(z==='broken')return side('unsure')+glass10(293,209,1.31,true)+rays(329,105,-38,.98,red);
 if(z==='fun')return P('laugh',133,157,.87,true,'right',-10)+balloon10(290,128,.94,red)+G(185,262,266,325,293,239,'hold',20,.91,true)+rays(81,65,-126,.9,orange);
 if(z==='boring')return side('flat','down')+G(86,270,56,322,128,208,'fist',26,.88)+hourglass(300,159,.77)+progress(1,4,296,307,.66);
 if(z==='pleasant'||z==='unpleasant')return P(z==='pleasant'?'rest5':'unsure',141,161,.92,true,'right',-6)+(z==='pleasant'?heart5(295,189,1.07)+line('M238 66L252 110M287 44V103M337 68L322 111',9,orange):path('M286 97L305 150L366 131L332 194L366 240L312 231L284 295L266 236L202 252L232 195L209 153L257 163Z',red,7)+reach(221,277,'palm',13));
 if(z==='disappointed')return side('unsure','down')+star(303,212,1.4,gray)+redCross(303,218,1.24)+drop(178,195,.37);
 if(z==='interesting')return side('open')+book5(286,280,.95)+star(294,122,1.05)+rays(198,129,-31,1.04,orange);
 if(z==='click')return side('soft','down')+line('M263 234Q192 86 351 82',8)+rect(284,273,114,173,gray,56)+line('M230 256H339M284 188V254',6)+reach(197,282,'point',43,1)+rays(246,179,-77,1.06,red);
 if(root==='phone')return detail?side('smile')+phone5(297,187,1.45)+silhouette(296,173,.46,blue)+reach(246,269,'hold'):P('open',210,151,.98,false,'',7)+phone5(111,189,.89,-14)+G(111,283,57,334,96,226,'hold',0,1)+rays(296,206,3,1.23,teal);
 if(z==='film')return side('soft')+tr(rect(0,0,119,101,dark)+path('M58 -22L101 -48V48L58 23Z',gray,6)+dot(-30,0,15,'#ff2824',5)+dot(-30,-63,28,gray,6)+dot(28,-63,28,gray,6),265,177,.98)+reach(243,239,'hold');
 if(root==='photo')return detail?side()+phone5(284,188,1.23)+dot(267,132,9,dark,4)+sparkle(334,81,.93)+reach(245,258,'hold'):P('soft',171,158,.97)+camera10(219,183,1.17)+sparkle(315,77,.95)+G(100,281,63,325,121,215,'hold',0,.95)+G(270,269,324,328,305,214,'hold',0,.95,true);
 if(root==='type')return side('soft','down')+(detail?phone5(287,236,1.49)+key10(286,271,.51):screen(303,125,.84)+key10(277,313,1.02))+reach(221,detail?299:272,'point',detail?60:107,.83)+rays(233,228,-25,.86,orange);
 if(z==='print')return side('soft','down')+rect(297,126,111,141,white)+rect(293,230,176,118,gray,16)+dot(352,202,9,teal,4)+rect(292,276,127,49,dark)+rect(292,315,103,94,white)+line('M258 288H327M258 305H309',5)+reach(214,246,'point',35,.72)+arr(190,313,90,.66);
 if(z==='connect'||z==='disconnect'){
 let on=z==='connect';
 return side('soft','down')+wire10(336,254,.79)+plug10(on?267:229,253,.84)+reach(on?219:187,274,'hold',18,.82)+arr(276,116,on?0:180,1.03)
 }
 if(root==='charge')return side('smile')+(detail?charge10(292,182,1.02)+line('M292 232V331H196',10):phone5(300,159,1.36)+lightning(300,152,.99)+line('M300 262V331H195',10))+reach(249,300,'hold');
 if(['try','succeed','fail'].includes(root)){
 const good=root==='succeed',bad=root==='fail';
 const result=good?checkMark(292,79,.95):bad?redCross(292,76,.82):circleArrow(294,77,.63);
 return side(good?'happy5':bad?'unsure':'soft')+result+(detail?puzzle5(295,248,.86,bad?4:2)+(good?'':reach(207,307,'hold')):target10(294,246,1.01)+noseArrow(good?299:bad?345:214,good?245:bad?339:273,good?-20:bad?14:-26,.87,blue)+reach(good?183:bad?227:139,good?291:bad?315:309,'hold',35,.8))
 }
 if(root==='buy')return side('happy5')+bank(256,291,.83)+(detail?tr(oval(0,0,71,35,sand,6)+line('M-33 -28L-19 -9M-2 -35L13 -12M27 -26L41 -7',7,'#ae6327'),299,135,1,-19):gift10(298,163,.77))+arr(223,179,180,.63)+reach(211,308,'hold');
 if(root==='pay')return pair()+arr(202,81,0,.84)+(detail?rect(206,253,129,79,blue)+line('M147 237H265',15)+rect(169,267,21,15,gold,4,4):bank(203,253,.87))+G(68,279,120,341,164,293,'hold',45,.84)+G(337,279,270,346,245,303,'palm',-54,.76,true);
 if(z==='cost')return side('soft')+tr(line('M0 -46Q-56 -122 17 -126Q77 -123 0 -46',6)+path('M-64 93V-37L0 -89L64 -37V93Z',sand,7)+dot(0,-54,9,white,5)+coin10(0,26,1.02),287,211,1.08,24);
 if(z==='spend')return side('soft')+rect(271,275,175,115,'#a0653f',17)+rect(329,270,81,42,sand)+dot(310,271,7)+coin10(295,132,.87)+arr(237,122,-90,.87)+reach(205,305,'hold');
 if(z==='save')return side('smile')+rect(290,276,148,150,ice,25)+rect(290,203,160,26,dark)+join5([0,1,2],j=>coin10(253+35*j,312-j*9,.63))+coin10(283,113,.77)+arr(338,122,90,.65)+G(176,240,218,159,251,109,'hold',71,.8);
 if(z==='wrap'||z==='unwrap')return side('soft','down')+gift10(285,278,.85,z==='unwrap')+arr(264,75,z==='wrap'?90:-90,.75)+reach(222,z==='wrap'?225:181,'hold');
 if(root==='repair')return side('soft','down')+(detail?carSmall(282,303,1.02):rect(275,303,155,105,blue)+dot(321,308,18,ice,4)+line('M216 282H269M216 307H256',6))+tool10(270,183,1.06,32)+reach(233,244,'hold');
 if(z==='break')return side('unsure','down')+glass10(298,289,1.02,true)+burst(260,238,.54)+arr(298,127,90,.91)+reach(238,187,'hold',61,.76);
 if(root==='hide')return detail?P('soft',191,173,1.08,true,'right')+rect(107,199,178,339,teal)+G(225,263,272,334,212,273,'hold',-36,.91):side('soft','down')+ball5(297,202,.77)+box10(286,297,1.04)+arr(291,100,90,.66)+reach(231,213,'hold');
 if(z==='discover')return side('open')+box10(276,301,.93,true)+star(270,138,.99)+rays(195,77,-34,.85,orange)+sparkle(335,89,.65);
 if(root==='use')return side('soft','down')+(detail?rect(285,231,161,208,dark,20)+rect(285,223,139,168,pale,13,4)+dot(285,321,6,white)+join5([0,1,2,3],i=>rect(258+(i%2)*55,181+Math.floor(i/2)*52,36,36,[red,gold,teal,blue][i],7,4))+reach(207,281,'point',46,.96):tool10(280,181,1.34,28)+reach(228,277,'hold')+circleArrow(316,82,.49));
 if(z==='work')return side('soft','down')+screen(294,192,.99)+line('M242 164H330M242 192H292M242 221H320',6)+key10(277,326,.85)+reach(212,285,'flat',106,.81)+line('M39 367H379',10,dark);
 }

 // Symboles et gestes transversaux
 const many=(n,f)=>Array.from({length:n},(_,i)=>f(i)).join('');
 const cue=(x=305,y=112,s=1,ok=true)=>ok?checkMark(x,y,s):redCross(x,y,s);
 const talk11=(x,y,s=1,v=talkdots(),c=white)=>tr(path('M-80 -9C-81 -84 81 -84 81 -9Q81 49 0 48L-61 76L-48 39Q-80 24 -80 -9Z',c,7)+v,x,y,s);
 const board11=(x,y,s=1)=>tr(rect(0,0,175,125,dark,11)+many(6,i=>rect(i%3*52-52,Math.floor(i/3)*50-24,45,43,[gold,white,teal,ice,white,sand][i],6,3))+star(-52,-24,.36)+heart5(0,-26,.28)+dot(52,-24,12,white,4)+rect(-52,25,24,23,blue,3,3)+dot(0,25,11,red,4)+line('M42 24H62M52 14V34',6),x,y,s);
 const card11=(x,y,s=1,c=blue,shape=0)=>tr(rect(0,0,107,109,white,11)+[dot(0,0,33,c,6),rect(0,0,62,62,c,4,6),star(0,0,.8,c),path('M0 -38L36 28H-36Z',c,6)][shape],x,y,s);
 const txt11=(x,y,s=1,n=3)=>tr(rect(0,0,147,176,white)+many(n,i=>line('M-48 '+(-42+i*38)+'h'+(i===n-1?63:95),8,dark)),x,y,s);
 const lines11=(x,y,s=1,r=0,c=red)=>tr(line('M-19 -14L-46 -43M0 -25V-67M19 -14L46 -43',10,c),x,y,s,r);
 const pin11=(x,y,s=1)=>tr(path('M-30 -15Q-62 -29 -48 -56Q-40 -84 0 -62Q40 -84 48 -56Q62 -29 30 -15L58 49H-58Z',orange,7)+dot(0,0,17,gold,4),x,y,s);
 const detail11=(art,x=288,y=207,s=1,r=0)=>tr(art,x,y,s,r);
 const duo11=(e='soft',f='soft',x=100,y=192)=>P(e,x,y,.65,true,'right',0,361)+person2(306,y,.65,f,361);
 const choice11=(v,w,s=1)=>tr(v+w,270,195,s);
 const table11=()=>line('M25 365H376',10,dark);
 const ring11=(x=290,y=100,s=.91,c=red)=>dot(x,y,56*s,none,10*s,c);
 const empty11=(x=296,y=222,s=1)=>rect(x,y,111*s,111*s,white,7);
 const box11=(x,y,s=1,c=sand)=>tr(rect(0,7,137,107,c,5)+rect(0,-25,36,43,orange,1,4)+line('M-44 34H-8',6,dark),x,y,s);
 const point11=(x=221,y=258,r=51)=>reach(x,y,'point',r,.94);
 const alert11=(x=303,y=130,s=1)=>tr(line('M0 -50V19',22,red)+dot(0,53,13,red),x,y,s);
 const sound11=(x,y,s=1)=>tr(join5([0,1,2],i=>tr(line('M0 -35Q32 0 0 35',9,blue),i*29,0,1+i*.45)),x,y,s);
 const wheel11=(v,act=true)=>seatedMobility(-15,75,.76,act)+v;
 const duoHands=()=>G(60,267,117,331,178,300,'hold',50,.74)+G(333,263,274,341,229,299,'hold',-57,.81,true);
 const upright11=(r=false,x=155)=>full(x,12,.97,{turn:r});

 const glass12=(x,y,s=1,r=0,c=waterBlue)=>tr(path('M-58 -78H58L43 74H-43Z',pale,7)+path('M-44 -21H44L36 65H-36Z',c,3)+line('M-37 -51L-33 10',6,white),x,y,s,r);
 const ice12=(x,y,s=1)=>tr(many(6,i=>tr(line('M0 0V-65M-16 -52L0 -34L16 -52',8,blue),0,0,1,60*i)),x,y,s);
 const spoon12=(x,y,s=1,r=0)=>tr(pipe('M0 -26V68',steel,13,4)+oval(0,-48,23,34,steel,6),x,y,s,r);
 const cube12=(x,y,s=1,c=white)=>tr(path('M-45 -27L-16 -52H53V18L23 45H-45Z',c,7)+path('M23 45V-27L53 -52V18Z',shade(c,.82),5)+line('M-45 -27H23',6),x,y,s);
 const temp12=(x,y,s=1,t=2)=>tr(rect(0,-10,34,136,white,16)+dot(0,54,24,white,6)+line('M0 51V'+(29-t*30),13,t===1?blue:t===2?orange:red)+dot(0,54,13,t===1?blue:t===2?orange:red)+line('M25 -49H40M25 -16H40M25 15H40',6),x,y,s,12);
 const towel12=(x,y,s=1,c=teal)=>tr(rect(0,0,116,91,c,12)+line('M-37 31H37',6,white),x,y,s);
 const jet12=(x=301,y=128,s=.81)=>tr(path('M-62 -9H-34Q-8 -9 -8 15V25H28V8Q28 -41 -28 -41H-62Z',steel,7)+line('M-28 -41V-63M-54 -63H-3',10,dark)+drop(10,71,.65),x,y,s);

 if(L==='n11'){
 const badge11=(x,y,s=1)=>tr(rect(0,0,248,154,white,14)+rect(0,-86,49,41,steel)+silhouette(-64,1,.53,blue)+line('M-3 -20H91M-3 16H58',10,dark),x,y,s);
 const phrase=(x,y,s=1)=>tr(rect(0,0,311,178,white,15)+join5([0,1,2],i=>line('M-124 '+(-52+52*i)+'h'+(i===2?114:249),10,dark)),x,y,s);
 if(z==='question'||z==='answer')return talk11(198,185,1.97,z==='question'?q(0,-10,.55):cue(0,-8,.63));
 if(z==='choice')return dot(200,304,32,teal,7)+arr(122,213,-130,1.08)+arr(278,213,-50,1.08)+card11(73,82,1,blue)+card11(327,82,1,gold,1);
 if(z==='error'||z==='true')return txt11(165,202,1.61)+dot(271,269,86,white,7)+cue(272,269,1.21,z==='true');
 if(z==='problem'||z==='solution')return puzzle5(150,240,1.24)+(z==='problem'?q(299,100,1.18,red):bulb(291,130,1.07));
 if(z==='important')return star(200,202,3.67,gold)+alert11(200,201,1.15);
 if(z==='possible'||z==='impossible')return arch(z==='possible');
 function arch(t){return rect(189,204,194,275,ice,10)+rect(188,205,145,235,t?white:gray,6)+(t?arr(184,201,0,1.35,teal):line('M120 144H258M120 204H258M120 266H258',18,dark))+cue(303,88,.94,t)}
 if(['word','line','dot'].includes(z))return phrase(198,222,1.06)+(z==='word'?rect(110,166,112,44,gold,9,5)+line('M72 166H149',9)+arr(111,82,90,.68):z==='line'?line('M67 222H330',20,red):dot(221,277,14,red,4)+noseArrow(242,282,194,1,red));
 if(z==='page')return book5(194,215,1.62)+path('M200 121Q275 89 354 112V316Q270 291 200 333Z',sand,7)+arr(286,171,90,.8);
 if(z==='example')return card11(198,88,1.09,blue,3)+arr(199,195,90,.53)+join5([-1,0,1],i=>card11(201+i*118,304,.92,blue,3));
 if(z==='name')return badge11(198,224,1.31)+arr(266,68,90,.78);
 if(z==='i')return P('smile')+G(96,276,78,343,150,313,'point',61,1.07,true);
 if(z==='you'||z==='him')return pair()+(z==='you'?G(49,277,122,325,179,253,'point',66,.91,true)+arr(299,77,90,.66):silhouette(201,76,.67,teal)+noseArrow(159,161,-49,.8));
 if(z==='we'||z==='them'||z==='your')return sibling(75,207,.56,'adult','neutral','smile',350,'crop',blue)+sibling(311,204,.57,'child','neutral','smile',350,'bob',orange)+P('smile',195,204,.64,false,'',0,350)+(z==='we'?oval(197,232,186,146,none,8,teal):z==='them'?line('M69 54H313',7)+join5([69,193,313],x=>arr(x,91,90,.58)):star(196,302,.98)+arr(206,64,90,.82));
 if(z==='my'||z==='his')return (z==='my'?side('smile'):duo11())+ball5(z==='my'?285:206,281,.94)+(z==='my'?arr(265,168,153,1.02):arr(225,165,25,.72));
 if(z==='hi')return P('happy5',143,158,.94)+G(210,266,290,348,302,200,'palm',20,1.13,true)+line('M251 89Q270 53 315 52M243 56Q264 28 307 23',8,teal);
 if(z==='welcome')return bothhands('smile')+heart5(197,303,.62);
 if(z==='well')return P('happy5',147,143,.89)+G(79,266,92,337,207,276,'flat',42,.93)+G(214,257,296,330,244,276,'flat',-32,.93,true)+lines11(251,187,.8,35,orange)+star(309,71,.84);
 if(z==='sorry')return P('unsure',199,155,.99,false,'down',12)+G(92,270,122,356,194,294,'flat',39,1.08,true);
 if(z==='ok'||z==='refusal')return duo11('soft',z==='ok'?'happy5':'flat')+talk11(199,80,1.03,cue(0,-10,.64,z==='ok'));
 if(z==='wish')return side('soft','up')+heart5(292,131,1.21)+reach(228,283,'palm',49,.91);
 if(z==='idea')return side('happy5','up')+bulb(299,162,.98)+G(163,245,233,331,250,269,'point',5,.93);
 if(z==='voice')return side('open')+sound11(224,178,1.36);
 if(z==='secret')return duo11('hush')+G(58,280,123,309,144,247,'point',11,.82)+rect(207,88,78,66,gold)+line('M186 55V35Q206 3 228 35V55',9)+dot(207,88,9);
 if(z==='gesture')return bothhands('soft')+rays(41,142,-133,.97,blue)+rays(354,132,-32,1.06,blue);
 if(z==='opinion')return side()+talk11(288,125,1.04,star(0,-9,.85))+G(83,263,102,314,149,276,'point',58,.9);
 if(z==='turn')return duo11()+circleArrow(199,89,.81)+arr(199,267,0,.65);
 if(z==='friend'||z==='partner')return duo11('smile','smile')+(z==='friend'?book5(198,287,.78):duoHands()+puzzle5(198,82,.68));
 if(z==='leader')return P('smile',164,146,.93)+badge11(289,292,.69)+star(314,143,.83);
 if(root==='help'){
 if(detail==='wheelchair')return tr(movement({...a,colors:{...a.colors,clothes:orange}},id,'walk'),-47,29,.88)+seatedMobility(134,97,.69)+heart5(277,57,.66);
 return duo11('smile','soft')+(detail?box11(199,263,.94):heart5(198,78,.72))+duoHands()+(detail?'':arr(198,221,0,.64,teal))
 }
 if(['accept','refuse','suggest','invite'].includes(root)){
 const yes=root==='accept',no=root==='refuse';
 return duo11(no?'flat':'smile')+(detail?ball5(205,266,.76):root==='invite'?rect(199,272,103,71,sand)+heart5(201,272,.49):root==='suggest'?star(200,253,.74):'')+(yes||no?cue(203,72,.82,yes):q(194,79,.78,blue))+G(62,263,113,343,154,297,no?'palm':'flat',no?7:62,.85,true)+G(331,266,276,342,245,293,'flat',-55,.77)
 }
 if(root==='say'||root==='talk'||z==='sign.hand'){
 if(detail==='sign'||detail==='hand')return P('soft',180,140,.86)+G(104,263,96,334,180,302,'flat',69,.9,true)+G(248,254,301,322,272,226,'palm',4,.94,true)+(root==='talk'?talk11(316,84,.74):rays(324,184,-13,1,teal));
 if(detail)return side('soft','down')+board11(276,267,1.12)+point11(206,316,33)+(root==='say'?sound11(274,121,.98):talk11(289,112,.83));
 return root==='say'?side('open')+talk11(299,139,1.09):duo11('open')+talk11(141,79,.75)+mirror5(talk11(119,72,.72,talkdots(),ice))
 }
 if(z==='chat'||z==='interrupt')return duo11('open','open')+talk11(194,74,.94)+(z==='interrupt'?G(323,266,249,346,203,222,'palm',-9,.95,true)+lines11(202,129,.66):arr(190,239,0,.55,blue)+arr(200,306,180,.55,teal));
 if(root==='tell')return side('open')+(detail?book5(271,291,1.02):reach(229,312,'palm',54))+talk11(291,128,1.08)+rays(204,191,15,.65,teal);
 if(z==='whisper')return P('open',103,170,.72,true,'right')+person2(278,175,.77,'soft',366)+G(60,269,125,310,175,230,'flat',-12,.86,true)+line('M178 182L187 181M196 181L207 178',5,teal);
 if(z==='shout')return P('open',123,154,.94,true,'right')+sound11(254,194,1.47)+lines11(264,80,.69,45);
 if(z==='sign'||z==='copy'||z==='copy.shape'||z==='answerverb'||z==='correct'||z==='check'||z==='study'){
 const sheet=detail?card11(291,280,1.28,blue,3):txt11(294,268,.99,z==='sign'?2:3);
 return side('soft','down')+(z==='study'?book5(249,298,1.1):sheet)+(root==='copy'?(detail?card11(290,86,.96,blue,3):txt11(290,96,.8,3)):z==='study'?bulb(292,127,.88):z==='answerverb'?rect(266,313,47,47,white,3)+cue(265,310,.42):z==='check'?cue():z==='correct'?redCross(288,226,.45)+cue(315,314,.53):line('M244 328q41 -82 20 -4q65 -61 25 -2l42 -5',6,blue))+(z==='check'||z==='study'?point11(209,326,35):pencil5(211,254,.75,-32)+reach(203,249,'hold'))
 }
 if(root==='point')return side('soft','down')+(detail?board11(292,221,1):star(314,186,1.21))+point11(223,259,54);
 if(z==='decide'||z==='find')return side('soft')+card11(300,142,.97,gold,2)+card11(307,295,.94,blue,0)+point11(208,238,38)+(z==='decide'?cue(342,58,.62):ring11(300,140,.99));
 if(z==='agree'||z==='deny')return side(z==='agree'?'smile':'flat')+talk11(295,133,1.06,cue(0,-10,.67,z==='agree'))+reach(242,294,'palm',z==='agree'?74:0);
 if(z==='wait')return side('rest5')+hourglass(291,214,1);
 if(z==='participate')return duo11('happy5','smile')+G(158,271,183,330,191,170,'palm',6,.95,true)+rays(221,73,-43,1.1,orange);
 if(z==='imitate')return duo11()+G(59,260,85,322,49,183,'palm',-18,.67)+G(347,260,327,322,353,183,'palm',18,.67,true)+arr(204,84,0,.72,blue);
 if(root==='match')return side('soft','down')+card11(303,108,1.03,blue,detail?0:3)+card11(303,297,1.03,detail?blue:orange,detail?1:3)+line('M303 172V232',10,teal)+point11(204,267,51);
 if(z==='read')return side('open')+talk11(291,118,1.02)+join5([0,1,2],i=>rect(216+i*64,276,52,58,[red,blue,gold][i]))+point11(176,329,39);
 }

 if(L==='n12'){
 const icecream=(x,y,s=1)=>tr(path('M-51 5L0 116L51 5Z',sand,7)+dot(0,-28,54,pink,7),x,y,s);
 const food=(x,y,s=1)=>dish(x,y,s)+fruit(x-18*s,y-42*s,.77*s)+breadAt(x+38*s,y-35*s,.53*s,12);
 const fire12=(x,y,s=1)=>tr(path('M-51 24Q-53 -11 -24 -38L-21 -9Q19 -29 1 -78Q73 -3 45 37Q7 92 -40 47Z',orange,7)+path('M-21 37Q-10 3 12 -12Q40 29 17 47Q-9 61 -21 37Z',gold,4),x,y,s);
 if(['half','whole','quarter','portion'].includes(z)){
 const cut=z==='half'?'M200 64A136 136 0 0 1 200 336Z':z==='quarter'?'M200 64A136 136 0 0 1 336 200H200Z':z==='portion'?'M200 200L300 88A154 154 0 0 1 350 187Z':'';
 return dot(200,200,136,z==='whole'?teal:white,9)+(cut?path(cut,z==='portion'?orange:teal,7):'')+(z==='quarter'?line('M64 200H200V336',6):z==='portion'?arr(286,48,107,.62):'')
 }
 if(z==='piece')return path('M34 121H204L182 164L217 194L164 241L199 299H34Z',sand,8)+path('M288 121H363V299H284L249 241L302 194L267 164Z',orange,8)+arr(313,59,90,.7);
 if(z==='slice')return breadAt(171,191,1.87)+breadAt(219,232,1.7)+arr(328,75,117,.79);
 if(z==='drop')return drop(201,186,2.92);
 if(['few','several','none'].includes(z))return rect(200,199,317,219,white,28)+many(z==='few'?2:z==='several'?6:0,i=>chip(104+i%3*95,245-Math.floor(i/3)*95,.83,blue))+(z==='none'?redCross(201,201,1.47):'');
 if(z==='almost')return progress(4,5,200,229,1.04)+arr(340,104,90,.77);
 if(z==='equal')return chip(77,199,1.1,blue)+chip(325,199,1.1,blue)+line('M153 179H247M153 220H247',16);
 if(z==='solid')return cube12(189,201,2.48,ice);
 if(z==='liquid')return glass12(139,135,1.17,115)+drop(255,204,.84)+oval(253,298,109,38,waterBlue,7)+oval(253,296,49,13,none,6,white);
 if(z==='meal')return food(186,263,1.42)+spoon12(336,207,1.37,6);
 if(z==='drink')return glass12(192,222,1.83)+line('M203 193L260 57L323 57',15,red);
 if(z==='yummy'||z==='bad')return side(z==='yummy'?'tasty':'dislike','down')+food(288,285,.94)+cue(297,113,1.02,z==='yummy');
 if(z==='sweet')return side('tasty')+cube12(322,262,.84)+cube12(241,262,.84)+cube12(281,180,.84)+lines11(289,98,.69,0,gold);
 if(z==='salty')return side()+tr(rect(0,9,95,122,white,18)+rect(0,-54,97,32,gray)+line('M-27 -54H-23M-2 -54H2M23 -54H27',8),291,210,.97,157)+join5([269,303,331],(x,i)=>dot(x,307+i%2*23,5));
 if(z==='sour')return side('dislike')+tr(oval(0,0,83,60,gold,7)+dot(23,15,58,pale5,6)+many(6,i=>tr(line('M0 -40V-8',8,gold),23,15,1,i*60)),289,223,.93,-23)+rays(201,131,-9,.71);
 if(z==='bitter')return side('dislike')+tr(rect(0,0,127,174,'#613925')+many(6,i=>rect(i%2*53-27,Math.floor(i/2)*53-52,46,46,'#8c5634',6,5)),289,224,.97,22)+line('M241 81l16 12 14 -17 17 13 12 -19',6);
 if(z==='spicy')return side('open')+drop(201,116,.5)+fire12(279,162,.89)+path('M227 261Q309 281 346 223Q332 344 228 309Q205 289 227 261Z',red,7)+line('M226 277L207 244',10,green);
 if(z==='warm')return side()+bowlAt(275,291,1)+temp12(303,124,1,2);
 if(z==='crisp')return side('bite')+rect(251,208,96,63,orange,11)+rect(328,228,42,68,orange)+lines11(294,156,.82)+reach(297,262,'hold',25);
 if(z==='soft')return side('soft','down')+path('M185 315Q174 193 224 224Q287 255 319 221Q373 203 365 315Q265 343 185 315Z',pale5,7)+arr(269,155,90,.83)+G(176,241,213,145,236,186,'point',151,.91,true);
 if(z==='full')return P('happy5',167,126,.86)+G(102,246,81,336,166,328,'flat',80,1,true)+progress(3,3,295,287,.76)+cue(303,166,.81);
 if(z==='disgust')return P('dislike',172,168,1.02,false,'',-15)+G(99,271,92,348,163,232,'flat',40,.97,true)+G(255,273,307,319,320,203,'palm',28,.88,true)+rays(286,98,-42,.91,green);
 if(root==='like'||root==='love'||root==='hate')return side(root==='hate'?'dislike':'happy5')+(detail?(detail==='apple'?fruit(296,265,1.19):detail==='game'?ball5(290,268,.98):sound11(263,269,1.01))+heart5(289,107,.87):heart5(294,173,1.28)+G(70,260,81,318,138,283,'flat',51,.99,true))+(root==='hate'?redCross(293,detail?105:180,1.12):root==='love'?heart5(252,72,.52)+heart5(335,294,.57):'');
 if(root==='ask')return side('open')+talk11(272,104,.91)+(detail?book5(279,268,.91)+fruit(323,263,.53):food(291,288,.94))+point11(197,303,56);
 if(root==='prepare')return side('soft','down')+table11()+(detail?dish(263,317,.87)+spoon12(355,282,.78):bowlAt(282,294,1)+fruit(317,201,.87)+breadAt(226,182,.61))+reach(209,292,'hold');
 if(root==='cook'||root==='heat'||root==='cool'){
 const hot=root==='heat',cool=root==='cool';
 return side('soft','down')+(detail==='cup'?glass12(275,229,.86):detail==='pan'?pipe('M157 245L261 274',dark,13,4)+bowlAt(302,258,.82):bowlAt(279,236,1.05))+(hot?fire12(273,330,.63):cool?ice12(298,94,.83):steamAt(289,160,1.01)+rect(273,318,179,47,gray)+dot(310,318,10,red,4))+reach(196,253,'hold')
 }
 if(root==='add'||root==='dip'||z==='stir')return side('soft','down')+(z==='stir'?circleArrow(305,114,.74):arr(330,116,90,.73))+(root==='add'?(detail?drop(269,197,.82):cube12(268,192,.69)):detail?breadAt(260,247,.8,-15):spoon12(246,242,1.03,-23))+reach(222,202,'hold',20)+bowlAt(282,318,.97);
 if(root==='bite'||z==='suck'||z==='sip')return side(root==='bite'?'bite':'thirsty')+(root==='bite'?(detail?fruit(231,193,.89):breadAt(230,206,.77,18))+lines11(221,123,.68,32):z==='suck'?line('M195 193L260 269',10,dark)+chip(206,196,.56):glass12(285,277,1.01)+line('M177 189H233L267 269',9,red))+reach(246,262,'hold',10);
 if(root==='spill')return side('unsure','down')+(detail?glass12(269,173,.9,115):tr(bowlAt(0,0,.84),270,181,100/100,70))+drop(329,265,.49)+oval(282,333,94,22,waterBlue,6)+reach(219,194,'hold')+lines11(339,113,.56,20);
 if(root==='scoop')return P('soft',141,153,.87,true,'down',22)+G(187,256,242,273,280,322,'hold',127,.82)+arr(322,183,-90,.94)+(detail?ball5(302,325,.69):cube12(308,326,.77,gold))+table11();
 if(root==='save')return side('smile')+box11(284,306,1.13)+(detail?fruit(273,203,.95):star(275,190,.98))+arr(274,77,90,.64)+reach(201,268,'hold');
 if(root==='freeze'||root==='melt')return side()+(root==='freeze'?ice12(294,97,1)+arr(291,190,90,.53)+cube12(289,295,1.02,ice):oval(292,343,83,15,detail?waterBlue:pink,5)+(detail?cube12(286,248,1.09,ice):icecream(271,218,.87))+drop(336,302,.51,detail?waterBlue:pink)+sun(314,84,.83));
 if(z==='toast')return side()+breadAt(293,203,1.07,8)+line('M263 158L261 226M286 162L284 225M310 168L308 230',8,'#844229')+fire12(290,323,.62)+reach(228,236,'hold');
 if(root==='wash')return side('soft','down')+jet12(290,116,1)+(detail==='fruit'?fruit(282,276,1.23):detail?dot(284,283,78,white,7)+dot(284,283,54,pale,5):towel12(279,287,1.16))+wash5(319,236,.94)+reach(218,282,'hold');
 if(z==='clear')return side('soft','down')+table11()+dish(284,333,.92)+dish(284,303,.92)+dish(282,200,.88)+arr(303,95,-90,.83)+reach(215,218,'hold');
 if(z==='cut'||z==='spread')return side('soft','down')+table11()+(z==='cut'?breadAt(274,286,.91)+tr(path('M-56 0L67 0L51 29H-56Z',steel,6)+rect(-75,11,63,26,dark),254,221,.96,36)+arr(330,159,90,.67):oval(266,312,112,38,sand,5)+pipe('M166 244H363',orange,16,5)+rect(269,245,119,60,sand)+arr(292,131,0,.84))+reach(183,z==='cut'?184:246,'hold');
 }

 if(L==='n13'){
 const digits=['zero','one','two','three','four','five','six','seven','eight','nine','ten'];
 const d=digits.indexOf(root),day=['mon','tue','wed','thu','fri','sat','sun'].indexOf(root),month=['jan','feb','mar','apr','may','jun','jul','aug','sep','oct','nov','dec'].indexOf(root);
 const paths=['M0 -94C-89 -94 -89 94 0 94S89 -94 0 -94Z','M-44 -52L4 -94V94M-51 94H57','','M-58 -69Q-16 -114 34 -85Q98 -35 -4 -5Q87 -5 54 66Q13 119 -58 73','M37 96V-94L-71 39H68','M54 -90H-45L-53 -4C96 -83 94 149 -59 80','M40 -91Q-77 -58 -54 52C-38 128 87 97 54 18Q32 -34 -50 6','M-61 -92H61L-21 94','M0 0C-99 -21 -59 -94 0 -94C72 -94 81 -25 0 0C-92 20 -70 95 0 95C74 95 94 18 0 0','M-37 95Q83 54 54 -57C27 -132 -95 -81 -50 -7Q-20 33 53 -9'];
 const numeral=(i,x=200,y=200,s=1.3)=>i===10?line('M30 121L97 71V329M44 329H149',25)+tr(line(paths[0],21),273,y,1.32):tr(line(paths[i],22),x,y,s);
 if(d>=0){
 if(detail)return numeral(d);
 let count=d<=5?d:5;
 return rect(200,205,361,221,white,21)+many(d,i=>dot(200+(i%5-((i>=5?d-5:count)-1)/2)*67,d<=5?205:i<5?159:252,d<=3?28:25,blue,6))
 }
 const grid=(days=true,at=0,w=false)=>rect(200,213,355,days?213:275,white,16)+rect(200,days?127:95,354,62,red,13)+line(days?'M94 73V120M299 73V120':'M94 44V88M299 44V88',14)+many(days?7:12,i=>{
 let x=days?56+i*48:80+i%4*80,y=days?230:170+Math.floor(i/4)*64,t=i===at||(w&&i===at+1);
 return rect(x,y,days?39:66,days?84:51,t?teal:white,5,5)+(t?dot(x,y,10,white,3):'')
 });
 if(day>=0||root==='weekend')return grid(true,day>=0?day:detail?4:5,day<0);
 if(month>=0)return grid(false,month);
 if(z==='date')return cal(200,206,1.89,many(12,i=>rect(-45+30*(i%4),-6+29*Math.floor(i/4),21,20,i===6?gold:white,3,3))+dot(15,23,20,none,5,red));
 if(z==='next'||z==='previous')return cal(203,209,1.15,star(0,18,.79))+arr(z==='next'?327:73,209,z==='next'?0:180,.74);
 const event13=(x=293,y=159,s=1)=>cal(x,y,s,star(0,21,.74));
 const candle13=(x,y,s=1)=>tr(rect(0,0,17,64,teal,3,4)+path('M0 -36Q-23 -40 0 -75Q24 -40 0 -36Z',gold,4),x,y,s);
 const cake13=(x,y,s=1)=>tr(dish(0,59,1)+join5([-46,0,46],i=>candle13(i,-50,.86))+rect(0,15,167,86,sand,12)+rect(0,-17,166,31,pink,10)+line('M-76 25H76',6,'#8a432b'),x,y,s);
 const bunting=(x,y,s=1)=>tr(line('M-161 0Q0 63 161 0',7)+many(5,i=>tr(path('M-30 0H29L0 61Z',[red,blue,green,gold,orange][i],6),(i-2)*60,32-6*(i-2)**2,1,14*(2-i))),x,y,s);
 const balloon=(x,y,s=1,c=red)=>tr(line('M0 40Q31 83 0 124',6)+path('M0 37L-13 59H13Z',c,5)+oval(0,-11,63,73,c,7)+line('M-38 -25Q-35 -45 -13 -54',7,white),x,y,s);
 const emptyThought=(x=273,y=98,s=1)=>tr(dot(-93,114,9,white,6)+dot(-67,78,15,white,6)+oval(0,-4,112,69,white,7),x,y,s);
 const task=(x,y,s=1)=>txt11(x,y,s,2)+cue(x,y+42*s,.49*s);
 const mark13=(i,x=298,y=281,s=.79)=>i===0?cue(x,y,s):i===1?redCross(x,y,s):arr(x,y,0,s);
 if(z==='early'||z==='late')return side(z==='late'?'unsure':'smile')+dial(299,157,.87,z==='late'?120:60)+arr(297,277,z==='early'?180:0,1.04,z==='early'?teal:red);
 if(z==='free')return side('happy5')+cal(288,147,1.11,'')+cue(288,285,.91);
 if(z==='busy'||z==='present')return P('soft',90,172,.61,false,'',0,333)+sibling(315,173,.59,'adult','neutral','soft',333,'crop',teal)+(z==='busy'?silhouette(201,218,.68,steel)+redCross(201,213,.8):sibling(202,174,.62,'child','neutral','soft',333,'short',gold)+cue(202,78,.69));
 if(z==='guest')return side('smile')+roof(301,174,.81)+arr(255,292,0,.9,teal)+reach(166,296,'hold');
 if(z==='age')return P('smile',138,160,.88)+q(308,91,.69,teal)+cake13(286,277,.93);
 if(z==='birthday')return side('happy5')+cake13(267,271,1.08)+balloon(305,96,.66,blue);
 if(z==='appointment')return duo11()+event13(206,83,.77)+dial(198,276,.59,90);
 if(z==='memory')return side('soft','up')+tr(rect(0,0,142,133,white,6)+rect(0,-7,119,95,ice,5)+path('M-54 31L-16 -9L14 15L35 -2L53 31Z',green,4)+dot(31,-33,11,gold,3),293,241,.94,12)+arr(290,92,180,.91,teal);
 if(z==='happy')return bothhands('laugh')+lines11(65,94,.65,-38,orange)+lines11(335,94,.65,38,orange);
 if(z==='proud')return side('unsure')+dial(301,134,.84,120)+G(71,264,142,332,240,275,'point',58,.92)+rays(306,278,39,.94,orange);
 if(['plan','organize','note','reserve','delay','cancel','remind'].includes(root)){
 let m=root==='note',j=root==='reserve',v=root==='remind';
 let top=detail==='trip'?roof(300,112,.72):detail==='day'?dial(302,113,.76,90):detail==='table'?dish(284,154,.76)+spoon12(364,111,.67):detail==='meet'?silhouette(291,107,.73,teal):detail==='call'?task(296,115,.72):v?pin11(289,111,.86):root==='organize'?progress(3,3,285,110,.83):root==='plan'?q(292,107,.74,blue):'';
 let base=event13(294,top?270:221,1.04);
 return side('soft','down')+top+base+(m?pencil5(218,212,.88,-28)+reach(206,198,'hold'):j?cue(324,top?188:100,.72):root==='cancel'?redCross(302,top?272:237,1.34):root==='delay'?arr(295,top?339:100,0,.98):v?lines11(296,43,.47,0,orange)+alert11(213,133,.47):point11(195,317,50))
 }
 if(z==='hurry')return standing('run',.87,0,31)+arr(316,125,0,.83)+arr(296,202,0,.64);
 if(root==='ring')return detail?side()+rect(302,197,79,132,steel)+dot(301,193,26,red,6)+point11(229,243,53)+lines11(307,105,.8):side('open')+pin11(292,203,1.1)+rays(341,145,-35,.88)+lines11(287,86,.64);
 if(z==='getup')return duo11('open','rest5')+rays(178,218,-11,.97,teal)+sun(315,71,.64);
 if(z==='doze'||z==='dream')return P('rest5',145,218,.88,false,'',24,355)+rect(247,307,190,96,ice,29)+G(83,273,85,332,181,274,'flat',53,.86)+(z==='doze'?arr(305,152,90,.7):emptyThought(272,91,.97));
 if(z==='last')return side()+hourglass(294,161,.9)+line('M202 313H374M203 295V331M374 295V331',9,teal);
 if(root==='restart'||root==='end')return side('happy5')+(detail?puzzle5(288,262,.88):progress(root==='end'?4:1,4,277,263,.73))+(root==='restart'?circleArrow(296,105,.85):cue());
 if(root==='celebrate')return detail?P('happy5',121,175,.85)+cake13(274,264,1.08)+bunting(209,33,1.04):standing('jump',.8,38,105)+bunting(199,15,1.04)+lines11(334,171,.65,38,orange);
 if(root==='decorate')return side('smile')+(detail?roof(298,238,.89):balloon(298,240,.74))+bunting(207,33,1.04)+G(175,265,235,192,246,104,'hold',0,.84);
 if(root==='congratulate'||root==='thank'){
 let win=root==='congratulate';
 return duo11('happy5','smile')+(win?star(291,68,.76):talk11(155,80,.86,heart5(0,-10,.58)))+(detail?(win?path('M249 239L292 298L339 239',none,14,red)+dot(292,305,36,gold,6)+star(292,305,.51,orange):box11(200,267,.69)+rect(199,267,13,69,red,2,3)):win?G(66,286,130,322,177,252,'flat',9,.82)+G(131,277,196,318,188,255,'flat',-14,.78,true):G(56,263,95,335,126,280,'flat',17,.81,true))
 }
 if(z==='wish')return P('rest5',130,219,.91)+emptyThought()+G(83,277,89,351,169,310,'flat',26,.86)+G(207,284,236,339,183,315,'flat',-30,.82,true);
 if(root==='blow')return detail?side()+ball5(302,300,.99)+line('M240 291H208V215',7)+rect(208,244,33,87,blue,7)+reach(207,190,'hold')+arr(299,155,90,.86):side('thirsty')+tr(balloon(0,0,.94),283,180,1,89)+reach(221,209,'hold');
 if(z==='grow'||z==='ageverb')return (z==='grow'?P('smile',95,200,.62,false,'',0,348):P('smile',95,165,.7,false,'',0,349))+sibling(305,145,.79,z==='grow'?'adult':'senior','neutral','smile',349,'short',teal)+arr(183,76,-31,.79);
 if(root==='gather')return duo11('smile','smile')+sibling(203,263,.48,'child','neutral','smile',370,'crop',teal)+arr(101,73,0,.67)+arr(302,73,180,.67)+(detail?heart5(204,135,.71):'');
 if(z==='come')return duo11('happy5','smile')+roof(195,82,.72)+G(59,266,75,344,184,266,'palm',58,.83);
 }

 if(L==='n14'){
 const lock14=(x,y,s=1,open=false)=>tr(path(open?'M-42 0V-65A41 41 0 0 1 40 -65V-42':'M-42 0V-42A41 41 0 0 1 40 -42V0',none,15,dark)+rect(0,34,135,106,open?teal:gold)+dot(0,24,16,ink)+line('M0 22V59',12),x,y,s);
 const shelf14=(x=276,y=285,s=1)=>tr(rect(0,0,193,24,sand,4)+path('M-77 12v34l41 -34ZM77 12v34l-41 -34Z',steel,6),x,y,s);
 const drawer14=(x,y,s=1)=>tr(rect(0,0,177,154,sand)+join5([-1,1],d=>rect(0,d*36,147,55,white,5)+dot(0,d*36,8,dark)),x,y,s);
 const bin14=(x,y,s=1)=>tr(path('M-73 -68H73L56 77H-56Z',teal,7)+rect(0,-65,166,26,teal)+line('M-33 -32L-26 47M0 -32V47M33 -32L26 47',6,white),x,y,s);
 const key14=(x,y,s=1)=>tr(line('M-37 0H53V25M30 0V21',14,gold)+dot(-52,0,30,gold,7)+dot(-52,0,11,white,4),x,y,s);
 const hammer=(x,y,s=1,r=0)=>tr(rect(0,11,35,160,orange)+path('M-68 -47V-99H15Q63 -99 68 -40L21 -50Z',gray,7),x,y,s,r);
 const screw=(x,y,s=1)=>tr(path('M-21 -60H21V44L0 78L-21 44Z',steel,6)+rect(0,-62,87,26,gray)+many(4,i=>line('M-25 '+(i*24-19)+'l50 -14',5)),x,y,s);
 const rag14=(x,y,s=1)=>tr(path('M-76 52L-49 -71Q-23 -55 0 -70L42 -68L75 49Q47 72 18 57Q-22 47 -39 62Z',teal,7)+line('M-38 27L-27 -31M15 -4L27 32',5,white),x,y,s);
 const clean14=(x,y,s=1)=>tr(path('M-41 -28L-41 -75H14L29 -22L49 8V78H-51V6Z',ice,7)+rect(-12,-72,102,37,teal)+line('M34 -56L54 -27',8)+rect(-2,34,74,45,blue),x,y,s);
 if(['long','short','wide','narrow','thick','thin','high','low'].includes(z)){
 let odd=['short','narrow','thin','low'].includes(z),dim=['wide','narrow','high','low'].includes(z);
 if(dim)return join5([-1,1],(i,j)=>{let active=odd===!!j,w=root==='high'||root==='low'?105:j?57:148,h=root==='high'||root==='low'?j?92:221:165,x=198+84*i;
 return rect(x,333-h/2,w,h,active?blue:steel,6)+(active?arr(x,333-h-59,90,.7):'')})+line('M30 333H372',8,dark);
 return join5([0,1],i=>{let active=odd===!!i,wide=z==='thick'||z==='thin',w=wide?260:i?92:256,h=wide?i?21:91:37;
 return rect(192,i?279:128,w,h,active?blue:steel,7)+(active?noseArrow(192,i?249:128-h/2-10,90,.74):'')})
 }
 if(z==='straight'||z==='curved')return line(z==='straight'?'M47 314L354 79':'M57 302C127 -40 270 458 352 99',24,blue);
 if(z==='sharp'||z==='flat')return (z==='sharp'?path('M64 321L197 142L337 321Z',sand,8):rect(200,235,301,68,sand,6))+arr(198,z==='sharp'?75:132,90,.8);
 if(z==='inside'||z==='outside')return rect(167,209,239,239,ice,16)+chip(z==='inside'?167:344,209,1.01);
 if(z==='up'||z==='down')return shelf14(201,205,1.7)+chip(206,z==='up'?129:298,1.21,red);
 if(z==='hard')return side('flat')+cube12(284,270,1.49,gray)+G(184,253,208,148,269,188,'fist',105,.89,true)+lines11(281,146,.78);
 if(z==='smooth')return side('soft','down')+rect(268,299,198,77,ice)+line('M203 308L232 277M223 325L265 281',8,white)+reach(227,239,'flat',88)+arr(297,135,0,.93);
 if(z==='sticky')return side('unsure','down')+oval(276,315,96,36,orange,6)+path('M239 307L251 219L270 304L294 218L308 313Z',gold,5)+reach(236,197,'flat',93)+arr(304,104,-90,.77);
 if(z==='fragile')return side('unsure')+tr(path('M-51 -79H51V-36Q51 17 0 17Q-51 17 -51 -36ZM-4 18H4V77H-4ZM-43 76H43V84H-43Z',ice,7)+line('M15 -78L-8 -50L16 -35L-14 2',6),280,220,1.15)+alert11(358,97,.69);
 if(z==='tidy'||z==='messy')return side(z==='tidy'?'happy5':'flat')+shelf14(281,303,1.01)+join5([0,1,2],i=>tr(rect(0,0,43,121,[orange,teal,blue][i],4)+line('M-12 27H12',6,white),226+i*54,z==='tidy'?228:231-(i%2)*72,1,z==='tidy'?0:[-26,24,68][i]))+(z==='tidy'?cue(285,97,.72):'');
 if(z==='locked'||z==='unlocked')return side()+lock14(293,202,1.02,z==='unlocked');
 if(z==='useful')return side('smile')+hammer(291,238,1,35)+cue(306,75,.78);
 if(z==='missing')return side('unsure')+puzzle5(291,256,.92)+rect(333,259,71,140,white,3)+q(314,100,.76);
 if(z==='stuck')return side('unsure','down')+drawer14(284,249,1.02)+reach(236,278,'hold',62)+arr(262,104,180,.83)+redCross(287,103,.73);
 if(z==='housework')return side()+roof(287,125,.84)+clean14(327,289,.83)+rag14(246,291,.78)+reach(213,241,'hold');
 if(root==='put'||root==='move'||root==='lift'||root==='lower'){
 const put=root==='put',up=root==='lift',down=root==='lower',moving=root==='move';
 if(z==='lower')return side('soft','down')+rect(286,212,149,242,ice)+rect(288,157,154,136,teal,6)+many(4,j=>line('M218 '+(113+j*28)+'h140',4,white))+line('M245 224V282',7)+reach(240,280,'hold')+arr(319,278,90,.71);
 if(detail==='arm')return P('soft',152,163,.94)+G(226,266,282,209,274,107,'palm',1,.98,true)+arr(348,180,-90,.8);
 if(detail==='volume')return side('soft')+sound11(240,169,.85)+arr(320,254,90,.91);
 if(detail==='shirt')return side()+top5(277,240,.89)+arr(292,92,133,.77)+reach(209,238,'hold');
 return side('soft','down')+(detail==='seat'?path('M225 160H246V236H350V256H339V345H319V256H249V345H227Z',orange,7):box11(281,up?224:249,1))+(detail==='shelf'?shelf14(277,320,1):table11())+arr(287,99,up?-90:moving?0:90,.83)+reach(211,261,'hold')
 }
 if(root==='stack')return side('soft','down')+many(3,i=>detail?dish(284,335-i*42,.85):cube12(292,320-i*83,.83,[blue,teal,orange][i]))+arr(291,68,90,.69)+reach(232,detail?243:171,'hold');
 if(root==='separate')return side('soft','down')+join5([-1,1],i=>(detail?cube12(290+i*54,253,.77,i===1?blue:red):chip(290+i*54,253,.89,i===1?blue:red))+arr(290+i*46,124,i===1?0:180,.6))+reach(217,288,'hold');
 if(root==='empty'||z==='rec')return side('soft','down')+bin14(293,293,.9)+(z==='rec'?circleArrow(297,111,.99,green)+cube12(214,178,.56,steel):arr(324,115,90,.71)+(detail?txt11(249,174,.57):chip(237,179,.84,orange)))+reach(203,195,'hold');
 if(root==='press')return detail? (detail==='wheelchair'?seatedMobility(9,68,.78,true):side('soft','down')+point11(217,193,134))+tr(rect(291,287,161,37,dark)+path('M226 268A65 61 0 0 1 356 268Z',red,6)+arr(298,136,90,.82),detail==='wheelchair'?-52:0,detail==='wheelchair'?7:0)+(detail==='wheelchair'?rect(297,322,187,29,sand)+line('M369 341V373',13):''):side()+rect(303,215,90,150,white)+dot(302,211,33,teal,7)+point11(229,257,55)+lines11(307,109,.64);
 if(z==='slide')return side()+rect(275,233,191,222,ice)+rect(318,227,86,206,white)+line('M300 206V271',11)+reach(275,246,'hold')+arr(290,67,0,.88);
 if(root==='lock'||root==='unlock')return side('soft')+(detail?rect(297,218,144,249,orange)+lock14(307,194,.61,root==='unlock'):lock14(289,198,.95,root==='unlock'))+key14(256,295,.81)+reach(208,312,'hold')+(root==='lock'?circleArrow(299,65,.56):mirror5(circleArrow(101,65,.56)));
 if(z==='stick')return side()+rect(286,211,160,216,ice)+card11(286,225,1.1,gold,2)+dot(287,156,14,red,6)+G(181,246,233,173,271,152,'hold',75,.85);
 if(z==='ironverb')return side('soft','down')+towel12(277,316,1.39)+path('M179 297L240 221H312L353 297Z',ice,7)+line('M246 224L263 182H310L319 222',13,dark)+reach(255,192,'hold')+arr(280,100,0,.79);
 if(z==='hang')return side('soft')+line('M208 123H382',8)+top5(284,208,.89)+line('M241 94V149M329 94V149',15,orange)+G(168,246,202,171,238,147,'hold',38,.79);
 if(root==='fold')return side('soft','down')+(detail?txt11(289,250,.91,0):towel12(283,254,1.5))+line('M285 191V314',5,dark)+arr(329,106,0,.68)+arr(232,106,180,.68)+reach(214,235,'hold');
 if(z==='sweep'||root==='scrub')return side('soft','down')+(detail?bowlAt(291,286,.92):shelf14(283,293,.95))+(z==='sweep'?join5([239,303,333],(x,i)=>dot(x,236-i*38,9,gray,3))+rag14(244,215,.83)+arr(285,91,0,.84):towel12(261,244,.83,gold)+wash5(309,202,.82)+circleArrow(280,112,.68))+reach(219,211,'hold');
 if(z==='sprayverb')return side('soft','down')+clean14(248,244,1)+reach(216,233,'hold')+rays(316,174,-10,1.69,blue);
 if(z==='wring')return P('soft',151,130,.81,false,'down')+tr(rag14(0,0,1.07),225,251,1,90)+G(85,258,79,333,161,257,'hold',54,.89)+G(217,235,324,326,298,246,'hold',-21,.86,true)+circleArrow(310,114,.7)+drop(234,343,.58);
 if(z==='hammerverb')return side('soft','down')+rect(278,316,181,56,sand)+line('M314 211V300M293 211H335',11)+hammer(252,156,.91,39)+reach(205,204,'hold')+arrow(356,151,90,.94);
 if(root==='tight'||root==='loose')return side('soft','down')+(detail?rect(292,278,131,134,ice,18)+rect(292,209,144,32,blue):screw(291,269,1.06))+(root==='tight'?circleArrow(290,104,.93):mirror5(circleArrow(110,104,.93)))+reach(230,209,'hold');
 if(z==='fold2')return side('soft')+cube12(300,303,1,teal)+cube12(300,121,.87,blue)+arr(344,203,-90,.62)+reach(236,148,'hold');
 }

 if(L==='n15'){
 const clear15=(t=true)=>rect(200,197,324,278,t?ice:dark,22)+path('M40 275Q89 159 200 240Q319 168 360 261V321Q360 336 338 336H62Q40 336 40 318Z',t?green:'#1c3155',7)+(t?sun(144,148,1.01):moon(144,147,.99));
 const shield15=(x,y,s=1)=>tr(path('M-86 -66Q-32 -60 0 -93Q41 -63 86 -66Q91 49 0 97Q-90 48 -86 -66Z',teal,8)+cue(0,1,.98),x,y,s);
 const tree15=(x,y,s=1)=>tr(pipe('M0 0V95','#8b5435',22,5)+dot(-28,-11,53,green,7)+dot(36,-16,53,green,7)+dot(0,-63,49,green,7)+path('M-74 -11Q-99 -51 -46 -57Q0 -107 36 -41Q99 -48 79 -4Z',green,0)+line('M0 26V-21M0 13L27 -10M0 3L-27 -24',6),x,y,s);
 const loop15=(x,y,s=1)=>tr(dot(0,0,72,white,8)+many(4,i=>tr(path('M-18 -69L18 -69L12 -26L-12 -26Z',red,3),0,0,1,i*90))+dot(0,0,31,ice,6),x,y,s);
 const exit15=(x,y,s=1)=>tr(rect(0,0,155,244,ice,5)+path('M-72 -117L20 -87V146L-72 119Z',teal,7)+dot(-2,12,8,white,4),x,y,s);
 const walk15=(x=-30,y=43,s=.85)=>standing('walk',s,x,y);
 const headphones15=()=>path('M79 166Q61 24 198 25Q339 25 319 166',none,24,dark)+join5([94,303],x=>rect(x,172,46,83,blue,21));
 const noise=(x,y,s=1)=>tr(path('M-102 25V-25H-70L-19 -73V73L-70 25Z',blue,7)+sound11(10,0,1),x,y,s);
 const pause15=(x,y,s=1)=>tr(dot(0,0,71,ice,7)+line('M-20 -34V34M20 -34V34',18,dark),x,y,s);
 const flag15=(x,y,s=1)=>tr(line('M-21 -79V94',10,dark)+path('M-20 -75Q7 -91 32 -72Q61 -52 86 -78V-2Q58 20 26 1Q5 -19 -20 -4Z',red,6),x,y,s);
 const cushion=(x,y,s=1)=>tr(rect(0,0,175,104,ice,36)+line('M-49 22Q0 43 47 23',6,white),x,y,s);
 if(z==='light')return bulb(202,231,1.63);
 if(z==='shadow')return sun(75,84,.82)+oval(237,300,137,44,gray,6)+tree15(144,194,1.14)+arr(318,179,107,.95);
 if(z==='bright'||z==='dark')return clear15(z==='bright');
 if(z==='sunshield')return sun(277,114,1.33)+shield15(166,225,1.49);
 if(z==='volume')return noise(206,155,1.2)+rect(201,308,296,29,white)+rect(147,308,189,29,teal)+dot(238,308,28,blue,6);
 if(z==='quiet'||z==='loud')return noise(192,201,1.45)+(z==='quiet'?sign5(202,202,2.11):lines11(289,105,.72,16)+lines11(289,284,.72,163));
 if(z==='quick'||z==='slow')return line('M34 185H366',9,steel)+dot(36,185,17,dark,5)+tr(arr(0,0,0,1.21,blue),z==='quick'?265:105,185,z==='quick'?1.42:.76)+dial(204,298,.72,z==='quick'?30:150);
 if(z==='far'||z==='close')return join5(z==='far'?[67,333]:[137,263],x=>chip(x,211,1.03,blue))+line(z==='far'?'M75 310H325M75 291V328M325 291V328':'M146 310H254M146 291V328M254 291V328',9,dark)+arr(197,97,90,.83);
 if(z==='space')return rect(80,208,89,207,steel)+rect(320,208,89,207,steel)+arr(165,205,180,.58)+arr(235,205,0,.58)+line('M132 73H270',9,teal);
 if(z==='access')return path('M32 309L290 176H365V309Z',gray,8)+arr(172,161,-27,1.51,teal);
 if(z==='exit')return exit15(159,193,1.13)+arr(274,204,0,1.46);
 if(z==='rest')return cushion(160,242,1.45)+pause15(292,136,1.08);
 if(['comfortable','uncomfortable','ready'].includes(z))return standing('sit',.88,18,22).replace(/<g data-part="position" transform="translate\(51 134\)[^>]*>.*?<\/g>/,'')+(z==='uncomfortable'?burst(212,245,.7):z==='comfortable'?heart5(307,138,.89)+cushion(140,244,.49):cue(308,218,1));
 if(z==='upset')return P('unsure',160,157,.96,false,'',-14)+G(82,271,128,325,249,279,'palm',23,.9,true)+rays(290,220,-25,1.4,red);
 if(z==='sensitive')return side('unsure')+sun(292,98,.85)+noise(299,274,.73)+G(85,276,60,279,71,178,'flat',10,.8);
 if(z==='scared')return P('unsure',188,167,.99,false,'',-8)+G(91,277,113,352,154,265,'fist',19,.99)+G(277,270,235,345,209,264,'fist',-18,1,true)+rays(57,121,-160,1.16,red)+rays(323,139,-10,1.16,red)+drop(288,209,.41);
 if(z==='safe')return side('rest5')+shield15(282,203,1.02)+G(76,263,83,324,139,291,'flat',25,.9,true);
 if(z==='annoyed')return P('angry5',173,158,1,false,'right')+line('M293 112L327 73L323 123L356 108L351 156',10,red);
 if(z==='angry')return P('angry5')+G(102,277,48,351,60,231,'fist',1,1.11)+G(281,267,342,352,336,235,'fist',1,1.11,true)+lines11(70,121,.79,-46)+lines11(322,119,.8,46);
 if(z==='frustrated')return side('angry5')+puzzle5(291,265,.91)+redCross(292,147,.88)+rays(192,77,-39,.84);
 if(z==='overwhelmed')return P('unsure',193,206,.95)+G(99,284,72,351,91,193,'flat',13,.86)+G(292,281,333,343,296,191,'flat',-13,.86,true)+sun(72,70,.61)+noise(314,78,.57)+alert11(194,59,.64);
 if(z==='excited')return standing('jump',.94,13,39)+star(70,85,.83)+star(347,182,.65)+lines11(295,73,.59,24,orange);
 if(z==='drowsy')return P('rest5',156,190,1.08,false,'',21)+G(87,297,113,355,206,283,'fist',19,.98)+rect(317,85,131,68,white,8)+rect(271,85,18,49,red,3)+rect(387,85,14,34,gray,3);
 if(z==='safe2')return P('rest5',154,150,.97)+G(89,269,100,339,160,301,'flat',64,.96)+line('M251 187Q276 166 302 189T359 188M251 221Q276 200 302 223T359 222',10,teal);
 if(z==='awake'||z==='asleep')return P(z==='awake'?'smile':'rest5',164,172,1.03,false,'',z==='awake'?0:19)+(z==='awake'?sun(315,98,.78)+lines11(150,56,.54,0,orange):moon(319,91,.84)+cushion(278,299,1.1)+G(88,285,114,327,199,262,'flat',54,.94,true));
 if(root==='walk'){
 const dog=tr(oval(0,0,51,27,sand,7)+dot(44,-31,26,sand,6)+oval(26,-24,12,25,'#8a5136',5)+dot(56,-34,5)+dot(69,-18,7)+line('M-38 17V48M26 18V48M-47 0Q-77 0 -67 -36',9),298,301,.96);
 return (detail==='wheelchair'?seatedMobility(-4,42,.85):walk15(-27,55,.83))+(detail==='dog'?line('M190 215L308 297',7,teal)+dog:tree15(304,199,.83))+line('M32 363H374',9,green)
 }
 if(root==='approach'||root==='distance')return walk15(-38,83,.75)+(detail?tr(movement({...a,colors:{...a.colors,clothes:orange}},id,'walk'),416,92,-.72,0,.72):exit15(303,233,.86))+arr(213,73,root==='approach'?0:180,1.01);
 if(z==='avoid')return walk15(-38,58,.74)+path('M216 328L282 197L354 328Z',gold,8)+alert11(282,282,.51)+line('M164 222Q213 66 331 134',14,teal)+path('M289 163L365 148L325 88Z',teal,5);
 if(root==='go')return (detail?roof(87,209,.78):exit15(85,190,.85))+walk15(100,69,.81)+arr(294,64,0,.96);
 if(z==='stop')return sibling(66,192,.48,'adult','neutral','angry5',342,'short',orange)+sibling(327,192,.48,'adult','neutral','angry5',342,'bob',teal)+P('flat',196,133,.68)+G(147,211,115,288,103,233,'palm',-33,.82)+G(240,216,278,298,293,229,'palm',36,.82,true);
 if(root==='warn')return (detail?side('open')+phone5(282,236,1.13)+reach(238,294,'hold'):duo11('open','unsure')+rays(171,204,-5,.94,red))+alert11(detail?292:201,79,.82);
 if(root==='signal')return side('flat')+(detail?board11(278,272,1.07)+point11(198,309,54)+alert11(285,108,.87):flag15(266,126,1.13)+G(163,243,206,287,240,207,'fist',19,.9));
 if(z==='wait')return duo11('smile','soft')+arr(260,68,0,1.13,teal)+G(65,267,191,309,253,220,'point',59,.81,true);
 if(root==='climb'){
 if(!detail)return standing('up',.95,8,17);
 const h=head(a,id,152,103,.52,'soft',true,'up',-12,true);
 return line('M204 37V368M305 37V368',19,'#a55a23')+many(6,i=>line('M204 '+(47+i*60)+'H305',12,'#a55a23'))+
 pipe('M122 228L202 219L225 272',shade(pants,.82),33,6)+rect(228,273,53,23,white,10,5)+
 pipe('M126 221L114 292L196 333',pants,34,6)+rect(220,333,58,23,white,9,5)+
 G(166,165,224,161,267,106,'hold',57,.61)+h.back+path('M117 149Q149 129 174 155L149 235H86Z',shirt,7)+pipe('M151 130L147 153',sk,19,5)+h.main+
 G(123,166,165,210,209,165,'hold',40,.74,true)+arr(353,152,-90,.87)
 }
 if(root==='swingverb')return detail?line('M79 31H328M110 31L102 297M283 31L277 297',10,dark)+rect(190,300,221,24,teal)+P('happy5',190,146,.71,false,'',-7,284)+G(139,232,102,252,106,206,'hold',2,.72)+G(247,232,276,253,278,214,'hold',0,.69,true)+line('M120 336Q200 401 292 334',10,blue):P('smile',190,178,1,false,'',18)+arr(64,112,180,.69,teal)+arr(324,117,0,.69,teal);
 if(z==='splash')return P('laugh',143,153,.82,true,'right',0,286)+G(84,256,200,302,275,288,'flat',104,.84)+water5(200,301,1.4)+join5([[267,186],[318,235],[344,124]],([x,y])=>drop(x,y,.6));
 if(root==='float')return detail?P('smile',193,158,.87,false,'',0,281)+oval(198,280,156,48,red,7)+oval(201,267,101,18,white,7)+water5(198,320,1.35):standing('lie.down',.92,13,-7).replace(/<rect [^>]*x="12"[^>]*\/>/,'')+water5(197,228,1.44);
 if(z==='dive'){
  const face=head(a,id,267,204,.54,'rest5',true,'down',50,true);
  return pipe('M147 147Q91 137 60 72',pants,34,7)+tr(rect(0,0,50,26,sk,12,5),54,63,1,33)
  +pipe('M153 148Q105 158 53 118',pants,37,6)+tr(rect(0,0,56,26,sk,12,5),48,107,1,15)
  +G(209,149,293,187,343,261,'flat',145,.54,true)+face.back
  +path('M120 118Q186 87 240 167L207 202Q172 157 128 176Z',shirt,7)
  +pipe('M213 164L247 184',sk,20,5)+face.main
  +G(204,170,246,251,326,286,'flat',113,.75,true)
  +water5(199,324,1.44)+arr(314,98,45,.76,blue)
 }
 if(z==='move')return walk15(3,52,.85)+flag15(286,112,.94)+G(191,208,240,226,268,204,'fist',24,.59);
 if(z==='lightup')return side('soft')+path('M243 225L367 96V281L243 268Z',pale5,6)+rect(212,247,81,57,blue)+reach(183,266,'hold')+rays(279,220,0,1.62,orange);
 if(root==='cover'){
 if(detail){let ears=detail==='ears';return P('flat')+G(99,275,74,332,ears?102:154,196,'flat',ears?0:12,1.24)+G(293,276,319,336,ears?293:236,196,'flat',ears?0:-12,1.24,true)}
 return side()+box11(285,292,1.14)+rect(283,217,178,33,teal)+arr(289,108,90,.89)+reach(205,235,'hold')
 }
 if(z==='shake'||z==='vibe')return side('soft')+(z==='vibe'?phone5(294,224,1.19,12)+rays(215,175,180,.81,teal)+rays(359,247,0,.86,teal):glass12(290,220,.89,16)+rect(309,153,106,27,blue)+arr(223,122,-90,.75)+arr(361,284,90,.74))+reach(237,281,'hold');
 if(root==='calm')return detail?P('rest5')+headphones15():P('rest5',137,146,.89)+air(238,178,1.19)+G(70,261,77,333,145,288,'flat',53,.88)+arr(310,296,90,.73,teal);
 if(z==='relax')return P('rest5',189,155,.9,false,'',-7)+G(126,250,51,166,111,99,'hold',27,.9)+G(251,248,333,156,248,105,'hold',-31,.9,true)+cushion(199,338,1.02);
 if(root==='bother')return side('unsure')+(detail?sun(301,151,.99):noise(294,180,.81))+G(82,269,194,317,216,207,'palm',13,.88,true);
 if(z==='escape')return standing('run',.83,67,42)+alert11(63,84,.91)+arr(324,88,0,.71);
 if(root==='rescue')return duo11('soft','unsure')+duoHands()+(detail?loop15(207,272,.85)+water5(204,323,1.26):cross5(204,81,.76));
 }

 // Formes simples et repères communs, niveaux 16 à 20
 const eye16=(x,y,s=1)=>tr(path('M-81 0Q0 -88 81 0Q0 88 -81 0Z',white,8)+dot(0,0,35,blue,6)+dot(0,0,18)+dot(-8,-9,7,white),x,y,s);
 const stop16=(x,y,s=1)=>tr(path('M-34 -79H34L79 -34V34L34 79H-34L-79 34V-34Z',red,7)+rect(0,0,108,23,white,4,0),x,y,s);
 const coin16=(x,y,s=1,c=gold)=>tr(dot(0,0,50,c,7)+dot(0,0,37,none,4,'#a76512')+star(0,0,.57,pale5),x,y,s);
 const lock16=(x,y,s=1)=>tr(line('M-39 2V-38A39 38 0 0 1 39 -38V2',20,dark)+rect(0,26,128,106,gold,12)+dot(0,17,16)+line('M0 20V49',14),x,y,s);
 const splash16=(x,y,s=1,c=red)=>tr(path('M-59 22Q-105 -2 -63 -26Q-43 -36 -29 -25Q-23 -86 27 -49Q59 -32 41 -10Q105 -22 78 21Q68 39 30 33Q12 73 -15 49Q-37 36 -59 48Z',c,6)+dot(-72,67,10,c,4)+dot(69,-49,12,c,4),x,y,s);
 const zoom16=(x,y,s=1,v='')=>tr(pipe('M51 51L102 102',teal,25,7)+dot(0,0,72,ice,9)+v,x,y,s);
 const bag16=(x,y,s=1,c=orange)=>tr(line('M-32 -33Q-37 -118 0 -118Q37 -118 32 -33',11)+path('M-77 -51H77L90 88H-90Z',c,8)+line('M-53 -19V59',7,white),x,y,s);
 const wait16=(x=305,y=146,s=.76)=>hourglass(x,y,s);
 const talk16=(v,exp='soft')=>side(exp)+talk11(291,102,1.03,v);
 const arm16=(x=238,y=274,r=58)=>reach(x,y,'hold',r,.8);
 const seek16=(exp='soft')=>P(exp,114,133,.74,true,'down',0,353);
 const focus16=(v,exp='soft',r=48)=>seek16(exp)+point11(194,259,r)+v;
 const armPair16=(v,ex='soft',ex2='soft')=>pair(ex,ex2)+duoHands()+v;
 const point16=(x,y,rot=0,s=.8)=>dot(x,y,13,red,4)+noseArrow(x-12,y,rot,s);
 const wavy16=(x,y,s=1,c=teal)=>tr(many(3,i=>tr(line('M0 45Q-19 17 0 0T0 -45',9,c),i*35-35,0)),x,y,s);
 const sep16=(v,col=red)=>v+many(7,i=>rect(200,68+i*45,8,24,col,2,0));

 if(L==='n16'){
 const pee=(x,y,s=1)=>tr(oval(0,55,95,30,gold,7)+drop(0,-9,1.6,gold)+drop(58,-72,.65,gold),x,y,s);
 const poo=(x,y,s=1)=>tr(path('M-74 20Q-105 7 -82 -33Q-70 -46 -50 -39Q-54 -67 -13 -71L-19 -94Q48 -89 49 -48Q100 -41 71 7Q125 18 87 57Q12 86 -79 61Q-106 38 -74 20Z','#a86838',8)+line('M-74 20Q1 36 71 7M-50 -39Q22 -17 49 -48',6),x,y,s);
 const wc=(o=true)=>rect(199,201,202,305,ice)+rect(200,194,169,276,white,1)+dot(257,219,13,dark)+rect(201,135,111,58,o?red:teal,12)+ (o?line('M166 135H234',13,white):line('M174 135L192 151L224 117',11,white));
 const foot=(x,y,s=1)=>tr(path('M-55 -92H8L15 1Q35 29 79 32C114 42 106 75 73 78H-48Q-86 78 -65 16Z',sk,8)+line('M-45 3Q-39 14 -27 7M79 32Q62 37 69 49',5),x,y,s);
 const patch=(x,y,s=1,c=sk)=>tr(rect(0,0,238,138,c,45)+line('M-91 34L-61 43M69 -42L89 -24',5,'#895142'),x,y,s,-17);
 const cut=(x,y,s=1)=>tr(path('M-61 -6L-19 -14L12 -3L66 -11L18 13L-9 12Z',red,5),x,y,s,-18);
 const shake=(c)=>line('M59 181Q17 199 44 226T39 272M335 180Q382 193 353 225T361 271',10,c);
 const breath=(out=false)=>side('open')+arr(286,193,out?0:180,1.18,teal)+line(out?'M223 149L311 114M223 235L311 277':'M352 145L236 162M352 242L236 224',7,blue);
 const closeup=(k)=>{const h=head(k==='brow'&&a.headwear==='none'?{...a,hairStyle:'bald'}:a,id,203,172,1.18,k==='lip'?'open':'soft');let p={brow:[-5,-30],eyebrow:[-34,-17],lip:[-4,50],teeth:[-43,69]}[k];return h.back+h.main+h.at((k==='lip'?oval(0,50,25,11,pink,5)+line('M-19 50H19',4):k==='teeth'?line('M-71 36Q-57 92 0 95Q56 92 71 36',8,red):k==='eyebrow'?line('M-49 -18Q-38 -26 -23 -20',8):'')+noseArrow(p[0]-7,p[1],0,.79),0,0)};
 const holdObject=(v)=>side()+v+arm16(251,289);
 const comb=(x,y,s=1)=>tr(rect(0,-23,136,23,teal,5)+many(8,i=>line('M'+(i*16-56)+' -12v44',8,dark)),x,y,s,20);
 const brush=(x,y,s=1)=>tr(pipe('M0 -43V76',blue,21,5)+rect(0,-39,66,95,orange,25)+many(8,i=>dot(i%2*22-11,Math.floor(i/2)*18-66,5)),x,y,s,21);
 const wrap=(x,y,s=1,r=0)=>tr(rect(0,0,82,128,white,8)+many(4,i=>line('M-39 '+(i*28-50)+'l78 20',6,steel)),x,y,s,r);
 const bottle=(x,y,s=1)=>tr(rect(0,0,90,111,ice,16)+rect(0,-65,46,28,teal)+line('M0 -80V-98H-55V-88',11)+cross5(0,2,.58),x,y,s);
 const safe=(detail)=>detail?side('soft')+board11(285,250,.98)+point11(200,295,41):side()+reach(250,262,'palm',0,1.33);
 if(z==='pee')return pee(198,215,1.65);
 if(z==='poop')return poo(203,212,1.65);
 if(z==='blood')return drop(166,188,2.8,red)+drop(298,247,1.47,red);
 if(z==='period')return cal(173,183,1.53,drop(0,21,.79,red))+drop(303,275,1.44,red);
 if(z==='sweat')return top5(198,220,1.36,ice)+join5([75,320],x=>drop(x,125,.9))+drop(200,197,.7)+wavy16(200,64,.59,blue);
 if(z==='tear')return eye16(202,137,1.87)+drop(111,242,.85)+drop(183,277,1.35);
 if(z==='foam')return wash5(144,174,2.38)+wash5(253,225,1.67)+dot(241,64,17,white,6);
 if(z==='smell')return oval(202,309,126,32,sand,7)+wavy16(202,173,2.36);
 if(z==='stain')return top5(198,208,1.58,white)+splash16(203,224,.8,'#985432');
 if(z==='private')return wc()+lock16(274,254,1.06)+eye16(125,113,.91)+sign5(125,113,1.19);
 if(z==='closed'||z==='vacant')return wc(z==='closed');
 if(z==='shower')return rect(187,248,243,132,teal,55)+wash5(151,148,1.7)+wash5(263,171,1.16)+star(305,72,.69);
 if(z==='health')return heart5(199,188,2.9)+cross5(198,191,1.32,white);
 if(z==='wound'||z==='bruise')return patch(200,204,1.38,'#eca67d')+(z==='wound'?cut(195,197,1.53)+drop(214,256,.72,red):oval(200,199,71,45,'#9662ac',0)+oval(180,187,40,30,'#705596',0));
 if(z==='sick')return P('unsure')+drop(196,201,.51)+G(92,275,95,334,178,238,'hold',22)+tr(rect(0,0,96,91,white,14)+line('M-24 30H28',5,steel),192,231,.87,31);
 if(z==='cough')return side('open')+reach(221,201,'fist',38)+lines11(257,174,.88,69)+lines11(278,211,.48,98);
 if(z==='cramp')return full(188,2,1,{exp:'unsure'})+burst(148,289,.7)+lines11(235,292,.65,90);
 if(z==='tremor')return P('unsure')+shake(blue)+ice12(328,78,.78)+G(107,262,103,331,265,269,'flat',59)+G(279,262,278,335,130,273,'flat',-72);
 if(z==='dizzy')return P('unsure',182,151,1,false,'down',-15)+drop(302,152,.72)+join5([51,104,163],(x,i)=>star(x,114-i*34,.43));
 if(z==='tired')return P('rest5',193,164,1,false,'down',11)+G(107,277,72,341,130,209,'flat',28)+line('M273 221q20 2 23 -17M280 236q22 0 30 -24',6,blue);
 if(z==='allergy')return P('unsure')+join5([[131,182],[146,202],[125,204],[242,192],[252,179],[256,205]],p=>dot(...p,7,red,2))+alert11(340,114,.66);
 if(z==='breath')return side('open')+wavy16(297,198,1.34,blue)+arr(298,91,0,.79,teal)+arr(298,295,180,.79,teal);
 if(['brow','eyebrow','lip','teeth'].includes(z))return closeup(z);
 if(z==='throat')return P('soft',206,130,.9)+point16(204,229,0,1);
 if(z==='skin')return side()+reach(270,258,'palm',9,1.34)+zoom16(282,108,.92,rect(0,2,93,56,sk,14,5)+line('M-24 -24l-6 -15M9 -24l7 -20',5));
 if(['wrist','thumb','palm','index'].includes(z)){
 let [x,y]=({wrist:[202,321],thumb:[108,215],palm:[212,234],index:[162,112]})[z];return pipe('M215 277V339',sk,94,7)+handAt(a,215,218,'palm',0,3.12)+point16(x,y,0,z==='thumb'?.63:1)}
 if(z==='heel')return foot(219,191,1.47)+point16(129,285,0,.83);
 if(['hip','thigh','shin'].includes(z))return full(211,8,.99)+point16(...({hip:[168,225],thigh:[178,258],shin:[178,326]})[z],0,.91);
 if(z==='heart'||z==='lungs')return P('soft',194,122,.74)+ (z==='heart'?heart5(233,280,.95)+noseArrow(177,277,0,.92):tr(path('M-7 -41C-46 -81 -85 14 -64 42Q-49 56 -8 28ZM7 -41C46 -81 85 14 64 42Q49 56 8 28Z',pink,7)+line('M0 -73V-15L-31 9M0 -15L31 9',9,dark),198,292,1.08));
 if(z==='peeact'||z==='pooact')return side('flat')+path('M211 256H360Q351 303 326 312L341 356H251L266 308Q219 297 211 256Z',ice,7)+rect(352,206,41,94,white)+arr(272,195,90,.62,blue)+(z==='peeact'?pee(273,100,.62):poo(280,106,.72));
 if(root==='wipe')return P('soft')+G(97,272,105,329,137,203,'hold',26)+(detail?towel12(137,194,.89,teal):wash5(146,198,.81)+wash5(238,207,.59)+drop(271,243,.53));
 if(z==='shave')return P('soft')+wash5(235,218,.72)+tr(rect(0,31,19,98,teal,8)+rect(0,-24,86,30,steel,7)+line('M-32 -19H31',5),251,228,.91,-19)+G(282,287,314,324,270,270,'hold',17,.75);
 if(root==='brushact')return !detail?holdObject(brush(275,224,1.21)+arr(340,129,90,.88)):detail==='teeth'?P('brush')+tr(rect(0,0,147,18,blue)+rect(46,-19,54,26,white)+line('M25 -33H66',8,teal),142,213)+G(90,270,52,299,93,217,'hold',0)+arr(168,288,0,.7):P()+G(292,277,355,214,303,141,'hold',-44)+brush(284,97,.87,-30)+arr(366,133,90,.82);
 if((z==='comb'||z==='brushact.hair')&&(a.headwear!=='none'||a.hairStyle==='bald'||a.isNeutral))return side()+tr(path('M-56 -77Q9 -117 55 -61Q74 28 39 91Q28 42 -36 80Q-15 4 -56 -77Z',a.isNeutral?dark:a.colors.hair,7)+line('M-20 -54Q15 -23 1 44M6 -67Q47 -5 23 30',5,sand),289,163,1.14)+(z==='comb'?comb(264,152,.93):brush(262,187,1.1))+arr(361,210,90,.72)+arm16(245,z==='comb'?167:258);
 if(z==='comb')return P()+G(291,279,340,150,293,80,'hold',-41)+comb(257,71,.98)+arr(84,112,98,.88);
 if(z==='scratch')return side('unsure')+reach(277,272,'point',10,1.15)+tr(path('M-7 -66H7L0 49Z',steel,4)+dot(0,-69,15,red,5),303,146,1,22)+burst(287,189,.35);
 if(z==='press')return side()+patch(287,330,.78)+reach(276,277,'flat',91,1.13)+arr(278,175,90,.87);
 if(root==='squeeze')return detail?armPair16(lines11(203,245,.76,0,teal)):side()+chip(272,215,1.21,orange)+reach(267,255,'hold',55,1.26)+arr(226,141,45,.59)+arr(344,206,180,.54);
 if(z==='release')return side()+reach(262,205,'palm',54,1.24)+chip(295,331,.92,orange)+arr(343,259,90,.56);
 if(z==='pinch')return side()+reach(275,236,'hold',0,1.48)+dot(309,209,17,orange,5)+arr(309,131,90,.64);
 if(z==='itch')return pair('happy5','laugh')+G(67,275,125,336,247,289,'palm',78,.91)+lines11(258,270,.42,18)+lines11(273,307,.47,143);
 if(root==='massage')return detail?side()+foot(297,271,.93)+reach(259,263,'flat',96,.9)+circleArrow(283,128,.72):P('rest5')+reach(259,260,'flat',64,.98)+circleArrow(318,240,.63);
 if(z==='sweatv')return P('unsure')+drop(101,159,.68)+drop(284,172,.64)+drop(306,229,.49)+sun(343,66,.65);
 if(z==='shake')return bothhands('unsure')+shake(dark)+line('M56 123q-21 13 -9 36M329 116q18 10 14 38',8,blue);
 if(z==='inhale'||z==='exhale')return breath(z==='exhale');
 if(z==='snore')return P('rest5',153,174,.92,true,'',16)+sound11(267,193,1.18)+moon(304,71,.79);
 if(z==='blink')return P('rest5')+join5([150,239],x=>arr(x,88,90,.49,blue));
 if(z==='rub')return P('flat')+drop(139,198,.49)+drop(246,197,.46)+drop(239,246,.39);
 if(root==='inspect')return !detail?holdObject(zoom16(265,173,1.09,cross5(0,0,.81))):detail==='ear'?P()+zoom16(290,171,.83,line('M-16 27Q-15 1 -37 -21Q-27 -73 22 -44Q55 -11 11 31Q-8 60 -16 27ZM-20 -18Q11 -41 14 -13Q-14 14 -3 18',7)):P('open')+tr(pipe('M0 0L98 47',sand,13,4),200,197)+lines11(263,177,.62,66,teal);
 if(root==='treat')return side()+bottle(333,135,.86)+drop(280,200,.54)+(detail?reach(272,263,'palm',83,1.21):patch(266,282,.85)+cut(285,269,.72));
 if(root==='wrap')return detail?full(201,5,1)+wrap(167,309,.58,2)+noseArrow(126,314):side()+reach(292,214,'palm',18)+wrap(265,256,.81,38);
 if(z==='heal')return side('happy5')+patch(274,277,.89)+line('M243 293L302 264',7,'#c06d64')+star(302,174,.71)+cue(266,101,.63);
 if(root==='hide')return detail?roof(202,182,1.78)+P('soft',205,196,.54,false,'',0,314):sep16(P('soft',103,172,.68)+silhouette(298,192,.87,gray)+arr(275,321,0,.89));
 if(z==='protect')return sep16(pair()+G(60,265,134,333,153,253,'palm',13,.86))+cue(289,75,.69);
 if(root==='consent')return safe(detail)+cue(292,103,1.08);
 if(root==='interrupt')return safe(detail)+stop16(298,111,.91);
 }

 if(L==='n17'){
 const tie=(x,y,s=1)=>tr(path('M-22 -51H22L12 -23L25 27L0 54L-25 27L-12 -23Z',blue,6)+line('M-12 -23H12',5),x,y,s);
 const case17=(x,y,s=1,c='#bc7142')=>tr(rect(0,-58,62,43,white)+rect(0,0,174,122,c,14)+line('M-84 -29L-47 6H47L84 -29',6)+rect(0,9,32,24,gold,4,5),x,y,s);
 const env=(x,y,s=1)=>tr(rect(0,0,183,116,white)+path('M-89 -52L0 12L89 -52Z',ice,6)+line('M-85 56L-20 1M85 56L20 1',5),x,y,s);
 const crowd=(x,y,s=1)=>tr(silhouette(-88,0,.78,blue)+silhouette(88,0,.78,blue)+silhouette(0,19,.94,teal),x,y,s);
 const exchange=(x,y,s=1)=>tr(arr(0,-25,0,.76,teal)+arr(0,25,180,.76,orange),x,y,s);
 const team=(v,exp='soft',other='soft')=>pair(exp,other)+v;
 const board=(v)=>side()+rect(285,144,182,154,'#0d705a')+v+point11(218,263,19);
 const book=(x,y,s=1)=>tr(path('M0 -38Q-47 -67 -91 -51V53Q-44 36 0 61Q44 36 91 53V-51Q47 -67 0 -38Z',white,7)+line('M0 -38V61M-71 -18L-26 -13M-71 6L-26 11M71 -18L26 -13M71 6L26 11',6,blue),x,y,s);
 const cards=(x,y,s=1)=>tr(card11(-25,-23,.86,blue,0)+card11(24,21,.86,orange,3),x,y,s);
 const tool=(x,y,s=1)=>tr(line('M-56 65L33 -45',22,'#88492e')+path('M-14 -65L10 -89L87 -9L63 15Z',steel,7),x,y,s);
 const job=(v)=>side()+tie(127,293,.75)+v+reach(217,288,'palm',69,.8);
 const rel=(which)=>{
   const child=which.startsWith('cous'), ma=detail==='m'||detail==='u'||detail==='a',fem=child?detail==='a'||detail==='p':which==='aunt';
   const h=head(a,id,301,child?290:158,child?.65:.71,'soft');
   const tiny=(x,y,s,f)=>tr(silhouette(0,0,s,f?orange:teal)+(f?path('M-57 -60L-24 -45L-53 -26Z',gold,4):tie(0,33,s*.47)),x,y,1);
   return line('M200 49V76M93 108V76H303V108M93 187V270'+(child?'M303 187V275':''),8,dark)+dot(200,46,21,steel,6)+tiny(93,149,.67,ma)+tiny(93,306,.5,false)+ring11(93,306,.96,teal)+(child?tiny(303,149,.67,fem):'')+h.back+h.main+ring11(301,child?292:161,1.44,red)+arr(194,child?296:156,0,.57)+tr(dot(0,0,30,white,5)+dot(-4,-4,11,none,4,dark)+(which==='aunt'||which==='cousine'?line('M-4 7V23M-13 16H5',4,dark):line('M4 -12L16 -24M6 -24H16V-14',4,dark)),354,child?344:220,.95);
 };
 if(z==='other')return dot(57,208,24,teal,5)+line('M84 208H277',8,steel)+line('M77 190Q151 13 295 161',14,blue)+arr(296,161,45,.67,blue)+star(332,215,.96);
 if(z==='same')return join5([93,303],x=>star(x,200,1.49,blue))+line('M167 187H230M167 218H230',12,teal);
 if(z==='very')return bar(205,271,2.28)+lines11(314,106,1.02,21);
 if(z==='better'||z==='worse')return line('M48 324H352',10,steel)+many(3,i=>{let h=56+(z==='better'?i:2-i)*68;return rect(101+97*i,315-h/2,67,h,z==='better'?teal:orange)})+arr(191,119,z==='better'?-36:36,1.53,z==='better'?teal:red);
 if(z==='again')return line('M44 230H354',9,steel)+dot(117,230,32,teal,6)+cue(110,118,1.06)+pointer(302,161,1.12)+arr(211,277,0,.88);
 if(z==='next')return rect(77,205,94,109,ice)+cue(77,202,.73)+arr(203,201,0,.98)+rect(319,205,94,109,gold)+lines11(314,125,.89);
 if(z==='both')return many(3,i=>silhouette(84+i*116,116,.62,ice)+arr(84+i*116,218,90,.56)+chip(84+i*116,302,.85));
 if(z==='for')return box11(95,200,1.04)+arr(205,204,0,.72,teal)+silhouette(309,201,.97,blue);
 if(z==='through')return rect(202,87,122,103,ice)+rect(202,313,122,103,ice)+arr(204,199,0,2.54,teal);
 if(z==='together')return oval(200,230,176,118,ice,8)+crowd(199,185,1.05)+star(200,235,.41,white);
 if(z==='work')return case17(194,224,1.62)+tool(275,129,1);
 if(z==='salary')return case17(109,145,.99)+arr(213,197,43,.84)+bank(274,275,1.16)+coin16(184,315,.76);
 if(z==='task')return txt11(196,199,1.74,3)+cue(279,278,1.2);
 if(z==='link')return tr(oval(-60,0,86,48,none,26,blue)+oval(60,0,86,48,none,26,teal)+line('M-119 -30Q-58 -79 5 -22',26,blue),201,196,1.14,-38);
 if(z==='peace')return dot(200,200,147,ice,13,dark)+line('M200 54V344M200 195L98 302M200 195L302 302',16,dark);
 if(z==='friendship')return armPair16(star(200,98,1.05),'happy5','happy5');
 if(z==='love')return P('happy5')+heart5(201,287,1.2)+G(97,270,106,347,153,307,'flat',56,.79)+G(284,270,286,347,248,306,'flat',-52,.79,true);
 if(z==='trust')return armPair16(cue(202,96,.92));
 if(z==='quarrel')return team(burst(202,92,.9),'angry5','angry5');
 if(z==='alone')return P('unsure',83,207,.63,false,'down',0,354)+crowd(298,194,.61)+line('M190 77V349',7,gray);
 if(z==='stranger')return side('unsure')+silhouette(294,252,.99,gray)+q(292,104,.81,red);
 if(z==='neighbor')return roof(103,119,.78)+roof(294,119,.78,teal)+P('soft',100,237,.6,true,'right')+person2(302,237,.6);
 if(z==='colleague')return team(case17(207,307,.78)+tie(103,308,.54)+tie(300,308,.54));
 if(['uncle','aunt','cousin','cousine'].includes(root))return rel(root);
 if(z==='son')return sibling(193,108,.66,'adult','woman','soft',213)+P('soft',206,276,.65)+noseArrow(128,284,0,.86);
 if(z==='twin')return P('happy5',103,204,.67)+P('happy5',297,204,.67)+line('M149 71H253M149 103H253',11,teal);
 if(z==='baker')return job(breadAt(282,187,1.26,15)+wavy16(286,71,.57));
 if(z==='shop')return job(bag16(294,177,.86)+coin16(226,91,.77));
 if(z==='farmer')return job(line('M279 262V115',11,green)+path('M278 192Q196 188 211 111Q279 115 278 192ZM281 160Q277 90 353 83Q354 149 281 160Z',teal,7)+sun(229,64,.59));
 if(z==='builder')return job(tool(282,137,.97)+rect(288,243,148,46,orange,4)+line('M289 220V264',6));
 if(z==='post')return job(env(282,146,1.03)+case17(289,243,.54,blue));
 if(z==='vet')return job(oval(292,209,56,41,sand,7)+many(4,i=>oval(227+i*43,128+(i===0||i===3?21:0),16,24,sand,6))+cross5(292,71,.7));
 if(z==='teacher')return job(book(290,225,.92)+puzzle5(285,101,.59));
 if(z==='therapist')return job(talk11(286,111,1.03,sound11(-30,-10,.54))+board11(284,231,.74));
 if(z==='server')return job(line('M194 257H376',11)+path('M211 243Q216 164 286 162Q356 164 361 243Z',steel,7)+dot(286,149,12,gold,6));
 if(z==='musician')return job(path('M256 202V95L346 70V187H333V107L268 124V202Z',dark,6)+oval(231,206,31,24,dark,6)+oval(318,188,31,24,dark,6));
 if(z==='know')return team(cue(204,110,.74)+G(67,270,112,329,158,248,'point',58,.8));
 if(z==='believe')return talk16(cue(0,-4,.61),'happy5')+reach(142,277,'flat',66,.96);
 if(z==='doubt')return talk16(q(0,-5,.57),'unsure')+reach(146,241,'point',7,.75);
 if(z==='dare')return standing('jump',.79,-6,19)+rect(285,321,161,103,orange)+arr(267,175,-26,1.02,teal);
 if(z==='must')return side('flat')+txt11(285,232,1.12,3)+alert11(302,82,.76);
 if(z==='miss')return side('unsure')+silhouette(298,187,.92,ice)+heart5(246,95,.72)+arr(280,303,180,.96);
 if(z==='promise')return talk16(cue(0,-4,.57))+reach(225,242,'palm',13,1.09);
 if(z==='confide')return team(lock16(205,87,.66)+G(66,265,102,329,155,216,'flat',16,.91),'hush');
 if(root==='trade')return team(exchange(201,97,.98)+(detail==='cards'?cards(143,287,.63)+cards(267,287,.63):detail==='words'?talk11(71,89,.61)+talk11(332,89,.61):dot(128,301,38,blue,6)+rect(278,301,68,68,gold)));
 if(root==='teach')return board(detail?board11(285,142,.89):rect(250,144,48,48,gold)+dot(318,143,25,orange,6));
 if(z==='train')return side()+dial(268,114,.75,63)+standing('run',.46,196,176)+point11(198,271,52);
 if(z==='greet')return team(G(71,269,114,330,200,265,'palm',65,.8)+talk11(106,76,.67));
 if(z==='hire')return team(txt11(195,283,.8)+cue(203,281,.57)+case17(208,91,.61));
 if(root==='deliver')return detail?wheel11(roof(305,105,.74)+box11(275,210,.72)):side()+box11(263,244,1.22)+arm16(229,295)+arr(287,103,0,1.02,teal);
 if(z==='help')return team(G(54,268,123,323,244,277,'flat',65,.91)+arr(205,200,-90,.58,teal),'soft','unsure');
 if(z==='comfort')return team(G(56,269,122,323,249,265,'flat',63,.84)+heart5(204,104,.77)+drop(275,224,.36),'soft','unsure');
 if(z==='forgive')return armPair16(heart5(204,95,.92)+cue(256,114,.52),'soft','happy5');
 if(z==='argue')return team(talk11(95,83,.76,burst(0,-10,.49))+talk11(302,83,.76,burst(0,-10,.49)),'angry5','angry5');
 if(z==='laugh')return team(G(66,269,111,335,174,240,'point',63,.81)+lines11(192,150,.59,36),'laugh','flat');
 if(z==='protest')return side('angry5')+reach(243,262,'palm',18,1.19)+talk11(288,119,1.06,redCross(1,-4,.71));
 if(z==='warn')return team(G(63,264,105,334,183,214,'palm',-7,1.08)+stop16(203,82,.65),'flat','unsure');
 if(z==='reconcile')return team(duoHands()+burst(89,85,.55)+arr(194,85,0,.65,teal)+heart5(295,81,.77),'happy5','happy5');
 if(z==='join')return team(duoHands()+puzzle5(204,231,.7));
 if(z==='earn')return side('happy5')+star(286,140,1.39)+reach(237,263,'palm',65)+cue(321,259,.66);
 if(z==='meet')return team(arr(112,89,0,.78,teal)+arr(280,89,180,.78,teal),'happy5','happy5');
 if(z==='count')return team(arm16(242,296)+line('M150 79H252',10,blue)+dot(139,79,18,blue,5)+dot(260,79,18,teal,5),'unsure');
 if(root==='knock')return side('flat')+(detail?rect(316,202,123,308,sand)+dot(330,231,11,dark):rect(280,303,190,41,sand))+reach(detail?232:258,detail?180:247,'fist',detail?67:146,1.03)+lines11(detail?262:287,detail?179:264,.64,detail?79:113);
 if(root==='leave')return detail?sep16(team(arr(129,85,180,.75)+arr(277,85,0,.75))):standing('walk',.83,-38,47)+arr(254,112,180,1)+box11(307,298,.81);
 }

 if(L==='n18'){
 const tag=(x,y,s=1,r=0,c=red)=>tr(path('M-90 -62H41L97 0L41 62H-90Z',c,8)+dot(51,0,12,white,5)+line('M65 0Q112 -18 114 -63',6,dark),x,y,s,r);
 const cash=(x,y,s=1)=>tr(bank(-18,-16,1)+coin16(44,32,.76),x,y,s);
 const stack=(x,y,n,s=1)=>tr(many(n,i=>oval(0,-i*20,52,19,gold,6)),x,y,s);
 const liquid=(x,y,s=1)=>tr(path('M-48 78L-58 -87H56L47 78Z',ice,8)+path('M-38 68L-49 -36H47L39 68Z',waterBlue,3)+many(4,i=>line('M13 '+(38-27*i)+'h34',6)),x,y,s);
 const food=(x,y,s=1)=>tr(dish(0,40,1.04)+breadAt(23,-13,.94,16)+fruit(-34,6,.92),x,y,s);
 const pan=(x=282,y=271,s=.92,c=orange)=>tr(path('M-90 -8H90Q82 63 0 63Q-81 63 -90 -8Z',blue,7)+oval(0,-9,90,21,c,7),x,y,s);
 const bag=(x=289,y=239,s=.9)=>bag16(x,y,s,blue);
 const shopping=(v,exp='soft')=>side(exp)+v+reach(206,289,'palm',66);
 const order=(v,col=teal)=>pair()+arr(200,92,0,.82,col)+duoHands()+v;
 const store=(x,y,s=1)=>tr(rect(0,11,162,125,white)+rect(-36,21,60,48,ice)+rect(40,33,44,82,sand)+many(5,i=>tr(path('M-18 -78H18V-29Q0 -4 -18 -29Z',i%2?white:red,5),i*36-72,0)),x,y,s);
 const card=(x=269,y=204,s=.97)=>tr(rect(0,0,165,105,blue,13)+rect(-37,-7,40,27,gold,4,4)+line('M-53 25H33',6,white),x,y,s);
 const weigh=(x,y,s=1)=>tr(rect(0,33,207,90,ice,21)+dial(0,34,.44,47,white,11)+rect(0,-22,219,24,steel),x,y,s);
 const calc=(x,y,s=1)=>tr(rect(0,0,122,164,dark,11)+rect(0,-46,91,36,pale,3,4)+many(9,i=>rect((i%3-1)*32,Math.floor(i/3)*31-5,24,22,i===8?orange:white,5,3)),x,y,s);
 const code=(x,y,s=1)=>tr(rect(0,0,146,83,white)+many(10,i=>line('M'+(12*i-55)+' -25v51',i%2?4:10)),x,y,s);
 const sugar=(x,y,s=.51)=>cube12(x,y,s,white);
 const split=(y=200)=>join5([-1,1],i=>arr(286+i*48,y,i>0?0:180,.55,teal));
 const flakes=(x,y,s=1)=>tr(many(7,i=>dot((i%3)*16-16,Math.floor(i/3)*18,6,white,2)),x,y,s);
 const salt=(x=271,y=142)=>tr(rect(0,0,65,79,white,11)+rect(0,39,65,26,steel)+many(3,i=>dot(i*17-17,40,3.5)),x,y,.87,-28)+flakes(x+30,y+63,.74);
 const steam=(x=288,y=168,s=.77)=>wavy16(x,y,s,dark);
 const scan=(x=276,y=104)=>tr(path('M-55 -35H46L67 3L-42 21L-72 50L-96 23Z',red,7)+rect(49,-14,25,66,dark),x,y,.88,42);
 const pot=(c)=>rect(284,288,146,117,steel,23)+oval(284,235,75,20,c,6)+line('M205 267H190M361 267H378',10,dark);
 if(z==='price')return tag(185,207,1.56,-28,orange)+coin16(151,227,1.25);
 if(z==='money')return cash(190,190,1.74)+coin16(107,295,.78,steel);
 if(z==='free')return cash(205,203,1.29)+sign5(198,202,2.05);
 if(z==='costly')return stack(159,302,9,1.27)+arr(296,182,-90,1.47);
 if(z==='discount')return tag(166,203,1.17,-24)+arr(320,203,90,1.39,teal)+tr(line('M-33 34L29 -35',11,white)+dot(-25,-23,12,white)+dot(25,20,12,white),148,210,1.18);
 if(z==='total')return coin16(97,109,.88)+plus(201,109,.65)+coin16(304,109,.88)+line('M65 190H335',9,dark)+rect(201,272,249,118,ice)+coin16(146,270,.9)+coin16(254,270,.9);
 if(z==='change')return bank(155,110,1.35)+arr(299,175,90,.86)+coin16(281,277,.9)+coin16(199,291,.8,steel)+arr(91,283,180,.8,teal);
 if(z==='weight')return weigh(199,220,1.44)+fruit(198,95,1.47);
 if(z==='kilo')return tr(dot(0,-74,46,none,21)+path('M-72 -51H72L111 95H-111Z',dark,9)+'<text x="0" y="56" text-anchor="middle" font-family="sans-serif" font-size="67" font-weight="bold" fill="white">1 kg</text>',200,212,1.26);
 if(z==='litre')return liquid(200,207,1.81)+'<text x="176" y="251" font-family="sans-serif" font-size="68" text-anchor="middle" font-weight="bold">1 L</text>';
 if(z==='number')return many(3,i=>dot(90+i*108,276,42,blue,7))+q(200,117,1.14,red);
 if(z==='double')return fruit(95,199,1.16)+arr(191,193,0,.64,teal)+fruit(294,112,1.18)+fruit(294,283,1.18);
 if(z==='rest')return dish(194,235,1.63)+path('M198 136L276 218L196 242Z',gold,7)+dot(162,212,8,orange)+dot(148,232,6,orange)+noseArrow(194,163,36,.94);
 if(z==='list')return txt11(195,202,1.63,3)+many(3,i=>cue(95,130+i*62,.41))+bag(301,282,.65);
 if(z==='product')return box11(169,221,1.55)+tag(278,130,.83,-41,red);
 if(z==='meal')return food(197,212,1.61);
 if(z==='shop')return side()+bag(279,250,.94)+fruit(304,174,.67)+breadAt(249,158,.62,-21)+arm16(214,266);
 if(z==='customer')return shopping(store(285,142,.91)+card(274,256,.62));
 if(z==='line')return sibling(307,134,.55,'adult','man','soft',258)+sibling(219,182,.62,'adult','woman','soft',311)+P('soft',113,211,.75,true,'right')+arr(104,67,0,1.01);
 if(z==='cashier')return side()+rect(279,277,184,106,steel)+rect(305,173,108,72,dark)+rect(305,173,84,47,ice)+calc(258,272,.58)+arm16(220,266);
 if(z==='rich')return side('happy5')+stack(257,315,8,.91)+stack(321,325,6,.87)+cash(285,115,.9);
 if(z==='debt')return pair('unsure')+cash(194,298,.82)+arr(205,123,0,.68)+dial(205,59,.37,106);
 if(z==='appetite')return side('happy5')+food(297,233,.86)+G(60,247,61,335,150,299,'flat',68,.83)+lines11(289,124,.69);
 if(z==='delicious')return shopping(food(288,236,.83)+heart5(300,111,.83),'happy5');
 if(z==='fresh')return shopping(fruit(294,213,1.32)+star(238,100,.61)+star(335,128,.49),'happy5');
 if(z==='burnt')return shopping(breadAt(290,224,1.03)+rect(289,222,91,87,'#51392d',22,3)+steam(290,103,.88),'unsure');
 if(z==='spoiled')return shopping(fruit(283,216,1.21)+splash16(289,226,.41,'#627e3c')+wavy16(292,117,.55,'#627e3c'),'unsure');
 if(z==='taste')return P('open')+spoon12(249,220,1.16,-52)+G(295,282,323,331,282,254,'hold',3,.86)+lines11(285,168,.54,59);
 if(root==='sell')return order(detail==='bread'?breadAt(203,263,.78):detail?fruit(199,266,.89)+store(294,67,.54):bag(196,267,.6))+coin16(273,302,.58);
 if(z==='owe')return side()+rect(283,274,182,106,steel)+rect(284,286,148,51,white)+bank(274,170,.91)+arr(278,221,90,.5)+arm16(218,180);
 if(z==='refund')return pair()+bag(206,95,.49)+cash(205,283,.67)+arr(192,194,180,.74);
 if(root==='borrow')return pair()+duoHands()+arr(202,90,180,.82)+(detail==='book'?tr(path('M-70 -36Q-36 -50 0 -26Q36 -50 70 -36V46Q26 35 0 54Q-26 35 -70 46Z',white,6)+line('M0 -26V54',6),199,251,.88):detail?bank(201,252,.79):pencil5(203,262,.73,38))+dial(312,75,.48,91);
 if(root==='return')return detail?side()+store(288,137,.92)+box11(263,291,.82)+arr(289,215,-90,.66,teal):order(box11(208,263,.84))+circleArrow(306,73,.55);
 if(root==='scan')return side()+scan()+path('M305 136L337 266H227Z','#ffad9f',3,red)+(detail?box11(283,278,1.12):'')+code(283,266,detail?.79:1.14)+arm16(212,102);
 if(z==='order')return side()+rect(279,322,183,72,ice)+line('M281 289V358',7)+dot(237,322,26,blue,5)+rect(325,322,45,45,orange)+dot(233,155,28,blue,6)+arm16(217,171)+arr(237,236,90,.57);
 if(root==='fill'||root==='unload')return side()+box11(268,119,.79)+arm16(223,162)+arr(281,211,root==='fill'?90:-90,.71,teal)+(detail==='car'?carSmall(295,302,.93):detail?path('M176 245H203L220 317H344L366 260H210Z',ice,7)+dot(234,343,15,dark)+dot(336,343,15,dark):bag(281,302,.69));
 if(z==='wrap')return side()+path('M173 208L270 125L379 204L290 345Z',gold,7)+box11(275,239,.95)+arm16(212,246)+arr(321,117,136,.62);
 if(root==='peel')return side()+tr(path('M-80 -94H80V87H8L22 23L-10 32L14 -28L-23 -16L-27 87H-80Z',detail?white:orange,7)+(detail?line('M-53 -66H55M-53 -40H36',6,dark):star(40,23,.5)),276,241,.94)+arm16(204,285)+split(95);
 if(root==='split')return side()+(detail?fruit(282,246,1.37):breadAt(282,246,1.25))+many(6,i=>line('M280 '+(167+i*28)+'v11',7,white))+split(89);
 if(root==='take')return standing('walk',.83,-29,44)+(detail?rect(269,238,139,91,ice)+line('M202 216H335',7)+fruit(266,252,.45):bag(268,246,.81))+arr(281,105,0,1.1,teal);
 if(z==='finish')return side('unsure')+dish(281,282,.92)+dot(270,272,6,orange)+dot(291,266,4,orange)+arm16(213,287)+progress(0,4,281,132,.71);
 if(root==='check')return side()+calc(285,236,1.17)+point11(199,303,55)+(detail?tag(276,91,.63,-12):plus(266,99,.56)+line('M314 100H360',9));
 if(z==='chill')return side()+rect(306,218,131,258,ice)+line('M240 177H373',8)+ice12(304,138,.49)+fruit(213,257,.76)+arr(294,248,0,.7,teal)+arm16(196,287);
 if(z==='thaw')return side()+ice12(285,114,1.05)+drop(279,240,.79)+drop(339,209,.55)+dish(278,314,.92)+arr(210,221,90,.67,orange);
 if(root==='boil')return side()+(detail?pot(waterBlue):pan(279,286,1.04,orange))+wash5(283,detail?219:256,.76)+steam(284,140,.78)+temp12(214,222,.61,3);
 if(z==='fry')return side()+pipe('M159 267L237 298',dark,18,4)+pan(282,287,.98,gold)+oval(278,270,54,20,white,5)+oval(279,264,20,13,orange,3)+steam(271,168)+arm16(180,274);
 if(root==='season')return side()+salt()+arm16(241,147)+(detail?dish(284,310,.95)+many(5,i=>tr(rect(0,0,102,17,gold,4,4),281,263+i*10,.94,i%2?12:-14)):pan(282,282,.88,teal));
 if(root==='sweeten')return side()+sugar(269,144,.71)+arm16(234,149)+arr(295,204,90,.56)+(detail?rect(345,294,53,55,white)+rect(274,296,115,103,white,21)+oval(275,249,55,13,'#633420',6):pan(288,293,.92,pink));
 if(z==='grate')return side()+dish(288,336,.89)+tr(rect(0,-92,51,36,steel)+rect(0,0,92,162,steel)+many(12,i=>dot(i%3*24-24,Math.floor(i/3)*36-52,6,ink)),299,215,.96,17)+rect(249,163,69,66,gold)+arm16(222,183)+flakes(272,291);
 if(z==='whisk')return side()+tr(pipe('M0 -81V-9',blue,16,5)+oval(0,34,24,57,none,6)+oval(0,34,10,57,none,5),272,205,1,-26)+pan(284,296,.95,gold)+arm16(239,143)+circleArrow(324,110,.59);
 if(z==='drain')return side()+line('M161 178H358',13,dark)+pan(281,185,.91,teal)+many(4,i=>dot(249+22*i,208,5,white))+arm16(201,182)+join5([236,278,320],(x,i)=>drop(x,i===1?317:279,.52));
 }

 if(L==='n19'){
 const forward19=(x,y,s=1,reach9=false)=>{
   const h=head(a,id,223,104,.59,'soft',true,'down',24,true);
   let chair=pipe('M42 147H74L94 260H243L284 351H328',gray,13,5)+path('M72 158H106L121 237H236V264H95Z',teal,8)
     +line('M190 262L221 341M113 262L207 328',10,dark)+dot(226,348,23,dark,7)+dot(226,348,9,white,3);
   let body=h.back+pipe('M148 212L241 220L275 315',pants,42,6)+tr(rect(0,0,67,30,white,11,6)+line('M-25 7H26',3,dark),295,328,1)
     +path('M139 138Q163 111 213 154L164 221H93Z',shirt,7)+pipe('M213 122L193 149',sk,22,5)+h.main;
   let wheel=dot(124,281,86,white,12)+dot(124,281,68,none,6,dark)+join5([0,30,60,90,120,150],r=>tr(line('M0 -66V66',3,dark),124,281,1,r))+dot(124,281,15,teal,6);
   return tr(chair+body+wheel+(reach9?G(175,156,211,188,270,206,'flat',83,.72,true):G(134,161,101,188,150,207,'hold',100,.74,true)),x,y,s)
 };
 const ball=(x,y,s=1,c=white)=>tr(dot(0,0,66,c,7)+path('M-27 -9L0 -31L27 -9L17 24H-17Z',dark,4)+many(5,i=>tr(path('M-15 -62L0 -48L15 -62Z',dark,4)+line('M0 -48V-25',5,dark),0,0,1,i*72)),x,y,s);
 const note=(x,y,s=1,r=0)=>tr(path('M-10 44V-78Q53 -52 36 -3Q29 -36 6 -36V45Z',dark,5)+oval(-18,46,29,23,dark,5),x,y,s,r);
 const medals=(x,y,s=1,c=gold)=>tr(path('M-76 -110H-26L30 -10L6 19Z',blue,7)+path('M28 -110H78L11 22L-22 -12Z',red,7)+dot(0,32,61,c,7)+star(0,29,.86,white),x,y,s);
 const target=(x,y,s=1)=>tr(many(4,i=>dot(0,0,79-20*i,[white,blue,red,gold][i],6)),x,y,s);
 const flag=(x,y,s=1,c=red)=>tr(line('M-50 74V-81',10,dark)+path('M-49 -79Q-13 -101 8 -75Q38 -57 69 -79V-4Q43 15 6 -6Q-21 -21 -49 -4Z',c,7),x,y,s);
 const whis=(x,y,s=1)=>tr(path('M-57 -8H-9L33 -42L79 -37L50 -9L25 0C68 80 -71 92 -57 -8Z',gold,7)+dot(-17,25,17,white,5),x,y,s);
 const net=(x,y,s=1)=>tr(rect(0,0,173,119,ice,3)+many(7,i=>line('M'+(23*i-69)+' -55v110',3,steel))+many(4,i=>line('M-83 '+(24*i-37)+'h167',4,steel))+line('M-93 66V-65H93V66',12,dark),x,y,s);
 const field=(side=false)=>rect(199,204,336,208,green)+rect(199,204,307,180,none,2,6+0)+(side?rect(273,204,145,171,teal,0,0):'')+line('M201 116V292',7,white)+dot(201,203,44,none,6,white)+rect(68,204,46,75,none,0,6)+rect(329,204,46,75,none,0,6);
 const paint=(x,y,s=1)=>tr(path('M-98 -3C-98 -119 97 -101 100 -16Q113 53 52 42Q8 38 27 68Q-64 111 -98 -3Z',sand,7)+dot(-14,31,15,white,5)+join5([red,orange,blue,teal],(c,i)=>dot(-59+i*41,[-6,-39,-42,-13][i],15,c,4)),x,y,s);
 const dash=(x,y,r,s=.84)=>tr(line('M-30 0H39M16 -20L39 0L16 20',10,teal),x,y,s,r);
 const cast=(v)=>side('happy5')+v+arm16(224,252);
 const fly=(x=237,y=182)=>tr(line('M-66 54Q-30 -51 60 -35',7,blue)+dash(54,-34,10,.7),x,y,1);
 const club=(x,y,s=1)=>tr(line('M-24 -82V83',10,dark)+line('M22 -80V84',10,dark)+rect(0,39,102,110,red)+many(4,i=>line('M-38 '+i*22+'h76',5,white)),x,y,s);
 const whirl=(x=276,y=166)=>tr(line('M0 55Q-62 49 -62 -14C-62 -92 57 -97 58 -18',10,teal)+dash(57,-31,75,.88),x,y,1);
 const active=(kind,x=-7,y=26,s=.9)=>standing(kind,s,x,y);
 const raised=(x,y,s=1)=>full(x,y,s,{'-1':G(-40,163,-85,130,-102,77,'palm',-23,.66),1:G(40,163,85,130,102,77,'palm',23,.66,true),exp:'happy5'});
 const gameColor=(x,y,s=1)=>tr(rect(0,0,80,88,white,14)+dot(0,0,8)+dot(-21,-22,8)+dot(21,22,8),x,y,s,-17);
 if(z==='sport')return ball(150,229,1.49)+tr(pipe('M0 72V-85',steel,26,7)+oval(0,-87,58,25,blue,7)+oval(0,87,58,25,blue,7),285,140,1.02,27);
 if(z==='match')return field()+ball(199,201,.75)+flag(69,95,.54)+flag(302,95,.54,blue);
 if(z==='win')return medals(184,211,1.4)+cue(299,108,1.05);
 if(z==='loss')return medals(190,202,1.12,steel)+arr(315,214,90,1.31);
 if(z==='tie')return chip(94,199,1.3,blue)+line('M166 175H233M166 223H233',13)+chip(306,199,1.3);
 if(z==='score')return rect(199,200,330,193,dark)+rect(126,199,119,142,blue)+rect(273,199,119,142,red)+line('M95 162Q130 126 153 163Q172 184 100 239H159M256 171L281 151V241',14,white);
 if(z==='side')return field(true)+noseArrow(276,173,90,.98)+flag(284,235,.57);
 if(z==='round')return circleArrow(200,202,2.04)+gameColor(201,190,1.33);
 if(z==='half')return dial(200,187,1.54,180)+rect(204,286,131,81,gold,13)+line('M184 265V306M224 265V306',13);
 if(z==='action')return dot(68,201,41,ice,6)+dot(165,201,41,steel,6)+ball(299,205,1.1)+arr(168,91,0,1.36,teal);
 if(z==='speed')return path('M49 270A151 151 0 0 1 351 270Z',ice,9)+many(9,i=>tr(line('M0 -127V-106',10,i>5?red:dark),200,269,1,(i-4)*21))+path('M181 249L290 174L210 267Z',red,6)+dot(200,264,19,dark)+line('M72 317H327',8,dark);
 if(z==='balance')return path('M130 328L200 203L271 328Z',gold,8)+rect(200,200,330,22,teal)+chip(90,141,1.04)+chip(310,141,1.04);
 if(z==='music')return note(122,218,1.42,8)+note(272,168,1.31,9)+lines11(299,271,.69,128,teal);
 if(z==='rhythm')return path('M100 342L163 58H239L300 342Z',sand,8)+line('M200 278L290 91',12,dark)+dot(200,279,25,red,6)+rect(266,137,38,23,blue)+line('M127 135Q202 78 276 135',7,teal);
 if(z==='art')return paint(183,213,1.42)+pencil5(294,215,1.38,27);
 if(z==='play')return gameColor(128,225,1.4)+note(279,135,1.02)+ball(254,276,1.06);
 if(z==='fun')return bothhands('laugh')+lines11(68,91,.7,-47,orange)+star(331,85,.71);
 if(z==='player')return full(131,7,1)+ball(272,313,.87)+rect(131,193,52,56,white,6)+star(132,193,.44,blue);
 if(z==='coach')return side()+whis(238,209,.74)+txt11(287,299,.72,2)+arm16(237,333);
 if(z==='ref')return side('open')+whis(217,207,.67)+rect(300,106,76,129,red)+arm16(292,177);
 if(z==='opponent')return pair('flat','flat')+arr(87,90,0,.89,blue)+arr(309,90,180,.89,red)+ball(200,299,.78);
 if(z==='fan')return side('laugh')+flag(313,144,1.12,teal)+arm16(256,213)+lines11(198,218,.56,80);
 if(z==='champ')return P('happy5',196,123,.82)+medals(198,293,.88)+star(315,87,.81);
 if(z==='clumsy')return side('unsure')+reach(226,219,'palm',81)+gameColor(286,314,.75)+arr(297,230,90,.56)+lines11(337,290,.51,61);
 if(z==='careful')return P('flat',131,143,.85,true,'right')+eye16(285,121,.89)+target(289,270,.83)+arr(291,194,90,.47,teal);
 if(z==='bored')return side('unsure')+circleArrow(290,158,.89,gray)+gameColor(307,275,.93)+G(66,259,63,331,104,202,'flat',13,.87);
 if(z==='willing')return side('happy5')+reach(247,210,'fist',11,1.06)+star(317,92,.84)+lines11(242,169,.74,-12);
 if(z==='dance')return active('jump')+note(74,100,.71,-9)+note(320,157,.82,16)+line('M88 246Q60 289 95 313M282 236Q322 266 298 303',10,teal);
 if(root==='aim')return (detail==='wheel'?wheel11(''):side()+point11(209,235,51))+target(309,125,.83)+(detail==='ball'?ball(243,188,.44):arr(246,196,-38,.67,teal));
 if(root==='scorev')return detail==='paper'?side()+txt11(281,237,1.19,2)+cue(294,282,.64)+pencil5(231,211,.89,-40)+arm16(196,164):detail?active('jump',-10,62,.78)+rect(308,95,122,116,ice)+path('M247 126H350L335 197H264Z',white,6)+line('M239 126H356',12,red)+chip(297,129,.76,orange)+fly(200,112):net(281,257,.98)+ball(298,269,.57)+active('run',-4,113,.69)+arr(238,167,25,.83,teal);
 if(root==='dribble')return detail?full(147,6,.99,{turn:true,1:G(43,162,88,199,134,195,'flat',92,.71)})+chip(294,323,.93,orange)+arr(288,255,90,.61):active('run',12,43,.87)+ball(309,332,.61)+dash(317,259,-19);
 if(z==='bounce')return active('jump',-25,42,.79)+path('M38 298Q132 327 242 298L233 332H50Z',blue,6)+arr(273,234,-90,.94,teal)+arr(326,234,90,.94);
 if(z==='bounce.ball')return side()+reach(238,176,'flat',76)+line('M230 200L286 333L347 180M239 354H373',8,dark)+ball(286,302,.63)+dash(342,198,-72);
 if(z==='kick')return active('run',-4,19,.93)+ball(328,294,.6)+dash(331,203,-56,1.25);
 if(root==='block')return (detail?net(197,249,1.74):'')+raised(178,44,.89)+ball(310,110,.69)+lines11(263,103,.6,-21);
 if(root==='cheer')return detail?side('happy5')+board11(288,241,.94)+point11(202,267,60)+star(292,110,.78):bothhands('happy5')+lines11(195,294,.67,180,red)+star(84,85,.66)+star(309,76,.64);
 if(root==='practice')return detail?side()+reach(218,206,'palm',42)+ball(271,151,.55)+circleArrow(310,249,.91):active('run',-5,58,.83)+circleArrow(299,100,1.01);
 if(z==='skatev')return oval(197,320,169,51,ice,6)+active('run',31,53,.79)+line('M260 333H321L328 326M40 251L61 308',7,dark)+ice12(313,98,.79);
 if(z==='skiv')return line('M31 299L315 373Q343 376 365 357M48 283L326 354',13,blue)+line('M99 181L56 287M237 190L180 328',7,dark)+active('squat',4,22,.83)+ice12(319,89,.75);
 if(z==='swing')return active('jump',28,22,.86)+dash(60,265,-90)+dash(326,207,-90)+line('M66 335Q121 253 169 333Q230 248 306 336',7,teal);
 if(root==='stretch')return detail?pipe('M131 309L301 322',pants,49)+rect(314,305,33,61,white)+P('flat',152,119,.75,true,'down',24,319)+G(102,222,193,264,284,293,'flat',109,.8)+arr(280,201,21,.78,teal):full(199,13,.96,{'-1':G(-36,162,-94,133,-124,76,'palm',-29,.65),1:G(36,162,94,133,124,76,'palm',29,.65,true)})+dash(112,57,-130)+dash(283,57,-50);
 if(root==='bend')return detail?forward19(0,47,.9,true)+tr(line('M-31 -42Q11 -46 19 9',12,teal)+dash(18,15,90),307,108):tr(P('flat',162,162,.87,true,'down',5,338),117,-29,.99,21)+arr(317,207,65,.83);
 if(z==='crawl'){const h=head(a,id,279,161,.66,'soft',true,'right',12,true);return pipe('M138 211L145 301H52',pants,45)+rect(49,289,29,63,white)+h.back+path('M127 180Q191 153 255 192L242 241H117Z',shirt,7)+h.main+G(231,211,247,261,247,308,'flat',123,.7)+line('M38 336H361',9,steel)+arr(143,111,0,.92,teal)}
 if(z==='spin')return full(192,5,1,{turn:true})+line('M92 224C4 308 356 323 329 229',12,teal)+dash(318,229,-120,1.04);
 if(z==='juggle')return P('happy5',193,214,.69)+G(143,277,110,332,65,245,'palm',-14,.76)+G(241,275,296,331,322,245,'palm',14,.76)+chip(72,149,.69)+chip(193,64,.68,blue)+chip(320,125,.68,gold)+line('M110 104Q133 84 149 84M243 77Q273 83 282 95',6,teal);
 if(root==='make')return cast(detail?cube12(290,310,.85,teal)+cube12(290,230,.85,orange)+cube12(290,150,.85,blue)+arr(285,66,90,.53):roof(282,270,.96)+cube12(255,96,.63,orange)+arr(323,141,90,.62));
 if(z==='create')return side('happy5')+bulb(283,117,.77)+puzzle5(288,282,.78)+arm16(224,290);
 if(root==='sculpt')return side()+oval(281,309,101,31,steel,7)+(detail?chip(283,262,1.17,teal):path('M240 299Q201 240 254 204L237 161H326L304 205Q366 241 323 299Z',orange,8))+reach(223,243,'flat',32,.83);
 if(z==='sew')return side()+towel12(287,283,1.41)+many(5,i=>line('M'+(230+i*25)+' 292v18',6,white))+line('M250 156L289 270',10,steel)+line('M247 153Q307 73 354 174Q373 237 315 258',7,red)+arm16(252,191);
 if(z==='knit')return side()+club(274,250,1.05)+line('M217 115L329 261M340 116L217 257',11,sand)+arm16(225,237)+dot(336,331,38,red,5)+line('M304 322L350 305M312 339L361 317',6,white);
 if(z==='string')return side()+card11(283,277,1.53,ice,1)+dot(287,283,16,ink)+tr(path('M-14 -85H14L0 75Z',steel,6),268,202,1,-16)+arm16(258,166)+lines11(317,264,.55,47);
 if(root==='collect')return side()+box11(287,302,1.18)+many(3,i=>detail?tr(path('M-9 21Q-58 -7 -32 -26Q0 -46 32 -26Q58 -7 9 21Z',sand,6)+line('M-18 -16L0 18L18 -16',4),221+i*64,233,.75):star(221+i*64,233,.62,[red,blue,teal][i]))+arm16(222,197)+arr(280,126,90,.87,teal);
 if(root==='perform')return detail?side('open')+note(276,93,.82)+dot(234,201,36,steel,7)+pipe('M247 232L298 319',dark,21)+arm16(275,276):rect(202,177,353,276,ice)+join5([66,337],x=>rect(x,172,77,279,red,13))+raised(202,74,.78)+line('M29 363H371',14,'#965821');
 }

 if(L==='n20'){
 const soil='#af6d38',bark='#79462c';
 const cloud=(x,y,s=1,c=white)=>tr(path('M-70 39Q-108 36 -104 3Q-102 -25 -71 -28Q-57 -74 -10 -64Q22 -77 55 -34Q99 -33 99 5Q99 39 60 39Z',c,7),x,y,s);
 const wind=(x,y,s=1)=>tr(line('M-110 -26H27A26 26 0 1 0 3 -58M-87 7H86A25 25 0 1 0 64 -20M-110 44H31A23 23 0 1 1 8 68',13,blue),x,y,s);
 const water=(x,y,s=1)=>tr(path('M-109 0Q-32 -42 35 -21Q123 -23 114 12Q101 50 46 31Q1 58 -53 38Q-123 42 -109 0Z',waterBlue,7)+line('M-57 9Q-20 -9 28 5',6,white),x,y,s);
 const bolt=(x,y,s=1)=>tr(path('M-17 -84H46L9 -15H59L-38 89L-11 13H-64Z',gold,7),x,y,s);
 const seed=(x,y,s=1)=>tr(oval(0,0,35,21,soil,6)+line('M-16 -5Q-2 -13 11 -9',5,sand),x,y,s,-35);
 const leaf=(x,y,s=1,r=0)=>tr(path('M0 36Q-62 -27 0 -73Q66 -18 0 36Z',green,7)+line('M0 61V-38M0 -2L18 -17M0 11L-18 -5',6),x,y,s,r);
 const stem=(x,y,s=1)=>tr(line('M0 -18V81',11,teal)+leaf(-33,9,.71,-54)+leaf(33,1,.69,54),x,y,s);
 const flower=(x,y,s=1)=>tr(stem(0,16,1)+many(6,i=>tr(oval(0,-33,20,32,red,6),0,-39,1,i*60))+dot(0,-39,24,gold,6),x,y,s);
 const tree=(x,y,s=1)=>tr(path('M-14 97L-7 8H14L23 97Z',soil,6)+path('M-6 -102Q52 -112 60 -56Q115 -40 82 9Q57 54 10 27Q-38 66 -68 22Q-104 -13 -65 -53Q-64 -95 -6 -102Z',green,7)+line('M6 46V-29M5 6L-28 -27M6 -3L36 -34',7,bark),x,y,s);
 const ground=(x,y,s=1,c=soil)=>tr(path('M-110 6Q-72 -25 -35 -21Q7 -59 76 -4L106 1L113 44H-111Z',c,6)+dot(-59,19,5,bark)+dot(-23,5,6,bark)+dot(46,28,5,bark),x,y,s);
 const tent=(x,y,s=1)=>tr(path('M-108 65L-12 -76H50L113 65Z',orange,7)+path('M-108 65L-12 -76L69 65Z',gold,7)+path('M-69 65L-16 -21L25 65Z',dark,6),x,y,s);
 const bee=(x,y,s=1)=>tr(oval(-22,-30,24,36,ice,6)+oval(20,-30,24,36,ice,6)+oval(0,12,47,31,gold,6)+line('M-21 -12Q-7 10 -21 35M6 -16Q20 13 6 38',10)+dot(38,6,22,dark,5)+dot(45,-2,5,white),x,y,s);
 const bird=(x,y,s=1)=>tr(path('M-63 -6L-93 -24L-85 16L-54 9Q19 77 62 -14Q59 -66 20 -53Q3 -50 -2 -24Q-31 -34 -63 -6Z',blue,7)+path('M51 -35L88 -18L54 -9Z',gold,5)+path('M-61 -6Q-87 -72 -39 -72Q-8 -57 5 -2Q-20 24 -61 -6Z',ice,6)+dot(32,-31,6)+line('M9 26V57H22M-20 25V57H-8',6,dark),x,y,s);
 const fish=(x,y,s=1,r=0)=>tr(path('M-44 1L-81 -39V40L-44 12Q21 74 82 0Q24 -59 -44 1Z',orange,7)+path('M-21 -10L2 6L-32 21Z',gold,4)+dot(44,-6,7),x,y,s,r);
 const ant=(x,y,s=1)=>tr(many(3,i=>line('M'+(i*38-58)+' -36l20 36 -22 34',8,dark))+dot(-30,0,29,bark,6)+dot(8,0,18,bark,6)+dot(38,0,23,bark,6)+line('M47 -16Q46 -42 62 -48M54 -14Q69 -36 78 -28',6)+dot(47,-5,4,white),x,y,s);
 const mountains=(x,y,s=1)=>tr(path('M-115 66L-30 -92L11 -9L40 -53L117 66Z',steel,7)+path('M-68 -22L-30 -92L2 -26L-29 -41Z',white,5),x,y,s);
 const outdoors=(t='walk')=>standing(t,.79,-8,61);
 const shelter=()=>full(175,101,.71)+path('M37 129L175 27L326 129L304 148L176 62L58 149Z',teal,7)+line('M68 151V358M294 151V358',10,dark);
 const trail=(x,y,s=1)=>tr(path('M-105 83Q57 6 -25 -22Q-96 -56 32 -89H78Q-31 -48 32 -29Q124 -1 -3 83Z',sand,6),x,y,s);
 const binoc=(x,y,s=1)=>tr(rect(0,-14,119,32,dark,6)+join5([-44,44],k=>rect(k,-8,63,95,steel,18)+dot(k,17,36,dark,6)+dot(k,16,26,ice,4)+dot(k-6,7,7,white)),x,y,s);
 const boat=(x,y,s=1)=>tr(path('M-148 -56H148L100 22H-97Z',orange,7)+line('M-80 -28H78',6,white)+water5(0,26,1.22),x,y,s);
 const rower=()=>P('soft',138,139,.68,true,'right',0,301)+boat(181,313,1.04);
 const whorl=(x,y,s=1)=>tr(many(3,i=>tr(line('M-66 0Q0 -36 66 0',8,blue),0,i*30)),x,y,s,26);
 const pick=()=>side()+reach(265,204,'hold',95,.9);
 const handle=(x=251,y=235)=>arm16(x,y,74);
 const sprouts=(x,y,s=1)=>tr(many(3,i=>leaf(40*i-41,0,.69,(i-1)*46)),x,y,s);
 const drops=(x,y,s=1)=>tr(join5([-1,0,1],i=>drop(i*48,i===0?26:0,.6)),x,y,s);
 const rock=(x,y,s=1)=>tr(path('M-90 41L-63 -22L-8 -58L57 -35L87 41Z',gray,7)+line('M-55 32L-31 -3L-1 -21',6,white),x,y,s);
 if(z==='weather')return sun(142,113,1.35)+cloud(241,189,1.13)+drops(234,278,1.26);
 if(z==='nature')return sun(279,109,.96)+mountains(231,207,1.14)+tree(131,209,1.19)+water5(203,306,1.24);
 if(z==='air')return wind(170,191,1.21)+leaf(323,95,.72,59)+leaf(300,293,.89,136);
 if(z==='ground')return rect(202,249,315,119,soil,4)+line('M43 188H360',17,green)+arr(206,96,90,1.23)+many(8,i=>dot(79+(i%4)*82,230+Math.floor(i/4)*46,6,bark));
 if(z==='fire')return path('M188 33Q302 126 270 176Q312 157 313 122Q399 303 240 352C103 398 17 248 108 145Q119 203 159 203Q125 125 188 33Z',red,9)+path('M194 169Q220 220 220 257Q247 252 262 221Q297 316 208 345Q108 333 155 236Q182 249 194 169Z',gold,6);
 if(z==='fog')return mountains(194,182,1.22)+tree(114,239,.87)+many(4,i=>line('M'+(40+(i%2)*30)+' '+(161+52*i)+'h280',24,'#a9c1d5'));
 if(z==='lightning')return cloud(201,134,1.45,steel)+bolt(196,248,1.33);
 if(z==='thunder')return cloud(160,167,1.05,gray)+bolt(137,258,.83)+sound11(265,190,1.23);
 if(z==='flake')return ice12(194,201,2.19)+dot(194,201,24,ice,6);
 if(z==='hail')return cloud(197,129,1.31,steel)+many(7,i=>dot(90+i%4*71,224+Math.floor(i/4)*57,20,ice,6))+line('M53 323H353',9,blue);
 if(z==='storm')return cloud(165,131,1.31,dark)+bolt(103,249,1.05)+wind(253,254,.93);
 if(z==='warm'||z==='chill')return temp12(139,199,1.85,z==='warm'?3:1)+(z==='warm'?sun(286,134,1.07)+wavy16(283,286,.91,red):wind(281,168,.78)+drop(278,292,.89));
 if(z==='mud')return ground(179,220,1.33)+splash16(220,167,1.35,bark)+drop(323,90,.73,waterBlue);
 if(z==='wave')return path('M31 276Q122 260 139 183Q178 20 335 136Q240 120 256 208Q261 270 362 278L361 330H31Z',blue,9)+path('M144 177C136 108 196 72 241 84Q334 70 351 153Q322 147 314 174Q294 153 276 176Q246 133 218 166Q199 131 181 174Z',white,7)+water5(183,273,.96);
 if(z==='puddle')return water(193,224,1.47)+drop(186,103,1)+oval(186,219,52,16,none,5,white);
 if(z==='picnic')return rect(208,310,325,107,red)+many(4,i=>line('M'+(83+i*83)+' 265v90',10,white))+line('M54 303H363',9,white)+P('happy5',121,166,.68,true,'right',0,312)+dish(264,314,.92)+breadAt(286,278,.74)+fruit(226,281,.67);
 if(z==='walk')return tree(281,225,1.19)+outdoors()+sun(79,84,.8);
 if(z==='adventure')return mountains(247,204,1.14)+trail(267,304,.77)+outdoors()+star(297,74,.67);
 if(z==='wet')return P('unsure',192,172,.84)+cloud(198,61,.76,steel)+drops(87,202,.72)+drops(294,214,.72)+drop(202,302,.67);
 if(z==='sunburn')return P('unsure',165,160,.98)+oval(114,193,19,12,red,1)+oval(216,193,19,12,red,1)+sun(321,94,.87)+noseArrow(236,198,180,1.04);
 if(z==='shade')return shelter()+line('M68 352H300',13,teal);
 if(z==='rain'||z==='snow')return cloud(201,118,1.23,steel)+many(3,i=>z==='rain'?drop(110+i*87,239+i%2*49,.86):ice12(106+i*93,226+i%2*61,.57))+arr(339,228,90,.63,blue);
 if(z==='shine')return star(190,202,2.24)+many(8,i=>tr(line('M0 -121V-160',12,orange),190,202,1,45*i));
 if(z==='grow')return ground(192,268,1.36)+seed(179,276,.91)+stem(178,174,1.11)+arr(303,180,-90,.93,teal);
 if(z==='bloom')return stem(93,229,.98)+leaf(93,171,.69)+arr(191,196,0,.56,teal)+flower(297,191,1.19);
 if(z==='freeze')return water(95,223,.69)+arr(208,219,0,.64,teal)+cube12(304,220,1.17,ice)+ice12(298,114,.62);
 if(root==='watch')return detail==='ant'?side()+zoom16(279,222,.98,ant(-3,0,.72))+handle(320,280):side()+binoc(190,157,.83)+arm16(181,195)+(detail?bird(311,220,.84):eye16(307,153,.69)+mountains(271,288,.79));
 if(root==='explore')return (detail?wheel11(''):outdoors())+trail(302,262,.85)+zoom16(271,113,.77,leaf(0,-1,.56));
 if(z==='approach')return side()+mountains(287,268,.85)+pointer(301,147,.85)+point11(226,245,35);
 if(root==='point')return side()+point11(215,240,48)+(detail?trail(301,264,.84):pointer(310,158,.94));
 if(z==='hike')return mountains(280,148,.87)+outdoors()+pipe('M189 219L239 339',soil,9,4)+rect(85,191,52,83,orange,13);
 if(z==='camp')return moon(292,82,.78)+full(114,97,.73)+tent(274,269,1.01);
 if(root==='fish')return (detail?rower():side()+water5(289,331,.8))+line('M174 256L318 53L316 234',8,bark)+fish(310,253,.67,28)+arm16(192,230);
 if(z==='row')return rower()+pipe('M140 196L318 324',soil,13,4)+tr(rect(0,0,45,90,orange),328,329,.76,-53)+arm16(199,237)+arr(284,117,0,.84,teal);
 if(z==='sail')return rower()+line('M244 65V308',9,bark)+path('M258 73L349 232H258Z',gold,7)+wind(302,66,.48);
 if(root==='dig'||z==='unearth')return side()+ground(280,317,.88,detail?sand:soil)+chip(275,275,.67,blue)+handle(223,272)+arr(288,172,z==='unearth'?-90:90,1.01);
 if(root==='sow')return pick()+many(3,i=>seed(261+30*i,236+16*(i%2),.32))+(detail?path('M213 275H359L339 358H231Z',orange,7)+rect(287,276,167,23,soil):ground(284,312,.91));
 if(root==='harvest')return side()+(detail?tree(292,162,.88)+fruit(323,134,.43)+fruit(264,158,.49):sprouts(282,154,1.02))+path('M200 270H362L339 352H223Z',sand,7)+line('M208 272Q211 182 276 201Q344 194 351 272',7,soil)+arm16(244,217)+arr(314,228,90,.51);
 if(root==='plant')return (detail?wheel11(''):pick())+(detail?line('M239 240H374M260 245V344M355 246V344',13,bark)+flower(299,159,.75):ground(280,310,.88)+flower(301,242,.82)+line('M229 165L261 291',10,bark)+oval(258,272,17,32,steel,5));
 if(z==='mow')return standing('walk',.77,-28,80)+line('M163 218L259 324',12,dark)+rect(295,307,145,64,red)+dot(249,339,23,dark,6)+dot(337,339,23,dark,6)+sprouts(347,242,.59)+line('M33 368H371',9,green);
 if(root==='pick')return pick()+ground(286,318,.9)+(detail?sprouts(273,176,1):flower(263,155,.79))+line('M264 208L252 253M265 217L292 236',6,bark)+arr(349,197,-90,.81,teal);
 if(root==='climb')return (detail?rock(273,299,1.29)+rock(320,184,.76):mountains(251,265,1.14))+standing('walk',.66,-14,71)+arr(283,95,-48,.91,teal);
 if(root==='shelter')return shelter()+(detail?sun(333,62,.65):drops(347,181,.45)+cloud(335,72,.48,gray));
 if(root==='swat')return side('flat')+reach(235,236,'palm',-14,1.23)+(detail?tr(oval(-22,-18,34,20,ice,6)+oval(23,-18,34,20,ice,6)+oval(0,5,21,41,dark,6)+dot(0,-28,21,ink)+dot(9,-34,5,white),324,98,.85,42):bird(317,99,.69))+arr(272,158,-44,.76);
 if(z==='ride')return pipe('M103 254L85 353M277 263L293 353',soil,27,5)+line('M90 232Q33 235 34 317',22,bark)+oval(179,246,126,52,soil,7)+path('M230 243Q235 154 288 117L300 84L315 124L369 170Q371 211 327 190L302 179L286 258Z',soil,7)+dot(308,140,6)+P('happy5',173,104,.61,true,'right',0,222)+pipe('M166 230L190 309',pants,30,6)+rect(198,313,45,22,white)+G(139,178,198,218,266,201,'hold',71,.67,true)+line('M267 202L350 176',6);
 if(z==='follow')return outdoors('run')+bird(312,142,.74)+arr(301,249,0,.91,teal);
 if(root==='release')return side()+reach(242,276,'palm',67,1.13)+(detail?bird(291,132,.87):tr(oval(0,-8,52,69,red,7)+line('M0 59Q-35 73 -10 117',5),302,118,.82))+arr(213,110,-64,.66,teal);
 if(root==='look')return side('happy5')+heart5(260,116,.67)+(detail?sun(287,252,.96)+water5(280,287,.79):flower(289,245,.92));
 if(z==='save')return side()+path('M202 153Q255 147 287 116Q331 147 369 152Q372 287 287 330Q194 288 202 153Z',ice,7)+tree(288,220,.65)+reach(235,321,'palm',81,.74);
 }

 const arch21=(x,y,s=1,c=ice)=>tr(rect(0,0,141,191,c)+line('M0 -96V95M-70 -8H70',7),x,y,s);
 const tower21=(x,y,s=1)=>tr(rect(0,0,150,207,pale,6)+many(6,i=>rect(-33+i%2*66,-70+Math.floor(i/2)*59,36,33,blue,2,5))+rect(0,83,44,41,orange,2,5),x,y,s);
 const bed21=(x=198,y=313,s=1)=>tr(rect(0,-27,321,68,blue,25)+rect(-115,-67,87,35,white,15)+line('M-158 -114V37M-158 2H158V37M158 2V-48',16,dark),x,y,s);
 const ripple21=(x,y,s=1)=>tr(many(3,i=>tr(line('M-67 0Q-6 -27 31 -6Q47 1 66 -10',8,blue),0,i*24-17)),x,y,s);
 const key21=(x,y,s=1,r=0)=>tr(path('M-31 -12H84V27H64V10H44V27H25V10H-31A43 43 0 1 1 -31 -12Z',gold,7)+dot(-80,-1,10,white,6),x,y,s,r);
 const table21=(x=297,y=302,s=1)=>tr(line('M-62 0V82M60 0V82',14,dark)+rect(0,0,167,18,sand,5,6),x,y,s);
 const hold21=(v,e='soft',x=214,y=283,r=65)=>side(e,'down')+reach(x,y,'hold',r,.8)+v;
 const spark21=(x,y,s=1,c=gold)=>tr(path('M-11 -12L0 -62L12 -12L55 0L12 11L0 65L-11 12L-57 0Z',c,6),x,y,s);
 const worry21=(ex='unsure',angle=0,gaze='down')=>P(ex,193,167,1,false,gaze,angle,371);
 const down21=(x=212,y=287)=>reach(x,y,'flat',96,.82);
 const hand21=(m=252,b=259,t='flat',r=72)=>G(249,270,290,337,m,b,t,r,.9);
 const ball21=(x,y,s=1,c=red)=>tr(dot(0,0,49,c,7)+line('M-28 -11Q-20 -31 0 -30',8,white),x,y,s);
 const tiles21=(x,y,s=1)=>tr(many(3,i=>rect(i*47-47,0,42,39,[orange,teal,blue][i],5,5)),x,y,s);
 const pc21=(x,y,s=1)=>tr(screen(0,-12,1)+many(3,i=>line('M-51 '+(i*23-39)+'h'+(i===2?53:100),6,dark)),x,y,s);
 const body21=(ex='soft',r=0)=>P(ex,182,139,.91,false,'',r);


 if(L==='n21'){
 const day=(i,active)=>cal(66+134*i,218,.78,active?dot(0,20,23,gold,6):dot(0,20,12,steel),active);
 const heater=(x,y,s)=>tr(rect(0,0,181,88,red,18)+many(5,i=>rect(-70+35*i,0,25,119,white,10,5)),x,y,s);
 const column=(x=342)=>rect(x,204,55,339,pale,3);
 const tears=(c=blue)=>drop(214,208,.4,c)+drop(248,251,.46,c);
 const smoke=(x,y,s)=>tr(path('M-29 94C16 41 -65 63 -31 1C-3 -28 -78 -55 -3 -111Q-30 -75 7 -43C94 24 -14 12 23 51Q44 93 -29 94Z',gray,6),x,y,s);
 const cushion=(x,y,s=1)=>tr(rect(0,0,168,163,teal,45)+rect(0,76,185,48,teal,22)+rect(-79,52,48,88,teal,20)+rect(79,52,48,88,teal,20),x,y,s);
 const cable=line('M204 45H373',10,dark);
 const suds=(x,y,s=1)=>tr(wash5(0,0,1)+wash5(51,-38,.7)+wash5(34,23,.61),x,y,s);
 const bedHead=(e)=>P(e,170,168,.82,false,'',-9,300)+bed21(197,337,1);
 switch(z){
 case 'after':case 'before':return many(3,i=>day(i,i===(z==='after'?2:0)))+arr(201,103,z==='after'?0:180,1.25)+line('M48 313H351',8,dark);
 case 'recent':return line('M34 230H365',13,dark)+dot(351,230,23,teal,7)+dial(260,226,.79,-50)+arr(217,89,0,.85);
 case 'since':return cal(111,146,1,checkMark(0,20,.58))+line('M115 249V333M115 288H275',12)+arr(304,289,0,1,teal);
 case 'times':return circleArrow(193,203,1.72,blue)+dot(200,203,30,orange,7);
 case 'second':return dial(187,212,1.68,60)+line('M187 212L230 128',7,red)+path('M192 114L208 115L206 139Z',red,5);
 case 'midnight':return dial(177,236,1.54)+moon(303,80,1);
 case 'instant':return hourglass(187,208,1.26)+rays(310,125,-33,1.5);
 case 'future':return line('M35 289H360',14,dark)+dot(70,288,24,teal,8)+arr(189,225,0,1.26)+cal(295,114,.95,star(0,17,.64));
 case 'heat':return heater(198,272,1.67)+wavy16(197,101,1.5,red);
 case 'power':return path('M181 47H280L219 165H307L136 369L178 227H92Z',gold,11);
 case 'ceiling':return arch21(197,220,.96)+line('M51 338V68H349V338',12,dark)+line('M52 69H350',24,red)+arr(199,164,-90,1.03);
 case 'floor':return tower21(166,202,1.56)+rect(166,186,221,77,gold,3)+rect(115,186,55,49,pale)+rect(217,186,55,49,pale)+arr(337,186,180,.81);
 case 'above':return rect(202,298,271,65,steel)+ball21(201,118,1.34)+line('M57 211H345',6,dark);
 case 'vertical':case 'horizontal':return tr(line('M0 -144V144',30,teal)+arr(0,-118,-90,.87,teal)+arr(0,118,90,.87,teal),200,200,1,z==='vertical'?0:90);
 case 'among':return many(9,i=>dot(91+i%3*108,91+Math.floor(i/3)*108,39,i===4?red:pale,8));
 case 'hole':return oval(198,226,169,87,sand,7)+oval(198,217,119,62,'#855331',7)+path('M81 219Q89 100 314 187Q145 153 110 258Z',ink,2);
 case 'dust':return line('M32 329H361',12,dark)+many(21,i=>dot(60+(i*179)%277,107+(i*79)%203,4+Math.floor(i/3),i%2?gray:'#ac8d71',3))+ripple21(157,81,.83);
 case 'smoke':return smoke(142,196,1.44)+smoke(259,232,1.04)+line('M57 342H341',12);
 case 'independent':return full(151,16,.94,{turn:true})+checkMark(305,152,1.3);
 case 'together':return standing('walk',.84,-19,41)+tr(movement({...a,colors:{...a.colors,clothes:orange}},id+'b','walk'),159,92,.7);
 case 'visitor':return rect(294,222,157,289,sand)+dot(252,237,15,gold,5)+side('happy5')+reach(223,185,'fist',51)+rays(270,142,-36,1);
 case 'owner':return hold21(key21(280,265,.86,-14)+roof(295,111,.85));
 case 'nightmare':return bedHead('unsure')+moon(311,91,.75)+drop(257,144,.42)+burst(68,88,.6);
 case 'awake':return bedHead('flat')+moon(328,75,.65)+dial(313,204,.64,90);
 case 'comfy':return cushion(201,217,1.59)+standing('sit',.85,21,47);
 case 'calm':return worry21('rest5',-5)+ripple21(315,235,.72);
 case 'position':return standing('sit',.92,9,5)+line('M98 162V252H191V347',9,red);
 case 'support':return side('soft')+reach(249,246,'hold',72)+pipe('M264 346V223Q265 183 305 208',orange,21,6);
 case 'accident':return side('open')+carSmall(300,288,.91)+burst(249,241,.57)+alert11(311,104,.86);
 case 'risk':return standing('walk',.71,-1,70)+path('M44 338H258V388H44Z',sand,6)+alert11(303,148,1.2);
 case 'hit':return worry21('unsure',-13)+burst(291,145,.79)+arr(346,77,140,.65);
 case 'burn':return side('unsure')+reach(220,286,'palm',29)+splash16(244,240,.36)+wavy16(305,134,.9,red);
 case 'busy':return hold21(box11(296,266,.99)+box11(296,138,.79),'unsure');
 case 'covered':return bedHead('rest5')+rect(232,289,254,95,teal,26)+line('M126 246V326',7,white);
 case 'wet':case 'wet.shirt':return hold21((detail?top5(290,280,.76):dish(294,316,.81))+many(3,i=>drop(257+i*38,132+i%2*47,.59))+splash16(301,289,.43,waterBlue));
 case 'air':case 'air.room':return (detail?bed21(277,320,.66):standing('push',.67,-35,87))+arch21(289,133,.93)+path('M222 45L161 84V233L222 222Z',pale,6)+ripple21(195,152,.75)+arr(213,276,180,.7,blue)+(detail?full(80,105,.7):'');
 case 'move':return hold21(box11(294,276,.97)+roof(328,96,.6)+arr(236,96,0,.64));
 case 'live':case 'live.flat':return side()+(detail?tower21(305,165,.88):roof(297,162,.94))+heart5(246,311,.76);
 case 'bed':return side('soft','down')+sibling(278,243,.53,'child','neutral','rest5',340)+bed21(264,339,.74)+moon(309,75,.7);
 case 'lift':return body21()+G(253,246,321,199,316,106,'palm',0,.82)+arr(77,123,-90,.91);
 case 'lift.box':return hold21(box11(283,166,1)+arr(338,314,-90,.8),'soft',206,193,24);
 case 'watch':return side('soft')+moon(304,80,.86)+pc21(282,267,.97);
 case 'up':return standing('walk',.71,-7,72)+path('M162 343H222V281H284V219H353V343Z',ice,8)+arr(280,124,-47,1.25);
 case 'hang':case 'hang.shirt':return cable+hold21((detail?top5(291,132,.84):towel12(297,146,.96))+rect(267,54,17,46,orange,3,5)+rect(320,54,17,46,orange,3,5)+arr(326,291,-90,.85),'soft',224,197,33);
 case 'dirty':return side('flat')+reach(228,242,'palm',70)+splash16(278,235,.54,'#835136')+splash16(123,320,.58,'#835136');
 case 'stain':return hold21(top5(286,191,.94,ice)+splash16(293,208,.48,red)+drop(323,81,.57,red),'unsure');
 case 'pop':return side('open')+point11(203,263,49)+burst(304,156,1.11)+line('M302 225Q328 244 307 271T314 358',6);
 case 'fall':return tr(standing('walk',.81,-130,-146),178,216,1,44)+line('M25 364H370',9)+arr(327,238,90,.83);
 case 'drop':case 'drop.ball':return side('flat','down')+reach(201,197,'flat',80)+(detail?ball21(294,294,.89):cube12(289,298,.75))+arr(352,205,90,.61);
 case 'lean':return column(293)+tr(full(0,0,.9,{turn:true,1:G(35,160,78,167,107,117,'flat',10,.68)}),137,28,1,-14);
 case 'lean.table':return side('flat')+table21(286,284,1.09)+down21(231,255)+arr(317,158,90,.85);
 case 'reach':return side('soft')+reach(241,177,'palm',59)+fruit(347,117,.82)+line('M299 164H389',11,dark);
 case 'reach.wheel':return seatedMobility(-13,25,.89,true)+fruit(318,194,.82)+table21(311,246,.93);
 case 'get':return hold21(ball21(287,285,1.12)+arr(292,125,180,.94),'happy5');
 case 'place':case 'place.shelf':return hold21((detail?line('M206 239H384',14,dark):table21(295,298,1))+cube12(290,detail?182:242,.93)+arr(281,detail?78:115,90,.73),'soft',216,detail?198:263,70);
 case 'kneel':return tr(standing('squat',.78,6,66),0,-38)+pipe('M169 285L195 331H95',pants,33)+line('M43 356H363',9,dark)+arr(311,221,90,.93);
 case 'unhook':return line('M296 44V88Q296 118 319 102',13)+hold21(rect(295,247,147,120,sand)+rect(295,247,114,89,white)+line('M239 186L294 145L350 186',6)+arr(228,115,-90,.76));
 case 'bump':return column(294)+P('unsure',159,168,.87,true,'right',15)+burst(253,174,.58);
 case 'slam':return rect(310,226,123,273,sand)+dot(282,240,12)+side('flat')+down21(202,245)+burst(246,101,.66)+arr(328,50,180,.69);
 case 'soap':case 'soap.clothes':return side('soft','down')+(detail?top5(290,260,.84):reach(223,274,'palm',67))+suds(256,244,1.02)+rect(304,175,94,50,pink,19)+wash5(275,100,.62);
 case 'flat':return table21(293,312,.95)+side('flat','down')+oval(294,285,76,21,sand,6)+down21(234,237)+arr(304,148,90,.88);
 case 'smooth':return side('soft','down')+path('M184 328L202 291L224 323L242 296H376V346H184Z',blue,6)+down21(235,267)+arr(295,173,0,1.01);
 case 'undo':return hold21(line('M213 299Q224 203 311 252T349 189M232 255Q286 289 325 260T384 302',13,teal)+arr(263,142,180,.57)+arr(342,142,0,.57));
 case 'clear':return side('flat','down')+pipe('M279 303V339H374',gray,44)+rect(282,287,189,29,pale)+line('M286 94V235',17,dark)+path('M229 270Q286 170 344 270Z',red,7)+arm16(248,180,38)+arr(353,174,-90,.68);
 case 'cover':case 'cover.dish':return hold21((detail?dish(293,319,.93):box11(293,286,.91))+path('M199 194Q285 149 375 194V230Q285 192 199 230Z',teal,7)+arr(300,88,90,.81));
 case 'fold':return hold21(path('M203 326L215 160H352L378 326Z',ice,7)+path('M203 326L233 234L362 243L378 326Z',blue,6)+arr(291,138,90,.89));
 case 'supervise':return side('flat')+eye16(296,143,.93)+roof(297,300,.76);
 case 'supervise.child':return side('soft')+sibling(304,247,.61,'child')+eye16(309,90,.77);
 case 'reuse':return hold21(glass12(291,277,.8)+circleArrow(295,106,.8,teal));
 case 'overflow':return side('open')+glass12(285,249,1.02)+splash16(284,184,1,waterBlue)+drop(365,272,.62)+drop(229,312,.56);
 }
 }

 if(L==='n22'){
 const value=['eleven','twelve','thirteen','fourteen','fifteen','sixteen','seventeen','eighteen','nineteen','twenty'].indexOf(z)+11;
 const digit=(x,y,d,s=1)=>tr(line(['M0 -60C-52 -60 -52 60 0 60C52 60 52 -60 0 -60Z','M-30 -35L3 -60V56M-24 56H31','M-37 -27C-37 -71 37 -76 37 -28Q37 -9 -38 56H40','M-34 -47Q27 -79 30 -37Q34 -4 0 -4Q34 -4 34 30Q34 72 -36 50','M19 60V-58L-43 23H42','M35 -56H-29L-32 -6C54 -42 58 90 -33 51','M23 -61Q-42 -29 -36 29C-31 76 39 65 37 22C35 -20 -27 -23 -34 16','M-41 -55H40L-14 58','M0 -3C-48 -9 -45 -59 0 -59C45 -59 48 -9 0 -3C-60 7 -42 61 0 61C42 61 60 7 0 -3','M-22 60Q39 29 36 -29C31 -76 -39 -65 -37 -22C-35 20 27 23 34 -16'][d],17,dark),x,y,s);
 if(value>10)return digit(132,137,Math.floor(value/10),1.48)+digit(269,137,value%10,1.48)+many(value,i=>dot(46+i%10*34,286+Math.floor(i/10)*41,13,i<10?teal:orange,4));
 const abc=(x,y,s=1)=>tr(line('M-91 29L-68 -30L-46 29M-82 10H-53',10,dark)+path('M-21 -28H2Q32 -13 1 0Q34 13 3 27H-21Z',none,9,red)+line('M-19 0H5',8,red)+line('M86 -21C39 -56 31 54 86 23',10,teal),x,y,s);
 const web=(x,y,s=1)=>tr(dot(0,0,94,ice,7)+oval(0,0,43,94,none,6)+line('M-91 0H91M-79 -49Q0 -27 79 -49M-79 49Q0 27 79 49M0 -93V93',6),x,y,s);
 const emotion=(x,y,s=1,up=true)=>tr(dot(0,0,53,up?gold:ice,6)+dot(-18,-11,6)+dot(18,-11,6)+line(up?'M-20 12Q0 37 20 12':'M-20 23Q0 -2 20 23',7),x,y,s);
 const stressed=(a=0)=>worry21('unsure',a)+drop(271,172,.56)+drop(308,121,.43);
 const triple=(v=0)=>many(3,i=>card11(282,100+102*i,.75,[red,blue,teal][i],v?i:0));
 const textcard=(s=1)=>txt11(299,210,s);
 const combo=(e='flat')=>duo11(e,'soft',100,174)+duoHands();
 const dotted=(x,y,s=1)=>tr(many(12,i=>tr(dot(0,-60,6,dark),0,0,1,i*30)),x,y,s);
 switch(z){
 case 'net':return web(192,193,1.68)+path('M234 201L363 266L307 280L338 352L304 364L275 296L234 333Z',white,9);
 case 'wifi':return many(3,i=>tr(line('M-64 46Q0 -10 64 46',14,teal),200,48+i*68,2.35-.54*i))+dot(200,316,27);
 case 'many':return many(30,i=>dot(52+i%6*59,76+Math.floor(i/6)*61,22,teal,5));
 case 'alphabet':return abc(200,198,1.78);
 case 'rhombus':return path('M200 34L336 200L200 366L64 200Z',teal,11);
 case 'that':return many(3,i=>rect(85+115*i,255,92,98,i===2?gold:pale,9))+arr(315,119,90,1.18);
 case 'me':return body21('soft')+hand21(277,279,'point',265)+arr(94,303,0,.84);
 case 'self':return body21('soft')+circleArrow(205,289,.93,teal);
 case 'expression':return side('happy5')+emotion(294,125,.94)+emotion(323,257,.87,false);
 case 'feelings':return body21()+heart5(182,292,.95)+emotion(302,76,.8)+emotion(325,190,.79,false);
 case 'anxious':return stressed(-9)+q(63,122,.69);
 case 'upset':return worry21('unsure',12)+line('M65 113L43 87M73 85L62 59',10,red)+hand21(217,292,'fist',-37);
 case 'nervous':return worry21('unsure',-5)+G(116,276,99,333,161,256,'fist',22,.81)+hand21(207,260,'fist',-23)+rays(290,247,31,.96)+rays(81,248,176);
 case 'distracted':return P('flat',136,141,.84,true,'right',2)+book5(184,306,1.03)+ball21(321,99,.86)+rays(275,124,153,.65);
 case 'displeased':return worry21('angry5',-6)+hand21(268,265,'palm',30)+redCross(320,139,.7);
 case 'shame':return worry21('unsure',11)+hand21(229,212,'flat',-16)+G(133,276,69,328,151,212,'flat',11,.9,true);
 case 'jealousy':return duo11('angry5','happy5')+star(304,309,.86)+eye16(175,77,.56);
 case 'delighted':return worry21('laugh',-8,'')+spark21(64,109,.66)+spark21(323,149,.82);
 case 'stress':return stressed(4)+line('M41 226L62 189L43 169L68 125M293 68L314 42L332 64L356 45',10,red);
 case 'nice':return side('happy5')+wave5()+heart5(254,95,.58);
 case 'serious':return P('flat',201,150,1.03,false,'',0,358);
 case 'confused':return worry21('unsure',11,'right')+q(309,79,.78)+q(79,75,.53,teal);
 case 'patient':return side('soft')+hourglass(295,190,.96)+checkMark(291,330,.69);
 case 'satisfied':return body21('happy5',-6)+checkMark(302,155,1.09)+hand21(227,285,'flat',-83);
 case 'odd':return side('unsure')+many(3,i=>card11(278,89+110*i,.85,i===1?orange:teal,i===1?2:0))+q(365,191,.48);
 case 'great':return side('laugh')+reach(238,258,'fist',36)+star(304,139,1.26)+rays(312,54,-77,1);
 case 'express':return talk16(talkdots(),'open')+heart5(113,305,.68)+arr(251,209,-38,.69,teal);
 case 'express.aac':return talk16(talkdots())+board11(281,292,1.05)+point11(173,284,79);
 case 'feel':return body21('soft')+heart5(173,274,.89)+hand21(239,289,'palm',-72)+rays(345,265,-12);
 case 'feel.body':return side('soft','down')+reach(249,261,'palm',26)+rays(302,178,-32)+rays(331,235,11);
 case 'worry':return duo11('flat','unsure')+talk11(114,66,.74,alert11(0,-10,.58))+drop(361,194,.47);
 case 'surprise':return duo11('happy5','open')+box11(204,298,.88)+star(199,192,.68)+rays(354,91,-40);
 case 'mix':return side('unsure')+card11(268,98,.81,red)+card11(322,276,.85,teal,1)+arr(255,221,-115,.64)+arr(340,145,67,.61)+q(145,305,.64);
 case 'dislike':return duo11('flat','angry5')+heart5(201,277,.83)+redCross(199,280,.86);
 case 'fear':return side('unsure')+path('M304 52L376 205H233Z',gold,8)+alert11(304,151,.63)+reach(233,286,'palm',33);
 case 'appear':return focus16(dotted(296,100,.84)+arr(296,191,90,.57)+ball21(294,303,1.03)+spark21(356,248,.45));
 case 'exist':return side('soft')+ball21(293,199,1.01,teal)+checkMark(297,309,1.03);
 case 'chat':return duo11('open','happy5',94,218)+talk11(108,84,.85)+talk11(285,90,.9,talkdots(),ice);
 case 'chat.wheel':return seatedMobility(-30,128,.66)+person2(307,230,.61,'open')+talk11(106,76,.81)+talk11(281,80,.8,talkdots(),ice);
 case 'deceive':return talk16(rect(0,-7,57,57,blue),'flat')+card11(282,295,1,red)+redCross(211,205,.5);
 case 'copy':return hold21(rect(286,233,175,108,steel)+rect(286,217,129,27,dark)+txt11(286,288,.6)+txt11(286,119,.6)+dot(353,253,8,teal,4));
 case 'list':return focus16(triple()+many(3,i=>digit(355,100+i*102,i+1,.47)));
 case 'list.cards':return focus16(triple(1)+arr(358,196,90,.78));
 case 'pass':return combo()+card11(194,282,.69,teal,2)+arr(204,98,0,.82);
 case 'pass.note':return combo('soft')+txt11(195,298,.72)+arr(204,111,0,.75);
 case 'draw':case 'draw.line':return hold21(rect(282,254,174,196,white)+line('M223 262H319',8,blue)+(detail?rect(281,292,157,39,gold,2)+many(8,i=>line('M'+(219+i*18)+' 275v13',4)):'')+pencil5(338,167,1,14));
 case 'translate':return side('open')+talk11(290,96,1,abc(0,-8,.66))+arr(291,188,90,.58,teal)+talk11(291,286,.99,line('M-46 2Q-46 21 5 5Q36 5 36 -19M54 -36V3',7)+dot(-12,23,4));
 case 'complete':return hold21(puzzle5(288,210,.86)+checkMark(290,92,.72));
 case 'complete.form':return hold21(textcard(1.08)+checkMark(262,259,.64)+pencil5(323,244,.76,37));
 case 'start':return focus16(rect(294,235,144,141,teal,21)+path('M273 195L337 235L273 275Z',white,6)+rays(294,128,-90));
 case 'start.game':return hold21(dice(288,263,.87,23)+arr(275,112,0,.87,teal),'happy5');
 case 'lose':return side('unsure')+dotted(287,283,1.16)+key21(294,290,.55,-22)+q(300,102,.88);
 case 'solve':return side('happy5')+puzzle5(289,269,.84,3)+bulb(294,104,.84)+checkMark(337,314,.68);
 case 'gather':return hold21(tiles21(288,283,1.11)+arr(248,175,0,.56)+arr(336,175,180,.56));
 case 'gather.people':return side()+silhouette(259,287,.56,teal)+silhouette(332,287,.56,orange)+arr(243,149,0,.54)+arr(341,149,180,.54);
 case 'download':case 'download.mobile':return focus16((detail?phone5(294,268,1.09):screen(290,278,1.02))+arr(290,155,90,1.29,teal));
 case 'get':return combo('happy5')+star(155,294,.88)+arr(213,81,180,.81,teal);
 case 'own':return hold21(heart5(122,300,.63)+ball21(285,267,1.16)+arr(273,127,166,.8));
 case 'order':return focus16(many(3,i=>rect(290,95+i*107,68+i*45,64,[red,gold,teal][i]))+arr(350,144,90,.57));
 case 'represent':return side()+fruit(128,303,.71)+arr(222,260,-42,.51)+rect(306,152,135,151,white)+fruit(306,154,.87);
 case 'yell':return side('open')+rays(200,177,0,2.13,red)+rays(277,177,0,2.66,red);
 case 'locate':case 'locate.map':return focus16((detail?path('M212 209L263 183L318 206L374 179V321L321 350L260 331L212 351Z',pale,7)+line('M260 191V325M321 206V345',5,teal):roof(296,279,.87))+pin11(297,138,.99));
 case 'guess':return side('unsure')+card11(300,271,.97,teal,2)+rect(278,269,110,114,dark)+q(278,267,.54,white)+bulb(297,100,.79);
 case 'giveout':return combo('soft')+many(3,i=>card11(125+i*77,298,.62,[red,blue,gold][i],i))+arr(209,78,0,1.07);
 case 'reward':return combo('happy5')+star(223,278,1)+checkMark(309,82,.7);
 case 'delete':case 'delete.text':return focus16((detail?txt11(294,209,1.09):screen(291,205,1))+redCross(290,207,.9));
 }
 }

 if(L==='n23'){
 if(!a.isNeutral&&['young','old','adolescence'].includes(z)){a.age={young:'child',old:'senior',adolescence:'teen'}[z];if(a.age==='child'||a.age==='teen')a.beard='none'}
 const woven=(v)=>rect(200,201,284,284,ice,21)+v;
 const cloth=(x,y,s=1,c=blue)=>top5(x,y,s,c)+line('M'+x+' '+(y-40*s)+'v'+(118*s),5,dark);
 const stripe=(i)=>line('M78 '+(92+i*54)+'h244',23,teal);
 const petal=(x,y,s=1)=>tr(many(5,i=>tr(dot(0,-37,23,pink,5),0,0,1,i*72))+dot(0,0,24,gold,5),x,y,s);
 const bar=(x,y,s=1,c=gold)=>tr(path('M-112 31L-77 -38H70L116 22L94 53H-107Z',c,7)+path('M-76 -38L-49 -64H95L70 -38Z',pale5,6)+path('M70 -38L95 -64L137 24L94 53L111 20Z',c,6)+line('M-52 -15H9',8,white),x,y,s);
 const shoe=(x,y,s=1,b=false,c=red)=>tr(path(b?'M-73 -122H2L0 -25L40 -7Q75 -6 78 37H-74Z':'M-73 -32Q-52 0 -20 -40L28 -9Q87 -4 78 37H-74Z',c,7)+rect(2,35,161,20,white,6,6)+line('M-12 -29L-24 -12M7 -17L-4 1',6,white),x,y,s);
 const zip=(x,y,s=1)=>tr(line('M-25 -61L0 0L24 -61M0 0V63',12,dark)+many(5,i=>line('M-14 '+(i*12+8)+'h28',5))+rect(0,6,22,43,gold,8,5),x,y,s);
 const buckle=(x,y,s=1)=>tr(rect(0,0,174,41,'#854325')+rect(0,0,69,65,gray)+rect(0,0,41,34,white,2,5)+line('M-40 0H7',6),x,y,s);
 const hat=(x,y,s=1)=>tr(path('M-60 7Q-58 -72 0 -72Q58 -72 60 7Z',gold,6)+oval(0,14,86,17,orange,7),x,y,s);
 const crown=(x,y,s=1)=>tr(path('M-82 -39L-34 -9L0 -65L34 -9L82 -39L65 33H-65Z',gold,7)+dot(0,2,14,red,4),x,y,s);
 const hc=a.isNeutral?'#393e48':a.colors.hair;
 const swatch=(v,y=182)=>focus16(dot(296,y,93,pale,6)+tr(v,296,y,.93));
 const spray=(x,y,s=1)=>tr(rect(0,20,105,122,pink,27)+rect(0,-52,36,36,gray,7)+rect(-6,-70,57,18,teal,4)+petal(0,21,.48),x,y,s);
 const suds=(x,y,s=1)=>tr(wash5(0,0,1.34)+wash5(47,-24,1)+wash5(-45,-22,.76)+wash5(0,-66,.68),x,y,s);
 const comb=(x,y,s=1)=>tr(rect(0,-23,136,23,teal,5)+many(8,i=>line('M'+(i*16-56)+' -12v44',8,dark)),x,y,s,-23);
 const brush=(x,y,s=1,r=0)=>tr(rect(0,-25,31,114,orange,11,6)+rect(0,28,81,21,steel,4)+rect(0,56,75,38,'#9b5e31',6),x,y,s,r);
 const measure=(x,y,s=1)=>tr(rect(0,0,40,251,gold,4)+many(9,i=>line('M-16 '+(i*27-108)+'h'+(i%2?12:21),6)),x,y,s);
 const mark=(x,y,s=1)=>tr(line('M-67 -30L-42 -50L-19 26L7 -12L32 20L53 -23L75 28',7,dark),x,y,s);
 switch(z){
 case 'dark':return rect(100,193,141,197,pale)+rect(298,193,141,197,'#24324d')+arr(293,82,90,.79);
 case 'stripe':return woven(many(5,stripe));
 case 'grid':return woven(many(5,stripe)+many(5,i=>line('M'+(92+54*i)+' 77v244',17,dark)));
 case 'flower':return woven(many(4,i=>petal(136+i%2*128,135+Math.floor(i/2)*128,.94)));
 case 'similar':return top5(100,217,.85,teal)+top5(300,217,.85,teal)+line('M264 274H334',9,white);
 case 'varied':return top5(123,144,.89,red)+shoe(245,306,1.2)+hat(290,136,1);
 case 'unequal':return rect(102,260,98,105,teal)+rect(297,190,98,245,teal)+line('M41 330H357',10);
 case 'lower':case 'higher':return many(3,i=>rect(91+i*110,273-i*37,87,91+i*74,i===(z==='lower'?0:2)?red:steel))+arr(z==='lower'?91:311,z==='lower'?155:47,90,.82);
 case 'broken':return path('M62 63H186L170 161L207 178L142 244L173 325H67Z',ice,8)+path('M235 61H335V322H209L182 255L252 178L220 152Z',pale,8)+burst(205,178,.48);
 case 'creased':return top5(204,196,1.55,ice)+mark(197,167,.95)+mark(192,245,.8);
 case 'ironed':return top5(200,204,1.49,ice)+spark21(311,108,.81)+line('M147 311H252',6,teal);
 case 'size':return top5(159,198,1.19)+measure(329,199,1.18);
 case 'clothing':return top5(142,157,1.2)+path('M193 158H329L360 338H301L261 227L246 350H182Z',dark,8)+line('M196 186H327',6,ice);
 case 'cotton':return line('M190 231Q225 286 212 378',20,teal)+path('M200 248Q73 255 54 168Q143 174 200 248Q266 173 344 174Q321 260 200 248Z',green,7)+dot(138,175,78,white,7)+dot(260,174,78,white,7)+oval(201,129,73,92,white,7)+line('M116 243Q162 249 200 281Q243 252 301 240',16,'#79502c');
 case 'leather':return path('M76 91L133 44Q200 93 268 44L326 91Q268 186 355 296L291 348Q196 302 108 348L44 296Q126 186 76 91Z','#af6338',9)+many(7,i=>line('M'+(121+i*24)+' 304v-14',5,sand))+line('M145 114Q131 173 154 197',10,sand);
 case 'metal':return bar(150,243,.88,steel)+bar(252,266,.93,gray)+bar(183,137,.94,steel)+spark21(320,78,.58);
 case 'plastic':return path('M74 89H186V144L224 204V344H43V204L74 144Z',ice,8)+rect(130,78,117,38,blue)+rect(133,255,165,75,teal)+path('M232 187H365L345 340H254Z',orange,8)+line('M239 211H360',7);
 case 'gold':return bar(174,205,1.24)+spark21(293,93,.94)+spark21(79,287,.59);
 case 'diamond':return path('M37 143L110 59H288L363 143L200 345Z',ice,10)+line('M37 143H363M200 345L127 144L189 60L267 144L200 345M110 59L127 144M288 59L267 144',7)+spark21(316,91,.74,white);
 case 'young':return full(122,118,.66)+silhouette(286,209,1.43,steel)+arr(126,71,90,.62);
 case 'old':return full(203,17,.94)+pipe('M310 356V232Q308 215 289 222',sand,19,6)+arr(92,98,0,.73);
 case 'newborn':return side('happy5','down')+oval(274,275,72,93,pale,7)+dot(275,206,54,sk,7)+dot(256,205,5)+dot(294,205,5)+line('M261 225Q274 236 289 225M214 257L335 310M303 300L222 326',6)+heart5(277,89,.52);
 case 'adolescence':return silhouette(53,294,.46,gray)+full(179,83,.76)+silhouette(321,217,.88,gray)+arr(182,42,90,.58);
 case 'strong':return body21('happy5')+G(231,265,337,275,321,186,'fist',0,1.18)+rays(332,123,-49);
 case 'dressed':return full(162,12,.95)+top5(310,168,.62,teal)+checkMark(310,244,.69);
 case 'groomed':return side('soft')+comb(285,162,1.05)+checkMark(291,264,.84);
 case 'costume':return side('happy5')+crown(303,130,.9)+path('M212 231Q253 203 293 232Q338 206 372 231Q343 325 293 269Q241 324 212 231Z',teal,7)+oval(256,252,17,10,white,5)+oval(332,252,17,10,white,5);
 case 'moustache':return swatch(path('M0 -15C43 -51 49 21 78 -4Q62 44 0 12Q-62 44 -78 -4C-49 21 -43 -51 0 -15Z',hc,7)+line('M-16 -47Q0 -37 16 -47M-21 50Q0 60 21 50',5));
 case 'bun':return swatch(dot(0,-44,41,hc,6)+oval(0,19,62,51,hc,6)+rect(0,-13,64,14,red,5,5)+line('M-34 2Q-43 22 -22 45',6,white));
 case 'braid':return swatch(many(6,i=>tr(oval(0,0,36-i*2,19,hc,6),i%2?11:-11,-58+i*22,1,i%2?-33:33))+rect(2,65,35,14,red,3,5));
 case 'bangs':return swatch(path('M-76 15Q-71 -65 0 -65Q77 -65 76 15L40 22L34 -14L25 20L4 19L-8 0L-10 22L-51 22L-52 -3L-58 21Z',hc,6)+dot(-36,46,7)+dot(36,46,7));
 case 'people':return silhouette(82,208,.82,teal)+silhouette(317,208,.82,orange)+P('soft',200,179,.79,false,'',0,369);
 case 'one':return full(200,11,.95)+arr(75,139,0,.84);
 case 'sure':return talk16(checkMark(0,-3,.88),'happy5');
 case 'perfect':return side('happy5')+star(290,177,1.31)+checkMark(290,276,.92)+spark21(336,81,.52);
 case 'tense':return body21('angry5')+G(106,264,79,347,120,286,'fist',-3,.86)+hand21(248,283,'fist',14)+rays(59,276,190)+rays(318,280,-21);
 case 'depressed':return worry21('unsure',12)+arr(320,223,90,1,gray)+line('M45 72Q79 27 110 67',11,gray);
 case 'discouraged':return side('unsure','down')+rect(303,253,145,199,steel)+many(3,i=>line('M244 '+(217+i*52)+'h120',6,dark))+arr(291,89,90,.73,red);
 case 'nostalgic':return hold21(rect(282,252,156,164,sand)+rect(282,251,131,140,white)+roof(280,250,.61)+heart5(286,111,.77),'unsure');
 case 'senses':return side('soft','down')+reach(244,242,'palm',36)+ice12(291,92,.7)+sun(325,288,.71);
 case 'distress':return worry21('unsure',-7,'up')+hand21(222,279,'flat',-69)+drop(278,181,.5)+rays(84,126,196)+rays(295,93,-29);
 case 'treatment':return hold21(rect(281,247,106,136,white,17)+rect(281,170,93,37,blue)+cross5(281,248,.67,red)+cal(295,84,.63,checkMark(0,15,.52)));
 case 'personal':return side('soft')+bag16(290,240,.89)+lock16(320,255,.53)+arr(252,97,175,.7);

 case 'dress':return hold21(top5(289,230,.88,teal)+arr(282,97,169,.82));
 case 'dress.child':return side('soft','down')+sibling(294,203,.56,'child')+reach(199,287,'hold',49,.7)+top5(292,302,.72,orange);
 case 'disguise':return body21('happy5')+crown(186,60,.92)+arr(324,91,177,.86)+hat(314,317,.74);
 case 'shoe':case 'unshoe':case 'unshoe.boot':return side('soft','down')+pipe('M272 83V182H335',sk,40)+shoe(285,312,.97,!!detail)+arr(214,230,root==='shoe'?-90:90,.78);
 case 'shoe.wheel':return seatedMobility(-18,21,.87)+shoe(320,301,.76)+arr(327,209,131,.69);
 case 'unbutton':case 'unbutton.cuff':return hold21((detail?rect(297,230,157,94,blue):cloth(291,211,.86))+dot(269,221,19,gold,5)+line('M330 195V244',8)+arr(269,125,180,.74));
 case 'zip':case 'zip.bag':return hold21((detail?bag16(285,238,.97):top5(288,237,.9,teal))+zip(288,239,1)+arr(293,90,-90,.79));
 case 'off':case 'off.hat':return hold21((detail?hat(288,191,1):top5(286,209,.82,orange))+arr(273,77,0,.99),'soft',217,227,54);
 case 'mend':return hold21(top5(282,221,.92,teal)+rect(283,235,71,62,sand)+many(5,i=>line('M'+(255+i*14)+' 199v13',4))+line('M310 193L355 95',6)+line('M355 95Q298 63 263 104',5,red));
 case 'stitch':return hold21(dot(288,241,89,sand,6)+dot(288,241,77,white,5)+petal(288,242,.79)+line('M302 200L351 97',6)+line('M351 97Q262 64 282 122',5,teal));
 case 'dye':case 'dye.shirt':return hold21((detail?top5(283,228,.89,pink):comb(290,228,.92))+drop(260,102,.64,pink)+drop(315,126,.58,pink)+splash16(286,266,.45,pink));
 case 'buckle':case 'buckle.bag':return hold21((detail?bag16(282,241,.94):'')+buckle(281,256,1.04)+arr(241,131,0,.54)+arr(335,131,180,.54));
 case 'pluck':return hold21(path('M210 318Q285 285 378 322V367H210Z',sk,7)+line('M298 293L291 241M339 306L342 267',6)+line('M245 142L291 247L269 133',10,gray)+arr(351,193,-90,.71));
 case 'file':return side('soft','down')+reach(241,260,'palm',45)+tr(rect(0,0,163,28,pink,12)+many(5,i=>line('M'+(-28+14*i)+' -8l9 15',4)),302,179,1,23)+arr(303,97,0,.72);
 case 'scent':return hold21(spray(290,248,1)+many(8,i=>dot(244-i*7,176+(i%3-1)*3*i,4,blue,2))+spark21(289,86,.63));
 case 'nose':return side('soft','down')+sibling(292,214,.73,'child','neutral','rest5',360)+arm16(210,272,52)+path('M234 228L282 233L319 222L328 283L278 272L245 287Z',white,6)+rays(355,246,17,.76);
 case 'shampoo':return P('rest5',153,180,.93)+suds(158,90,.94)+rect(319,246,85,132,teal,17)+rect(319,169,47,24,white)+drop(319,239,.73,white);
 case 'foam':case 'foam.hands':return side('soft','down')+(detail?reach(221,287,'palm',68):rect(279,305,190,71,pale,29))+suds(282,245,1.15)+wash5(286,119,.68);
 case 'shine':case 'shine.boot':return hold21(shoe(290,309,.99,!!detail,'#954b31')+brush(324,detail?174:212,.93,26)+spark21(259,119,.7));
 case 'gargle':return P('blow',160,150,.92,true,'up',-25)+reach(237,293,'hold',63)+glass12(293,270,.78)+wash5(258,147,.75)+wash5(300,98,.62);
 case 'feel':case 'feel.cloth':return side('soft','down')+(detail?towel12(297,263,1.33):ball21(304,266,1.38,orange))+down21(228,180)+rays(297,157,-69,.89);
 case 'nibble':return body21('open')+hand21(273,241,'hold',-24)+tr(rect(0,0,136,21,orange,8),243,214,1,26)+rays(143,204,164,.71);
 case 'whiten':return side()+top5(285,98,.65,gray)+arr(279,192,90,.54)+top5(282,294,.82,white)+spark21(352,228,.51);
 case 'scratch':return side('unsure')+pipe('M226 336L345 176',sk,67)+many(3,i=>line('M'+(243+i*15)+' '+(251+i*11)+'l64 -54',6,red))+reach(216,235,'palm',62);
 case 'apply':case 'apply.cream':return hold21((detail?pipe('M214 332L356 275',sk,55):rect(282,276,175,108,sand))+splash16(280,283,.72,detail?white:teal)+brush(313,181,.86,21));
 }
 }

 if(L==='n24'){
 const plane=(x,y,s=1,r=0)=>tr(path('M-110 -8L-125 -52H-95L-65 -15H-21L-57 -90H-25L41 -15H93Q124 -15 126 6Q113 19 83 19H42L-27 87H-59L-20 19H-93L-127 38H-143Z',ice,8)+line('M77 -10L85 5H112',7,dark),x,y,s,r);
 const bus=(x,y,s=1)=>tr(rect(0,0,187,112,gold,20)+join5([-1,0,1],i=>rect(i*56,-19,44,42,ice,4,5))+dot(-56,50,22,dark,6)+dot(56,50,22,dark,6)+line('M-68 20H65',7,orange),x,y,s);
 const suitcase=(x,y,s=1,c=blue)=>tr(rect(0,-46,42,39,none,5,7)+rect(0,6,94,95,c,13)+line('M-21 -20V27M21 -20V27',6,white)+dot(-29,62,9)+dot(29,62,9),x,y,s);
 const boat=(x,y,s=1)=>tr(path('M-84 -13H86L57 42H-51Z',red,7)+rect(0,-38,93,50,white)+dot(-21,-37,10,ice,4)+dot(22,-37,10,ice,4)+ripple21(0,64,1.16),x,y,s);
 const street=(x,y,s=1,r=0)=>tr(rect(0,0,92,334,gray,3)+many(6,i=>rect(0,-137+i*55,10,31,white,1,0)),x,y,s,r);
 const wheel=(x,y,s=1)=>tr(dot(0,0,70,dark,7)+dot(0,0,48,white,5)+dot(0,0,26,gray,5)+many(5,i=>tr(line('M0 -10V-38',8),0,0,1,72*i)),x,y,s);
 const steering=(x,y,s=1)=>tr(dot(0,0,76,none,17)+line('M-69 -18L0 0V70M0 0L69 -18',15)+dot(0,0,23,steel,6),x,y,s);
 const bike=(x,y,s=1)=>tr(dot(-60,18,40,none,8)+dot(60,18,40,none,8)+line('M-60 18L-29 -39L-6 18H-60M-6 18L38 -45L60 18M-23 -27H44',9,teal)+line('M-41 -42H-18M38 -44L35 -61H56',8),x,y,s);
 const flag=(x,y,s=1,c=red)=>tr(line('M0 -74V66',10)+path('M0 -66H72L49 -36L72 -9H0Z',c,6),x,y,s);
 const ticket=(x,y,s=1)=>tr(path('M-76 -42H76V-16Q53 0 76 16V42H-76V16Q-53 0 -76 -16Z',sand,6)+line('M30 -39V39',5)+star(-14,-1,.61,red),x,y,s,-13);
 const gate=(x=300,y=190)=>rect(x,y,126,218,white,6)+rect(x,y+14,89,187,ice,0)+dot(x-24,y+18,8);
 const stripes=()=>rect(199,303,353,108,gray,2)+many(6,i=>rect(61+i*55,303,29,89,white,3,0));
 const wrench=(x,y,s=1)=>tr(path('M-37 -89L-12 -61L10 -62L32 -93Q74 -52 21 -13V72Q0 110 -21 72V-13Q-68 -34 -37 -89Z',steel,7)+dot(0,61,9,white,3),x,y,s,39);
 const route=(x,y,s=1)=>tr(path('M-90 -71L-29 -90L32 -64L90 -87V78L32 93L-29 69L-90 85Z',ice,6)+line('M-29 -82V61M32 -57V88',4,teal)+line('M-66 38Q-50 -39 4 13T64 -34',9,red)+dot(64,-34,13,gold,5),x,y,s);
 const cam=(x,y,s=1)=>tr(rect(1,-42,61,27,steel,5)+rect(0,8,141,93,dark,17)+dot(0,10,35,ice,7)+dot(0,10,18,blue,6)+dot(49,-20,7,white),x,y,s);
 const walk=()=>standing('walk',.76,-18,77);
 const mapdot=(x,y)=>dot(x,y,21,red,7)+dot(x,y,7,white);
 const mast=(x,y,s=1)=>tr(line('M0 -77V70M-35 -33H35M-66 5Q0 127 66 5',12,dark)+dot(0,-70,19,white,8)+path('M-76 35L-76 -6L-39 7ZM76 35L76 -6L39 7Z',dark,6),x,y,s);
 const road=line('M33 341H372',10,dark);
 switch(z){
 case 'district':return rect(191,193,329,318,ice)+street(200,193,.92)+street(196,196,.91,90)+rect(98,93,107,100,gold)+roof(93,94,.5)+tower21(298,296,.45)+tower21(300,99,.46)+roof(94,293,.53);
 case 'suburbs':return oval(192,204,166,147,pale,7)+tower21(194,185,.94)+roof(79,278,.57)+roof(306,275,.62)+arr(323,146,90,.78);
 case 'avenue':return street(200,203,1.03)+many(3,i=>tower21(75,84+118*i,.49)+tower21(324,84+118*i,.49))+carSmall(197,152,.48);
 case 'square':return rect(202,207,208,191,sand,6)+many(4,i=>tower21(68+i*88,63,.48))+roof(55,238,.49)+roof(344,187,.49)+dot(200,202,52,ice,7)+dot(200,202,20,blue,6);
 case 'hamlet':return path('M28 235Q90 47 185 140Q304 26 372 234Z',green,7)+roof(188,196,.91)+roof(92,270,.66)+roof(293,277,.63);
 case 'lane':return rect(202,202,328,237,orange,112)+rect(202,202,271,180,orange,86,4)+rect(202,202,211,122,green,61)+line('M194 263V320M217 263V320',6,white)+arr(201,111,0,.8);
 case 'route':return line('M67 284Q27 101 165 189T322 95',22,teal)+mapdot(67,284)+mapdot(322,95)+flag(320,79,.64);
 case 'circuit':return path('M54 183C18 45 153 40 208 119S353 61 355 196S261 378 167 295Q99 234 64 291Z',none,34,dark)+arr(305,278,137,.89,gold)+flag(70,166,.86);
 case 'jam':return many(6,i=>tr(carSmall(0,0,1),79+(i%3)*123,138+Math.floor(i/3)*136,.69))+line('M27 200H374M27 343H374',9,dark);
 case 'uturn':return path('M291 354V168Q291 91 208 91Q126 91 126 168V216H180L101 327L22 216H74V161Q74 38 209 38Q349 38 349 167V354Z',teal,10);
 case 'area':return rect(199,196,337,303,pale)+path('M43 217L180 67L319 99L335 223L193 319L78 268Z',gold,7)+many(5,i=>dot(114+i*41,202,7,red));
 case 'transit':return plane(200,93,.79,-11)+bus(124,249,.98)+carSmall(296,286,.86)+road;
 case 'distance':return mapdot(53,192)+mapdot(346,192)+line('M50 230V281M346 230V281M50 261H346',10,dark)+arr(143,192,180,.78)+arr(256,192,0,.78);
 case 'limit':return many(7,i=>rect(249,55+46*i,18,31,red,3,0))+arr(140,191,0,1.26,dark)+stop16(313,207,.69);
 case 'shortcut':return line('M53 310V87H340V310',19,gray)+line('M53 310H340',21,teal)+mapdot(53,310)+mapdot(340,310)+arr(201,245,0,1.06,teal);
 case 'fuel':return rect(146,203,187,282,red,21)+rect(147,141,133,78,white)+rect(147,349,228,33,gray)+line('M237 228C351 191 268 342 326 316Q348 307 346 265V146L288 79',15,dark)+drop(146,252,1,white)+tr(rect(0,0,49,81,dark),323,126,1,-34);
 case 'trip':return side('happy5')+bus(287,283,.96)+flag(268,115,.99);
 case 'traveler':return full(146,22,.89)+suitcase(278,263,1.32)+plane(303,96,.62,-23);
 case 'passenger':return rect(202,229,330,257,ice,35)+P('soft',191,172,.91,false,'',0,328)+rect(201,320,352,83,red,14)+line('M276 206L191 290',18,dark)+dot(106,353,19)+dot(299,353,19);
 case 'pedestrian':return stripes()+standing('walk',.79,31,38);
 case 'cyclist':return P('soft',181,122,.77,true,'right',0,261)+bike(202,277,1.45)+G(130,221,157,250,232,189,'hold',58,.73);
 case 'tourist':return hold21(cam(252,267,.9)+route(308,107,.77),'happy5');
 case 'flat':return side('unsure','down')+tr(oval(0,0,81,55,dark,7)+dot(0,0,42,steel,7)+dot(0,0,18,gray,5),288,285,1)+arr(287,147,90,.96)+road;
 case 'delivery':return hold21(box11(276,269,1)+bus(288,101,.77)+arr(279,174,0,.54,teal));
 case 'mechanic':return hold21(wheel(301,280,1.08)+wrench(273,156,.95));
 case 'pilot':return side()+plane(289,129,.63,-28)+steering(274,287,.84);
 case 'ticket':return hold21(ticket(271,262,1.11)+checkMark(284,135,1));
 case 'sailor':return side()+mast(292,147,1)+ripple21(288,295,1.15);
 case 'rescue':return hold21(rect(288,195,63,47,white)+rect(287,264,153,121,white,11)+cross5(285,259,.85,red)+heart5(277,84,.63));
 case 'space':return dot(173,161,133,ice,10)+P('happy5',173,147,.91,false,'',0,363)+rect(178,315,111,66,gray)+dot(150,309,13,teal,4)+dot(193,309,13,red,4)+star(325,76,.71)+moon(328,232,.68);
 case 'take':return walk()+bag16(244,245,.77)+arr(294,112,0,.93);
 case 'take.child':return walk()+tr(movement({...a,age:'child',colors:{...a.colors,clothes:orange}},id+'c','walk'),188,161,.51)+arr(283,99,0,.98);
 case 'take.car':return side('soft')+carSmall(282,269,1.01)+arr(286,137,0,1.02,blue);
 case 'enter':return gate()+walk()+arr(216,243,0,.97,teal);
 case 'enter.wheel':return gate()+line('M50 368L351 293',14,dark)+tr(seatedMobility(0,0,.78),-35,83,1,-9)+arr(265,214,-17,.87,teal);
 case 'go':return side('soft')+street(302,204,.93)+tr(carSmall(0,0,.57),302,283,1,-90)+arr(301,116,-90,.86,teal);
 case 'go.bike':return side('soft')+bike(277,286,.93)+arr(283,129,0,.96,teal);
 case 'cover':return side('soft')+route(282,240,.94)+flag(301,87,.72);
 case 'cover.walk':return walk()+road+flag(289,234,1.1)+arr(227,202,0,.64);
 case 'guide':case 'guide.map':return focus16((detail?route(288,258,.95):line('M292 83V355',12)+path('M212 104H340L383 146L340 188H212Z',teal,6)+path('M367 210H248L204 253L248 295H367Z',gold,6))+(detail?arr(293,100,-30,.82):''));
 case 'steer':return side('soft')+point11(220,204,53)+arr(313,126,-37,.95)+arrow(292,273,39,.88);
 case 'steer.car':return hold21(steering(286,252,1.02)+arr(292,108,0,.91),'flat');
 case 'board':case 'leave':case 'board.plane':case 'board.boat':case 'leave.boat':return (root==='leave'?mirror5(standing('walk',.63,164,115)):standing('walk',.63,-13,115))+(detail==='plane'?plane(292,142,.64,-19):detail==='boat'?boat(298,213,.94):bus(300,207,.88))+arr(216,root==='leave'?92:78,root==='leave'?160:-20,.76,teal);
 case 'rent':case 'rent.bike':return hold21((detail?bike(289,131,.9):carSmall(288,144,.92))+key21(269,296,.72,-29)+coin16(325,247,.74));
 case 'checkin':case 'checkin.bag':return hold21((detail?suitcase(296,280,1.18):txt11(286,277,.84))+plane(288,99,.63,-16)+checkMark(334,316,.64));
 case 'badge':case 'validate':return hold21(rect(303,242,144,199,dark,16)+rect(305,190,96,63,ice)+checkMark(305,192,.52)+(z==='badge'?card11(255,285,.93,teal,2):ticket(239,279,.91)));
 case 'honk':return side('flat')+steering(268,271,.94)+reach(214,273,'flat',80)+rays(298,146,-43,1.87,red);
 case 'skid':return side('unsure')+tr(carSmall(0,0,.92),291,181,1,25)+line('M291 237Q354 267 291 298T285 363M238 212Q306 251 241 286T231 351',7,dark);
 case 'crash':return side('open')+carSmall(271,280,.88)+rect(366,218,39,232,steel)+burst(340,254,.61);
 case 'towv':return P('flat',121,124,.68,true,'right',0,296)+line('M146 289H264',11,dark)+bus(93,289,.77)+carSmall(299,289,.76)+arr(279,122,180,.87);
 case 'assist':case 'assist.car':return side('soft')+(detail?carSmall(292,294,.91):person2(306,207,.68,'unsure'))+reach(224,275,'flat',60)+(detail?wrench(290,129,.94):plus(284,85,.68));
 case 'sink':case 'sink.object':return side('unsure','down')+(detail?cube12(294,292,.71):boat(299,287,.83))+ripple21(293,220,1.19)+arr(294,115,90,.93);
 case 'fly':case 'fly.bird':return side('soft','up')+(detail?path('M206 81Q254 55 283 119Q309 58 377 59Q309 90 286 157Q254 101 206 81Z',blue,8):plane(287,140,.68,-37))+arr(302,277,-60,.97,teal);
 case 'open':case 'open.door':return side('soft')+(detail?gate(285,231)+path('M335 126L375 160V368L335 338Z',sand,6):box11(297,271,1)+tr(rect(0,0,153,25,orange),287,162,1,-32))+arr(254,82,180,.61,teal)+arr(340,82,0,.61,teal);
 case 'stamp':return hold21(txt11(292,281,.88)+dot(302,307,27,teal,5)+rect(304,177,133,29,red)+rect(304,131,44,62,dark)+oval(304,91,49,26,red,6));
 case 'pray':return P('rest5',191,137,.9,false,'down',6)+G(107,271,94,331,173,274,'flat',9,.91)+G(264,271,278,331,208,274,'flat',-9,.91,true);
 }
 }

 if(L==='n25'){
 const food=(x,y,s=1)=>tr(dish(0,40,1.04)+breadAt(23,-13,.94,16)+fruit(-34,6,.92),x,y,s);
 const pot=(x=286,y=278,s=1,c=orange)=>tr(rect(0,0,146,117,steel,23)+oval(0,-53,75,20,c,6)+line('M-75 -14H-95M75 -14H95',10,dark),x,y,s);
 const fire=(x,y,s=1)=>tr(path('M-51 24Q-53 -11 -24 -38L-21 -9Q19 -29 1 -78Q73 -3 45 37Q7 92 -40 47Z',orange,7)+path('M-21 37Q-10 3 12 -12Q40 29 17 47Q-9 62 -21 37Z',gold,4),x,y,s);
 const veg=(x,y,s=1)=>tr(path('M-42 -41Q0 -65 42 -41L6 85Q0 105 -8 85Z',orange,7)+line('M-28 -13H-5M17 18H2',6)+line('M-5 -53L-39 -76M0 -51V-95M7 -53L37 -81',14,teal),x,y,s,22);
 const leaf=(x,y,s=1)=>tr(path('M-53 48Q-74 -33 55 -61Q76 54 -53 48Z',green,7)+line('M-68 69L33 -29M-17 22L27 20M-22 23L-17 -10',6),x,y,s);
 const slice=(x,y,s=1)=>tr(dot(0,0,52,teal,6)+dot(0,0,40,'#daef95',4)+many(7,i=>tr(oval(0,21,4,8,white,3),0,0,1,i*51)),x,y,s);
 const crumble=(x,y,s=1,c=sand)=>tr(many(9,i=>dot(i*47%132-66,(i*29)%59-30,6+i%5,c,3)),x,y,s);
 const pear=(x,y,s=1)=>tr(path('M-22 -34Q-2 -65 22 -34Q30 -8 44 8Q77 66 0 70Q-77 66 -44 8Q-32 -6 -22 -34Z',green,6)+line('M0 -46Q-3 -69 11 -77',7),x,y,s);
 const cake=(x,y,s=1,c=pink)=>tr(path('M-82 -31L52 -75L82 -31V47H-82Z',sand,7)+path('M-82 -31L49 -76L82 -31Z',c,7)+line('M-77 5H76',15,c)+dot(14,-61,18,red,6)+line('M16 -75Q12 -91 27 -97',5,teal),x,y,s);
 const sauce=(x,y,s=1,c=red)=>tr(path('M-89 -25Q-81 53 -32 57H35Q72 54 89 -25Z',ice,7)+oval(0,-26,89,25,c,7)+line('M-47 -31Q-43 -35 -19 -35',6,white),x,y,s);
 const plate=(x=283,y=299,s=.91,c=sand)=>tr(dish(0,0,1)+oval(0,-20,63,20,c,6),x,y,s);
 const bowl=(x=278,y=302,s=.94)=>sauce(x,y,s,sand);
 const jar=(x,y,s=1,r=0,c=ice)=>tr(rect(0,0,132,163,c,30)+rect(0,-82,119,35,red)+line('M-47 37V-34',9,white),x,y,s,r);
 const steak=(x,y,s=1,c=pink)=>tr(path('M-76 8C-101 -59 -45 -85 -4 -57Q20 -38 50 -33C98 -20 95 44 22 58Q-50 80 -76 8Z',c,7)+oval(-37,-25,21,18,white,5)+line('M22 -4L-6 32M51 2L33 30',6,white),x,y,s);
 const bottle=(x,y,s=1,r=0,c=teal)=>tr(path('M-19 -94H19V-54L47 -27V87H-47V-27L-19 -54Z',ice,7)+rect(0,-88,48,34,blue)+rect(0,25,93,75,c),x,y,s,r);
 const menu=(x,y,s=1)=>tr(rect(0,0,170,230,white)+many(3,i=>line('M-7 '+(i*71-69)+'h68',7))+fruit(-47,-69,.43)+veg(-45,0,.31)+cake(-42,75,.36),x,y,s);
 const shaker=(x=283,y=114,s=.78,c=sand)=>tr(rect(0,-15,76,107,c,23)+rect(0,43,83,31,gray,6)+many(3,i=>dot(i*20-20,42,4)),x,y,s,22);
 const sprinkle=(x=260,y=200,c='#8e5a26')=>many(8,i=>dot(x+i*37%61-30,y+i*27%69,5,c,2));
 const sieve=(x=283,y=170,c=sand)=>tr(path('M-69 -36Q-48 69 44 25Q65 10 69 -36Z',steel,7)+many(5,i=>line('M'+(i*20-40)+' -24v37',4,dark))+line('M-57 -12H56M-39 8H39M-83 -36H83',7)+oval(0,-32,63,16,c,4),x,y);
 const bite=(v,e='open')=>side(e,'down')+reach(244,254,'hold',-18)+v;
 const oven=(v)=>rect(290,211,184,219,gray,16)+rect(290,235,154,133,white,9)+line('M224 272H355',8)+many(3,i=>dot(235+i*40,134,10,white,4))+v+fire(298,63,.49);
 const arrows=(x=276,y=100)=>arr(x-32,y,180,.47)+arr(x+42,y,0,.47);
 switch(z){
 case 'like':return many(2,i=>card11(91+i*218,205,1.42,teal,2))+line('M186 193H214M186 216H214',9);
 case 'nor':return card11(100,201,1.48,teal,2)+card11(299,201,1.48,blue,0)+redCross(105,205,1.29)+redCross(296,205,1.29);
 case 'if':return q(75,200,1)+line('M140 199H186V96H229M186 199V309H229',10)+checkMark(305,94,1.1)+redCross(306,308,1.09);
 case 'totally':return rect(201,205,341,127,white,21)+many(5,i=>rect(76+i*62,205,49,99,teal,7,4))+checkMark(296,98,.81);
 case 'best':return many(3,i=>star(81+i*119,245,i===1?1.36:.95,i===1?gold:steel))+arr(201,106,90,.94);
 case 'raw':return dish(175,265,1.43)+steak(183,211,1.43,'#f68783')+fire(311,92,.84)+redCross(311,91,.93);
 case 'done':return dish(179,265,1.47)+steak(183,211,1.43,'#ac602e')+fire(311,92,.83)+wavy16(161,84,.79,dark);
 case 'fruits':return fruit(111,202,1.33)+pear(212,150,1.27)+dot(281,229,75,orange,7)+leaf(314,147,.52)+path('M35 223Q209 250 362 223Q329 350 199 346Q70 348 35 223Z',sand,8)+line('M83 282H311',8,'#ac7238');
 case 'veggies':return leaf(159,176,1.79)+veg(257,187,1.73)+slice(122,280,1.11)+slice(228,285,1.16);
 case 'dessert':return dish(201,281,1.62)+cake(194,193,1.53);
 case 'menu':return menu(198,201,1.43);
 case 'diet':return dish(199,285,1.54)+fruit(115,207,1.13)+breadAt(265,202,1.01,14)+veg(196,198,1.09);
 case 'snack':return glass12(280,184,1.28,0,orange)+breadAt(138,222,1.41,-13)+fruit(208,288,1.01);
 case 'round':return tr(rect(0,0,154,119,green,52)+slice(59,0,1.1),125,248,1,-13)+slice(300,262,1.23)+arr(296,113,90,1.04);
 case 'crumb':return breadAt(144,155,1.47,-14)+crumble(250,289,1.29)+arr(310,155,115,.83);
 case 'jar':return jar(198,209,1.75);
 case 'steam':return pot(196,274,1.34)+wavy16(198,112,1.39,dark);
 case 'recipe':return txt11(153,189,1.57)+pot(266,271,1.09)+spoon12(308,200,.87,23);
 case 'ingredients':return bottle(282,209,1.27,0,gold)+veg(126,162,1.13)+oval(110,277,54,68,white,7)+sauce(197,289,1.04,sand);
 case 'sauce':return sauce(182,243,1.57)+spoon12(268,111,1.02,35)+drop(203,144,.62,red);
 case 'bite':return side('open','down')+reach(232,258,'hold',-15)+( spoon12(207,234,.87,-51)+oval(167,199,18,13,sand,5)+plate(301,327,.79));
 case 'sweet':return hold21(cake(284,270,1.02)+heart5(287,125,.81),'happy5');
 case 'vegetarian':return hold21(leaf(294,114,.98)+veg(283,271,.93)+slice(329,300,.68),'happy5');
 case 'baker':return hold21(cake(287,264,.91)+path('M74 99Q11 77 41 42Q57 22 88 37Q126 -1 152 38Q193 16 206 63Q203 92 167 94L165 114H78Z',white,7));
 case 'spicy':return side('open')+path('M223 318Q298 268 287 216Q319 159 352 217Q372 314 223 318Z',red,8)+line('M318 206Q318 156 345 166',11,teal)+fire(278,111,.82);
 case 'drinkable':return hold21(glass12(296,253,1.14)+checkMark(289,106,.97));
 case 'spice':return hold21(jar(310,250,.83,0,orange)+spoon12(249,162,.89,-20)+oval(238,120,21,31,'#a84e1a',5));
 case 'buffet':return side('happy5')+table21(278,278,1.21)+sauce(233,238,.52,green)+sauce(333,238,.51,red)+plate(292,137,.76);
 case 'info':return talk16(dot(0,-35,10,blue,5)+line('M-7 -10H1V22M-13 22H15',11,dark),'open');
 case 'buy':return hold21(bag16(283,263,.99)+coin16(287,96,.91));
 case 'joke':return duo11('open','laugh',98,213)+talk11(127,82,.91)+rays(331,117,-48,1.28);
 case 'vitamin':return hold21(fruit(287,269,1)+plus(298,122,.93)+leaf(344,225,.52));

 case 'simmer':case 'simmer.soup':return hold21(pot(286,255,.98,detail?orange:ice)+wavy16(270,111,1,dark)+fire(286,355,.45)+(detail?spoon12(332,156,.72,20):''));
 case 'roast':case 'roast.chicken':return side('soft')+oven(detail?line('M313 225L351 188',19,sand)+oval(271,234,50,33,'#bc6026',6)+dot(348,188,13,white,5):steak(291,218,.79,'#b16738'));
 case 'shake':case 'shake.bottle':return hold21((detail?bottle(285,223,1,-23):jar(289,221,.85,21))+arrows()+rays(350,230,0,1.11));
 case 'shake.hand':return side('happy5')+wave5()+arrows(288,69);
 case 'squash':case 'squash.potato':return hold21(plate(289,305,.91,detail?gold:green)+line('M272 273H334M303 273V154',11)+rect(305,151,26,76,orange)+arr(241,180,90,.84)+(detail?oval(314,70,52,32,sand,6):''),'soft',228,205,53);
 case 'recommend':return duo11('open','soft')+talk11(112,67,.73,checkMark(0,-7,.72))+arr(204,269,0,.75,teal);
 case 'recommend.menu':return talk16(checkMark(0,-7,.67),'open')+food(294,285,.83)+point11(163,274,87);
 case 'sprinkle':case 'sprinkle.sugar':return hold21((detail?cake(282,313,.76,sand):plate())+shaker(288,103,.84,detail?white:orange)+sprinkle(264,179,detail?white:'#af6a26'));
 case 'nibble':case 'nibble.fruit':return bite((detail?fruit(212,229,.62):breadAt(215,221,.57,18))+crumble(308,306,.86));
 case 'crack':case 'crack.bread':return hold21((detail?breadAt(285,241,1.11):rect(282,237,149,144,sand))+line('M303 169L272 216L309 235L267 303',9)+rays(300,122,-68,1.3,red));
 case 'season':case 'season.salad':return hold21((detail?sauce(284,311,.92,green)+slice(268,276,.53)+leaf(304,249,.56):plate(290,300,.94,orange))+bottle(296,116,.75,138,gold)+drop(237,208,.51,gold));
 case 'sift':return hold21(sieve(286,148)+sprinkle(284,202,sand)+bowl(289,318,.98));
 case 'toast':case 'toast.water':return duo11('happy5','happy5',94,151)+duoHands()+glass12(159,251,.7,15,detail?waterBlue:orange)+glass12(241,251,.7,-15,detail?waterBlue:orange)+rays(200,175,-90,1);
 case 'hold':case 'hold.bowl':return hold21((detail?bowl(286,269,.98):box11(286,260,.97))+arr(285,115,90,.83,teal)+line('M201 346H379',10,dark));
 case 'hold.wheel':return wheel11(rect(284,222,154,84,sand)+line('M212 264H375M335 265V360',12,dark)+arr(286,99,90,.82,teal));
 case 'gnaw':return P('flat',202,143,.9,false,'down')+hand21(254,248,'fist',-40)+rays(156,208,155,.82);
 case 'filter':case 'filter.tea':return hold21(sieve(287,137,detail?green:gray)+drop(285,222,.58,detail?orange:blue)+glass12(285,302,.84,0,detail?orange:waterBlue)+(detail?leaf(285,71,.61):''));
 case 'grind':case 'grind.nuts':return hold21(pipe('M290 255L351 143',steel,28)+sauce(286,284,1.01,detail?sand:'#ac6531')+circleArrow(265,135,.61)+(detail?crumble(293,257,.61,sand):''));
 case 'suckle':return P('happy5',116,135,.79,true,'down')+oval(275,298,72,69,ice,8)+dot(255,246,52,sk,7)+line('M229 235Q239 244 249 235M263 235Q273 244 282 235',5)+dot(234,261,8)+tr(rect(0,0,114,53,white,14)+rect(59,0,19,55,teal,5)+oval(80,0,17,10,sand,4),141,284,.92,-13);
 case 'drool':return body21('open')+line('M202 206Q226 217 218 253',11,waterBlue)+drop(217,269,.47)+drop(228,329,.41);
 case 'salivate':return side('open','right')+drop(186,229,.43)+cake(300,246,.93)+rays(297,125,-78,1.14);
 case 'choke':return P('cough',196,145,.92)+G(116,278,82,328,147,249,'flat',58,.87)+hand21(244,251,'flat',-56)+rays(313,203,17,1.49,red)+alert11(329,97,.7);
 case 'absorb':case 'absorb.towel':return hold21(oval(289,326,99,27,waterBlue,6)+(detail?towel12(284,279,1.14,teal):rect(286,277,159,75,gold,13)+many(5,i=>dot(224+i*29,261+i%2*26,7,orange,2)))+drop(269,167,.55)+arr(333,169,-90,.72,blue));
 }
 }

 const act26=(v,e='soft',eye='right')=>side(e,eye)+v;
 const show26=(v,e='soft')=>hold21(v,e,209,284,69);
 const eye26=(e='soft')=>P(e,115,150,.77,true,'right',0,368);
 const duet26=(v='',e='soft',f='soft',y=202)=>duo11(e,f,99,y)+v;
 const near26=(v='',e='soft',f='soft')=>duet26(duoHands()+v,e,f,165);
 const sad26=(v='',exp='unsure',r=-6)=>worry21(exp,r)+v;
 const disk26=(x,y,s=1,c=teal)=>tr(dot(0,0,59,c,7)+dot(0,0,16,white,5),x,y,s);
 const target26=(x,y,s=1,c=red)=>tr(dot(0,0,66,white,7)+dot(0,0,48,c,6)+dot(0,0,27,white,6)+dot(0,0,13,c),x,y,s);
 const ex26=(x=283,y=117,s=.8)=>tr(path('M0 -92L98 76H-98Z',gold,9)+alert11(0,8,.86),x,y,s);
 const txt26=(x,y,s=1)=>tr(rect(0,0,170,207,white)+many(4,i=>line('M-56 '+(i*38-62)+'h'+(i===3?74:112),8,dark)),x,y,s);
 const folder26=(x,y,s=1,c=gold)=>tr(path('M-102 -69H-33L-14 -45H101V70H-102Z',c,8)+path('M-102 70L-88 -27H113L101 70Z',sand,8),x,y,s);
 const pill26=(x,y,s=1,r=-43)=>tr(rect(0,0,122,56,white,26)+path('M0 -28H33A28 28 0 0 1 33 28H0Z',red,6),x,y,s,r);
 const dark26=()=>P('flat',135,159,.82,true,'down');
 const blank26=(x,y,s=1)=>tr(dot(-85,86,10,white,5)+dot(-58,62,15,white,6)+oval(0,-7,108,68,white,7),x,y,s);
 const people26=(x,y,s=1)=>tr(silhouette(-46,0,.67,orange)+silhouette(53,0,.67,teal)+silhouette(3,24,.65,blue),x,y,s);
 const note26=(x,y,s=1,c=dark)=>tr(dot(-45,31,23,c,5)+dot(40,15,23,c,5)+line('M-24 28V-51L61 -68V9',12,c)+line('M-24 -34L61 -51',10,c),x,y,s);
 const face26=(x,y,s=1,ok=true)=>tr(dot(0,0,63,ok?gold:ice,7)+dot(-20,-9,6)+dot(20,-9,6)+line(ok?'M-24 10Q0 44 24 10':'M-25 30Q0 0 25 30',7),x,y,s);
 const tree26=(x,y,s=1,c=green)=>tr(rect(0,32,35,109,'#965530',4)+dot(-34,-8,43,c,6)+dot(34,-8,43,c,6)+dot(0,-49,51,c,6),x,y,s);
 const lamp26=(x,y,s=1,c=gold)=>tr(dot(0,0,43,c,7)+many(8,i=>tr(line('M0 -58V-76',9,orange),0,0,1,45*i)),x,y,s);
 const globe26=(x,y,s=1)=>tr(dot(0,0,99,ice,7)+oval(0,0,46,99,none,6)+line('M-99 0H99M-81 -48Q0 -26 81 -48M-81 48Q0 26 81 48M0 -97V97',6),x,y,s);
 const slope26=(x,y,s=1,up=true)=>tr(many(3,i=>rect(-55+55*i,43-i*22,42,46+44*i,up?teal:orange,4,5))+arr(0,-50,up?-34:146,1.14,up?teal:red),x,y,s);
 const bottle26=(x,y,s=1,c=waterBlue,r=0)=>tr(path('M-19 -89H19V-57L47 -24V85H-47V-24L-19 -57Z',pale,7)+rect(0,-83,53,30,teal)+rect(0,29,92,68,c,4,6),x,y,s,r);
 const screen26=(v,x=291,y=216,s=.95)=>tr(screen(0,0,1)+v,x,y,s);
 const jacket26=(x=289,y=233,s=.8)=>top5(x,y,s,orange);
 const echo26=(x,y,r=0,s=.86,c=red)=>rays(x,y,r,s,c)+rays(x+27*Math.cos(r*.01745),y+27*Math.sin(r*.01745),r,s*1.5,c);
 const lines26=(x,y,s=1,c=dark)=>tr(many(3,i=>line('M-48 '+(i*32-32)+'h'+(i===2?63:95),8,c)),x,y,s);


 if(L==='n26'){
 const row=(f,x=100,y=201)=>many(3,i=>f(x+i*100,y,i));
 const marker=(x,y,w=62)=>rect(x,y,w,15,teal,5,0);
 const art=(v,w)=>v+marker(200,307,w)+arr(200,79,90,.94,teal);
 const small=(x,y,i)=>ball21(x,y,.83,i===0?orange:i===1?blue:teal);
 const plusSign=(x,y,s=1)=>tr(line('M-42 0H42M0 -42V42',15,teal),x,y,s);
 const school=(x,y,s=1,h=false)=>tr(rect(0,5,202,165,ice,3)+path('M-123 -78L0 -130L123 -78Z',red,7)+many(3,i=>rect(-64+i*64,-40,37,35,white,4,5))+rect(0,48,66,77,gold,4)+line('M0 13V81',5)+(h?line('M-60 24V60M62 24V60',14,blue):''),x,y,s);
 const math=(x,y,s=1)=>tr(plusSign(-52,-49,.74)+line('M21 -49H83M-75 23L-28 70M-28 23L-75 70M20 36H84M20 62H84',13,dark),x,y,s);
 const list=(x,y,s=1,n=1)=>tr(rect(0,0,153,175,white)+many(3,i=>rect(-45,-49+49*i,25,25,pale,4,4)+line('M-12 '+(-49+49*i)+'h60',7)+(i<n?checkMark(-45,-49+49*i,.33):'')),x,y,s);
 const flask=(x,y,s=1)=>tr(path('M-20 -75V-12L-79 74Q-83 89 -60 89H60Q83 89 79 74L20 -12V-75Z',pale,7)+path('M-27 10H27L67 75H-67Z',teal,4)+line('M-35 -78H35',10)+dot(-24,47,10,white,4)+dot(12,27,7,white,3),x,y,s);
 const cap=(x,y,s=1)=>tr(rect(0,12,127,63,dark,22)+path('M-107 -17L0 -57L107 -17L0 20Z',dark,8)+line('M0 -17L75 -1V52',8,gold)+dot(75,59,11,gold,4),x,y,s);
 const paper=(x=284,y=263)=>txt11(x,y,.91);
 const office=(x,y,s=1)=>tr(rect(0,0,174,93,steel,13)+rect(0,0,143,24,dark,4,6)+dot(73,-29,6,teal),x,y,s);
 const write=(v,t='soft')=>show26(v+pencil5(329,201,.89,30),t);
 const approve=(v,e='soft')=>talk16(v,e);
 const set=(f,g)=>act26(f+g)+point11(181,275,68);
 switch(z){
 case 'le':return art(ball21(199,207,1.41,orange),157);
 case 'la':return art(fruit(199,211,1.39),158);
 case 'les':return art(row(small),299);
 case 'de':return roof(100,222,.87)+arr(248,225,0,1.24)+dot(352,225,17,blue,5);
 case 'du':return dot(194,212,132,pale,8)+path('M194 212V80A132 132 0 0 1 326 212Z',teal,8)+arr(340,70,139,.77);
 case 'au':return dot(42,212,21,blue,6)+arr(141,213,0,.99)+roof(292,214,.9);
 case 'en':return rect(200,200,294,271,pale,17)+ball21(202,196,1.26)+arr(318,93,134,.79);
 case 'these':return row(small,98,235)+line('M50 305V334H348V305',10,dark)+many(3,i=>arr(98+i*100,115,90,.81,teal));
 case 'according':return txt26(116,192,.98)+arr(213,195,0,.64,teal)+checkMark(314,195,1.01);
 case 'about':return line('M39 262H358M199 203V295',12,dark)+many(9,i=>line('M'+(51+i*37)+' 249v24',6))+oval(199,249,74,57,none,7,teal)+line('M96 137Q138 91 192 129T305 123M96 182Q138 136 192 174T305 168',11,teal);
 case 'some':return many(6,i=>chip(95+i%3*104,147+Math.floor(i/3)*106,.87,i===1?teal:ice))+arr(199,63,90,.58);
 case 'however':return line('M35 115H274Q340 115 340 182V228Q340 289 277 289H156',22,dark)+arr(97,289,180,1.13,teal)+alert11(198,200,.7);
 case 'period':return cal(102,167,.9,dot(0,18,23,teal,6))+cal(299,167,.9,dot(0,18,23,teal,6))+line('M97 265V303H300V265',12,teal);
 case 'current':return line('M43 260H355',10,dark)+row((x,y,i)=>dot(x,y,i===1?32:14,i===1?red:pale,6),101,260)+dial(200,121,.98,123)+arr(200,336,-90,.62);
 case 'text':return txt26(199,199,1.52);
 case 'sheet':return list(183,204,1.63,1)+pencil5(312,207,1.34,17);
 case 'verb':return tr(standing('run',.74,-142,-137),201,178)+marker(192,351,216)+rays(49,172,180,.94);
 case 'math':return math(199,201,1.73);
 case 'song':return note26(149,242,1.58)+note26(290,124,1.08,teal)+rays(268,268,8,1.43,blue);
 case 'middle':return school(176,214,1.17)+book5(274,300,.95);
 case 'high':return school(191,235,1.15,true)+cap(274,94,.96);
 case 'boarding':return school(144,196,1.02)+moon(309,84,.89)+bed21(236,315,.82);
 case 'doc':return txt26(182,202,1.4)+disk26(275,281,.76,red)+line('M97 91H155',12,teal);
 case 'file':return folder26(186,219,1.32)+rect(245,174,143,151,white)+lines26(241,175,.81)+path('M268 230L375 273L339 293L360 344L331 358L305 304L269 337Z',ink,5);
 case 'thism':case 'thatm':case 'thisf':case 'thatf':{
 let far=z.startsWith('that'),f=z.endsWith('f');
 let duo=(x,y,s,c)=>tr(many(2,i=>f?star(i*71-35,0,.75,c):dot(i*71-35,0,32,c,6)),x,y,s);
 return side()+duo(298,87,.61,far?gold:gray)+duo(290,273,1.16,far?gray:gold)+point11(far?211:186,far?209:303,far?33:81)
 }
 case 'himself':case 'herself':return body21('soft')+hand21(240,295,'point',-79)+circleArrow(302,184,.71,z==='himself'?teal:orange);
 case 'action':return standing('run',.87,7,15)+rays(58,179,180,1.08)+arr(302,98,0,.8,teal);
 case 'gestures':return body21('open')+G(127,265,73,294,60,198,'palm',-9,.81)+hand21(331,206,'palm',8)+rays(333,120,-72);
 case 'unclear':return talk16(line('M-51 -19L-21 6L4 -32L22 9L51 -21',9,dark),'unsure')+q(286,268,.86);
 case 'instruction':return talk16(talkdots(),'open')+list(302,271,.79,1)+point11(182,254,75);
 case 'exercise':return write(list(278,257,1.06,2));
 case 'dictation':return act26(sound11(204,169,.79)+paper(280,290)+pencil5(319,249,.92,36),'open');
 case 'adjustment':return set(card11(271,96,.63,teal,2)+arr(313,163,71,.57),card11(305,281,1.23,teal,2));
 case 'exam':return write(paper()+dial(284,87,.67,66),'flat');
 case 'pupil':return act26(school(300,176,.77)+book5(274,301,.82));
 case 'student':return body21()+cap(179,74,.87)+book5(244,308,.88);
 case 'experiment':return show26(flask(293,246,1.07)+wash5(277,110,.62)+wash5(323,72,.46));
 case 'training':return act26(screen26(lines26(0,0,.67),291,141)+people26(285,304,.83),'open');
 case 'contest':return act26(flag26()+people26(276,284,.91),'happy5');
 case 'success':return act26(star(300,159,1.18)+checkMark(289,292,1),'laugh')+rays(246,68,-130);
 case 'program':return show26(list(287,242,1.13,2)+cal(287,85,.67,star(0,20,.55)));
 case 'eyecontrol':return act26(board11(301,176,.89)+eye16(259,308,.82))+many(4,i=>dot(177+i*16,149,5,teal,1));
 case 'interact':case 'interact.aac':return duet26(talk11(102,85,.8)+talk11(300,82,.82,talkdots(),ice)+(detail?board11(200,308,.81):duoHands()),'soft','open',210);
 case 'imagine':return P('soft',130,225,.83,false,'up',-8)+blank26(264,105,1.04);
 case 'imagine.wheel':return seatedMobility(-25,122,.69)+blank26(264,103,1.02);
 case 'deny':return approve(redCross(0,-8,.71),'flat')+reach(229,277,'palm',15);
 case 'approve':return approve(checkMark(0,-7,.78),'soft')+reach(244,244,'fist',18);
 case 'approve.work':return show26(paper()+checkMark(302,280,.76)+pencil5(324,142,.8,27));
 case 'joke':return duet26(talk11(117,86,.85,face26(0,-8,.57))+rays(335,98,-49,1),'happy5','laugh',199);
 case 'add':return set(math(292,129,.77),paper(286,281));
 case 'add.items':return show26(dot(250,148,24,blue,6)+plusSign(303,148,.48)+dot(358,148,23,orange,6)+dot(265,297,24,blue,6)+dot(326,297,24,orange,6)+line('M269 214H330M269 235H330',7));
 case 'group':case 'group.cards':return set(many(4,i=>detail?card11(249+i%2*82,111+Math.floor(i/2)*154,.66,i<2?blue:red,i<2?1:0):chip(253+i%2*75,113+Math.floor(i/2)*152,.65,i<2?red:teal)),oval(292,112,92,60,none,5)+oval(292,267,92,60,none,5));
 case 'cross':case 'cross.word':return write(paper()+line(detail?'M236 254H331':'M227 197L339 338',12,red));
 case 'list':return write(list(275,244,1.05,0))+chip(257,92,.49)+chip(314,92,.49,blue);
 case 'adapt':return show26(rect(282,242,183,185,ice)+many(3,i=>line('M216 '+(188+51*i)+'h130',7)+dot(246+(i*58)%92,188+51*i,16,[orange,teal,red][i],5)));
 case 'adapt.text':return set(txt26(265,98,.49)+arr(338,124,61,.58),txt26(289,280,.91));
 case 'staple':return show26(paper(294,285)+rect(285,206,163,21,dark)+tr(rect(0,0,155,39,red),282,166,1,-16)+line('M207 197V222H240',6));
 case 'laminate':return show26(office(291,213,1)+txt26(289,111,.54)+rect(287,290,121,144,ice)+txt26(287,286,.58)+spark21(347,292,.51));
 case 'tell':return duet26(talk11(133,85,.91,alert11(0,-9,.6))+arr(259,102,0,.6,teal),'open','flat');
 case 'tell.class':return talk16(talkdots(),'open')+people26(286,283,.98);
 case 'rewrite':return write(paper(287,284)+txt11(258,94,.51)+arr(334,137,63,.68));
 case 'include':case 'include.wheel':return (detail?seatedMobility(-25,112,.68):full(98,89,.72,{turn:true}))+people26(290,272,.96)+arr(212,152,0,.86,teal);
 case 'cheat':return duo11('flat','flat',95,150)+txt11(94,293,.76)+txt11(305,293,.78)+eye16(189,208,.58)+arr(213,253,25,.53)+redCross(199,85,.52);
 case 'practice':case 'practice.sport':return act26(circleArrow(290,106,.84)+(detail?ball21(290,280,1.17):book5(287,278,.87)));
 case 'register':case 'register.form':return show26((detail?list(291,241,1.14,2):screen26(silhouette(-27,0,.44)+plus(33,-4,.44),290,257))+checkMark(291,84,.78));
 case 'increase':case 'decrease':return focus16(slope26(287,209,1.1,z==='increase'));
 case 'increase.light':case 'decrease.light':return focus16(screen26(sun(0,-3,root==='increase'?.61:.35),288,266)+arr(293,102,root==='increase'?-90:90,.83));
 case 'zoom':return focus16(zoom16(271,221,1,plus(0,0,.84)));
 case 'flash':case 'flash.car':return act26((detail?carSmall(296,257,1.04):rect(289,246,106,195,dark,24)+dot(290,283,27,gray,5))+lamp26(detail?339:289,detail?250:193,detail?.48:.91,orange)+rays(275,87,-95,1.19,orange));
 }
 function flag26(){return star(282,113,1.11)+line('M245 174H321',12,teal)}
 }

 if(L==='n27'){
 const pulse=(x,y,s=1,c=red)=>tr(line('M-94 1H-42L-21 -29L-1 50L21 -63L40 1H94',11,c),x,y,s);
 const floral=(x,y,s=1)=>tr(line('M0 1V71L31 36',9,teal)+many(6,i=>tr(dot(0,-35,18,white,5),0,0,1,60*i))+dot(0,0,25,gold,5),x,y,s);
 const ring=(x=200,y=305,s=1,gem=false)=>tr(dot(0,0,57,gold,7)+dot(0,0,34,white,6)+(gem?path('M-38 -66L-22 -87H21L38 -66L0 -32Z',ice,6):''),x,y,s);
 const coffin=(x,y,s=1)=>tr(path('M-88 -39H-43L109 -21V33L-45 57H-97L-122 5Z','#a86638',8)+line('M-114 12H-48L106 7',6,sand)+rect(0,29,54,10,gold,4,4),x,y,s);
 const fight=(x,y,s=1)=>tr(line('M-74 -28L-26 -6L-8 -34L21 10L47 -13L78 26',13,red),x,y,s);
 const warning=(e='flat',f='unsure')=>duet26('',e,f,186);
 const rel=(x=205,y=225,s=.68,e='soft')=>P(e,x,y,s,false,'',0,362);
 const ringed=(gender)=>P('soft',100,194,.69,true,'right',0,357)+ring(204,277,.81)+arr(102,70,90,.56,teal)+heart5(201,110,.58);
 const arrow27=(x,y,r=0,s=.73)=>arr(x,y,r,s,red);
 const kin=(daughter=false,neph=false)=>{
 let mid=detail==='son'||(neph&&!detail)?'man':detail?'woman':'neutral';
 let tree=neph?line('M90 132V40H281V169M281 159V229',7,dark)+silhouette(88,121,.67,teal)+sibling(280,109,.54,'adult',mid,'soft',179,'side',orange):line('M123 88V132H270V228M94 91H152',7,dark)+sibling(83,70,.38,'senior','man','soft',114)+sibling(164,70,.38,'senior','woman','soft',114)+sibling(271,132,.49,'adult',mid,'soft',194,'side',orange);
 return tree+rel(275,285,.59)+arrow27(151,278,0,.88)+(daughter?star(349,271,.37,orange):dot(349,271,16,teal,5))+(detail?rect(274,neph?106:125,144,neph?165:146,none,11,5):'')
 };
 const pain=(x,y,s=.8)=>tr(burst(0,0,.77)+line('M-4 -27L-14 -4H6L-6 27',7,red),x,y,s);
 const angry=(x,y,s=.87)=>talk11(x,y,s,fight(0,-8,.7));
 const no=(x=298,y=116,s=.83)=>stop16(x,y,s);
 const weary=()=>P('weary5',177,168,.97,false,'down',16);
 const right=(x=297,y=211,e='soft',s=.67)=>person2(x,y,s,e);
 const aid=(v='')=>near26(v,'soft','unsure');
 switch(z){
 case 'life':return heart5(197,180,2.02)+pulse(199,182,1.11,white)+rays(319,72,-46,1.23,teal);
 case 'death':return heart5(200,182,2.11)+line('M84 184H316',13,white)+line('M118 301H282',8,gray);
 case 'conflict':return talk11(102,151,1.02,alert11(0,-10,.64))+talk11(301,151,1.02,redCross(0,-10,.6))+fight(199,283,1.45);
 case 'change':return disk26(96,198,1.13)+arr(201,197,0,.68)+rect(313,197,121,122,gold,14);
 case 'serious':return ex26(199,199,1.64)+rays(319,96,-37,1.5,red);
 case 'fantastic':return star(194,199,2.64)+spark21(320,83,.78)+spark21(80,291,.6,teal)+spark21(78,126,.47,teal);
 case 'ceremony':return people26(194,246,1.73)+star(198,76,.92)+rays(263,68,0,1.14,gold)+rays(129,68,180,1.14,gold);
 case 'feast':return table21(198,226,1.87)+many(3,i=>dish(87+i*109,199,.51)+fruit(87+109*i,172,.41))+floral(201,98,.91);
 case 'notice':return path('M66 177H137L321 80V299L137 234H66Z',orange,9)+rect(78,204,81,77,dark)+path('M100 244H145L176 325H124Z',steel,8)+sound11(342,196,.52);
 case 'event':return cal(196,202,1.95,star(0,20,.85));
 case 'funeral':return many(3,i=>silhouette(90+112*i,142,.75,gray))+coffin(209,274,1.4)+floral(192,210,.73);
 case 'responsibility':return silhouette(125,183,1.14,teal)+rect(275,211,149,182,white)+many(3,i=>checkMark(240,160+i*52,.38)+line('M274 '+(160+i*52)+'h47',6));
 case 'grandparents':return rel(107,130,.69)+sibling(293,128,.65,'senior','man','soft',348)+silhouette(199,313,.52,orange)+line('M98 248H294M198 249V270',6,dark);
 case 'grandson':case 'grandson.son':case 'grandson.daughter':return kin();
 case 'granddaughter':case 'granddaughter.son':case 'granddaughter.daughter':return kin(true);
 case 'nephew':case 'nephew.sister':return kin(false,true);
 case 'niece':case 'niece.sister':return kin(true,true);
 case 'husband':return ringed('man')+sibling(306,196,.69,'adult','woman','happy5',357,'bob',orange);
 case 'wife':return ringed('woman')+sibling(306,196,.69,'adult','man','happy5',357,'short',blue);
 case 'couple':return near26(heart5(199,83,.91),'happy5','happy5');
 case 'guardian':return side()+sibling(291,227,.56,'child')+txt26(283,308,.61)+checkMark(293,319,.41)+cross5(306,83,.64,teal);
 case 'carer':return tr(seatedMobility(0,0,.65),141,116)+rel(85,156,.61)+G(98,242,146,259,198,233,'flat',80,.63)+heart5(205,74,.61);
 case 'team':return near26(puzzle5(200,270,.74)+checkMark(194,91,.52));
 case 'stepdad':return rel(106,135,.67)+sibling(293,139,.61,'adult','woman','soft',304)+heart5(199,107,.53)+silhouette(279,312,.6,orange)+arrow27(49,61,47,.56);
 case 'stepdad.law':return rel(210,103,.6)+line('M210 182V211H121V243',6)+silhouette(113,289,.72,orange)+silhouette(304,289,.72,teal)+ring(206,291,.57)+arrow27(86,108);
 case 'younger':return sibling(91,123,.65,'teen','neutral','soft',366)+P('soft',285,227,.58)+arrow27(283,111,90);
 case 'orphan':return silhouette(111,105,.6,gray)+silhouette(286,105,.6,gray)+line('M63 106H158M241 106H338',8,white)+rel(197,271,.69,'flat');
 case 'fiance':return duet26(ring(200,297,.93,true)+heart5(203,80,.54),'happy5','soft',176);
 case 'single':return full(121,17,.92)+ring(295,202,1)+redCross(296,205,.99);
 case 'farewell':return side('soft')+wave5()+arrow27(288,62,0,.89);
 case 'kind':return near26(heart5(204,238,.64)+rays(237,178,-48,.74,teal),'happy5','soft');
 case 'cheerful':return P('laugh',184,148,.99,false,'',-6)+rays(72,96,209,1.36,gold)+rays(310,108,-34,1.46,gold);
 case 'aggressive':return body21('angry5')+hand21(316,178,'fist',4)+fight(113,293,.68);
 case 'inattentive':return act26(book5(189,299,.91)+note26(310,76,.8),'flat','up');
 case 'unmotivated':return show26(txt11(287,270,.83)+slope26(303,119,.74,false),'weary5');
 case 'lost':return act26(q(295,90,.81)+arrow27(267,237,180,.71)+arrow27(320,309,0,.71),'unsure');
 case 'nosy':return duet26(eye16(194,103,.68)+phone5(271,279,.79,-7),'flat','unsure',169);
 case 'exhausted':return weary()+rect(305,301,128,54,white)+rect(257,301,16,40,red,3)+rect(374,301,13,30,gray,3,4)+drop(273,179,.47);
 case 'fearful':return sad26(hand21(242,279,'palm',-34)+rays(308,106,-40,1.02)+drop(103,184,.5),'unsure',-9);
 case 'abuse':return warning('unsure','angry5')+ex26(188,82,.68)+reach(157,260,'palm',1,.83);
 case 'fight':return warning('angry5','angry5')+duoHands()+burst(204,269,.65)+fight(209,78,.71);
 case 'psych':return duo11('soft','unsure',99,189)+talk11(291,77,.84,heart5(0,-11,.51))+txt11(131,297,.68)+pencil5(173,285,.63,34);
 case 'boyfriend':return duet26(heart5(204,245,.68)+arrow27(103,68,90,.59),'soft','happy5',183);
 case 'calm':return body21('rest5')+hand21(234,275,'flat',-63)+ripple21(314,189,.81);
 case 'calm.wheel':return wheel11(wavy16(302,156,.89,teal)+arrow27(309,296,90,.71),false);
 case 'worry':return sad26(q(314,85,.75)+hand21(233,295,'flat',-66)+drop(269,198,.57));
 case 'anger':return body21('angry5')+fight(201,65,.72)+hand21(248,273,'fist',-9)+echo26(309,147,-32);
 case 'oppose':return act26(no(302,138,.84),'flat')+reach(241,258,'palm',-6,.87);
 case 'occupy':return show26(puzzle5(290,255,.89,3)+pencil5(295,107,.69,33));
 case 'occupy.child':return side('soft','down')+sibling(306,211,.6,'child')+reach(178,270,'flat',83,.64)+heart5(242,146,.47);
 case 'frighten':return warning('open','unsure')+burst(200,155,.54)+echo26(330,98,-40,.73);
 case 'bother':return warning('flat','angry5')+point11(166,222,64)+rays(246,213,-50,.97,red);
 case 'suffer':return sad26(pain(207,305,1.16)+drop(130,198,.48));
 case 'relieve':return act26(pain(261,116)+arrow27(293,208,90,.58)+face26(302,303,.86));
 case 'relieve.friend':return aid(heart5(198,115,.72)+checkMark(332,67,.48));
 case 'mistreat':return warning('angry5','unsure')+angry(132,75,.78)+drop(339,220,.38)+no(201,300,.66);
 case 'force':return warning('flat','unsure')+arrow27(188,248,0,.96)+G(340,273,291,327,252,248,'palm',-29,.68);
 case 'insult':return warning('angry5','unsure')+angry(165,81,1.05)+rays(270,86,-8,.8,red);
 case 'threaten':return warning('angry5','unsure')+ex26(213,77,.66)+G(123,272,193,297,188,192,'fist',-4,.81);
 case 'accuse':return warning('angry5','flat')+point11(168,267,68)+alert11(293,63,.67);
 case 'abandon':return mirror5(standing('walk',.72,132,94))+sibling(305,239,.58,'child','neutral','unsure')+arrow27(105,61,180,.79);
 case 'lie':return talk16(star(0,-10,.69),'open')+card11(280,284,.94,blue,0)+redCross(204,207,.6);
 case 'die':return P('rest5',144,159,.87,false,'',-16,310)+bed21(202,334,1.08)+heart5(302,100,.91)+line('M247 104H357',8,white);
 case 'live':return body21('happy5')+heart5(197,291,.9)+pulse(196,292,.52,white)+sun(312,83,.67);
 case 'adopt':return side('happy5','down')+sibling(278,222,.57,'child')+roof(299,84,.71)+heart5(197,259,.7);
 case 'beg':return P('unsure',195,145,.89,false,'up')+G(131,282,81,331,180,274,'flat',13,.83)+hand21(209,279,'flat',-15)+q(308,111,.61);
 case 'ignore':return mirror5(P('flat',99,177,.7,true,'right',0,361))+side('open')+talk11(129,58,.69)+redCross(216,148,.48);
 case 'scold':return warning('angry5','unsure')+talk11(116,69,.74,alert11(0,-7,.59))+point11(184,250,24);
 case 'cheer':return body21('laugh')+G(123,258,77,176,70,112,'fist',-18,.8)+hand21(325,125,'fist',12)+star(191,290,.75);
 case 'exclude':return side('unsure')+people26(304,258,.84)+line('M217 83V357',10,red)+arrow27(274,135,0,.62);
 case 'win':return act26(star(285,130,1.14)+slope26(284,291,.91),'happy5');
 case 'blame':return warning('flat','unsure')+talk11(134,78,.81,redCross(0,-12,.52))+point11(137,305,85);
 }
 }

 if(L==='n28'){
 const tan='#f6c6a0',rose='#f39794',lining='#ae3c54';
 const point=(x,y,r=0,s=.82)=>arr(x,y,r,s,red);
 const under=(x=200,y=198,s=1)=>tr(path('M-109 -145Q-105 -76 -136 -7Q-157 49 -116 148H-17L0 87L17 148H116Q157 49 136 -7Q105 -76 109 -145',tan,8)+path('M-119 -90Q0 -63 119 -90Q151 0 131 81Q67 121 0 85Q-67 121 -131 81Q-151 0 -119 -90Z',ice,7)+line('M0 9V80M-116 -67Q0 -40 116 -67',6),x,y,s);
 const tract=(x,y,s=1,mark=false)=>tr(pipe('M-47 -58Q-129 -100 -115 -37M47 -58Q129 -100 115 -37',rose,15,5)+oval(-92,-29,25,18,pale5,5)+oval(92,-29,25,18,pale5,5)+path('M-61 -63Q0 -40 61 -63C87 1 20 1 23 45H-23C-20 1 -87 1 -61 -63Z',rose,7)+path('M-22 45H22L27 113H-27Z',mark?teal:rose,6)+line('M-33 -30Q0 -11 33 -30M0 -20V36',7,lining),x,y,s);
 const finger=(n)=>{let xs=[112,166,220,274],ys=[103,76,92,144];return path('M105 349L97 304Q73 283 29 193Q20 164 51 169L99 212L291 210Q304 270 266 313L261 349Z',tan,7)+many(4,i=>pipe('M'+xs[i]+' 212V'+ys[i],n===i?gold:tan,44,5))+path('M94 208H291L284 253L123 275Z',tan,0)+line('M110 216Q159 223 171 271',5)+point(xs[n]+67,ys[n]-31,158,.62)};
 const ear=(x,y,s=1)=>tr(path('M-44 13C-94 -104 98 -111 50 2Q29 23 23 52C13 98 -40 72 -26 34',tan,8)+line('M-22 -16C-41 -63 55 -64 22 -17Q-6 -2 -2 29',8),x,y,s);
 const germ=(x,y,s=1)=>tr(many(8,i=>tr(line('M0 -29V-72',10)+dot(0,-73,10,teal,5),0,0,1,i*45))+dot(0,0,52,lime,7)+dot(-16,-17,10,teal,5)+dot(20,-1,7)+dot(-7,22,8),x,y,s);
 const tube=(x,y,s=1,r=12)=>tr(rect(0,2,59,163,pale,26)+rect(0,-79,75,38,teal)+path('M-22 7H22V50A22 22 0 0 1 -22 50Z',coral,2)+line('M27 -42H8M27 -23H14',5),x,y,s,r);
 const needle=(x,y,s=1,r=0)=>tr(line('M-113 0H106',9)+line('M105 -20V20M60 -38V38',9)+rect(0,0,119,51,pale,4)+rect(-15,0,76,40,blue,3,2)+line('M-30 -24V-8M-7 -24V-13M16 -24V-8',5),x,y,s,r);
 const operation=(x=286,y=143,s=.85)=>tr(path('M-33 -14H-107Q-76 23 -33 16Z',gray,6)+rect(32,0,131,33,teal,10,6)+line('M-8 -10V10M10 -10V10',5,white),x,y,s,-35);
 const earshot=(v)=>act26(ear(293,154,1.07)+v,'flat');
 const noeye=()=>eye16(297,146,.99)+line('M231 216L365 75',17,red);
 const aid=(v)=>show26(cross5(114,326,.4)+v);
 const infant=(x,y,s=1,r=0)=>tr(oval(0,38,62,94,ice,7)+dot(0,-38,51,tan,7)+line('M-26 -36q7 8 14 0M12 -36q7 8 14 0M-6 -14Q0 -9 6 -14M-51 0L53 67M48 3L-3 32',6),x,y,s,r);
 const surgery=(s=1)=>tr(rect(0,-39,121,81,white,22)+dot(0,-40,24,gold,6)+line('M0 -85V-123H88V86',9),295,189,s);
 const stove=()=>rect(309,297,125,73,gray,16)+line('M233 265H384M246 280H205',11)+wavy16(301,194,.85,red);
 const lightning=(x,y,s=.82,c=red)=>tr(line('M-14 -44L4 -17L-14 1L10 38',11,c),x,y,s);
 const bed=(e)=>P(e,108,174,.70,true,'',9,299)+bed21(201,327,1.06);
 const bare=(v,e='unsure')=>side(e,'right')+v;
 const shrug=(v)=>P('unsure',200,132,.86)+G(131,244,90,314,63,229,'palm',-18,.79)+G(269,244,310,314,337,229,'palm',18,.79,true)+v;
 switch(z){
 case 'penis':return oval(178,181,69,63,tan,7)+oval(222,181,69,63,tan,7)+path('M152 57Q200 36 248 57V262Q200 300 152 262Z',tan,8)+path('M148 254Q200 276 252 254C270 346 130 346 148 254Z',rose,7)+line('M200 291V310',6)+point(327,112,180,.9);
 case 'vulva':return oval(184,199,100,155,tan,8)+path('M184 68C90 142 112 257 184 324C256 257 278 142 184 68Z',rose,7)+path('M184 98Q132 202 184 288Q236 202 184 98Z','#fbd2c8',6)+dot(184,171,6)+oval(184,226,14,26,lining,4)+dot(184,113,10,rose,4)+point(335,195,180,.69);
 case 'vagina':return tract(192,145,1.33,true)+point(304,254,180,.93);
 case 'anus':return path('M124 34Q70 95 133 157Q178 194 147 250L125 294H275L253 250Q222 194 267 157Q330 95 276 34',rose,7)+line('M180 42Q139 91 188 152Q208 189 192 247M220 42Q261 91 212 152Q192 189 208 247',6,lining)+oval(200,294,71,21,tan,7)+oval(200,295,20,10,lining,5)+point(200,360,-90,.65);
 case 'butt':return under(163,199,.92)+point(335,210,180,.76);
 case 'armpit':return path('M66 348V187Q43 148 74 110L124 51H310Q360 51 351 106L322 284L253 276L276 142H161L177 348Z',tan,7)+path('M62 349V251H176V349',blue,6)+line('M159 143Q117 141 122 186',7)+point(224,203,-140,1);
 case 'vision':return eye16(115,192,1.1)+line('M209 167L303 129M210 217L303 255',8,teal)+tree26(331,207,.81);
 case 'hair':return path('M37 244Q184 190 363 244V331H37Z',tan,8)+many(5,i=>tr(line('M0 11Q-3 -84 36 -132',8),63+63*i,235-i*(4-i)*4))+point(126,72,28,.85);
 case 'acne':return path('M79 63Q35 218 132 295Q205 354 295 314L329 124Q184 22 79 63Z',tan,7)+line('M86 150Q131 119 164 143M108 173Q113 198 131 176M180 207L166 225L185 228M146 266Q181 277 212 267',7)+join5([[222,175],[273,211],[238,245],[295,161],[214,131]],([x,y])=>dot(x,y,14,coral,4)+dot(x-3,y-3,4,white))+point(343,93,126,.7);
 case 'eyelid':return path('M56 224Q197 17 344 224Q214 151 56 224Z',tan,7)+path('M56 224Q202 167 344 224Q200 310 56 224Z',white,7)+path('M152 198H235C256 280 128 280 152 198Z',blue,6)+point(187,63,90,.8);
 case 'lash':return eye16(196,220,1.76)+many(7,i=>tr(line('M0 0V-43',9),76+i*40,196-i*(6-i)*6,1,(i-3)*11))+point(222,56,112,.74);
 case 'pupil':return eye16(190,216,1.97)+point(258,105,125,1.18);
 case 'navel':return path('M80 65Q103 103 66 192Q34 239 68 334H332Q366 239 334 192Q297 103 320 65',tan,8)+rect(200,60,256,51,blue,9)+rect(200,332,276,56,teal,10)+oval(202,207,14,20,'#a45c40',6)+point(293,205,180,1);
 case 'calf':return path('M112 29L205 36Q192 95 208 143Q242 198 197 253L187 312Q226 327 275 333L285 357H97Q71 319 104 288Q68 178 101 129Z',tan,7)+oval(137,193,37,67,rose,5)+point(271,193,180,1.15);
 case 'middle':case 'ringfinger':case 'pinkie':return finger(z==='middle'?1:z==='ringfinger'?2:3);
 case 'biceps':return path('M60 318Q22 292 48 234L126 64L199 62L226 123L176 141L145 125L136 211Q215 125 291 224L343 217V323Q224 367 60 318Z',tan,8)+oval(218,251,81,49,rose,6)+point(275,132,119,.99);
 case 'infection':return germ(121,130,1.24)+germ(299,145,.69)+germ(240,288,1.14)+germ(80,291,.45);
 case 'test':return tube(123,208,1.61,6)+rect(269,203,99,237,white,23)+rect(269,164,45,103,pale,8)+line('M248 140H290M248 178H290',10,red)+dot(269,265,18,ice,6);
 case 'fracture':return tr(path('M-31 -17L-36 -97C-101 -119 -49 -188 0 -149C49 -188 101 -119 36 -97L35 -5L3 -29L-9 -6Z',pale5,7)+path('M-34 14L-3 36L13 14L43 29L37 97C101 119 49 188 0 149C-49 188 -101 119 -36 97Z',pale5,7)+rays(-60,0,180,1.4,red)+rays(69,8,5,1.4,red),200,201,1,31);
 case 'ulcer':return oval(194,217,151,93,rose,7)+oval(194,208,128,56,lining,6)+path('M78 186Q198 112 310 186V204H78Z',white,6)+oval(206,277,32,21,white,7,red)+point(301,337,-148,.88);
 case 'autism':return side('soft')+tr(line('M0 0C-114 -201 -140 186 0 0',17,teal)+line('M0 0C125 -180 117 197 0 0',17,orange),293,161,.99);
 case 'disability':return wheel11(cross5(301,94,.8),false);
 case 'disability.hearing':return earshot(cross5(339,266,.74));
 case 'disability.visual':return act26(noeye()+cross5(310,291,.62));
 case 'disability.invisible':return act26(cross5(291,130,1.21)+eye16(291,275,.81)+line('M248 327L345 225',12,red));
 case 'blind':return act26(noeye());
 case 'blind.cane':return standing('walk',.88,-35,30)+pipe('M194 245L344 363',white,13,5)+line('M306 333L344 363',13,red)+noeye();
 case 'medical':return act26(cross5(294,138,1.34)+pill26(307,290,1.03));
 case 'deaf':return earshot(line('M224 234L366 69',16,red));
 case 'mute':return bare(talk11(294,154,1.08,'')+line('M213 237L365 60',15,red),'flat');
 case 'flu':return bare(temp12(308,210,1.3,3)+germ(276,69,.48),'cough');
 case 'tonsils':return P('open',183,145,.91)+burst(182,247,.5)+point(295,259,187,.93);
 case 'pregnancy':return act26(oval(293,226,78,121,tan,7)+infant(290,219,.72,-30));
 case 'constip':return bare(cube12(306,232,.8,'#99613a')+point(306,119,90,.8)+stop16(307,319,.56));
 case 'diarr':return bare(drop(300,178,1.17,'#ad7441')+drop(253,250,.7,'#ad7441')+point(338,291,90,1));
 case 'tinnitus':return earshot(sound11(337,140,.47)+lightning(289,274,.67));
 case 'sedentary':return standing('sit',.87,-39,34)+wait16(313,130,.71);
 case 'crisis':return sad26(lightning(51,127)+lightning(341,155)+ex26(312,293,.6),'open');
 case 'physio':return aid(ball21(298,235,.95)+point(306,93,-90,.73));
 case 'ent':return aid(ear(296,174,1.04)+point(328,297,-103,.64));
 case 'gyn':return aid(tract(294,183,.79));
 case 'surgeon':return aid(operation()+cross5(318,280,.62));
 case 'anesth':return aid(oval(296,202,49,76,ice,7)+dot(295,239,22,teal,6)+line('M295 239Q315 365 366 255',12,gray));
 case 'ped':return aid(infant(302,194,.82,8));
 case 'pharm':return aid(pill26(291,238,1.19)+cross5(299,109,.87));
 case 'nurseaid':return aid(bed21(301,234,.51)+heart5(289,113,.84));
 case 'psy':return aid(many(3,i=>oval(301,158+i*54,76-i*11,25,none,13,[orange,teal,blue][i]))+ball21(313,89,.54));
 case 'cardio':return aid(heart5(293,188,1.41)+line('M238 189H268L279 161L300 211L310 189H350',7,white));
 case 'care':return aid(heart5(294,166,1.36)+cross5(292,167,.47,white));
 case 'faint':return tr(standing('walk',.78,0,0),163,-3,1,37)+star(95,107,.53)+star(62,188,.32)+point(319,237,90,.93);
 case 'itch':return P('unsure')+G(116,262,94,339,207,274,'flat',32,.81)+rays(254,225,-41,.95,red)+lightning(278,272,.51);
 case 'itch.arm':return side('unsure','down')+reach(276,295,'flat',92,.76)+G(178,273,217,312,249,274,'flat',152,.65,true)+rays(290,258,-59,1,red);
 case 'hydrate':return show26(glass12(264,224,.76,-19)+drop(304,88,.96),'open');
 case 'hydrate.bottle':return show26(bottle26(269,221,.98,blue,-19)+drop(316,86,.67),'open');
 case 'hydrate.wheel':return wheel11(glass12(233,209,.5)+drop(314,113,.87));
 case 'exhaust':return bare(rect(296,179,145,77,white,9)+rect(374,178,14,31,gray,4)+rect(247,179,21,56,red)+drop(232,103,.55),'weary5');
 case 'shiver':return P('weary5',200,142,.9)+many(2,i=>lightning(49+i*302,157,1.11,blue)+lightning(52+i*296,278,1,blue))+G(126,257,117,323,232,285,'fist',75,.85);
 case 'trip':return tr(standing('run',.83,0,0),88,-15,1,14)+path('M220 364L240 316H283L305 364Z',gray,7)+rays(228,303,-40,1.27,red);
 case 'burn':return bare(path('M292 291C155 269 288 135 287 56Q297 126 349 187C391 241 343 288 292 291Z',orange,8)+path('M285 266Q239 234 301 171Q354 258 285 266Z',gold,5)+reach(215,294,'point',66,.78)+burst(245,280,.42));
 case 'burn.stove':return bare(stove()+reach(177,297,'hold',70,.73)+burst(208,283,.53));
 case 'burn.sun':return bare(lamp26(306,94,1.08)+rays(209,175,-39,.84,orange)+burst(209,249,.53));
 case 'testv':return show26(tube(260,211,1.07)+checkMark(336,119,.56));
 case 'testv.blood':return show26(rect(280,224,111,143,blue,25)+rect(280,208,84,71,white,6)+drop(280,203,.58,red)+rect(280,319,25,45,gray,4));
 case 'inject':return show26(needle(285,212,.96,-54)+cross5(248,92,.6));
 case 'inject.arm':return side('flat')+pipe('M182 272L234 348',sk,41,6)+needle(284,227,.93,-38)+point(287,328,203,.59);
 case 'listen':return side('flat')+pipe('M201 321Q339 365 292 195',dark,11,5)+line('M292 195Q229 181 248 92M292 195Q349 181 335 92',13,gray)+dot(253,92,12,teal,5)+dot(332,92,12,teal,5)+dot(188,309,27,white,8);
 case 'admit':return bed('unsure')+cross5(297,135,.99)+point(312,227,90,.57);
 case 'inhale':return act26(wavy16(323,180,1,teal)+point(244,182,180,.61),'open');
 case 'inhale.mask':return bare(path('M168 160Q223 160 230 205Q213 233 159 220Z',ice,7)+pipe('M217 200Q325 183 306 303',gray,11,5)+rect(302,316,144,79,white,17)+cross5(300,318,.43),'rest5');
 case 'born':return side('happy5')+infant(294,225,1.04)+point(293,71,90,.7)+spark21(371,162,.34);
 case 'birth':return bed('soft')+infant(254,216,.71,33)+heart5(301,76,.77);
 case 'burp':return act26(sound11(219,183,.84)+point(327,96,-81,.66),'open');
 case 'nurse':return P('soft',144,132,.84,true,'down',8)+infant(213,288,.86,68)+G(87,265,128,337,229,346,'flat',93,.76)+drop(306,134,1.1,white);
 case 'graze':return side('unsure','down')+reach(265,251,'palm',72,.85)+many(3,i=>line('M'+(188+i*14)+' 282l-11 35',7,red))+rays(228,280,-53,.86,red);
 case 'operate':return show26(operation(288,158,.93)+line('M212 279L373 278',13,teal)+cross5(316,329,.5),'flat');
 case 'operate.bed':return bed('rest5')+surgery(.84)+operation(243,207,.6);
 case 'dazzle':return bare(lamp26(299,158,1.11)+reach(176,212,'palm',23,.96),'rest5');
 case 'shrug':return shrug(point(72,115,-90,.73)+point(340,115,-90,.73));
 case 'balance':return full(200,31,.85,{'-1':G(-36,162,-114,160,-178,139,'flat',266,.68),1:G(36,162,114,160,178,139,'flat',94,.68,true)})+rect(197,362,287,21,teal,5);
 }
 }

 if(L==='n29'){
 const oak='#ae673d',soil='#895033',clay='#e9b874',cream='#ffe6ad',pet='#f9c07a';
 const mountain=(x,y,s=1)=>tr(path('M-104 71L-13 -80L29 -24L56 -49L114 71Z',gray,8)+path('M-48 -22L-13 -80L29 -24L6 -11L-16 -29Z',white,6),x,y,s);
 const flag=(x,y,s=1)=>tr(line('M-43 -57V76',9,dark)+path('M-41 -54Q-14 -68 9 -57Q33 -46 68 -57V5Q31 19 4 7Q-16 -3 -41 7Z',teal,6),x,y,s);
 const land=(x,y,s=1,c=lime)=>tr(path('M-141 -66L-72 -112L-21 -73L46 -111L133 -48L97 6L118 84L32 114L-47 91L-130 103L-97 21Z',c,8),x,y,s);
 const pup=(x,y,s=1,open=false)=>tr(oval(0,-5,72,76,pet,7)+path('M-32 -58Q-99 -127 -101 -1Q-76 34 -32 -58Z',oak,7)+path('M32 -58Q99 -127 101 -1Q76 34 32 -58Z',oak,7)+dot(-27,-19,9)+dot(27,-19,9)+(open?oval(0,53,26,37,coral,5):'')+oval(0,31,49,27,cream,5)+oval(0,15,23,14,ink,3),x,y,s);
 const cat=(x,y,s=1,open=false)=>tr(path('M-73 -17L-77 -86L-29 -55Q0 -63 29 -55L77 -86L73 -17C121 98 -120 98 -73 -17Z',orange,7)+dot(-31,-9,9)+dot(31,-9,9)+line('M-40 21L-98 8M40 21L98 8M-40 32L-94 49M40 32L94 49',6)+(open?oval(0,42,16,21,coral,6):line('M-21 28Q-9 45 0 26Q9 45 21 28',5))+path('M-12 11H12L0 23Z',rose29,5),x,y,s);
 const rose29='#fa9797';
 const cow=(x,y,s=1)=>tr(oval(-69,-24,32,17,oak,6)+oval(69,-24,32,17,oak,6)+path('M-19 -23Q-93 -18 -88 -102L-10 -61H10L88 -102Q93 -18 19 -23Z',cream,7)+oval(0,-1,63,77,white,7)+dot(-30,-32,20,oak,5)+dot(-27,-22,8)+dot(27,-22,8)+oval(0,43,59,36,rose29,7)+dot(-23,41,7)+dot(23,41,7),x,y,s);
 const bird=(x,y,s=1)=>tr(path('M-60 20L-109 2Q-108 55 -48 66',blue,7)+oval(-15,22,76,65,aqua,7)+dot(36,-38,46,aqua,7)+path('M75 -46L132 -27L75 -11Z',gold,7)+dot(45,-47,8)+path('M6 12Q-29 -11 -90 29Q-6 98 12 34Z',blue,7)+line('M-30 86V107H-16M8 84V107H22',7),x,y,s);
 const fish=(x,y,s=1)=>tr(path('M-60 -6L-109 -54L-104 54L-61 8M-37 -39L-17 -93L36 -41',blue,7)+oval(12,1,83,55,orange,7)+dot(58,-11,9)+path('M12 2L-33 -15L-29 24Z',gold,6),x,y,s);
 const flower=(x,y,s=1,c=coral)=>tr(many(6,i=>tr(oval(0,-43,26,36,c,6),0,0,1,60*i))+dot(0,0,34,gold,6),x,y,s);
 const stallion=(x,y,s=1)=>tr(path('M-75 91Q-104 16 -58 -44L-72 -106L-32 -76L-5 -107L6 -59L71 -5L72 34L31 47L-18 17L-3 92Z',oak,7)+path('M-58 -54Q-112 -37 -111 66L-78 46Q-88 -8 -51 -28Z',soil,6)+oval(53,18,35,30,cream,6)+dot(56,8,6)+dot(-17,-32,9),x,y,s);
 const wool=(x,y,s=.8,sleep=false)=>tr(many(8,i=>tr(dot(0,-49,38,white,5),0,0,1,i*45))+dot(0,0,58,white)+oval(0,5,53,66,gray,7)+(sleep?line('M-31 2q12 14 22 0M9 2q12 14 22 0',5):dot(-21,1,7)+dot(21,1,7))+oval(0,35,13,8,ink,3),x,y,s);
 const noise=(p)=>p+sound11(286,221,1.09);
 const frost=(x,y,s=1)=>tr(many(6,i=>tr(line('M0 0V-59M-15 -47L0 -31L15 -47',8,blue),0,0,1,60*i)),x,y,s);
 const grass=(x,y,s=1)=>tr(many(5,i=>tr(line('M0 0L0 -46',11,green),i*25-49,0,1,i*15-30)),x,y,s);
 const hike=(v)=>standing('walk',.89,-38,27)+pipe('M195 181L219 352',oak,10,4)+v;
 const boat=(x,y,s=1,c=orange)=>tr(path('M-158 -43H166L122 24H-111Z',c,8)+water5(0,29,1.16),x,y,s);
 const oar=(x,y,s=1,r=-32)=>tr(pipe('M0 -143V79',soil,10,5)+rect(0,103,46,86,gold,15),x,y,s,r);
 const rod=(x=227,y=177,s=1)=>tr(line('M-39 96L29 -138',10,soil)+line('M29 -137L104 -9V57',5)+fish(99,80,.57),x,y,s);
 const ring=(x,y,s=1)=>tr(dot(0,0,68,red,7)+many(4,i=>tr(line('M0 -38V-64',24,white),0,0,1,90*i))+dot(0,0,33,white,6),x,y,s);
 const cam=(x,y,s=1)=>tr(rect(-8,-48,75,37,dark,6)+rect(0,0,161,106,gray,11)+dot(0,5,43,dark,6)+dot(0,5,27,blue,6)+dot(-8,-4,9,white)+rect(56,-32,28,16,gold,4,4),x,y,s);
 const can=(x,y,s=1)=>tr(oval(55,-1,47,46,none,14,teal)+path('M-67 -47H56V57H-67L-70 13L-135 -33L-119 -57L-67 -28Z',teal,7)+line('M-144 -29L-116 -64',13),x,y,s,8);
 const shears=(x,y,s=1,r=0)=>tr(path('M-7 1L-37 -108Q-63 -33 7 6L43 -105L2 5Z',gray,7)+line('M-8 0L-39 72M8 0L39 72',18,red)+dot(0,0,13,gold,5),x,y,s,r);
 const picnic=(x=297,y=282,s=1)=>tr(rect(0,18,182,99,cream,4)+many(4,i=>line('M'+(-68+46*i)+' -28V65',10,coral))+line('M-86 0H86M-86 41H86',10,coral)+breadAt(-29,-17,.67,-18)+fruit(35,-8,.67),x,y,s);
 const ask=(x=308,y=120,s=1)=>tr(line('M-37 -26C-37 -89 62 -69 33 -15Q21 -1 0 6V25',14,dark)+dot(0,56,10),x,y,s);
 const step=(v)=>tr(standing('run',.92,0,0),-9,7,1)+v+line('M80 209Q180 122 289 199',7,teal)+path('M300 210L257 196L285 172Z',teal,5);
 const canoe=(v)=>P('soft',159,142,.73,true,'down',0,309)+v;
 switch(z){
 case 'country':return land(198,227,1.22)+flag(192,128,1.32);
 case 'region':return land(198,211,1.18,ice)+path('M84 233L197 176L241 114L355 154L312 218L209 245L143 313L44 331Z',gold,7)+arr(147,95,47,.94);
 case 'landscape':return lamp26(100,113,.9)+mountain(226,191,1.36)+path('M42 240Q108 195 178 245T365 246V320H42Z',lime,7)+tree26(95,236,.69)+water5(211,300,.81);
 case 'countryside':return path('M36 225Q100 173 217 217Q315 174 368 211V326H36Z',lime,7)+roof(133,163,.93)+tree26(280,154,.92)+many(4,i=>line('M'+(65+i*90)+' 324L172 237',8,soil));
 case 'climate':return globe26(199,208,1.19)+lamp26(87,93,.8)+frost(309,284,1.02)+drop(322,99,.93)+drop(265,64,.59);
 case 'wild':return tree26(300,188,.98)+many(11,i=>tr(dot(0,-94,41,oak,6),158,198,1,i*360/11))+dot(158,198,98,orange,6)+dot(123,181,10)+dot(193,181,10)+oval(158,235,49,30,cream,6)+dot(158,211,16);
 case 'domestic':return roof(224,154,1.28)+pup(140,239,1.31);
 case 'animal':return pup(103,130,.91)+bird(269,135,.78)+fish(207,305,.93);
 case 'animal.pet':return cat(196,227,1.55)+heart5(311,94,.91);
 case 'animal.farm':return roof(259,148,1.01)+cow(148,222,1.31);
 case 'paw':return path('M123 49L106 209Q44 239 59 310Q63 346 192 346Q266 346 248 299L233 235L241 52',pet,8)+line('M106 341Q92 305 119 281M166 341Q147 307 177 282',7)+arr(305,264,180,.96);
 case 'beak':return bird(147,211,1.24)+arr(334,109,107,.82);
 case 'wing':return bird(208,211,1.2)+arr(121,127,70,1.1);
 case 'wing.plane':return path('M55 157L161 141L193 40Q211 1 227 39L241 141L348 180V213L237 198L226 302L271 333V363L204 348L134 361V330L185 302L168 198L55 213Z',ice,8)+path('M241 141L348 180V213L237 198Z',gold,6)+arr(316,77,114,.92);
 case 'horn':return cow(186,230,1.39)+arr(332,57,119,.73);
 case 'snout':return pup(178,189,1.45)+arr(305,301,211,1);
 case 'fin':return fish(201,234,1.54)+arr(275,67,150,.93);
 case 'stem':return line('M171 144V344',19,green)+flower(170,102,.94)+path('M171 280Q95 283 66 197Q154 210 171 280Z',lime,7)+arr(263,218,180,1.15);
 case 'silhouette':return dot(200,75,53,dark)+line('M152 158L88 239M248 158L312 239M174 224L138 355M226 224L262 355',38,dark)+rect(200,185,115,127,dark,36,0);
 case 'horizon':return dot(201,194,84,gold,7)+rect(200,255,332,119,ice,5)+line('M36 192H364',9)+water5(200,250,1.1)+arr(335,105,90,1.06);
 case 'flood':return tree26(303,196,1.06)+roof(149,214,1.39)+rect(203,275,347,107,ice,5)+water5(204,232,1.42)+water5(204,291,1.4);
 case 'coast.rib':return line('M174 64V331',27,gray)+many(5,i=>tr(path('M0 -11Q-110 -75 -123 25Q-99 0 0 13Q99 0 123 25Q110 -75 0 -11Z',i===2?gold:cream,5),175,94+i*50,1-Math.abs(i-2)*.064))+arr(346,200,180,.69);
 case 'coast.hill':return path('M34 321L350 92V321Z',lime,8)+arr(159,155,-35,1.53);
 case 'bay.berry':return line('M102 290L236 72L300 80M163 201L278 249',14,green)+path('M205 122Q84 141 62 50Q184 32 205 122Z',lime,7)+dot(284,146,52,red,7)+dot(146,278,64,coral,7)+dot(271,269,64,red,7)+dot(253,243,13,white)+dot(126,253,14,white);
 case 'brave':return P('happy5',170,148,.85)+G(239,251,296,330,306,217,'fist',11,.95,true)+heart5(166,293,.63)+rays(308,144,-72,1.24,gold);
 case 'fearful':return sad26(rays(42,178,195,1.11,red)+rays(310,131,-31,1.06,red),'unsure',7)+hand21(181,235,'fist',-33);
 case 'sporty':return standing('run',.86,-18,39)+ball21(311,295,1.03)+star(310,108,.8);
 case 'invisible':return '<g opacity="0.58">'+side('flat')+'</g>'+eye16(293,158,1.04)+line('M230 230L356 90',15,red);
 case 'gardener':return show26(rect(305,310,104,84,oak,11)+line('M305 269V159',12,green)+flower(304,122,.72)+grass(307,267,.66));
 case 'gardener.water':return show26(can(318,204,.73)+drop(221,224,.39)+drop(232,269,.36)+grass(298,339,1.07));
 case 'hiker':return hike(mountain(301,122,.86));
 case 'hiker.wheel':return wheel11(mountain(306,124,.8)+tree26(338,251,.55));
 case 'hiker.forest':return tree26(313,232,.91)+tree26(267,135,.67)+hike('');
 case 'climber':return mountain(269,227,1.03)+tr(standing('walk',.74,0,0),-9,93,1,-14)+line('M183 225L307 81',9,teal)+flag(317,75,.68);
 case 'fisher':return show26(rod());
 case 'fisher.boat':return canoe(rod(227,158,.86)+boat(199,326,1.01));
 case 'fisher.wheel':return wheel11(rod(238,170,.88));
 case 'hunter':return act26(target26(297,144,1.09)+bird(306,292,.56));
 case 'shepherd':return show26(line('M223 336V89C217 23 308 25 287 88',15,oak)+wool(311,249,.82));
 case 'rider':return P('soft',133,139,.84,true)+stallion(298,244,1.05)+line('M320 252Q270 330 182 299',7,red)+reach(200,301,'hold');
 case 'runner':return standing('run',.9,11,26)+line('M39 101H101M18 142H74M26 182H87',11,teal);
 case 'runner.track':return rect(205,348,362,54,coral,5)+line('M28 350H381',7,white)+standing('run',.83,27,32)+flag(330,129,.76);
 case 'swimmer':return P('happy5',184,162,.86,true,'right',13,264)+G(126,232,73,195,109,133,'flat',15,.68)+water5(197,275,1.41)+splash16(321,202,.64,ice);
 case 'swimmer.pool':return line('M300 284V120Q326 75 357 121V278M301 157H355M301 198H355M301 239H355',12,gray)+P('soft',130,190,.76,true,'right',0,268)+water5(197,272,1.45);
 case 'diver':return side('soft')+tr(rect(0,0,161,71,ice,24)+line('M-4 -33V33',9)+dot(-32,1,7)+dot(37,1,7),130,148,.91)+line('M166 203Q245 233 237 114V64',14,gold)+dot(166,204,19,dark,5)+wash5(302,133,1)+water5(296,293,.69);
 case 'guard':return show26(ring(290,221,1.17)+cross5(300,88,.58));
 case 'guard.pool':return act26(ring(303,149,1.05)+water5(290,276,.76));
 case 'camera':return show26(cam(291,235,1)+spark21(345,130,.68));
 case 'camera.wheel':return wheel11(cam(261,186,.72)+spark21(310,120,.56));
 case 'barkv':return noise(pup(145,193,1.29,true));
 case 'meow':return noise(cat(137,201,1.29,true));
 case 'thunder':return splash16(170,131,1.59,gray)+path('M159 168H227L176 243L219 247L115 362L149 273L111 264Z',gold,8)+sound11(263,241,1.21);
 case 'wilt':return path('M115 343Q64 33 184 86Q236 103 226 184',none,16,green)+flower(226,207,.98,'#cd7c51')+arr(348,198,90,1.07)+path('M106 234Q174 251 176 324Q109 306 106 234Z',oak,6);
 case 'neigh':return noise(stallion(144,205,1.35));
 case 'roar':return many(11,i=>tr(dot(0,-97,42,oak,6),151,193,1,i*360/11))+dot(151,193,100,orange,7)+dot(119,172,10)+dot(183,172,10)+oval(152,232,43,49,'#a83642',7)+path('M119 210H186L175 233L161 217H141L131 233Z',white,5)+dot(151,193,19)+sound11(301,233,.94);
 case 'gallop':return tr(path('M-55 -20L-151 -50L-114 0L-51 10',soil,7)+line('M-56 15L-94 59L-150 65M49 9L116 29L145 66M28 21L57 79L95 84M-36 29L-62 72L-108 89',21,oak)+oval(-17,0,95,52,oak,6)+stallion(83,-66,.71)+line('M-156 -93H-61M-119 -124H-42',10,teal),202,220,1.08);
 case 'graze':return cow(169,170,1.27)+grass(105,330,1.2)+grass(247,330,1.2)+arr(336,206,90,1);
 case 'lay':return bird(230,138,1.07)+oval(118,286,49,64,cream,8)+arr(57,154,90,.86);
 case 'hatch':return dot(195,181,90,gold,7)+dot(164,166,10)+dot(226,166,10)+path('M170 193L216 193L192 224Z',orange,6)+path('M74 213L122 255L165 222L217 249L264 204L316 223Q301 354 196 354Q87 354 74 213Z',cream,7)+path('M99 87Q200 -9 288 92L232 77L199 109L162 75Z',cream,7);
 case 'hibernate':return path('M36 329Q31 77 178 77Q325 72 355 329Z',soil,8)+oval(190,246,121,96,cream,6)+dot(121,197,31,oak,6)+dot(248,197,31,oak,6)+dot(185,240,77,oak,7)+line('M135 232q13 19 29 0M204 232q13 19 29 0',7)+oval(184,270,40,27,cream,5)+dot(184,255,12)+frost(314,84,1.05);
 case 'plough':return standing('walk',.77,-29,35)+path('M41 314L365 266L345 373H39Z',clay,7)+many(3,i=>line('M'+(63+i*46)+' 363l170 -68',8,soil))+line('M175 203L291 307',15,oak)+path('M258 300L338 281Q342 333 262 323Z',gray,6);
 case 'prune':return show26(tree26(294,170,.96)+shears(277,228,1.08,27));
 case 'prune.tree':return act26(tree26(304,122,.9)+line('M310 203L242 184',10,oak)+shears(241,257,.89,37)+reach(204,303,'hold'));
 case 'prune.pencil':return show26(pencil5(310,129,1.08,30)+rect(251,258,105,78,blue,13)+rect(251,258,57,38,gray,5)+dot(251,258,9));
 case 'lost':return act26(ask()+line('M290 352V269L240 212M290 269L346 212',16,dark)+arr(240,212,-136,.57)+arr(346,212,-45,.57),'unsure');
 case 'lost.forest':return act26(tree26(273,259,.87)+tree26(346,236,.56)+ask(287,89,.86),'unsure');
 case 'lost.town':return act26(tower21(275,249,.82)+roof(341,300,.55)+ask(272,85,.79),'unsure');
 case 'picnic':return show26(tree26(302,133,.89)+picnic());
 case 'picnic.pair':return duet26(picnic(204,308,1.26),'happy5','soft',146);
 case 'picnic.wheel':return wheel11(picnic(303,269,.88)+lamp26(309,99,.71));
 case 'paddle':return canoe(boat(204,312,1)+G(115,222,169,265,242,210,'hold',51,.83)+oar(247,192,1,-22));
 case 'paddle.kayak':return canoe(boat(200,312,1,teal)+oar(268,194,.9,-25)+tr(oar(0,0,.9,-25),268,194,1,180)+G(113,241,196,291,253,220,'hold',43,.84));
 case 'step':return step(rect(206,327,80,69,oak,4));
 case 'step.water':return step(oval(209,357,97,18,ice,6));
 case 'step.rope':return step(line('M84 376Q270 241 339 315',14,orange));
 case 'pollute':return show26(bottle26(286,254,.78,blue,67)+drop(351,303,.56,soil)+grass(296,379,.88));
 case 'pollute.water':return show26(bottle26(298,210,.77,dark,142)+drop(324,291,.53,dark)+water5(299,338,.75));
 case 'pollute.air':return act26(car5(299,283,.95)+splash16(242,204,.42,gray)+splash16(302,129,.89,dark),'unsure');
 }
 }

 if(L==='n30'){
 const wood='#a65f35',tan='#f5bd78';
 const euro=(x,y,s=1)=>tr(line('M47 -45C-47 -119 -86 120 49 45M-64 -16H21M-64 15H16',15,dark),x,y,s);
 const dollar=(x,y,s=1)=>tr(line('M39 -34C20 -84 -70 -29 -18 -7L24 11C90 40 -16 83 -41 34M1 -76V72',14,dark),x,y,s);
 const money=(x,y,s=1,usd=false)=>tr(dot(0,0,97,gold,8)+dot(0,0,81,cream30,5)+(usd?dollar(0,0,.85):euro(0,0,.93)),x,y,s);
 const cream30='#fff3b0';
 const price=(x,y,s=1,v='',c=gold,r=-13)=>tr(path('M-111 0L-55 -66H103V66H-55Z',c,8)+dot(-71,0,10,white,5)+v,x,y,s,r);
 const card=(x,y,s=1,r=0)=>tr(rect(0,0,190,122,blue,14)+rect(0,-25,188,28,dark,1,2)+rect(-49,24,45,26,gold,4,4)+line('M-8 27H63',8,white),x,y,s,r);
 const awning=(x,y,s=1)=>tr(rect(0,8,218,176,pale,4)+many(5,i=>tr(path('M-21 -29H21L24 3Q26 38 0 38Q-26 38 -24 3Z',i%2?white:teal,6),i*47-94,-77)),x,y,s);
 const books=(x,y,s=1)=>tr(many(4,i=>rect(i*38-55,7*(i%2),35,111-14*(i%2),[orange,teal,gold,blue][i],4,6)+line('M'+(i*38-66)+' 23h22',6,white))+rect(1,73,180,23,wood,4),x,y,s);
 const book=(x,y,s=1)=>tr(path('M0 -58Q-54 -79 -96 -55V66Q-46 43 0 67Q46 43 96 66V-55Q54 -79 0 -58Z',white,7)+line('M0 -58V66M-73 -20H-21M-73 6H-21M19 -20H71M19 6H71',6),x,y,s);
 const wall=(x,y,s=1,c=coral)=>tr(many(3,i=>tr(rect(0,0,175,44,c,3,6)+line(i%2?'M-40 -21V21M40 -21V21':'M0 -21V21',6),0,44*i-44)),x,y,s);
 const saw=(x,y,s=1,r=0)=>tr(path('M-106 -12L42 -42V21L24 9L10 24L-8 11L-19 26L-35 13L-48 26L-63 14L-78 27L-94 14L-106 17Z',gray,6)+rect(77,0,78,93,orange,17)+rect(82,-1,28,57,white,9,5),x,y,s,r);
 const thread=(x,y,s=1)=>tr(rect(0,0,85,116,aqua)+many(4,i=>line('M-39 '+(i*24-26)+'l78 -13',6,dark))+rect(0,-60,113,20,wood)+rect(0,60,113,20,wood)+line('M44 31Q83 13 61 68L94 95',9,teal),x,y,s);
 const hammer=(x,y,s=1,r=0)=>tr(rect(0,21,29,144,wood)+path('M-75 -72H29L71 -35L21 -24H-75Z',gray,7),x,y,s,r);
 const boot=(x,y,s=1,c=wood)=>tr(path('M-80 34V-53L-13 -37Q-8 -5 65 0Q94 4 90 47H-64Z',c,7)+rect(5,44,178,24,white,8,6)+line('M-15 -8L8 -29M13 1L33 -18',7,white),x,y,s);
 const board=(x=296,y=307,s=1)=>tr(rect(0,0,164,63,tan,6)+line('M-62 -8Q-6 4 64 -11M-31 16H23',5,wood),x,y,s);
 const gem=(x,y,s=1)=>tr(path('M-84 -20L-53 -64H56L84 -20L0 67Z',ice,8)+path('M-25 -20L0 -64L25 -20L0 67Z',aqua,6)+line('M-84 -20H84',6),x,y,s);
 const palette=(x,y,s=1)=>tr(path('M70 24Q37 20 39 67C-57 120 -143 -55 -7 -79Q78 -98 85 -13Q89 15 70 24Z',tan,7)+dot(-37,-24,17,red,5)+dot(-3,-48,16,blue,5)+dot(44,-28,17,lime,5)+dot(11,21,16,white,5),x,y,s);
 const brush=(x,y,s=1,r=0)=>tr(rect(0,-39,29,113,wood,13)+rect(0,20,68,35,gray,4)+rect(0,66,63,61,gold,6)+rect(0,80,62,32,teal,4,4),x,y,s,r);
 const angle=(x,y,s=1,r=0)=>tr(path('M-74 -72V71H79Z',gold,7)+path('M-36 8V39H-3Z',white,5)+many(3,i=>line('M-74 '+(-11+i*24)+'h21',5)),x,y,s,r);
 const bolt=(x,y,s=1)=>tr(path('M-24 -96H48L9 -19H59L-32 97L-8 17H-61Z',gold,7),x,y,s);
 const box30=(x,y,s=.85)=>tr(rect(0,0,172,141,tan,8)+line('M-85 -13H85',6)+rect(0,-39,33,64,gold,2,5),x,y,s);
 const nail=(x,y,s=1)=>tr(line('M0 -64V56M-33 -63H33',11,dark),x,y,s);
 const coinbox=(x,y,s=1)=>tr(money(-23,-23,.6)+money(42,35,.61),x,y,s);
 const key=(x,y,s=1)=>tr(rect(0,0,134,190,gray,15)+many(12,i=>dot(i%3*40-40,43*Math.floor(i/3)-64,13,white,5)),x,y,s);
 const plus=(x,y,s=1)=>cross5(x,y,s,teal);
 const job=(v,e='soft')=>show26(v,e),cam=(x,y,s=1)=>tr(rect(0,0,123,81,gray,8)+dot(0,0,33,teal,7),x,y,s);
 const slices=(x,y,s=1)=>tr(oval(0,0,94,60,white,7)+oval(0,0,67,36,none,5)+line('M-113 -54V61M-132 -59V-24H-93V-59M116 -59V64M100 -55V1H115',9,dark),x,y,s);
 const at=(x,y,s=1)=>tr(rect(0,0,158,138,cream30,5)+star(0,0,.99,teal)+dot(0,-57,7,red,3),x,y,s);
 const boltNut=(x,y,s=1)=>tr(path('M-73 0L-39 -62H38L72 0L38 62H-39Z',gray,7)+dot(0,0,32,white,6),x,y,s);
 const arc=(x,y,s=1)=>tr(line('M53 16A55 55 0 1 0 -41 35',13,teal)+path('M-69 40L-23 63L-25 10Z',teal,6),x,y,s);
 const cuts=(x,y,s=1,r=0)=>tr(oval(-34,54,30,35,none,13,red)+oval(34,54,30,35,none,13,red)+path('M-35 26L43 -108Q61 -68 23 6L31 25L-49 -109Q-69 -75 -35 26Z',gray,7)+dot(0,-21,11,gold,6),x,y,s,r);
 const walls=(v)=>show26(wall(295,272,.95)+v);
 const fastener=(x,y,s=1,r=0)=>tr(path('M-83 -64L-12 -24L-3 -64Q28 -41 16 -3L79 51Q93 93 52 76L-14 18Q-79 39 -83 -64Z',gray,6)+dot(65,63,8,white,4),x,y,s,r);
 switch(z){
 case 'euro':return money(200,198,1.63);
 case 'cent':return join5([[129,123,1],[277,135,.86],[215,276,1.05]],([x,y,s])=>tr(dot(0,0,90,tan,7)+dot(0,0,71,none,4,wood)+line('M32 -20C-42 -80 -60 76 32 28M-2 -55V55',12,dark),x,y,s));
 case 'brightness':return rect(200,182,311,239,dark,18)+rect(200,182,275,204,white,4)+lamp26(201,177,1.1)+line('M75 345H333',15,gray)+dot(244,345,23,teal,6);
 case 'cost':return price(214,178,1.33,euro(22,0,.73))+line('M67 204Q-24 151 83 63',9,wood)+coin16(119,283,1.16);
 case 'dollar':return money(200,198,1.59,true);
 case 'tip':return slices(197,216,1.34)+coinbox(212,209,.7)+plus(300,87,.8);
 case 'cheque':return rect(200,195,330,192,ice,12)+line('M67 150H209M69 202H201M68 246H165',8,dark)+rect(290,153,87,54,white,4)+euro(291,153,.31)+line('M208 253Q236 208 235 250Q265 227 292 256',7,teal)+pencil5(324,211,.95,36);
 case 'invoice':return txt26(176,192,1.53)+money(289,275,.83);
 case 'bill':return slices(144,203,.91)+txt26(276,212,.99)+coin16(302,306,1.01);
 case 'bill.math':return dot(98,126,52,blue,7)+plus(195,126,.8)+dot(301,126,52,blue,7)+line('M50 213H348',10)+dot(139,294,50,blue,7)+dot(261,294,50,blue,7);
 case 'ad':return rect(196,181,301,207,cream30,9)+line('M82 288V351M309 288V351',17,dark)+boot(185,170,1.21,teal)+rays(104,98,223,1.21,red)+star(307,101,.66)+rays(348,72,-27,.7,red);
 case 'counter':return rect(192,248,293,158,wood,4)+rect(192,170,333,35,tan,9)+rect(116,114,115,69,gray,8)+rect(118,109,84,40,ice,5)+arr(253,89,90,.85);
 case 'window':return awning(195,201,1.42)+boot(119,262,.69,teal)+bag16(250,246,.69)+line('M194 121V332M55 324H347',9)+line('M76 189L115 152M86 215L159 144M231 159L258 135',8,blue);
 case 'catalogue':return book(200,202,1.78)+boot(119,159,.65)+price(115,244,.42)+top5(278,151,.47,teal)+price(282,237,.42);
 case 'pad':return rect(136,203,194,311,wood,6)+dot(191,216,14,gold,6)+key(314,205,.92)+arr(288,65,90,.59);
 case 'opening':return awning(207,185,1.19)+path('M169 143H247V298H169Z',dark,7)+path('M161 146L99 173V323L161 293Z',tan,6)+dot(114,237,7)+checkMark(312,289,1.22);
 case 'opening.hole':return wall(197,200,1.91)+rect(195,225,119,172,white,36)+arr(299,217,180,1.23);
 case 'pay':return people26(291,159,.81)+bank(102,133,.96)+arr(196,236,24,1.06)+money(111,215,.63)+bag16(302,291,.74);
 case 'pay.card':return key(270,212,1.27)+card(129,156,.94,-14)+sound11(217,155,.52);
 case 'pay.cash':return bank(193,139,1.78)+bank(177,215,1.82)+coinbox(251,259,1.08);
 case 'sales':return price(200,201,1.51,dot(-15,-29,17,white,5)+dot(54,31,17,white,5)+line('M-8 43L53 -46',11,white),red);
 case 'cheap':return price(183,157,1.21,euro(22,0,.73))+arr(311,267,90,1.2,teal)+checkMark(123,288,1);
 case 'responsible':return duet26(arrow(100,72,90,1.21)+txt26(293,312,.51)+checkMark(324,306,.46),'soft','flat',191);
 case 'pro':return act26(rect(296,216,150,118,wood,12)+line('M266 158V123H328V158M228 208H368',10,dark)+rect(297,210,37,30,gold)+star(318,94,.61));
 case 'trader':return job(awning(300,167,.76)+coinbox(293,276,.68));
 case 'carpenter':return job(board()+saw(293,209,.78,-18));
 case 'electrician':return job(bolt(296,161,.94)+pipe('M254 296Q290 335 316 284',dark,9,4)+line('M301 247V211M329 247V211',8,dark)+rect(315,257,67,51,teal,10));
 case 'plumber':return job(jet12(288,128,1.15)+fastener(284,278,.73,9));
 case 'painter':return job(palette(284,239,1.01)+brush(314,131,.82,28));
 case 'painter.wall':return job(wall(295,188,.96,ice)+rect(296,144,127,44,teal,15)+line('M361 145H379V193H297V265',9,dark)+rect(298,263,31,75,orange,6));
 case 'painter.wheel':return wheel11(palette(289,200,.89)+brush(326,102,.68,26));
 case 'mason':return walls(path('M222 181L328 134L352 188Z',gray,6)+pipe('M293 157L349 83',wood,17,5));
 case 'seam':return job(thread(274,247,.82)+tr(line('M0 -106V60',8,dark)+oval(0,68,9,24,white,5),326,149,.91,21));
 case 'cobbler':return job(boot(295,257,.95)+hammer(285,121,.83,26));
 case 'seller':return job(book(286,168,.87)+money(327,281,.52));
 case 'architect':return job(roof(284,156,.89)+angle(309,263,.86));
 case 'architect.wheel':return wheel11(roof(305,143,.7)+angle(327,245,.6));
 case 'porter':return job(tower21(306,170,.91)+key21(291,279,.84,-7));
 case 'librarian':return job(books(300,131,.86)+book(294,276,.83));
 case 'jeweler':return job(dot(291,238,69,gold,7)+dot(291,238,46,white,6)+gem(296,149,.75));
 case 'banker':return job(path('M205 141L291 76L379 141Z',gray,7)+many(3,i=>rect(232+60*i,206,29,126,pale,4,6))+rect(296,271,175,32,gray,5)+money(289,277,.52));
 case 'reception':return act26(rect(204,324,372,76,tan)+path('M230 284Q235 194 299 194Q363 194 363 284Z',gold,7)+line('M299 192V169M279 169H316',10)+rays(328,150,-54,1.07,teal));
 case 'boss':return act26(people26(296,295,.79)+line('M224 230V180H355V230M290 178V126',9,dark)+silhouette(290,94,.53,orange));
 case 'level.stage':return slope26(193,207,1.93);
 case 'bit.hair':return path('M88 45Q170 100 275 49C359 187 169 191 270 353C52 271 200 224 88 45Z',wood,8)+line('M152 90Q225 109 203 217Q174 280 244 325M208 92Q272 104 231 203',9,tan)+arr(311,220,180,1.05);
 case 'obtain':return act26(box30(310,229,.82)+arr(275,101,180,1)+reach(222,287,'palm',91,.8));
 case 'saw':return job(board()+saw(270,261,.84,163)+arr(298,137,180,.91));
 case 'weave':return job(rect(294,196,165,183,tan,8)+many(5,i=>line('M'+(234+30*i)+' 106v179',12,white)+line('M214 '+(133+31*i)+'h160',12,i%2?blue:red)+many(3,j=>line('M'+(234+(i%2)*30+54*j)+' '+(124+31*i)+'v17',9,white)))+thread(286,314,.49));
 case 'sand':return job(board()+tr(rect(0,0,103,54,wood)+many(5,i=>dot(-41+i*20,8,4,gold)),283,248,1)+arr(304,173,0,.89));
 case 'varnish':return job(board()+line('M220 280H298',15,wood)+brush(282,192,1.01,17)+spark21(351,248,.57));
 case 'polish':return job(rect(299,237,111,193,ice,14)+towel12(269,238,.84,teal)+spark21(339,144,.64));
 case 'polish.shoe':return job(boot(287,298,.98)+towel12(272,226,.77,green)+spark21(335,203,.67));
 case 'polish.metal':return job(dot(300,218,76,gray,8)+towel12(260,238,.83,teal)+spark21(342,152,.79));
 case 'drive':return job(box30(310,287,.87)+line('M261 245H362',13,dark)+rect(309,196,38,108,teal,5)+arr(310,83,90,.75));
 case 'drive.nail':return job(board()+nail(311,263,.89)+hammer(279,171,.83,-137)+arr(359,143,90,.61));
 case 'drive.key':return job(rect(293,318,171,68,gray)+many(3,i=>rect(234+i*58,i===1?303:275,53,49,i===1?teal:white,6,6))+arr(292,199,90,1.05));
 case 'build':return job(wall(297,287,.97)+rect(289,164,84,45,coral,6)+arr(288,90,90,.53));
 case 'weld':return side('flat')+rect(125,153,147,147,dark,26)+rect(125,140,113,50,ice,8)+reach(210,267,'hold',73,.85)+rect(297,330,177,40,gray)+pipe('M202 237L288 300',dark,19,5)+spark21(286,297,.69,gold)+rays(316,246,-32,1.37,orange);
 case 'loosen':return job(boltNut(299,276,.83)+fastener(272,232,.63)+arc(299,120,.91));
 case 'loosen.cap':return job(bottle26(291,268,1.1)+arc(291,116,.93));
 case 'loosen.belt':return job(rect(289,245,181,59,wood)+rect(302,248,67,77,none,6,13)+line('M304 248H355',10,gold)+arr(275,144,180,.75)+arr(353,145,0,.5));
 case 'sharpen':return job(rect(290,306,175,49,gray)+path('M220 211L372 272Q316 298 210 248Z',pale,7)+arr(303,153,0,.91));
 case 'sharpen.scissors':return job(rect(299,308,138,40,gray)+cuts(292,206,.99,131));
 case 'display':return show26(rect(300,189,159,227,wood)+at(300,164,.85)+arr(290,286,-90,.59));
 case 'display.wheel':return wheel11(rect(308,167,145,208,wood)+at(309,152,.78));
 case 'destroy':return walls(burst(272,206,.78)+tr(rect(0,0,72,34,coral,5),343,119,.96,39)+rays(247,131,-91));
 case 'destroy.tower':return show26(cube12(327,299,.81)+cube12(293,225,.75,teal)+tr(cube12(0,0,.7,orange),345,138,1,34)+arr(261,126,0,.58));
 case 'destroy.paper':return job(tr(path('M-57 -93H15L-16 -11L12 9L-6 94H-57Z',white,7)+line('M-47 -45H-18M-47 -17H-34',6),253,212,.94,-13)+tr(path('M14 -93H52V94H-5L11 9L-17 -11Z',white,7)+line('M16 -44H37M14 -12H39',6),317,212,.94,15)+burst(279,104,.37));
 case 'raise':return P('soft',107,145,.78,true,'right')+sibling(306,237,.59,'child','neutral','happy5',364)+heart5(237,133,.62)+arr(328,92,-90,.68,teal);
 case 'raise.pet':return job(path('M230 158L236 93L271 117Q287 111 312 117L356 91L356 165C370 276 216 266 230 158Z',tan,6)+dot(268,165,7)+dot(318,165,7)+dot(293,188,10)+heart5(293,306,.74));
 case 'raise.up':return job(box30(281,236,.73)+arr(295,103,-90,.91));
 case 'produce':return show26(many(3,i=>rect(255+i*45,266,40,65,[gold,red,teal][i],5,5))+rect(300,311,178,37,gray)+many(4,i=>dot(239+i*42,311,11,dark))+arr(312,167,0,.94,teal));
 case 'handle':return side('soft','down')+cube12(248,239,1.04,gold)+reach(180,255,'palm',68,.76)+G(165,278,281,338,317,264,'palm',-47,.88,true)+circleArrow(301,114,.75);
 case 'handle.clay':return side('soft','down')+splash16(263,254,1.21,teal)+reach(192,228,'flat',114,.84)+G(165,278,277,338,315,262,'flat',-47,.88,true);
 case 'handle.toy':return show26(cube12(245,253,.7)+cube12(323,253,.7,teal)+cube12(287,172,.67,orange)+circleArrow(319,84,.61));
 }
 }

 const ask31=(x=295,y=95,s=1)=>tr(line('M-35 -20Q-38 -64 8 -61Q49 -56 33 -16L0 9V23',15,dark)+dot(0,53,10),x,y,s);
 const A31=(x=290,y=100,r=0,s=.74,c=red)=>arr(x,y,r,s,c);
 const up31=(x=295,y=96,s=.72)=>A31(x,y,-90,s,teal);
 const dn31=(x=295,y=96,s=.72)=>A31(x,y,90,s);
 const q31=(v,e='soft')=>side(e,'right')+v,hold31=(v,e='soft')=>show26(v,e);
 const vol31=(x,y,s=1)=>tr(path('M-80 -21H-52L-9 -61V61L-52 21H-80Z',teal,7)+sound11(12,0,.74),x,y,s);
 const grid31=(x=291,y=212,s=.92)=>tr(rect(0,0,188,160,dark,19)+many(6,i=>rect(-56+i%3*56,Math.floor(i/3)*66-33,54,64,white,7,4))+fruit(-55,-32,.4)+heart5(0,-34,.38)+ball21(55,-34,.4)+checkMark(-54,36,.39)+drop(0,32,.46)+star(54,37,.38),x,y,s);
 const clock31=(x=300,y=120,s=1,h=0)=>tr(dot(0,0,66,white,8)+many(12,i=>tr(line('M0 -51V-58',4),0,0,1,30*i))+tr(line('M0 0V-42',8),0,0,1,h)+line('M0 0L28 21',9)+dot(0,0,8,teal,4),x,y,s);
 const calendar31=(x=290,y=234,s=1,c=ice)=>tr(rect(0,0,148,139,white,12)+rect(0,-48,148,41,c,8)+line('M-40 -88V-52M40 -88V-52',9),x,y,s);
 const book31=(x=291,y=227,s=.81,c=white)=>tr(path('M0 -63Q-55 -92 -99 -62V68Q-56 42 0 73Q56 42 99 68V-62Q55 -92 0 -63Z',c,7)+line('M0 -63V69M-79 -25H-23M-79 2H-40M23 -25H78M23 2H75',6),x,y,s);
 const pair31=(v='',e='soft',f='soft',y=191)=>duet26(v,e,f,y);
 const two31=(v='',e='soft',f='soft')=>pair31(v,e,f,162);
 const foot31=(x,y,s=1,c=orange,r=0)=>tr(path('M-86 20V-49Q-54 -14 -14 -44Q10 -2 68 -1Q97 5 88 40H-86Z',c,7)+rect(2,39,181,20,white,7)+line('M-22 -6L-3 -24M5 3L24 -13',6,white),x,y,s,r);
 const strip31=(x=292,y=163,s=.83,c=lime)=>tr(rect(0,0,136,66,white,8)+rect(76,0,15,22,gray,3,5)+rect(-53,0,16,44,c,2,0)+(c===red?'':rect(-1,0,66,44,c,3,1)),x,y,s);
 const bench31=(x,y,s=1)=>tr(rect(0,0,172,36,sand,5)+line('M-64 17V50M64 17V50',12,dark),x,y,s);
 const guide31=(x=290,y=222,s=.75,c=teal,r=0)=>tr(rect(0,0,159,160,white,11)+rect(0,-46,153,57,c,6,4)+line('M-58 4H56M-58 32H19',6),x,y,s,r);
 const tick31=(x,y,s=.66)=>checkMark(x,y,s);
 const crate31=(x=294,y=294,s=.9,c=orange)=>tr(path('M-83 -22L-48 -71H82L46 -22Z',sand,6)+path('M-83 -22H46V65H-83Z',c,6)+path('M46 -22L82 -71V16L46 65Z',wood31,6)+rect(-17,2,49,22,white,3,4),x,y,s);
 const wood31='#ac663c',brown31='#733f26';
 const mug31=(x,y,s=1,c=teal,r=0)=>tr(oval(48,-1,35,34,none,14,dark)+path('M-61 -59H51V34Q51 65 15 65H-23Q-61 65 -61 34Z',c,7)+line('M-40 -31V15',8,white),x,y,s,r);
 const fan31=(x=289,y=202,s=.85)=>tr(line('M0 46V143H-54H54',14,gray)+dot(0,0,91,white,7)+many(3,i=>tr(path('M0 -6Q-57 -86 11 -78Q68 -63 0 0',blue,5),0,0,1,i*120))+dot(0,0,16,gray,6),x,y,s);
 const tv31=(x=295,y=155,s=.86)=>tr(screen(0,0,1)+path('M-21 -34L34 -3L-21 27Z',red,5),x,y,s);
 const remote31=(x=260,y=277,s=.85)=>tr(rect(0,0,56,138,dark,13)+dot(0,-45,10,red)+many(6,i=>dot(i%2?11:-11,Math.floor(i/2)*24-14,7,white)),x,y,s,24);
 const stars31=(x=296,y=116,s=.8)=>star(x,y,s,gold)+spark21(x+53*s,y-40*s,.55*s,teal)+spark21(x-60*s,y+12*s,.41*s);
 const spark31=(x,y,s=.7)=>rays(x,y,-42,s,teal);
 const scene31=(v,e='soft')=>P(e,119,169,.75,true,'right',0,360)+v;
 const box31=(x=298,y=240,s=.86,c=gold)=>cube12(x,y,s,c);
 const plant31=(x,y,s=1)=>tr(line('M0 -69V47',11,green)+path('M0 21Q-84 4 -69 -52Q-23 -55 0 21ZM0 -18Q8 -95 75 -85Q76 -28 0 -18Z',lime,6)+path('M-62 20H62L43 90H-43Z',wood31,7),x,y,s);
 const hair31=(x,y,s,c,kind)=>tr(oval(0,5,77,90,'#f7c598',7)+dot(-31,13,7)+dot(31,13,7)+line('M-17 51Q0 65 17 51',6)+
 (kind==='chauve'?'':kind==='frise'||kind==='boucle'?many(kind==='frise'?12:7,i=>tr(dot(0,-78,kind==='frise'?22:31,c,5),0,-3,1,-75+i*150/(kind==='frise'?11:6)))+oval(0,-55,59,19,c,0):path(kind==='decoiffe'?'M-77 0L-112 -42L-70 -39L-93 -95L-39 -73L-9 -124L6 -84L47 -116L45 -74L100 -80L71 -48L97 -11L44 -29L0 -12L-7 -39Z':'M-75 0C-121 -129 102 -144 78 0L46 -49Q12 -11 -28 -19L-19 -36Z',c,7))+(kind==='grisonnant'?line('M-57 -38Q-46 -78 -14 -75M21 -79L53 -69',9,white):''),x,y,s);


 if(L==='n31'){
 const row=(p=false,y=269)=>many(3,i=>(p?fruit:ball21)(82+i*119,y,.95,[gold,teal,red][i]));
 const cards=(x,y,s=1)=>tr(many(3,i=>calendar31(i*123-123,0,.72,i===0?teal:ice)),x,y,s);
 const feet=(which)=>side('soft','down')+ (which===1?foot31(298,213,.85,blue):tr(path('M-52 -86H18V-10L72 14Q104 52 64 60H-38Q-65 55 -52 -86Z',which===2?ice:sk,7)+line(which===2?'M-50 -53H17M-50 -34H17':'M56 46l6 11M43 47l3 10M29 45v11',5),293,202,.94))+(which===2?foot31(313,319,.55)+redCross(231,317,.39):'');
 const grip=(x,y)=>pipe('M'+x+' 85V350',gray,22,5)+reach(x-21,y,'hold',68,.92);
 const light=(x,y,s)=>lamp26(x,y,s)+rays(x+66*s,y-35*s,-33,s,gold);
 const clamp=(x,y)=>A31(x-52,y,0,.6)+A31(x+52,y,180,.6);
 switch(z){
 case 'quels':case 'quelles':return row(z==='quelles')+ask31(200,93,1.11)+many(3,i=>dn31(82+119*i,176,.5));
 case 'quelquesuns':return many(6,i=>ball21(80+i%3*121,123+149*Math.floor(i/3),1,i<2?teal:gray))+rect(140,123,248,142,none,23);
 case 'quiconque':return many(3,i=>silhouette(76+i*124,242,.76,[teal,orange,blue][i]))+ask31(201,85,.93)+line('M77 163V138H324V163',7);
 case 'miennes':return silhouette(86,202,.86,teal)+fruit(314,131,.87)+fruit(314,266,.87)+A31(217,194,180,.89);
 case 'notre':return people26(124,220,1.28)+A31(245,203,180,.64)+ball21(330,201,1,gold);
 case 'tel':return card11(80,185,1.08,blue,2)+line('M167 168H227M167 206H227',14,teal)+card11(315,185,1.08,blue,2);
 case 'surlendemain':return cards(198,218)+star(324,231,.65)+marker5(75,231)+A31(193,96,0,1.32);
 case 'ulterieurement':return clock31(110,170,1.14)+A31(207,253,21,1.04)+clock31(302,204,1.08,113);
 case 'moyen':return ball21(66,256,.58,gray)+ball21(170,230,1.13,teal)+ball21(312,207,1.54,gray)+dn31(170,96,1);
 case 'moyen.outil':return grid31(152,206,1.29)+talk11(299,107,.97,lines26(0,-10,.75));
 case 'moyen.note':return progress(2,3,204,241,1.61)+dn31(204,113,1);
 case 'objet':return box31(94,144,1.19)+ball21(276,141,1.16,blue)+mug31(191,279,.99);
 case 'meuble':return table21(115,220,.91)+rect(280,189,149,221,wood31)+many(3,i=>rect(280,127+62*i,119,53,sand,5)+dot(280,129+62*i,6));
 case 'accessoires':return bag16(127,227,1.03)+key21(296,143,.82,64)+line('M232 269H351',7)+dot(247,269,28,ice,7)+dot(332,269,28,ice,7);
 case 'ordonne':return many(6,i=>box31(92+i%3*109,141+116*Math.floor(i/3),.91,[teal,gold,orange][i%3]))+tick31(330,70,.52);
 case 'desordonne':return many(6,i=>tr(box31(0,0,.91,[teal,gold,orange][i%3]),[78,293,197,274,91,149][i],[140,77,183,283,304,87][i],1,i*29));
 case 'intact':return mug31(169,203,1.64)+tick31(321,108,1.09);
 case 'endommage':return mug31(179,203,1.7)+line('M192 107L149 177L185 179L158 251',12)+rays(161,77,-103,1.34,red);
 case 'defectueux':return phone5(162,206,1.8,-12)+line('M101 138L139 153L120 176L172 193',9)+burst(285,164,1.14);
 case 'eclaire':return rect(200,203,305,240,pale5,4)+line('M200 84V133',10,dark)+lamp26(201,184,1.03)+bench31(197,283,.87);
 case 'dechargee':return strip31(192,210,2.14,red)+dn31(81,80,.69);
 case 'plie':return towel12(184,238,1.67,teal)+towel12(208,178,1.47,ice)+dn31(268,68,.57);
 case 'rezdechaussee':return tower21(246,182,1.59)+rect(245,305,244,78,none,3,12)+A31(67,302,0,.82);
 case 'sanitaires':return rect(118,200,154,248,ice,5)+rect(283,200,154,248,ice,5)+silhouette(117,163,.65,teal)+silhouette(282,163,.65,blue)+dot(84,251,9)+dot(315,251,9);
 case 'residence':return tower21(192,177,1.41)+roof(292,265,.97)+tree26(72,254,.74);
 case 'voisins':return roof(105,100,.77)+roof(294,100,.77)+pair31(line('M199 49V352',6,gray),'soft','soft',236);
 case 'conjoint':return two31(heart5(193,82,.61)+dot(180,295,43,gold,6)+dot(180,295,25,white,5)+dot(234,295,43,none,14,gold));
 case 'amoureuse':return pair31(heart5(165,85,.64)+heart5(227,41,.39),'happy5','soft',194);
 case 'aimable':return side('happy5')+reach(277,250,'palm',17,.92)+heart5(276,104,.72);
 case 'bienveillant':return near26(heart5(193,83,.73),'soft','unsure');
 case 'independant':return show26(top5(290,209,.66,teal)+tick31(328,92,.86));
 case 'dependant':return near26(top5(201,273,.46,teal)+A31(210,69,180,.61),'soft','soft');
 case 'gaucher':case 'droitier':{let g=z==='gaucher';let v=P('soft',205,137,.81,false,'down')+rect(196,320,177,81,white)+lines26(189,319,.67)+G(133,241,73,311,120,299,'hold',73,.74)+pencil5(142,270,.75,-36)+dn31(54,206,.59);return g?mirror5(v):v}
 case 'blond':case 'roux':case 'chauve':case 'frise':case 'boucle':case 'grisonnant':case 'decoiffe':return hair31(192,215,1.48,({blond:gold,roux:'#e46c25',grisonnant:'#858b96'})[z]||brown31,z)+A31(332,76,147,.65);
 case 'chausse':return feet(1);case 'dechausse':return feet(2);case 'piedsnus':return feet(3);
 case 'frileux':return q31(temp12(301,141,1.15,1)+wavy16(271,291,.76,blue),'weary5');
 case 'soucieux':return sad26(ask31(343,105,.73)+hand21(211,227,'hold',-17),'unsure');
 case 'crispe':return P('angry5',197,129,.88)+G(137,238,80,313,106,265,'fist',11,.86)+hand21(302,264,'fist',4)+clamp(199,337);
 case 'embarrasse':return sad26(drop(288,106,.61)+hand21(241,236,'flat',-26),'unsure',12);
 case 'agripper':return side('soft')+pipe('M289 54Q242 145 269 342',wood31,17,6)+reach(233,244,'hold',70,1)+rays(296,201,-21,1.15,red);
 case 'agripper.barre':return side('flat')+grip(276,263)+rect(275,89,78,32,teal)+rect(275,346,78,32,teal);
 case 'agripper.roue':return wheel11(A31(217,285,170,.89)+rays(168,233,-73,.89,red),false);
 case 'froisser':return hold31(path('M220 206L249 132L283 167L337 154L328 197L369 244L331 254L313 298L249 270Z',white,7)+line('M224 204L274 228L278 177M275 229L333 260L323 198',7,gray)+clamp(287,83));
 case 'froisser.tissu':return hold31(top5(291,231,.8,orange)+line('M263 186L310 234L273 241L304 279',8)+clamp(289,104));
 case 'assouplir':return hold31(pipe('M224 280Q265 98 360 220',teal,24)+dn31(351,138)+up31(250,117));
 case 'resserrer':return hold31(bottle26(288,257,1.1,ice)+circleArrow(292,98,.89));
 case 'resserrer.ceinture':return hold31(rect(296,226,168,60,wood31)+rect(294,226,63,91,none,6,14)+clamp(287,126));
 case 'resserrer.lacet':return hold31(foot31(292,284,.96,teal)+line('M275 266L242 157M267 266L338 157',8)+A31(245,121,214,.52)+A31(337,121,-34,.52));
 case 'fouiller':return hold31(bag16(301,288,.88)+zoom16(297,156,.85,ask31(0,0,.62)));
 case 'fouiller.tiroir':return hold31(crate31()+zoom16(286,170,.87,key21(0,0,.45,-26)));
 case 'alterner':return pair31(A31(197,58,0,.73,teal)+A31(197,117,180,.73)+ball21(202,298,.68));
 case 'remettre':return hold31(bench31(295,288)+mug31(287,222,.79)+dn31(295,109));
 case 'remettre.habit':return hold31(top5(300,192,.7,teal)+circleArrow(311,313,.7));
 case 'remettre.main':return near26(box31(210,234,.58)+A31(195,66));
 case 'stocker':return hold31(crate31(296,253)+crate31(293,325)+dn31(291,124));
 case 'stocker.pc':return hold31(screen(289,140,.94)+dn31(292,246,.55)+folder26(295,314,.64));
 case 'renvoyer':return hold31(rect(294,233,171,109,ice)+line('M211 185L295 247L375 185',7)+circleArrow(295,105,.84));
 case 'renvoyer.balle':return side('soft')+reach(211,246,'flat',35,.73)+ball21(290,213,.84)+A31(310,99);
 case 'reguler':return hold31(temp12(299,228,1.25)+up31(247,153)+dn31(358,216));
 case 'reguler.son':return hold31(vol31(291,141,.92)+line('M226 263H363',12,gray)+dot(282,263,19,teal,5));
 case 'reguler.soi':return P('rest5',146,151,.83)+heart5(150,289,.67)+wavy16(303,177,.98)+dn31(305,296,.71);
 case 'ventiler':return act26(arch21(296,150,.96)+A31(242,160,180,.73,blue)+wavy16(289,306,.8,blue));
 case 'illuminer':return hold31(light(292,166,1.09)+up31(287,282));
 case 'zapper':return hold31(tv31()+remote31()+A31(301,65,0,.71));
 case 'zapper.roue':return wheel11(tv31(303,123,.78)+remote31(228,230,.67));
 case 'eventer':return hold31(path('M270 316L202 155Q292 91 378 157Z',teal,7)+line('M246 138L270 311L328 135M287 126L270 311',6,dark)+A31(286,71,180,.69,blue),'rest5');
 case 'demeurer':return q31(roof(299,206,.83)+pointer(297,81,.61));
 case 'demeurer.rester':return full(137,48,.84)+line('M45 367H241',10,teal)+dn31(286,296)+clock31(309,142,.79);
 case 'sinteresser':return act26(eye16(291,146,.92)+star(290,271,.87));
 case 'sinteresser.livre':return hold31(book31()+spark21(315,116,.8));
 case 'rejouir':return near26(stars31(199,71,.58),'soft','happy5');
 case 'distraire':return hold31(book31(297,289)+vol31(302,96,.74)+rays(232,126,-40,1.17,red),'unsure');
 case 'distraire.amuser':return two31(ball21(172,296,.5,teal)+ball21(202,236,.5,gold)+ball21(231,299,.5),'happy5','laugh');
 case 'fatiguer':return q31(strip31(294,199,.99,red)+dn31(285,298),'weary5');
 case 'echapper':return standing('run',.79,36,62)+rect(70,219,86,216,none,7)+A31(307,52);
 case 'echapper.main':return side('unsure')+reach(217,215,'flat',94,.8)+mug31(301,307,.67,orange,39)+dn31(352,217,.54);
 case 'attirer':return act26(stars31(286,144)+A31(283,253,180,.94));
 case 'attirer.aimant':return hold31(pipe('M235 172V257Q291 311 346 257V172',red,38)+rect(235,164,45,39,blue)+rect(346,164,45,39,blue)+key21(297,93,.61,22)+dn31(288,167,.4));
 }
 }

 if(L==='n32'){
 const cream='#ffecb6',crust='#df933f',cocoa='#85412f';
 const bowl=(x=295,y=279,s=.92,c=teal)=>tr(path('M-97 -29H97Q75 70 0 70Q-75 70 -97 -29Z',c,7)+oval(0,-29,97,19,white,6),x,y,s);
 const pan=(x=291,y=299,s=.92,c=dark)=>tr(line('M-65 0L-137 -16',22,c)+path('M-89 -29H93L62 24H-59Z',c,8)+oval(0,-24,92,19,gold,6),x,y,s);
 const crumbs=(x=299,y=237,s=1,c=crust)=>tr(many(12,i=>dot((i*53)%107-53,i*23%87-41,6+i%6,c,2)),x,y,s);
 const egg=(x,y,s=1)=>tr(oval(0,0,52,68,white,7)+dot(1,9,26,gold,5),x,y,s);
 const fish=(x,y,s=1)=>tr(path('M-53 0L-100 -47V47Z',blue,7)+oval(5,0,76,48,ice,7)+dot(50,-8,7)+path('M1 0L-24 21V-21Z',teal,4),x,y,s);
 const wheat=(x,y,s=1,r=0)=>tr(line('M0 101V-82',10,wood31)+many(4,i=>tr(oval(-25,0,26,16,gold,5)+oval(25,-9,26,16,gold,5),0,i*35-78)),x,y,s,r);
 const cake=(x,y,s=.83,c=cream)=>tr(dish(0,52,1)+rect(0,0,156,107,c,19)+line('M-74 10H75',10,cocoa)+oval(0,-44,77,23,white,6),x,y,s);
 const candy=(x,y,s=1,c=red,r=0)=>tr(path('M-43 -16L-98 -49V49L-43 16M43 16L98 49V-49L43 -16',c,7)+dot(0,0,54,c,7)+line('M-19 -47Q7 -15 -23 45M17 -46Q45 -11 15 45',10,white),x,y,s,r);
 const shaker=(x,y,s,c)=>tr(rect(0,0,78,137,c,23)+rect(0,-55,88,45,gray,14)+many(3,i=>dot(-22+i*22,-57,6)),x,y,s);
 const mortar=(x=293,y=253,s=1)=>tr(bowl(0,17,.92,gray)+pipe('M-17 -13L44 -117',wood31,32,6),x,y,s);
 const tray=(x,y,s=1)=>tr(rect(0,0,180,30,wood31,4)+rect(-32,-47,94,67,white,8)+glass12(47,-59,.54),x,y,s);
 const pour=(v)=>hold31(v+tr(glass12(0,0,.68,0),261,103,.95,132)+drop(307,171,.48));
 const mill=(v)=>hold31(rect(305,204,113,133,wood31,8)+rect(306,236,86,46,tan32,4)+dot(308,237,8)+line('M308 135V104H365V77',12)+v);
 const tan32='#eac383';
 const spice=(v)=>hold31(v+tr(shaker(0,0,.82,white),271,134,.81,146));
 const board=(v)=>hold31(board32()+v),board32=()=>rect(291,311,179,56,tan32,13);
 const pop=(v)=>q31(v,'happy5');
 const aroma=(x,y,s=1,c=red)=>wavy16(x,y,s,c);
 const pot=(c)=>rect(198,258,222,144,c,24)+oval(200,191,115,28,ice,7)+line('M88 215H48M310 215H350',17,dark);
 switch(z){
 case 'petitdej':return lamp26(200,96,1)+dish(185,291,1.47)+breadAt(141,219,1.22,-7)+mug31(277,225,.92,blue);
 case 'coinrepas':return table21(198,213,1.64)+dish(178,176,.77)+mug31(283,165,.48)+line('M39 155V329M41 259H100V330',13,wood31)+lamp26(179,88,.46);
 case 'bistrot':return rect(202,212,237,202,cream,6)+many(5,i=>rect(95+i*53,105,53,81,i%2?white:red,12))+mug31(196,224,.92)+table21(119,296,.7)+table21(284,296,.7);
 case 'selfservice':return many(3,i=>bowl(90+i*111,108,.56,[teal,orange,blue][i]))+tray(189,303,1.35)+dn31(288,205,.78);
 case 'recipient':return bowl(188,231,1.55,ice)+A31(327,126,131,.93);
 case 'forme':return dot(97,158,67,teal,7)+rect(297,158,138,138,orange,6)+path('M200 206L116 347H284Z',blue,7);
 case 'forme.physique':return heart5(198,106,1.24)+line('M92 274H308',27,dark)+many(2,i=>rect(95+210*i,274,72,145,teal,14));
 case 'cone':return path('M77 307L199 47L323 307Z',gold,8)+oval(200,307,123,35,orange,8);
 case 'cone.glace':return path('M102 140H298L197 355Z',crust,8)+line('M158 234L234 161M189 294L232 236M139 187L217 251',5,cream)+dot(199,106,81,coral,8)+oval(202,158,99,27,coral,6);
 case 'sucreries':return candy(140,119,.96,coral,25)+candy(253,243,1.18,teal,-39)+candy(117,294,.71,gold,-14);
 case 'condiment':return shaker(90,221,1.19,white)+shaker(205,220,1.2,cocoa)+bottle26(319,187,1.29,red);
 case 'avarie':return fruit(171,237,2.01)+splash16(122,212,.6,green)+wavy16(254,90,.84,green)+redCross(317,247,.83);
 case 'sain':return dish(169,281,1.43)+fruit(110,221,1.04)+fish(237,238,.77)+heart5(235,95,1.01)+tick31(315,145,.8);
 case 'bouilli':return pot(teal)+egg(157,161,.83)+egg(247,161,.77)+wash5(195,91,.81);
 case 'frit':return pan(215,255,1.62)+many(5,i=>tr(rect(0,0,30,122,gold,5,5),128+39*i,163,.91,i*12-18))+rays(321,142,-56,.97,orange);
 case 'chauffe':return dish(165,287,1.29)+breadAt(153,224,1.04)+wavy16(144,91,.94,red)+temp12(306,208,1.38,3);
 case 'moisissure':return breadAt(177,212,1.92)+splash16(141,156,.65,green)+splash16(197,253,.57,teal)+A31(312,154,152,.94);
 case 'lactose':return bottle26(126,196,1.51,white)+zoom16(257,215,1.06,drop(0,0,1.08,white));
 case 'gluten':return wheat(121,193,1.32,-11)+breadAt(250,241,1.41)+zoom16(289,125,.95,wheat(0,0,.5,19));
 case 'friable':return breadAt(156,174,1.43,-29)+crumbs(269,271,1.43)+rays(267,174,-40,1.21,crust);
 case 'gousse':return many(5,i=>oval(76+i*36,180+Math.abs(2-i)*10,40,76,cream,5))+line('M144 99L111 52',14,green)+path('M285 211Q367 236 347 321Q198 357 285 211Z',cream,7)+dn31(300,123);
 case 'gelatine':return dish(195,303,1.63)+path('M66 276L107 118Q195 81 285 118L322 276Q192 326 66 276Z',red,8)+oval(198,121,92,25,coral,6)+line('M134 168L118 245',12,white);
 case 'repu':return pop(dish(285,286,.88)+tick31(300,186,.78)+G(75,252,78,324,134,316,'flat',83,.7));
 case 'gouteux':return hold31(cake(289,258,.76)+stars31(314,130,.72),'happy5');
 case 'ecoeure':return q31(bowl()+wavy16(291,156,.77,green)+reach(167,206,'flat',-8,.69),'weary5');
 case 'repugnance':return q31(stop16(309,148,.85)+reach(266,295,'palm',23,.91),'unsure');
 case 'cuisiniste':return hold31(rect(297,198,149,165,ice)+rect(298,241,128,59,white)+line('M297 216V265M234 137H357',8)+pencil5(317,186,.74,35));
 case 'poissonnier':return hold31(fish(292,191,.91)+coin16(323,289,.74));
 case 'poissonnier.roue':return wheel11(fish(303,137,.79)+coin16(333,228,.61));
 case 'chocolatier':return hold31(many(6,i=>rect(266+i%2*54,115+Math.floor(i/2)*53,54,53,cocoa,5))+mug31(315,284,.68,cocoa));
 case 'primeur':return hold31(crate31(296,277)+fruit(252,221,.69)+fruit(319,203,.78)+coin16(313,111,.64));
 case 'barman':return hold31(tray(294,300,.91)+glass12(288,167,.82,12,orange));
 case 'bouchere':return hold31(oval(287,225,79,55,coral,7)+oval(258,219,17,17,cream,6)+coin16(318,124,.69));
 case 'regurgiter':return q31(bowl()+A31(240,210,26,.7)+drop(298,210,.48,cream),'open');
 case 'puer':return q31(foot31(305,282,.89,green)+wavy16(290,147,1,green),'weary5');
 case 'jeuner':return q31(dish(287,271,.91)+sign5(290,234,.91)+clock31(289,83,.76),'flat');
 case 'diluer':return pour(glass12(299,273,.85,0,ice));
 case 'diluer.sirop':return pour(glass12(297,274,.87,0,'#ffa2ab')+line('M267 311H327',15,red));
 case 'dissoudre':return hold31(glass12(295,270,.87)+pill26(292,119,.61)+dn31(290,181,.49)+wash5(292,278,.43));
 case 'dissoudre.sucre':return hold31(mug31(292,285,.85)+cube12(290,104,.69)+dn31(290,189,.64));
 case 'demouler':return hold31(cake(292,290,.78)+tr(bowl(0,0,.78),292,151,1,180)+up31(353,91,.54));
 case 'garnir':return hold31(cake(293,272,.81)+fruit(276,214,.44)+dn31(316,138,.76));
 case 'garnir.pain':return hold31(breadAt(291,278,.9)+path('M228 248H353L339 224H247Z',green,5)+dn31(314,139));
 case 'garnir.gateau':return hold31(cake(290,282,.91,cocoa)+many(3,i=>dot(247+i*41,222,15,red,5))+dn31());
 case 'piler':return hold31(mortar()+dn31(244,146,.69));
 case 'piler.glace':return hold31(mortar()+cube12(252,206,.46,ice)+ice12(249,96,.62));
 case 'moudre':return mill(crumbs(305,319,.65)+A31(251,68,180,.52));
 case 'moudre.cafe':return mill(mug31(284,316,.64,cocoa)+oval(227,146,16,23,cocoa,6));
 case 'emietter':return hold31(dish(290,311,.87)+crumbs(291,253)+ball21(303,128,.77,crust)+rays(353,162,-24,.71,crust));
 case 'emietter.pain':return hold31(breadAt(292,139,.86,27)+crumbs()+dish(302,305,.87));
 case 'fariner':return spice(board32()+crumbs(299,249,.93,white));
 case 'dorer':return hold31(pan()+breadAt(302,238,.76)+wavy16(295,120,.82,orange));
 case 'mouler':return hold31(rect(294,276,153,77,teal)+rect(294,268,120,46,cream)+dn31(293,157));
 case 'mouler.sable':return hold31(rect(303,283,136,63,crust)+tr(bowl(0,0,.68),307,162,1,180)+crumbs(300,261,.72));
 case 'paner':return board(oval(300,251,76,41,cream,6)+crumbs(301,246)+dn31(291,141));
 case 'surgeler':return hold31(fish(297,266,.84)+ice12(299,109,1)+dn31(344,192,.52,blue));
 case 'repandre':return spice(crumbs(298,241,1.05,teal)+A31(292,327,0,.87));
 case 'repandre.liquide':return hold31(mug31(270,150,.74,teal,130)+drop(325,232,.53)+splash16(296,308,.91,ice));
 case 'doser':return hold31(spoon12(279,234,.85,-44)+drop(306,129,.76,orange)+tick31(339,273,.52));
 case 'doser.verre':return hold31(glass12(288,235,1.06)+many(4,i=>line('M290 '+(193+i*24)+'h39',6))+A31(351,154,130,.57));
 case 'poeler':return hold31(pan()+egg(306,235,.6)+wavy16(306,123,.79,red));
 case 'faconner':return board(oval(291,251,73,43,cream,7)+A31(229,152,20,.56)+A31(344,152,160,.56));
 case 'faconner.pate':return board(ball21(292,237,.91,cream)+circleArrow(292,124,.64));
 case 'plaire':return pop(heart5(293,166,1.25)+tick31(296,285,.77));
 case 'plaire.son':return pop(note26(282,209,.86)+heart5(305,90,.69));
 case 'plaire.jeu':return pop(box31(283,239,.95)+ball21(336,258,.61)+heart5(293,113,.87));
 case 'ficeler':return hold31(oval(292,225,87,58,crust,7)+many(3,i=>line('M'+(251+39*i)+' 177v97',7,white))+line('M292 165L343 88',8,wood31));
 case 'ficeler.colis':return hold31(crate31(298,229)+line('M269 285V209L307 163M222 253H337L367 208',10,white)+circleArrow(287,109,.61));
 case 'orner':return hold31(guide31(294,230,.91)+star(252,201,.56)+star(341,218,.62)+dn31());
 case 'orner.sapin':return hold31(path('M292 89L215 302H370Z',green,6)+many(3,i=>ball21(253+42*i,i===1?183:256,.39))+star(292,94,.6));
 case 'moule.mer':return tr(oval(0,0,93,151,dark,8)+oval(0,0,73,129,gray,6)+oval(6,-8,53,85,orange,6)+line('M0 -62Q-53 8 4 38',9,cream),200,206,1,37);
 case 'hotte.panier':return oval(200,156,98,129,none,19,wood31)+path('M63 121H333L289 345H123Z',tan32,8)+many(4,i=>line('M'+(84+i*13)+' '+(169+i*44)+'H'+(315-i*9),8,wood31))+line('M120 127L165 335M200 125V341M273 126L240 340',8,wood31);
 }
 }

 if(L==='n33'){
 const chat=(x,y,s=.81,c=white)=>talk11(x,y,s,undefined,c);
 const mic=(x=270,y=228,s=1,r=32)=>tr(path('M-25 -18H25L17 106H-17Z',dark,6)+dot(0,-46,44,gray,7)+line('M-38 -45H38',6)+rect(0,34,18,29,teal,3),x,y,s,r);
 const stage=(x,y,s)=>tr(rect(0,0,167,136,cream33)+path('M-84 -65H-2Q-8 -9 -52 7L-24 68H-84ZM84 -65H2Q8 -9 52 7L24 68H84Z',red,7),x,y,s);
 const cream33='#fff0bb';
 const board=(x,y,s=1)=>tr(rect(0,0,183,127,teal,9)+line('M-107 63H107',10,wood31)+lines26(0,1,.94,white),x,y,s);
 const mail=(x,y,s=1,c=white)=>tr(rect(0,0,163,108,c)+line('M-77 -47L0 12L77 -47',8),x,y,s);
 const textLines=(x,y,s=1)=>tr(many(4,i=>rect(0,i*38-60,149,22,i===0?teal:gray,4,1)),x,y,s);
 const lang=(x,y,s=1,fr=true)=>tr(talk11(0,0,1.57,line(fr?'M-45 32V-58H-7M-45 -20H-16M11 32V-58H31Q60 -58 60 -32Q60 -11 12 -11L63 32':'M-11 -57H-57V32H-10M-55 -14H-19M12 32V-57L61 32V-57',9),white),x,y,s);
 const train=(x,y,s=1)=>tr(rect(0,0,124,137,ice,24)+rect(0,-19,98,51,blue,6)+dot(-32,37,12,gold,4)+dot(32,37,12,gold,4)+line('M-33 72L-62 102M33 72L62 102',11),x,y,s);
 const instrument=(x,y,s=.91)=>tr(oval(0,68,65,63,wood31,7)+oval(0,8,47,52,wood31,7)+rect(0,-64,29,129,sand,2)+rect(0,-130,44,54,wood31,4)+dot(0,32,25,dark,5)+line('M-6 -135V91M6 -135V91',4,white),x,y,s,23);
 const sax=(x,y,s=.88)=>tr(pipe('M-35 -101Q-9 -122 -13 -61V76Q36 153 66 65',gold,30,6)+path('M43 68L25 4H103L82 77Z',gold,7)+oval(65,5,41,13,wood31,5)+many(4,i=>dot(-33,-47+i*30,8,white,3)),x,y,s);
 const cards=(x,y,s=1)=>tr(card11(-57,19,.8,red)+card11(30,19,.8,teal,2)+card11(0,-54,.8,gold,1),x,y,s);
 const radio=(x,y,s=.81)=>tr(line('M-64 -65L64 -143',8)+rect(0,-1,169,128,orange,12)+dot(-32,0,37,dark,6)+dot(51,-28,15,white,4)+line('M24 12H72M24 35H72',6),x,y,s);
 const music=(x,y,s=1)=>tr(many(5,i=>line('M-92 '+(i*17-23)+'h181',4,gray))+note26(4,6,.93),x,y,s);
 const menu=(x=295,y=206,s=.87)=>tr(rect(0,0,157,196,white)+many(3,i=>rect(-45,i*57-55,37,34,ice,6,5)+line('M-10 '+(i*57-55)+'h59',8)),x,y,s);
 const video=(x=298,y=205,s=.86)=>tr(rect(-23,0,117,103,dark,14)+path('M39 -18L93 -53V53L39 20Z',gray,7)+dot(-20,0,23,red,4),x,y,s);
 const talk=()=>pair31(chat(112,70,.71)+chat(298,59,.72,ice),'open','soft',218);
 const learn=(v)=>pair31(v,'soft','flat',170);
 const hear=()=>q31(oval(283,177,51,74,cream33,8)+line('M258 165C247 121 316 124 304 169Q278 187 291 211',8)+sound11(348,164,.45)+bar(295,305,.87),'flat');
 const screenBook=(v)=>hold31(screen(291,147,.9)+v);
 switch(z){
 case 'tiret':return rect(195,191,159,30,dark,4)+line('M46 146V245M345 146V245',8,gray)+dn31(198,93);
 case 'phrase':return talk11(200,173,1.91,line('M-52 -18H-18M-2 -18H25M37 -18H54M-52 7H-25M-11 7H23',8)+dot(43,7,5));
 case 'langage':return chat(125,111,1.17)+talk11(280,159,1.04,heart5(0,-10,.64),ice)+grid31(184,291,.78);
 case 'lecon':return board(194,144,1.45)+book31(199,280,1.11);
 case 'pluriel':return ball21(73,190,.79)+A31(161,191,0,.62)+many(3,i=>ball21([272,238,329][i],[130,222,222][i],.84,teal));
 case 'francais':case 'anglais':return lang(200,179,1.32,z==='francais');
 case 'matiere':return book31(200,254,1.28)+pencil5(77,136,.87,27)+cross5(186,111,.83)+note26(307,129,.67);
 case 'matiere.tissu':return tr(towel12(0,0,1.88,teal),173,213,1,-10)+zoom16(267,173,1,many(3,i=>line('M-47 '+(i*29-29)+'h94M'+(i*29-29)+' -47v94',8,wood31)));
 case 'epreuve':return menu(154,201,1.45)+pencil5(274,202,1.31,25)+clock31(296,90,.78);
 case 'etudes':return book31(179,257,1.38)+path('M55 93L195 42L341 93L195 145Z',dark,7)+line('M315 103V193',10,orange)+dot(315,191,14,gold,5);
 case 'maternelle':return roof(184,170,1.38,teal)+cards(272,286,1.08)+ball21(77,286,.75);
 case 'planning':return calendar31(201,187,1.79,teal)+many(6,i=>rect(122+i%3*78,190+Math.floor(i/3)*71,66,52,[ice,gold,coral][i%3],6,5))+clock31(311,285,.81);
 case 'logopedie':return talk11(131,121,1.21,lines26(0,-10,1))+grid31(253,259,1.08)+vol31(294,89,.77);
 case 'soustitre':return tv31(203,180,1.83)+line('M95 235H151M167 235H218M236 235H290',11,teal)+A31(317,315,-111,.83);
 case 'audiodescription':return tv31(164,190,1.51)+vol31(300,273,.99)+eye16(284,91,.8);
 case 'balayage':return grid31(192,214,1.68)+rect(191,159,94,113,none,7,13).replace('stroke="'+ink+'"','stroke="'+red+'"')+A31(141,58,0,1.12);
 case 'balayage.sol':return pipe('M310 43L185 253',wood31,14,5)+path('M136 208L215 255L166 348L32 265Z',gold,7)+line('M90 251L61 279M122 268L90 295M152 282L122 316',6)+A31(302,307);
 case 'correspondance':return mail(123,111,.89)+mail(277,279,.96,ice)+A31(284,127,40,1.05)+A31(111,282,-143,1.05,teal);
 case 'correspondance.train':return train(93,176,.95)+train(305,176,.96)+A31(201,168,0,.61);
 case 'contenu':return crate31(201,244,1.78)+ball21(135,164,.86)+box31(221,177,.86)+dn31(203,70,.69);
 case 'site':return screen(193,183,1.8)+globe26(189,174,.78)+path('M259 218L343 257L310 270L338 323L308 337L281 285L253 307Z',white,6);
 case 'site.lieu':return path('M42 322L66 114L174 170L252 124L347 163L365 314L243 292L149 343Z',lime,7)+line('M171 173L149 339M252 128L241 288',7,white)+pointer(186,130,1.24);
 case 'questionnaire':return menu(153,202,1.46)+ask31(308,128,1.17)+tick31(86,123,.55);
 case 'introduction':return txt26(209,199,1.52)+rect(206,104,207,47,ice,5)+line('M119 104H289',9)+A31(58,103,0,.61);
 case 'description':return fruit(93,192,1.21)+A31(188,191,0,.54)+textLines(288,200,.88);
 case 'recit':return book31(194,264,1.33)+talk11(189,102,1.18,tree26(0,-7,.45));
 case 'activites':return ball21(100,133,.97)+book31(117,271,.89)+note26(268,126,1)+pencil5(279,281,.81,37);
 case 'multilingue':return P('soft',199,243,.65)+lang(77,100,.49)+lang(323,100,.49,false)+talk11(201,52,.63,line('M33 -37C-24 -65 -55 -10 -13 1L32 -14Q-73 4 8 33',10));
 case 'camarades':return pair31(book31(204,298,.72)+pencil5(172,243,.52,29),'happy5','happy5',158);
 case 'compagnons':return pair31(ball21(202,295,.75)+star(201,87,.69),'happy5','soft');
 case 'malentendant':return hear();
 case 'comprehensible':return q31(chat(298,150,.95)+tick31(310,279,.83));
 case 'joyeuse':return P('laugh',184,155,.94)+stars31(311,89,.73)+spark21(60,218,.52);
 case 'assistant':return near26(tick31(198,71,.66),'soft','flat');
 case 'auxiliaire':return P('soft',108,135,.75)+tr(seatedMobility(0,0,.59),163,131,1)+heart5(291,80,.66);
 case 'secretaire':return hold31(phone5(284,128,.81,15)+menu(325,274,.66)+pencil5(271,282,.57,27));
 case 'delegue':return q31(chat(291,121,.93)+people26(298,275,.84));
 case 'logopede':return hold31(grid31(295,250,.88)+chat(265,99,.77));
 case 'acteur':return hold31(video(296,191)+star(304,92,.66));
 case 'comedien':return q31(stage(293,200,.96)+star(293,190,.54));
 case 'artiste':return hold31(rect(297,196,149,169,white,6)+splash16(298,178,.6,teal)+pencil5(279,255,.95,-149));
 case 'guitariste':return hold31(instrument(282,204,.89));
 case 'saxophoniste':return hold31(sax(265,217,.87)+note26(318,94,.54));
 case 'danseuse':return standing('jump',.8,3,52)+note26(312,153,.76)+line('M54 345Q129 382 201 335',9,teal);
 case 'danseuse.roue':return wheel11(note26(290,113,.85)+rays(283,222,-36,1.2,teal));
 case 'conferencier':return hold31(mic(256,211,.88)+people26(319,315,.63));
 case 'traducteur':return q31(lang(292,96,.58)+dn31(294,191,.54)+lang(292,290,.58,false));
 case 'mentor':return near26(star(216,90,.68)+up31(317,61,.49));
 case 'acquiescer':return P('soft',142,165,.88,true,'down',15)+dn31(283,131,.92,teal)+tick31(294,248,.83);
 case 'affirmer':return act26(talk11(308,139,.86,tick31(1,-9,.72))+reach(249,275,'point',-21,.85));
 case 'sexclamer':return act26(talk11(294,120,.89,alert11(0,-3,.52))+rays(227,196,8,.96,red),'open');
 case 'compatir':return near26(heart5(203,83,.55)+drop(310,191,.29,ice),'unsure','unsure');
 case 'converser':return talk();
 case 'converser.caa':return pair31(grid31(201,298,.73)+chat(283,73,.68,ice),'soft','open',179);
 case 'converser.roue':return seatedMobility(-10,124,.63)+person2(314,195,.62,'open')+chat(100,88,.67)+chat(293,71,.68,ice);
 case 'papoter':return pair31(chat(80,80,.55)+chat(195,54,.51,ice)+chat(306,86,.54),'laugh','happy5',211);
 case 'papoter.tel':return hold31(phone5(264,242,.91,17)+chat(306,93,.71),'happy5');
 case 'conter':return q31(talk11(291,130,1.06,tree26(0,-5,.49))+reach(244,295,'palm',62,.85),'open');
 case 'conter.livre':return hold31(book31()+chat(267,97,.76),'open');
 case 'composer':return hold31(music(289,181,.94)+pencil5(295,262,.8,41));
 case 'composer.numero':return q31(phone5(290,210,1.24)+many(9,i=>dot(267+23*(i%3),176+Math.floor(i/3)*27,7,dark))+point11(226,257,57));
 case 'composer.texte':return hold31(txt26(291,201,.89)+pencil5(318,242,.84,32));
 case 'diffuser':return screenBook(sound11(317,281,.73));
 case 'diffuser.radio':return hold31(radio(285,226,.79)+sound11(337,128,.41));
 case 'dupliquer':return hold31(txt26(255,152,.71)+txt26(324,245,.65)+A31(344,97,57,.57));
 case 'numeroter':return hold31(menu()+line('M245 143L253 137V164M244 194Q266 173 254 201L244 209H261M244 245Q270 234 252 252Q268 268 243 265',5)+pencil5(341,288,.61,20));
 case 'etiqueter':return hold31(crate31()+rect(277,295,73,39,white,3)+dn31(281,178)+rect(281,107,73,39,white,3));
 case 'tinter':return hold31(path('M224 237Q252 208 247 161Q289 79 333 161Q331 208 366 237Z',gold,7)+dot(294,253,17,orange,6)+rays(335,115,-41,1.02,teal));
 case 'biper':return hold31(phone5(284,222,.96)+sound11(328,131,.61)+rays(266,121,-110,.87,red));
 case 'siffler':return act26(note26(294,131,.92)+sound11(211,195,.41),'hush');
 case 'siffler.sifflet':return act26(pipe('M184 190L258 182',teal,19)+dot(264,183,32,teal,7)+sound11(312,177,.68),'hush');
 case 'senregistrer':return hold31(mic(256,222,.79)+dot(318,109,31,red,6),'open');
 case 'senregistrer.video':return hold31(phone5(289,233,1.19)+video(292,105,.55));
 case 'former':return learn(board(203,288,.78)+A31(209,104,0,.57,teal));
 case 'former.groupe':return q31(people26(291,261,.84)+A31(237,138,42,.62)+A31(345,138,137,.62));
 case 'importer':case 'exporter':return hold31(folder26(290,290,.75)+txt26(297,95,.5)+A31(296,193,z==='importer'?90:-90,.69,z==='importer'?teal:red));
 case 'coordonner':return act26(people26(301,246,.82)+circleArrow(295,110,.85,teal));
 case 'amuser':return pair31(stars31(211,236,.64)+rays(224,101,-59,.76,orange),'happy5','laugh');
 case 'interviewer':return pair31(talk11(103,65,.68,ask31(0,-10,.58))+chat(299,79,.67,ice),'soft','open',224);
 case 'interviewer.micro':return pair31(mic(212,260,.73,34)+ask31(187,98,.62),'soft','open',178);
 case 'projeter':return hold31(tv31(292,134,.89)+path('M259 270L225 182L338 182L286 272Z',gold,5)+rect(270,280,104,53,gray));
 case 'projeter.balle':return side('soft')+reach(229,225,'flat',42,.79)+ball21(334,91,.73)+A31(282,143,-47,.6);
 case 'experimenter':return hold31(path('M273 149H308V214L363 315H215L273 214Z',ice,7)+path('M256 249H326L350 306H229Z',teal,4)+wash5(295,98,.71));
 }
 }

 if(L==='n34'){
 const air=(x=294,y=176,s=.89,r=37)=>tr(path('M-13 -35Q-11 -110 0 -110Q14 -110 14 -35L98 5V28L15 3L10 62L38 84V98L0 87L-38 98V84L-10 62L-15 3L-98 28V5Z',ice,7),x,y,s,r);
 const parachute=(x,y,s=1)=>tr(line('M-103 -12L-14 83M103 -12L14 83M-36 -12L-5 83M36 -12L5 83',6)+path('M-110 -5A110 91 0 0 1 110 -5Q78 -29 40 -5Q0 -30 -38 -5Q-75 -32 -110 -5Z',orange,7)+path('M-38 -5Q-40 -90 0 -96Q40 -90 40 -5Q0 -30 -38 -5Z',gold,5),x,y,s);
 const boat=(x=292,y=220,s=.82,sail=false)=>tr(path('M-106 0H104L65 58H-63Z',red,7)+(sail?path('M-48 0V-128L79 -13H-48Z',white,7):rect(-12,-39,109,67,ice)+line('M-41 -63V-36M-9 -63V-36M20 -63V-36',7))+water5(0,53,.86),x,y,s);
 const road=(v='')=>path('M135 52H266L377 348H23Z',gray,7)+many(4,i=>line('M200 '+(74+i*75)+'v43',12,white))+v;
 const wheel=(x=288,y=225,s=.9)=>tr(dot(0,0,78,none,18)+line('M-71 -25L0 0L68 -25M0 0V71',16,dark)+dot(0,0,22,gray,7),x,y,s);
 const lorry=(x=286,y=213,s=.82)=>tr(rect(-31,1,150,110,orange,7)+path('M41 -26H85L117 15V56H41Z',blue,7)+path('M56 -10H77L97 16H56Z',ice,4)+dot(-58,59,23,dark,6)+dot(71,59,23,dark,6),x,y,s);
 const bell=(x,y,s=.82)=>tr(path('M-71 51L-58 -16Q0 -92 58 -16L71 51Z',red,7)+rect(0,54,167,29,dark)+line('M-30 -8L-38 22',10,white)+many(5,i=>tr(line('M0 -69V-103',11,orange),0,0,1,i*40-80)),x,y,s);
 const gas=(x,y,s=.82)=>tr(rect(-25,0,103,161,red,8)+rect(-25,-29,78,60,ice,5)+line('M31 17Q111 135 78 -23L48 -68',11)+rect(68,-15,27,51,dark),x,y,s);
 const gear=(x,y,s=1)=>tr(many(3,i=>tr(line('M-18 -126V-41',10,dark)+rect(-18,-21,62,109,i===s?gold:gray,12)+many(3,j=>line('M-36 '+(-51+31*j)+'H1',6)),i*97-76,0)),x,y,1.1);
 const angle=(x=290,y=194,s=.87)=>tr(path('M-85 69L-9 -65L84 69Z',gold,8)+alert11(0,18,.6),x,y,s);
 const safe=(x=289,y=155,s=.88,c=teal)=>tr(path('M-80 -66L0 -96L80 -66V-10Q72 65 0 98Q-72 65 -80 -10Z',c,7)+star(0,-3,.79),x,y,s);
 const barrier=(x,y,s=1)=>tr(line('M-93 0V88M86 0V88',14,dark)+rect(0,0,236,66,white,6)+many(5,i=>line('M'+(-96+42*i)+' 20l24 -41',19,red)),x,y,s);
 const suit=(x=290,y=258,s=.85)=>tr(line('M-35 -64V-103H35V-64',12)+rect(0,6,177,136,wood31,22)+line('M-51 -55V70M51 -55V70',14,gold)+dot(-60,87,9)+dot(60,87,9),x,y,s);
 const lock=(x,y,s=1)=>tr(path('M-43 -11V-52Q0 -111 43 -52V-11',none,17)+rect(0,29,143,104,gold)+dot(0,24,13)+line('M0 26V49',10),x,y,s);
 const roadSign=(x=290,y=157,s=.76)=>tr(line('M0 -7V125',15,gray)+path('M-92 -58H38L99 -6L38 46H-92Z',blue,7)+A31(0,-6,0,.65,white),x,y,s);
 const fire=(x,y,s=.75)=>tr(path('M-6 -110C-2 -41 -132 20 -43 81C54 143 112 18 -6 -110Z',orange,7)+path('M-8 -13Q-66 77 5 65Q45 51 -8 -13Z',gold,5),x,y,s);
 const door=(x=313,y=191,s=1,c=ice)=>tr(rect(0,0,109,296,c,3,7)+dot(-32,12,9,orange,4),x,y,s);
 const car=(x=291,y=231,s=.91)=>carSmall(x,y,s);
 const headgear=(x,y,s=1)=>tr(path('M-86 -14Q-68 -58 11 -69Q118 -50 78 9L62 38H-60Z',blue,7)+oval(0,30,87,21,dark,6)+star(0,-13,.41,gold),x,y,s);
 const climb=(v)=>standing('walk',.78,-29,52)+v;
 const flash=(x=286,y=228)=>burst(x,y,.64);
 const mood=(v,f='unsure')=>sad26(v,f,7);
 const movement34=(v)=>q31(v,'unsure');
 const stamp=(v)=>hold31(guide31(282,222,.87)+v);
 const personSign=(v)=>P('soft',113,153,.8,true)+v;
 switch(z){
 case 'commune':return roof(110,194,.95)+tower21(288,170,.88)+roof(208,286,.73)+pointer(198,101,.75);
 case 'metropole':return tower21(100,241,.93)+tower21(206,160,1.29)+tower21(313,220,.95)+car(185,326,.67);
 case 'boulevard':return road(tree26(67,114,.56)+tree26(332,114,.56)+car(137,258,.54)+car(245,152,.41));
 case 'voie':return road(path('M148 72L178 72L167 334H53Z',teal,0)+up31(134,228,1.1));
 case 'voie.rail':return many(6,i=>line('M'+(108-13*i)+' '+(66+i*53)+'h'+(181+i*26),22,wood31))+line('M158 43L85 352M243 43L314 352',19,dark);
 case 'pente':return path('M40 315L347 108V315Z',gray,7)+A31(162,160,-34,1.4,teal)+line('M55 256Q120 247 135 315',7);
 case 'allee':return path('M164 70H236L306 337H96Z',sand,7)+many(3,i=>tree26(105-i*30,83+i*92,.45+i*.16)+tree26(294+i*30,83+i*92,.45+i*.16));
 case 'cabine':return line('M34 118L366 42M201 79V166',11)+rect(199,244,242,187,red,39)+rect(199,217,214,93,ice,10)+line('M166 168V267M233 168V267',9);
 case 'cabine.essayage':return rect(200,196,266,305,ice,8)+top5(222,173,.86,teal)+many(4,i=>rect(82+i*27,198,32,301,coral,8,4));
 case 'conduite':return car(201,115,.98)+wheel(202,256,1.25);
 case 'greve':return people26(198,269,1.36)+line('M200 144V233',10,wood31)+rect(201,106,216,123,white,9)+stop16(203,107,.72);
 case 'assurance':return txt26(234,168,1.23)+car(240,273,1.01)+safe(108,174,.87);
 case 'amende':return car(154,221,1.35)+guide31(294,144,.94,red,11)+coin16(302,263,.79);
 case 'clignotant':return car(193,236,1.62)+rect(289,245,43,26,gold,7)+dn31(298,130,.96)+rays(328,230,-8,.83,orange);
 case 'galerie':return car(201,272,1.49)+line('M89 172H309',14)+suit(199,119,.62)+A31(332,115,133,.63);
 case 'galerie.art':return many(2,i=>rect(112+178*i,169,149,193,pale5,6)+[tree26(112,174,.76),lamp26(292,163,.71)][i])+bench31(193,307);
 case 'vehicule':return car(112,143,.97)+lorry(278,246,.86)+air(258,96,.48);
 case 'petrole':return rect(151,212,168,221,dark,24)+many(2,i=>rect(151,153+i*112,194,29,gray,5,5))+drop(151,210,.89,gold)+drop(305,238,1.87,dark);
 case 'accelerateur':case 'embrayage':return gear(199,243,z==='accelerateur'?2:0)+dn31(z==='accelerateur'?304:96,97,.93);
 case 'radar':return rect(90,153,118,171,gray)+dot(89,131,36,dark,5)+line('M89 241V341',19,dark)+spark21(176,135,.69)+car(272,261,1.08);
 case 'parachute':return parachute(200,165,1.44)+rect(200,312,56,58,teal);
 case 'ancre':return dot(199,83,42,none,20)+line('M199 126V318M109 160H289M64 229Q199 399 337 230',22,dark)+path('M50 263L39 192L107 218ZM353 265L359 190L294 218Z',dark,6);
 case 'chaine':return many(4,i=>tr(rect(0,0,119,72,none,36,16),92+i*72,265-i*44,1,-30));
 case 'chaine.tele':return tv31(197,184,1.63)+remote31(322,283,1);
 case 'sirene':return bell(194,209,1.42)+sound11(322,201,.67);
 case 'signal':return rect(198,189,153,329,dark,37)+many(3,i=>dot(198,85+103*i,42,[red,gold,lime][i],4))+rays(299,290,1,1.01,green);
 case 'vol':return air(212,160,1.34,47)+globe26(118,282,.86);
 case 'vol.objet':return path('M66 201H200V336H66Z',wood31,7)+bank(213,179,.85)+A31(280,81,0,.89)+alert11(338,245,.77);
 case 'barrage.route':return road(barrier(199,214,1.19)+stop16(202,107,.7));
 case 'prison':return rect(183,189,269,281,gray)+rect(183,189,222,231,white)+many(5,i=>line('M'+(99+i*42)+' 79v224',13,dark))+lock(290,271,1.04);
 case 'urgences':return tower21(163,199,1.37)+cross5(167,119,1.07,red)+bell(299,257,.85);
 case 'dispensaire':return roof(185,205,1.49,teal)+cross5(201,150,.82)+pill26(307,269,1.03);
 case 'bagagerie':return suit(153,213,1.31)+lock(309,188,.87);
 case 'dortoir':return many(3,i=>bed21(198,119+113*i,.7));
 case 'hebergement':return roof(202,141,1.18)+bed21(199,308,.95);
 case 'consultation':return two31(cross5(203,87,.61)+txt26(201,294,.55));
 case 'consultation.distance':return q31(screen(290,194,.97)+silhouette(287,194,.43,teal)+cross5(346,252,.41));
 case 'apeuree':return mood(rays(67,130,-143,1,red)+hand21(219,219,'flat',-27),'open');
 case 'tremblant':return mood(many(2,i=>tr(line('M0 -69L17 -32L-8 0L12 36L-5 73',11,blue),i===0?48:348,215)),'weary5');
 case 'etourdie':return mood(oval(192,72,122,30,none,6,teal)+star(98,56,.5)+star(287,85,.52),'weary5');
 case 'terrorise':return bothhands('open')+alert11(54,105,.69)+alert11(344,105,.65);
 case 'pompiste':return hold31(gas(303,202,.89)+drop(338,311,.55,dark));
 case 'sapeurpompier':return q31(fire(303,186,.81)+pipe('M81 336Q269 342 271 221',blue,16,6)+drop(315,295,.65));
 case 'gardien':return q31(safe()+key21(301,287,.78,-22));
 case 'automobiliste':return q31(car(294,145,.86)+wheel(215,286,.78)+reach(147,279,'hold',51,.8));
 case 'copilote':return pair31(air(200,99,.69,90)+A31(103,78,90,.53),'soft','soft',202);
 case 'camionneur':return q31(lorry(281,181,.82)+wheel(237,302,.72));
 case 'skipper':return q31(boat(287,242,.86,true));
 case 'matelote':return q31(boat()+tr(line('M0 -56V67M-46 -19H46M-52 19Q0 112 52 19',10,dark)+dot(0,-63,14,none,9),296,95,.72));
 case 'capitaine':return q31(boat(291,252,.8)+headgear(293,101,.81));
 case 'agent':return q31(headgear(287,141,.87)+stop16(322,279,.64));
 case 'agent.accueil':return q31(talk11(283,131,.91)+bench31(294,299,.91)+alert11(314,233,.49));
 case 'steward':return q31(air(281,132,.73)+suit(302,281,.69));
 case 'parachutiste':return full(199,164,.56)+parachute(202,104,.86);
 case 'gendarme':return q31(safe(299,235,.81,blue)+headgear(291,105,.79));
 case 'navigatrice':return hold31(boat(290,276,.74)+dot(289,127,59,white,7)+path('M312 84L298 138L264 172L277 119Z',red,6));
 case 'pepe':return P('happy5',156,149,.82)+sibling(305,258,.48,'child','neutral','soft',360)+heart5(296,105,.58);
 case 'valider':return stamp(tick31(277,222,.78)+A31(298,89,90,.56));
 case 'valider.carte':return hold31(rect(313,150,122,148,teal,21)+tick31(309,133,.69)+rect(261,271,121,80,ice)+line('M212 249H310',9));
 case 'valider.choix':return hold31(grid31(296,232,.87)+tick31(301,112,.77));
 case 'franchir':return climb(rect(206,331,54,68,wood31)+A31(267,202));
 case 'franchir.porte':return door(320,202,.95)+climb(A31(219,148,0,.81));
 case 'franchir.roue':return wheel11(door(332,176,.78)+A31(248,204,0,.84)+rect(304,345,147,22,sand,3));
 case 'secraser':return movement34(car(283,256,.87)+line('M365 136V329',16,gray)+flash(351,252)+A31(285,122));
 case 'secraser.avion':return movement34(air(278,157,.76,144)+line('M229 302H368',11)+flash(327,278));
 case 'secraser.fruit':return movement34(fruit(286,119,.79)+dn31(291,209,.6)+splash16(286,295,.83,red));
 case 'sembourber':return movement34(car(295,241,.93)+splash16(292,293,.95,wood31)+dn31(289,99));
 case 'scruter':return q31(eye16(298,173,.92)+zoom16(290,270,.81,star(0,0,.46)),'flat');
 case 'scruter.jumelles':return q31(pipe('M173 156L282 128',dark,42)+pipe('M196 168L309 159',dark,40)+dot(267,129,32,blue,6)+dot(320,162,34,ice,7)+rays(364,126,-35,.69,teal));
 case 'transferer':return hold31(suit(242,296,.51)+suit(336,100,.54)+A31(304,202,-53,.68));
 case 'transferer.fichier':return hold31(phone5(273,104,.82)+screen(302,285,.82)+dn31(305,190,.62,teal));
 case 'transferer.roue':return wheel11(A31(259,170,146,.9)+bed21(316,275,.41));
 case 'sechapper':return door(72,200,.9)+standing('run',.78,80,65)+A31(291,40,0,.86,teal);
 case 'expedier':return hold31(crate31(288,256,.97)+A31(292,114,0,1));
 case 'expedier.lettre':return hold31(rect(291,211,161,108,white)+line('M214 163L290 220L367 163',8)+A31(303,91));
 case 'signaliser':return hold31(roadSign(285,177,.87)+angle(335,295,.53));
 case 'evacuer':return door(323,213,.92,teal)+standing('run',.78,-16,75)+A31(293,60,0,.98,teal);
 case 'evacuer.roue':return wheel11(door(323,217,.89,teal)+A31(280,52,0,.94,teal));
 case 'basculer':return hold31(tr(rect(0,0,153,194,ice),287,231,.87,23)+circleArrow(303,93,.66));
 case 'basculer.ecran':return hold31(screen(265,107,.63)+screen(322,290,.62)+circleArrow(293,200,.63));
 case 'acheminer':return q31(lorry(284,274,.74)+roof(326,86,.54)+up31(301,175,.52));
 case 'retentir':return movement34(bell(285,144,.88)+sound11(292,273,.7));
 case 'hisser':return hold31(line('M239 267V86H325V229',9)+dot(277,84,28,gray,6)+box31(322,267,.83)+up31(360,173,.56));
 case 'hisser.drapeau':return hold31(line('M251 333V62',12,dark)+path('M251 85H368L343 128L368 172H251Z',teal,7)+up31(325,251));
 case 'inverser':return hold31(ball21(249,117,.57)+box31(341,117,.57)+box31(249,287,.57)+ball21(342,287,.57)+A31(301,201,54,.78)+A31(286,200,128,.78,teal));
 case 'inspecter':return hold31(car(291,255,.83)+zoom16(276,147,.89));
 case 'inspecter.valise':return hold31(suit(294,257,.88)+zoom16(278,160,.82));
 case 'seffondrer':return movement34(tr(roof(0,0,.81),287,212,1,18)+burst(296,295,.6)+dn31(286,88,.62));
 case 'seffondrer.tour':return movement34(tr(tower21(0,0,.79),294,220,1,26)+dn31(267,82)+burst(272,315,.45));
 case 'senliser':return standing('walk',.79,-23,49)+splash16(178,315,1.21,sand)+dn31(306,170,1);
 }
 }

 if(L==='n35'){
 const wool=(x,y,s=.7)=>tr(many(7,i=>tr(dot(0,-43,34,white,6),0,0,1,i*360/7))+oval(0,6,48,56,gray,6)+dot(-22,2,7)+dot(22,2,7)+oval(0,27,13,8,dark,3),x,y,s);
 const bug=(x,y,s=1)=>tr(line('M-9 -37L-44 -93M9 -37L44 -93M-68 -37L-30 -12M68 -37L30 -12M-89 4H89M-72 62L-33 35M72 62L33 35',9,dark)+dot(0,-48,32,dark)+oval(0,17,55,68,red)+line('M0 -52V83',7)+many(4,i=>dot(i%2?24:-24,i<2?-5:36,9)),x,y,s);
 const rain=(c=gray)=>splash16(202,119,1.57,c);
 const flag=(x=302,y=168,s=.87)=>tr(line('M-57 -95V85',9,wood31)+path('M-55 -91H73L40 -43L73 7H-55Z',red,6),x,y,s);
 const medal=(x=294,y=189,s=.85)=>tr(path('M-58 -93H-14L0 -31L14 -93H58L16 2H-16Z',teal,7)+dot(0,35,63,gold,7)+star(0,31,.7,white),x,y,s);
 const ball=(x,y,s=.82,b=false)=>tr(dot(0,0,62,b?orange:white,7)+(b?line('M0 -58V58M-59 0H59M-34 -49Q-10 -1 -35 47M34 -49Q10 -1 35 47',6):path('M0 -30L29 -8L18 24H-18L-29 -8Z',dark,5)+line('M0 -29V-58M29 -8L56 -21M18 24L34 47M-18 24L-34 47M-29 -8L-56 -21',6)),x,y,s);
 const stopwatch=(x=290,y=210,s=1)=>tr(line('M0 -58V-82M-23 -82H22M51 -51L67 -71',12,dark)+clock31(0,4,1,62),x,y,s);
 const goal=(x=306,y=234,s=.89)=>tr(many(4,i=>line('M'+(i*31-49)+' -60V60M-76 '+(i*31-36)+'H76',4,gray))+line('M-76 64V-66H76V64',13,teal),x,y,s);
 const drum=(v)=>standing('jump',.82,17,68)+v;
 const coach=(x,y,s=.85)=>tr(rect(0,0,168,217,teal)+line('M-77 -2H77M-37 -103V-61H37V-103M-37 104V67H37V104',6,white)+dot(0,0,32,none,5,white)+A31(24,41,-69,.62,gold),x,y,s);
 const club=(x=301,y=198,s=.89)=>tr(pipe('M-56 -124L13 107',gray,13,5)+rect(39,115,89,30,dark,9),x,y,s);
 const spade=(x=279,y=206,s=.88,r=20)=>tr(pipe('M0 -96V43',wood31,17,5)+rect(0,-116,67,48,teal,15)+path('M-46 33H46V98L0 139L-46 98Z',gray,7),x,y,s,r);
 const grass=(x,y,s=1)=>tr(many(5,i=>tr(line('M0 0V-71',14,green),i*19-38,0,1,13*(i-2))),x,y,s);
 const soil=(v)=>hold31(path('M199 359L212 320Q272 288 369 323L383 359Z',wood31,6)+v);
 const wake=(v)=>standing('run',.8,-13,69)+v;
 const race=(v,s=.82)=>standing('run',s,-1,44)+v;
 const ski=(x,y,s=.7,r=15)=>tr(path('M-13 -101Q0 -153 13 -101V126H-13Z',teal,7)+rect(0,18,31,54,gray,5),x,y,s,r);
 const patch=(x=290,y=279,s=.95)=>tr(oval(0,0,81,29,wood31,7)+grass(0,6,.87),x,y,s);
 const surf=(x,y,s=.9,r=20)=>tr(oval(0,0,50,146,gold,7)+line('M-41 -42H41M-44 -7H44M-41 34H41',14,blue),x,y,s,r);
 const trophy=(x=293,y=207,s=.87)=>tr(oval(-51,-34,35,42,none,12,orange)+oval(51,-34,35,42,none,12,orange)+path('M-61 -89H61Q58 3 13 20V68H52V93H-52V68H-13V20Q-58 3 -61 -89Z',gold,7)+star(0,-40,.54,orange),x,y,s);
 const wind=(x=280,y=163,s=.82)=>tr(line('M-91 0H56C115 0 115 -78 52 -60M-57 -36H12M-73 39H43Q93 39 66 86',12,blue),x,y,s);
 const ordinal=n=>many(6,i=>dot(45+i*62,212,26,i===n-1?gold:gray,6))+dn31(45+(n-1)*62,118,.8)+A31(97,304,0,.98,teal);
 const basket=(x=308,y=127,s=.76)=>tr(rect(0,-24,162,116,pale)+line('M-48 3L-32 78H32L48 3M-32 4L22 73M32 4L-22 73',6,gray)+line('M-58 0H58',12,red),x,y,s);
 const boot=(x,y,s=.8)=>foot31(x,y,s,ice)+line('M'+(x-48)+' '+(y+54)+'h108q22 1 23 -21',10,dark);
 const green35=(x,y,s=1)=>tr(path('M-81 33L0 -88L78 33Z',green,7)+rect(0,64,28,58,wood31),x,y,s);
 const iced=(v)=>green35(104,247,.92)+roof(252,245,1.12)+v;
 switch(z){
 case 'faune':return wool(112,137,1.02)+bug(288,124,.77)+tree26(98,295,.74)+path('M182 297L226 219L244 258Q317 194 370 266Q320 342 244 292Z',ice,6)+dot(331,263,9);
 case 'insecte':return bug(201,205,1.67);
 case 'troupeau':return wool(95,158,.91)+wool(300,158,.91)+wool(196,257,1.26);
 case 'carapace':return oval(302,223,57,39,lime,7)+dot(324,216,7)+oval(110,287,31,18,lime,6)+oval(217,287,32,17,lime,6)+path('M37 266Q46 113 160 122Q271 127 280 266Z',green,8)+path('M124 156H195L220 212L161 254L98 211Z',lime,7)+line('M98 211L50 192M220 211L260 198M160 254V266',7)+dn31(165,68,.72);
 case 'fourrure':return path('M46 98L89 117L108 76L138 118L186 61L227 106L282 83L323 124L354 104L330 309L285 277L259 324L214 281L173 349L129 276L72 324Z',wood31,8)+many(4,i=>tr(line('M-28 -35L-8 24L12 -9L33 37',10,sand),96+66*i,186,1,-10))+A31(321,62,135,.68);
 case 'brumeux':return iced(many(4,i=>line('M40 '+(127+i*58)+'H362',21,gray)));
 case 'enneige':return iced(line('M146 222L252 128L365 222M47 330H367',19,ice)+ice12(101,104,1.08));
 case 'pluvieux':return rain()+many(6,i=>drop(83+116*(i%3),218+92*Math.floor(i/3),.73,blue));
 case 'orageux':return rain(dark)+path('M184 159H251L208 232H244L131 354L173 259H129Z',gold,7)+rays(306,227,23,1.3,orange);
 case 'neigeux':return rain(ice)+many(5,i=>ice12([85,201,315,147,265][i],i<3?227:313,.62));
 case 'deuxieme':return ordinal(2);case 'troisieme':return ordinal(3);case 'quatrieme':return ordinal(4);case 'sixieme':return ordinal(6);
 case 'resultat':return rect(195,161,299,173,dark)+many(3,i=>ball21(109+82*i,139,.55,[gold,teal,red][i]))+line('M79 203H204M237 203H272',11,white)+tick31(262,303,1.2);
 case 'resultat.calcul':return dot(81,108,32,teal,5)+cross5(176,108,.55)+dot(275,108,32,teal,5)+line('M102 184H249M102 213H249',10)+dot(124,292,33,teal,5)+dot(226,292,33,teal,5)+A31(325,292,180,.73);
 case 'resultat.test':return txt26(175,204,1.49)+tick31(265,276,.86)+A31(339,192,119,.72);
 case 'slalom':return flag(111,110,.68)+flag(299,195,.68)+flag(114,285,.68)+line('M183 43Q-67 77 183 149Q451 217 175 263Q-80 305 190 359',11,blue)+A31(206,360,13,.54,blue);
 case 'endurance':return race(stopwatch(303,144,.92)+strip31(308,281,.77,lime));
 case 'echauffement':return full(163,50,.79)+circleArrow(260,193,.71,orange)+circleArrow(91,199,.7,orange);
 case 'yoga':return P('rest5',196,140,.82,false,'',0,309)+pipe('M89 303L266 342M298 303L128 342',pants,38,6)+G(138,230,78,275,108,288,'palm',76,.58)+G(252,230,311,275,284,288,'palm',-76,.58,true);
 case 'judo':return P('flat',198,122,.83)+path('M108 354L123 221L167 204L199 251L227 204L277 220L291 354Z',white,7)+line('M166 208L235 309M227 206L165 312',11)+rect(201,312,168,27,dark)+line('M200 319l-15 43M200 319l26 39',14);
 case 'supporters':return pair31(flag(195,152,.72)+rays(129,79,-137,1.01,gold)+rays(314,96,-40,1.05,red),'laugh','happy5',222);
 case 'vainqueur':return hold31(trophy()+stars31(316,82,.66),'happy5');
 case 'vainqueur.roue':return wheel11(trophy(295,163,.8)+spark21(344,80,.51));
 case 'athlete':return race(medal(313,173,.81)+line('M43 347H330',10,teal));
 case 'athlete.roue':return wheel11(medal(309,138,.78)+line('M21 68H94M23 104H61',10,teal));
 case 'footballeur':return wake(ball(300,309,.91)+goal(313,138,.72));
 case 'basketteur':return hold31(basket()+ball(263,255,.83,true));
 case 'basketteur.roue':return wheel11(basket(309,91,.72)+ball(246,202,.64,true));
 case 'skieur':return standing('walk',.77,-20,65)+ski(271,186,.86,12)+ski(329,205,.83,12)+ice12(108,58,.51);
 case 'grimpeur':return tr(standing('walk',.75,0,0),18,105,1,-14)+path('M211 354L284 194L278 120L354 44V354Z',gray,7)+line('M114 280L310 86',8,teal);
 case 'golfeur':return hold31(club(276,203,1)+dot(255,321,19,white,6)+flag(342,97,.5));
 case 'boxeur':return P('flat',198,142,.87)+many(2,i=>tr(oval(0,0,53,65,red,7)+rect(0,64,83,46,white,8)+dot(38,13,23,red,6),90+211*i,247,1,i?8:-8));
 case 'coach':return hold31(coach(293,223,.86)+A31(293,78,0,.75));
 case 'coach.roue':return wheel11(coach(303,172,.78));
 case 'patineur':return q31(boot(292,223,.77)+ice12(295,97,.75));
 case 'skateur':return drum(rect(189,329,257,24,teal,9)+dot(98,355,16,dark)+dot(286,355,16,dark));
 case 'surfeur':return q31(surf(283,174,.89)+water5(290,322,.74));
 case 'sechauffer':return drum(circleArrow(78,114,.65,teal)+circleArrow(327,114,.65,teal));
 case 'sechauffer.roue':return wheel11(circleArrow(284,199,.91)+up31(282,82,.61));
 case 'sechauffer.bras':return bothhands('soft')+up31(62,95,.68)+up31(339,95,.68);
 case 'lutter':return near26(A31(136,77,0,.59)+A31(261,77,180,.59),'flat','flat');
 case 'lutter.vent':return tr(standing('walk',.77,0,0),28,28,1,12)+wind(296,158,.85)+A31(280,277,180,1,blue);
 case 'affronter':return pair31(flag(207,282,.65)+A31(155,101,0,.57)+A31(258,101,180,.57),'flat','flat',201);
 case 'affronter.peur':return q31(ex26(304,174,.66)+heart5(321,291,.75)+A31(225,283,0,.58),'unsure');
 case 'esquiver':return tr(full(0,0,.78),232,55,1,20)+A31(315,111,180,.76)+line('M301 214Q284 326 222 308',9,teal);
 case 'esquiver.balle':return tr(full(0,0,.79),159,54,1,17)+ball(310,131,.84)+A31(217,130,180,.53);
 case 'botter':return standing('run',.82,-13,36)+ball(306,288,.78)+rays(251,272,-62,.8,orange)+A31(309,179,-35,.89);
 case 'botter.but':return standing('run',.77,-24,52)+goal(319,168,.78)+ball(266,271,.58)+A31(257,205,-54,.58);
 case 'palmer':return P('soft',119,169,.72,true,'right',0,269)+water5(152,281,1.09)+many(2,i=>tr(path('M-11 83L-38 -57Q0 -85 38 -57L11 83Z',teal,7)+oval(0,52,13,29,ice,5),245+71*i,165,.82,16));
 case 'surfer':return tr(standing('squat',.72,0,0),67,31,1,-4)+surf(202,308,.93,82)+water5(200,339,1.36);
 case 'surfer.web':return hold31(screen(291,197,.96)+globe26(291,193,.42)+circleArrow(333,305,.62));
 case 'bronzer':return q31(lamp26(295,103,1.1)+rays(230,190,135,1.24,orange)+bench31(303,328,.8),'rest5');
 case 'chronometrer':return hold31(stopwatch()+dn31(297,71,.53));
 case 'chronometrer.course':return race(stopwatch(317,132,.86)+flag(334,281,.62));
 case 'trepigner':return full(183,37,.8,{exp:'angry5'})+dn31(67,282)+dn31(295,289)+rays(175,362,89,.55,red);
 case 'pietiner':return grass(171,357,1.19)+standing('walk',.84,21,26)+dn31(311,228);
 case 'pietiner.place':return full(208,33,.84)+line('M116 367H305',10,teal)+up31(88,256)+dn31(314,286);
 case 'cultiver':return soil(many(3,i=>plant31(226+59*i,315-20*i,.37+.11*i))+up31(321,142));
 case 'cultiver.pot':return hold31(plant31(289,242,1)+lamp26(313,104,.75));
 case 'rempoter':return hold31(plant31(244,161,.57)+path('M245 234H375L354 328H264Z',wood31,7)+dn31(337,170));
 case 'desherber':return soil(grass(284,248,.94)+line('M284 248L257 278M284 248L301 277',7,wood31)+up31(293,124));
 case 'desherber.main':return soil(grass(244,238,.93)+reach(212,242,'hold',72,.77)+up31(307,182));
 case 'becher':return soil(spade()+dn31(241,173,.65));
 case 'irriguer':return soil(plant31(288,257,.77)+many(3,i=>drop(235+i*49,136,.53))+pipe('M216 101H362',blue,15,4));
 case 'irriguer.tuyau':return soil(pipe('M192 337Q238 285 234 218Q230 155 271 155',teal,21,5)+drop(300,185,.56)+grass(323,324,.82));
 case 'moissonner':return soil(many(3,i=>line('M'+(247+45*i)+' 317v-146',10,wood31)+many(3,j=>oval(247+i*45,155+j*31,19,29,gold,4)))+A31(269,260,180,1));
 case 'traire':return hold31(oval(293,132,87,52,'#faada2',6)+many(3,i=>rect(248+i*45,177,25,54,'#faada2',10,5))+drop(296,233,.55,white)+path('M232 271H360L344 346H247Z',gray,6)+oval(297,271,65,15,white,6));
 case 'greler':return q31(splash16(291,123,.93,gray)+many(6,i=>dot(240+(i%3)*55,208+Math.floor(i/3)*62,15,ice,5))+dn31(298,331,.52),'unsure');
 case 'raie.cheveux':return hair31(191,221,1.45,brown31,'cheveux')+line('M171 100L214 163',10,sand)+A31(288,77,150,.91);
 }
 }

 const tag36=(text,x=200,y=200,r=120,c=dark)=>'<text x="'+x+'" y="'+(y+r*.33)+'" text-anchor="middle" font-size="'+r+'" font-family="DejaVu Sans,Arial,sans-serif" font-weight="bold" fill="'+c+'">'+xml(text)+'</text>';
 const again36=(x=290,y=112,s=.87,c=teal)=>tr(line('M-63 3A64 64 0 1 0 -11 -63',18,c)+path('M-60 -61L-9 -94V-28Z',c,5),x,y,s);
 const curve36=(x=296,y=111,s=.79,c=teal)=>tr(line('M-72 12Q-16 -77 66 0',13,c)+path('M45 22L87 20L72 -23Z',c,6),x,y,s);
 const speak36=(v=talkdots(),e='open',x=294,y=114,s=1.03)=>side(e)+talk11(x,y,s,v);
 const paired36=(v=talkdots(),w=talkdots(),e='soft',f='soft')=>pair31(talk11(103,72,.72,v)+mirror5(talk11(103,72,.72,w)),e,f,222);
 const prompt36=(v,e='soft',x=274,y=202,s=1)=>side(e)+point11(209,290,50)+tr(v,x,y,s);
 const beside36=(v,e='soft',x=290,y=208,s=1)=>side(e)+tr(v,x,y,s);
 const aid36=(v,e='soft',x=288,y=206,s=1)=>side(e,'down')+reach(218,311,'flat',82,.98)+tr(v,x,y,s);
 const badge36=(v,c=white,x=277,y=287,s=.91)=>tr(dot(0,0,82,c,7)+v,x,y,s);
 const msg36=(v=talkdots(),x=290,y=99,s=.86,c=white)=>talk11(x,y,s,v,c);
 const doc36=(v='',x=296,y=234,s=.89)=>tr(rect(0,0,153,201,white,8)+lines26(0,-48,.75)+v,x,y,s);
 const alt36=(v='',e='soft',f='smile')=>pair31(duoHands()+v,e,f,183);
 const pc36=(v='',x=296,y=208,s=.88)=>screen26(v,x,y,s);
 const device36=(v='',x=287,y=200,s=.92)=>tr(rect(0,0,149,225,dark,16)+rect(0,-10,130,177,white,6)+dot(0,100,7,white)+v,x,y,s);
 const go36=(x=288,y=104,s=.7)=>A31(x,y,0,s,teal);
 const note36=(e,v='',x=289,y=196,s=.92)=>side(e)+badge36(v,white,x,y,s);
 const talkPair36=(v,e='open',f='soft')=>pair31(msg36(v,189,83,.89),e,f,215);
 const warn36=(v,e='unsure')=>side(e)+v+alert11(320,96,.83);
 const link36=(x,y,s=.9,c=teal)=>tr(line('M28 -26L28 21A36 36 0 1 1 -44 21V-40A25 25 0 1 1 6 -40V21Q-7 47 -20 21V-26',12,c),x,y,s,32);
 const pin36=(x,y,s=1)=>tr(line('M0 -10V63',10,dark)+path('M-41 -61H41V-41H28L33 -11L53 2V10H-53V2L-33 -11L-28 -41H-41Z',red,7),x,y,s,34);
 const clinic36=(v,exp='soft',x=282,y=224,s=1)=>side(exp)+cross5(84,291,.7,white)+tr(v,x,y,s);
 const job36=(v,e='soft',s=1)=>side(e)+reach(206,315,'flat',77,.8)+tr(v,287,206,s);
 const role36=(v,x=285,y=198,s=1)=>P('smile',121,158,.81,true,'right',0,365)+tr(v,x,y,s);
 const tap36=(v,e='soft')=>side(e)+v+point11(224,294,43);
 const zoom36=(v,x=283,y=196,s=.97)=>zoom16(x,y,s,v);
 const colored36=(x,y,c=red)=>dot(x,y,44,c,7)+line('M'+(x-19)+' '+(y-11)+'q5 -11 21 -12',6,white);
 const flag36=(x,y,s=1,c=teal)=>tr(line('M-41 -84V92',11)+path('M-41 -83L76 -42L-41 -3Z',c,6),x,y,s);
 const mitt36=(x,y,s=1,c=teal)=>tr(oval(0,0,66,58,c,8)+rect(-45,37,37,32,c,9,6),x,y,s);
 const bio36=(x,y,s=1)=>tr(many(8,i=>tr(line('M0 0V-77',8,teal)+dot(0,-78,11,lime,5),0,0,1,45*i))+dot(0,0,51,teal,7)+dot(13,-19,10,lime,3)+dot(-18,22,9,lime,4),x,y,s);
 const arrow36=(x=292,y=130,s=.68,c=red)=>A31(x,y,90,s,c);
 const marks36=(x,y,s=.74)=>tr(many(3,i=>tr(path('M-5 -16L14 -66L16 -3Z',gold,5),0,0,1,i*40-47)),x,y,s);
 const show38=(v,e='soft')=>side(e,'right')+bench31(285,313,1.06)+tr(v,284,227,.92);
 const twoObjects36=(v,w)=>tr(v,100,214,.87)+go36(202,217,.54)+tr(w,302,214,.87);
 const tab36=(v,x=293,y=223,s=.9)=>tr(rect(0,0,190,148,dark,13)+rect(0,0,162,120,white,6)+v,x,y,s);

 if(L==='n36'){
 const tv=(x,y,s=1)=>pc36(path('M-17 -30L30 0L-17 30Z',red,5),x,y,s);
 const tell=(a,b,e='soft')=>side(e)+msg36(a,287,98,.89)+arrow36(289,181,.42,teal)+msg36(b,287,273,.93);
 const intro=(v,t)=>role36(v+t);
 const letter=(a,s=190)=>rect(200,200,250,246,white,29,10)+tag36(a,200,190,s);
 const handUp=()=>G(133,260,203,329,231,221,'palm',9,.82,true);
 const tagName=(v,c=teal)=>rect(197,200,306,195,white,20)+rect(197,131,306,55,c,12)+v;
 const icon=(v)=>tab36(v,200,207,1.59);
 const again=(v)=>prompt36(v+again36(0,-110,.6),'open',290,227);
 const arrow=go36(295,144,.63);
 const info=(v)=>lines26(0,-28,.79)+v;
 switch(z){
 case 'bye':return side('smile')+wave5()+go36(297,60,.68);
 case 'bye.roue':return wheel11(G(137,237,209,275,211,168,'palm',9,.86,true)+lines11(212,96,.7)+go36(321,75));
 case 'bof':return P('flat',191,151,.94)+G(121,268,78,322,68,251,'flat',-97,.74)+G(270,268,329,322,348,251,'flat',91,.74,true)+up31(61,166,.43)+up31(337,166,.43);
 case 'oups':return side('hush','down')+tr(mug31(0,0,.77),273,212,1,108)+splash16(296,310,.87,blue)+alert11(317,85,.88);
 case 'zut':return side('angry5')+burst(296,114,1.03)+line('M258 207L298 242L273 267L334 307',14,red);
 case 'volontiers':return speak36(tick31(0,-8,.64),'smile')+heart5(274,260,1.15);
 case 'plutot':return tap36(ball21(285,93,.87,gray)+ball21(300,261,1.09,teal)+ring11(300,261,1.25,teal));
 case 'surtout':return prompt36(many(3,i=>star(0,104*i-106,i===1?1.16:.57,i===1?gold:gray))+ring11(0,0,1.1));
 case 'finalement':return side('soft')+many(3,i=>card11(288,84+107*i,.78,[gray,gray,teal][i],i))+tick31(351,303,.53);
 case 'exactement':return speak36(tick31(0,-6,.61),'smile')+target26(300,260,1.14)+noseArrow(299,256,135,.84,teal);
 case 'enfin':return side('happy5')+clock31(286,218,1.12)+checkMark(329,271,.78)+marks36(289,137,1.18);
 case 'voila':return aid36(crate31(0,0,1)+marks36(0,-76),'smile');
 case 'probablement':return speak36(ask31(0,-6,.59),'unsure')+progress(3,4,293,250,.78);
 case 'incomprehension':return paired36(lines26(0,-8,.9),ask31(0,-3,.7),'open','unsure');
 case 'incomprehension.ecrit':return side('unsure','down')+book31(289,264,.85)+ask31(290,111,.79);
 case 'malentendu':return paired36(ball21(0,-10,.67,red),rect(0,-7,61,61,blue),'unsure','unsure')+redCross(201,204,.5);
 case 'betise':return side('unsure')+arch21(293,223,.98,white)+line('M252 164q111 130 35 43T314 271',9,red)+pencil5(328,283,.63,26);
 case 'moquerie':return pair31(G(74,273,134,318,193,247,'point',70,.77)+lines11(177,121,.59,69)+drop(329,183,.41),'laugh','unsure',162);
 case 'empathie':return alt36(heart5(203,82,.95)+drop(307,204,.34),'soft','unsure');
 case 'conseil':return talkPair36(lamp26(0,-12,.55));
 case 'appel':return side('open')+phone5(217,189,.84,-15)+sound11(282,149,.88)+reach(211,266,'hold',25,.81);
 case 'appel.aide':return side('open')+wave5()+msg36(tag36('SOS',1,-7,58,red),287,64,.83);
 case 'appel.ecole':return side('open')+doc36(tick31(0,41,.58))+msg36(silhouette(1,-8,.42),277,75,.72);
 case 'proches':return pair31(sibling(200,239,.61,'child','neutral','smile',367,'short',blue)+heart5(207,87,.82),'smile','smile',166);
 case 'autant':return many(6,i=>ball21(i%3*98+100,i<3?91:303,.81,i<3?orange:teal))+tag36('=',200,195,119);
 case 'soudain':return burst(200,203,1.69)+many(8,i=>tr(line('M0 -132V-164',11,orange),200,203,1,i*45));
 case 'adresse':return roof(158,217,1.26)+pointer(298,139,1.25)+line('M66 344H316',9);
 case 'adresse.web':return screen(200,193,1.7)+globe26(182,177,.71)+pointer(264,142,.83);
 case 'numero':return phone5(199,202,2.08)+many(9,i=>dot(157+i%3*42,166+Math.floor(i/3)*39,13,teal,4))+tag36('123',199,115,40);
 case 'numero.porte':return roof(195,211,1.52,teal)+rect(192,181,96,48,white)+tag36('12',192,181,41);
 case 'code':return lock16(200,144,1.24)+rect(200,294,301,70,white)+many(4,i=>dot(112+i*58,294,13));
 case 'sos':return tag36('SOS',200,211,135,red)+marks36(200,139,1.18)+line('M89 289H311',10,dark);
 case 'connu':return silhouette(200,196,1.54,teal)+tick31(295,284,1.34);
 case 'neutre':return dot(200,200,138,white,11)+dot(151,175,14)+dot(249,175,14)+line('M143 253H257',14);
 case 'positif':return dot(200,200,131,white,10)+cross5(200,200,1.9,teal);
 case 'negatif':return dot(200,200,131,white,10)+rect(200,200,182,49,red,7,8);
 case 'incomplet':return many(4,i=>rect(126+147*(i%2),125+150*Math.floor(i/2),136,139,i===3?white:teal,7,i===3?3:8))+ask31(274,279,.66);
 case 'serie':return many(5,i=>i%2?rect(60+i*70,211,62,62,blue):ball21(60+i*70,211,.57,orange))+go36(262,110,.91);
 case 'serie.tv':return tv(131,124,1)+tv(199,196,1.09)+tv(270,260,1.16);
 case 'braille':return many(6,i=>dot(146+i%2*110,92+Math.floor(i/2)*109,37,[0,1,3,4].includes(i)?dark:white,7));
 case 'arobase':return letter('@',187);
 case 'hashtag':return letter('#');
 case 'asterisque':return rect(200,200,250,246,white,29,10)+many(3,i=>tr(line('M0 -81V81',23,dark),200,200,1,60*i));
 case 'virgule':return rect(202,202,250,250,white,31)+path('M235 201Q238 257 158 286L151 256Q184 242 184 217A51 51 0 1 1 235 201Z',dark,6);
 case 'guillemets':return tag36('«',84,195,134,teal)+tag36('»',316,195,134,teal)+line('M155 202H243',10);
 case 'parenthese':return tag36('(  )',200,186,144,teal)+dot(200,190,22);
 case 'pourcentage':return letter('%',176);
 case 'ponctuation':return tag36('! ? .',199,184,118)+line('M61 287H339',13,teal);
 case 'logo':return rect(200,205,302,192,white,18)+star(139,201,1.22,teal)+lines26(263,207,.85)+dn31(140,64,.58);
 case 'pseudo':return tagName(silhouette(107,225,.55)+tag36('@…',251,225,72));
 case 'profil':return tagName(silhouette(119,225,.59,orange)+lines26(260,226,1));
 case 'profil.visage':return path('M98 349L115 254C-52 48 300 -44 278 148L321 206L274 219L272 267Q273 295 220 286L221 348Z',ice,9)+dot(237,147,11)+line('M251 248H272',8)+oval(148,171,17,28,white,6);
 case 'identifiant':return tagName(silhouette(105,215,.47)+rect(247,214,164,55,ice,7)+line('M184 193V233',6),orange)+lock16(299,317,.56);
 case 'bug':return icon(burst(0,0,.9));
 case 'soustitrage':return icon(path('M-16 -46L23 -23L-16 -1Z',teal,5)+rect(0,29,140,38,dark,4)+line('M-49 29H-19M-4 29H43',7,white))+A31(194,352,-90,.63);
 case 'tutoriel':return icon(path('M-20 -34L35 0L-20 34Z',red,6))+tag36('1  2  3',201,71,54,teal);
 case 'technologie':return screen(174,182,1.33)+globe26(169,167,.51)+phone5(310,248,1.36);
 case 'materiel':return screen(158,149,1.12)+rect(181,299,239,76,ice)+many(10,i=>rect(92+i%5*43,283+Math.floor(i/5)*32,34,25,white,3,4))+phone5(308,159,1.12);
 case 'materiel.classe':return book31(173,227,1.32)+pencil5(300,155,1,-29)+pencil5(338,203,.91,12);
 case 'emoji':return phone5(196,203,2.1)+face26(196,186,.92);
 case 'syllabe':return tag36('ma',95,191,68)+tag36('man',282,191,66)+line('M43 244H147M201 244H355',9,teal)+line('M171 137V247',6,red);
 case 'majuscule':return tag36('A',112,189,177,teal)+tag36('a',297,216,102)+line('M46 266H177',9,teal);
 case 'blog':return icon(lines26(29,0,.82)+rect(-43,-3,51,76,gold))+pencil5(308,250,.97,32);
 case 'selfie':return side('smile')+G(102,271,222,342,297,198,'hold',31,.81)+phone5(305,143,.91,9)+dot(294,106,11)+marks36(301,68,.55);
 case 'journaliste':return side('open')+pipe('M221 202L293 308',gray,28,6)+dot(217,198,28,dark,6)+reach(275,287,'hold',46)+msg36(lines26(0,-10,.72),302,90,.77);
 case 'ecrivain':return job36(book31(0,25,.88)+pencil5(28,-37,.94,25));
 case 'mediateur':return P('open',199,134,.71)+sibling(66,238,.57,'adult','neutral','unsure',369,'short',orange)+person2(338,241,.55,'unsure',369)+tr(duoHands(),26,26,.86);
 case 'informaticien':return job36(screen(0,0,.98)+tr(key21(0,0,.55,135),19,-10));
 case 'graphiste':return job36(screen(0,-13,1)+rect(-29,-21,47,41,teal)+dot(18,-14,29,gold,5)+pencil5(56,27,.65,29));
 case 'programmeur':return role36(screen(0,1,.99)+tag36('</>',2,-6,48,teal));
 case 'benevole':return role36(heart5(0,-22,1.15)+tr(duoHands(),-174,-165,.88));
 case 'temoin':return role36(eye16(-6,-55,1)+alert11(0,68,.73));
 case 'dessinateur':return job36(rect(0,0,151,167,white)+roof(-16,4,.46)+pencil5(48,-28,.78,28));
 case 'reexpliquer':return speak36(lines26(0,-12,.68))+again36(293,267,.81);
 case 'reformuler':return tell(lines26(0,-8,.68),tiles21(0,-9,.8),'open');
 case 'preciser':return speak36(tiles21(0,-8,.72))+zoom36(rect(0,0,52,46,teal),279,261,.85);
 case 'redemander':return speak36(ask31(0,-9,.61))+again36(288,258,.9);
 case 'redemander.caa':return tap36(grid31(284,230,.93)+again36(282,88,.64));
 case 'insister':return paired36(alert11(0,-10,.59),talkdots(),'open','flat')+again36(195,253,.63,red);
 case 'negocier':return paired36(coin16(0,-8,.68),many(2,i=>coin16(-24+i*48,-8,.46)),'open','open')+go36(207,278,.63)+A31(207,322,180,.6);
 case 'convaincre':return paired36(lines26(0,-9,.74),tick31(0,-4,.64),'open','smile')+go36(197,84,.39);
 case 'rassurer':return alt36(msg36(heart5(0,-8,.75),173,61,.76),'open','unsure');
 case 'empecher':return pair31(G(57,271,112,315,203,213,'palm',15,.9)+stop16(202,92,.58),'flat','hush');
 case 'sexcuser':return talkPair36(heart5(0,-8,.67),'unsure','flat')+G(42,273,72,336,119,286,'flat',33,.63);
 case 'tchatter':return tap36(pc36(msg36(talkdots(),-25,-18,.48)+msg36(talkdots(),32,13,.45,teal)));
 case 'tchatter.mobile':return aid36(device36(msg36(talkdots(),0,-45,.65)+msg36(talkdots(),0,26,.58,ice),0,-11,.92));
 case 'publier':return tap36(tab36(star(0,0,.67),292,263,.9)+up31(295,156,.58)+globe26(293,71,.45));
 case 'commenter':return tap36(tab36(star(0,0,.55))+msg36(lines26(0,-8,.64),290,83,.88));
 case 'joindre':return tap36(doc36(link36(2,43,.6))+link36(295,88,.72));
 case 'joindre.tel':return hold31(phone5(259,218,1)+silhouette(310,81,.5)+go36(318,185,.45),'open');
 case 'sauvegarder':return tap36(folder26(284,279,.85)+arrow36(291,163,.63,teal)+txt11(289,70,.52));
 case 'modifier':return tap36(doc36(lines26(0,27,.72))+pencil5(331,153,.83,26));
 case 'modifier.caa':return tap36(grid31()+pencil5(333,91,.72,28));
 case 'epingler':return tap36(msg36(lines26(0,-12,.75),286,183,1)+pin36(325,119,.76));
 case 'relire':return side('soft','down')+book31(288,250,.9)+again36(282,102,.71);
 case 'relire.ecran':return tap36(pc21(297,244,.93)+again36(286,95,.74));
 case 'reactualiser':return tap36(pc36(again36(0,-4,.45)));
 case 'ameliorer':return role36(slope26(1,0,1.01)+spark21(55,-104,.59));
 case 'voter':return tap36(rect(296,281,170,132,ice)+rect(296,226,123,13,dark)+txt11(301,157,.62)+arrow36(239,154,.48));
 case 'voter.main':return side('soft')+handUp()+tick31(281,93,.77)+people26(314,296,.63);
 }
 }

 if(L==='n37'){
 const hurt=(x,y,s=.5)=>burst(x,y,s);
 const face=(e='unsure',r=0)=>P(e,189,150,.94,false,'',r,371);
 const press=(x,y,r=21)=>G(115,280,65,331,x,y,'flat',r,.89);
 const palm=(x=298,y=207,k='palm',s=1.2)=>G(91,263,182,338,x,y,k,20,s,true);
 const palmUp=(v='',e='unsure')=>side(e,'right')+palm()+v;
 const temp=(x=292,y=175,c=red)=>many(5,i=>dot(x+(i%3-1)*22,y+Math.floor(i/3)*25,6+i%2*3,c,3));
 const pl=(x,y,s=1)=>tr(rect(0,0,155,51,sand,24,7)+rect(0,0,51,50,white,4,5)+many(4,i=>dot(i<2?-51:51,i%2?9:-9,4,wood31)),x,y,s,-28);
 const ecg=(x=200,y=191,s=1,c=red)=>tr(line('M-93 4H-56L-28 -20L-9 47L17 -66L37 17L59 -7H95',11,c),x,y,s);
 const skin=(x=294,y=202,s=.91,color=sk)=>tr(dot(0,0,78,color,7)+splash16(0,0,.68,'#f48072')+temp(-2,-10,red),x,y,s);
 const inhale=(x,y,s=1)=>tr(line('M0 -71V-5L-36 18M0 -5L36 18',13,ice)+path('M-13 -30Q-61 -61 -80 32Q-92 90 -17 53Z M13 -30Q61 -61 80 32Q92 90 17 53Z',pink,7)+line('M0 0L-35 32M0 0L35 32',7),x,y,s);
 const babe=(x,y,s=1,sleep=false)=>tr(oval(0,12,69,97,ice,7)+dot(0,-27,52,sk,6)+(sleep?line('M-28 -29q9 7 18 0M10 -29q9 7 18 0',4):dot(-16,-29,5)+dot(16,-29,5))+line('M-10 -11Q0 0 10 -11',4)+path('M-69 12L50 76Q-18 164 -69 12Z',blue,7)+line('M0 49L62 8',6),x,y,s,-21);
 const kneecap=(x,y,s=1)=>tr(pipe('M-91 -106L17 1L51 124',pale5,55,8)+dot(17,1,42,white,7)+line('M-9 12Q11 -9 37 -9',8,blue)+ring11(18,1,1.13),x,y,s);
 const brain=(x,y,s=1)=>tr(path('M-60 24Q-105 -6 -67 -40Q-69 -78 -33 -75Q-15 -101 16 -79Q61 -90 64 -44Q108 -20 73 18Q73 64 23 53L29 82H4L-12 35Q-45 59 -60 24Z',pink,7)+line('M-66 -39Q-12 -34 -26 -66M-55 9Q-10 -35 -8 12M20 -62Q1 -17 53 -28M29 36Q24 -2 65 2',6),x,y,s);
 const rx=(x,y,s=1)=>tr(rect(0,0,144,196,white,10)+cross5(-32,-59,.47)+lines26(0,21,.93),x,y,s);
 const cream=(x,y,s=1)=>tr(rect(0,7,122,103,ice,15)+rect(0,-40,129,38,teal)+drop(0,15,.65),x,y,s);
 const symptoms=(v,e='unsure')=>side(e)+v;
 const pulse=(v)=>face()+v+ecg(236,307,.86);
 const rayTip=(x,y,s=1)=>tr(many(5,i=>tr(line('M0 -33V-56',9,red),0,0,1,-64+i*32)),x,y,s);
 const cast=(x=236,y=285,s=1)=>tr(rect(0,0,127,61,white,15)+many(4,i=>tr(line('M-16 -28L10 28',4,steel),i*23-31,0)),x,y,s,-28);
 const needle=(x,y,s=.77)=>tr(many(3,i=>tr(path('M-4 -60H15L0 -6H-16Z',red,4),0,0,.9,i*48-45)),x,y,s);
 const scan=(x,y,s=1)=>tr(rect(0,0,149,178,dark,7)+line('M0 -71V65',11,ice)+many(4,i=>tr(line('M-57 -17Q0 4 57 -17',9,white),0,i*30-36)),x,y,s);
 const phys=(x=270,y=239)=>G(91,259,173,342,x,y,'hold',52,.86,true);
 const source=(x,y)=>tr(many(5,i=>tr(oval(0,-25,14,27,white,5),0,0,1,i*72))+dot(0,0,21,gold,6),x,y,1.07);
 switch(z){
 case 'aie':return face('unsure',-11)+hurt(298,269,.85)+press(260,273,66);
 case 'aie.main':return palmUp(hurt(333,124,.64),'unsure');
 case 'bobo':return side('unsure','down')+palm(295,221,'hold',.89)+pl(250,265,.71)+rayTip(224,221,.57);
 case 'bobo.tete':return face()+pl(183,125,.63)+rayTip(186,99,.87);
 case 'genant':return face('dislike')+line('M121 255Q206 291 260 255',16,red)+press(144,252,23)+marks36(301,240,.77);
 case 'genant.bruit':return side('dislike')+vol31(299,182,.93)+hurt(291,279,.46);
 case 'enfle':return side('unsure')+palm(292,244,'hold',1.44)+splash16(287,210,.57,pink)+A31(218,190,180,.35)+A31(354,190,0,.34)+up31(288,121,.52);
 case 'pale':return face('weary5')+oval(149,185,19,11,white,2)+oval(225,185,19,11,white,2)+drop(282,147,.48)+A31(333,182,180,.57,blue);
 case 'engourdi':return palmUp(ring11(274,223,.92,blue)+line('M237 260L311 186',10,blue));
 case 'moite':return palmUp(drop(254,170,.56)+drop(353,222,.62)+drop(292,244,.43),'flat');
 case 'flou':return side('unsure')+many(3,i=>'<g opacity="0.45">'+tree26(271+16*i,196,.91)+'</g>');
 case 'panique':return face('yawn')+G(132,278,61,340,96,197,'palm',6,.86)+G(249,280,316,329,278,201,'palm',-13,.89,true)+alert11(318,86,.71)+drop(94,128,.54);
 case 'phobie':return side('unsure')+G(117,278,196,323,212,240,'palm',16,.89)+dot(300,153,39,dark)+many(8,i=>tr(line('M0 -27L10 -52L32 -62',6),300,153,.95,i*45))+drop(87,175,.52);
 case 'hoquet':return side('hush')+press(151,290,63)+hurt(160,235,.51)+up31(251,181,.66)+up31(316,124,.58);
 case 'picotement':return palmUp(needle(276,136,1.1)+needle(322,195,.66));
 case 'picotement.yeux':return face()+needle(154,149,.6)+needle(228,149,.6)+drop(246,187,.42);
 case 'fourmillement':return palmUp(many(9,i=>tr(line('M-7 8L6 -7',7,red),235+32*(i%3),173+33*Math.floor(i/3))));
 case 'irritation':return side('unsure','down')+palm(313,193,'hold',.81)+splash16(252,267,.47,pink)+temp(258,250);
 case 'courbature':return face('unsure',9)+hurt(95,275,.55)+hurt(283,268,.55)+press(230,277,55);
 case 'torticolis':return face('unsure',24)+hurt(257,224,.58)+G(269,282,332,343,290,231,'flat',-20,.83,true);
 case 'migraine':return face('unsure',-14)+press(98,141,-8)+hurt(271,93,.76)+line('M324 115L350 90M315 74L322 42',7,red);
 case 'pouls':return side('flat','down')+phys(300,256)+G(158,258,207,331,220,268,'point',47,.8)+ecg(290,121,.93);
 case 'pression':return side('flat')+phys(325,256)+dn31(262,212,.66)+up31(262,354,.59);
 case 'pression.social':return P('unsure',197,186,.75)+silhouette(69,204,.6,gray)+silhouette(330,204,.6,gray)+A31(96,101,19,.59)+A31(304,101,161,.59);
 case 'soin':return hold31(pl(290,220,.91)+cross5(280,88,.85));
 case 'soin.peau':return side('soft')+cream(299,258,.97)+press(95,207)+oval(97,176,22,11,white,3);
 case 'toutpetit':return full(205,51,.88,{exp:'smile'})+ball5(93,315,.78)+many(3,i=>box31(278+i*28,312-(i%2)*49,.35));
 case 'clavicule':return path('M153 49V131L56 166L36 325H364L344 166L247 131V49Z',pale,9)+path('M72 178Q123 156 188 203L182 228Q121 185 75 206Z M328 178Q277 156 212 203L218 228Q279 185 325 206Z',sand,7)+arrow36(110,112,.58);
 case 'iris':return eye16(200,208,1.94)+noseArrow(244,165,128,.9);
 case 'vertebres':return many(6,i=>tr(rect(0,0,102,45,pale5,14)+line('M-49 0H-76M49 0H76',19,wood31),185+21*Math.sin(i*1.25),66+i*53,1,8*Math.cos(i*1.25)))+A31(322,201,180,.64);
 case 'articulation':return kneecap(174,181,1.12);
 case 'cellule':return oval(196,200,151,127,ice,9)+oval(181,193,62,54,pink,8)+dot(166,187,20,red,7)+many(6,i=>tr(oval(0,-93,22,10,teal,4),195,201,1,i*60));
 case 'anticorps':return bio36(206,200,1)+many(4,i=>tr(line('M-32 -104L0 -137L32 -104M0 -137V-174',15,blue),206,200,.97,i*90+27));
 case 'maternite':return tower21(132,202,1.29)+cross5(134,111,.8)+babe(275,235,1.17);
 case 'echographie':return screen(150,174,1.26,dark)+path('M146 110L81 187Q150 219 219 187Z',gray,5)+oval(136,172,29,18,white,5)+line('M52 230Q103 388 274 318L308 262',9)+tr(rect(0,0,42,140,ice,10)+rect(0,-65,85,40,white,9),302,187,1,-20);
 case 'diabete':return rect(159,161,187,199,teal,32)+rect(159,136,140,98,white)+drop(159,139,.73,red)+dot(158,220,17,white,8)+rect(158,312,37,104,white)+drop(258,289,1.17,red);
 case 'electrocardiogramme':return screen(197,204,1.8)+ecg(197,202,1.19)+heart5(207,64,.73);
 case 'chirurgie':return cross5(144,147,1.56)+tr(rect(0,0,43,186,gray,12)+path('M-21 -86Q-54 -153 13 -229V-90Z',pale,6),238,264,1,36)+marks36(322,98,.64);
 case 'inflammation':return skin(200,210,1.52,'#f4b183')+marks36(205,83,.78);
 case 'morve':return face('flat')+drop(201,199,.5,lime)+G(248,266,310,320,240,234,'hold',-15,.82,true)+tr(rect(0,0,93,80,white,7)+line('M-31 -22L30 20',4,ice),238,237,.8,19);
 case 'otite':return face()+hurt(287,159,.57)+G(246,272,318,320,293,190,'flat',-6,.81,true);
 case 'bronchite':return face('cough')+inhale(190,295,.87)+hurt(191,285,.45)+echo26(280,194,0,.61,red);
 case 'conjonctivite':return face()+ring11(226,153,.4)+drop(239,190,.49)+A31(323,152,180,.62);
 case 'eczema':return side('unsure')+palm(295,255,'hold',.74)+skin(287,131,.85)+temp(237,281);
 case 'varicelle':return face('unsure')+many(10,i=>dot(...[[133,137],[216,118],[240,178],[130,179],[129,208],[216,215],[200,278],[241,309],[158,304],[132,344]][i],8,red,3));
 case 'appendicite':return P('unsure',197,106,.74,false,'',0,375)+hurt(147,314,.6)+noseArrow(159,309,143,.74);
 case 'tachycardie':return face('weary5')+heart5(224,291,1.13)+ecg(230,298,.98,white)+marks36(303,261,.77);
 case 'kinesitherapie':return side('soft')+palm(261,160,'hold',.99)+pipe('M212 144L332 124',steel,13,5)+tr(rect(-55,0,28,73,blue)+rect(55,0,28,73,blue),272,134,1,-9)+up31(345,253,.59);
 case 'reeducation':return full(178,10,.96,{1:G(39,160,65,219,136,196,'hold',35,.6)})+pipe('M63 360V214H340V358',wood31,16,7)+go36(290,308);
 case 'reeducation.main':return side('soft')+palm(266,231,'hold',.92)+ball21(286,184,.79,teal)+A31(231,132,41,.4)+A31(341,132,133,.4);
 case 'poing':return side('flat')+palm(280,200,'hold',1.66)+rayTip(274,126,.77);
 case 'specialiste':return clinic36(cross5(0,0,1.15)+star(50,-57,.76));
 case 'ergotherapeute':return clinic36(board11(0,-31,.89)+foot31(5,67,.71));
 case 'dermatologue':return clinic36(skin(0,-6,.88)+zoom16(16,29,.72,temp(0,-10)), 'soft',283,188);
 case 'ophtalmologue':return clinic36(eye16(0,0,1.09)+cross5(39,-72,.52));
 case 'opticien':return role36(oval(-43,0,38,33,ice,8)+oval(43,0,38,33,ice,8)+line('M-5 0H5M-82 -10L-70 -64M81 -10L66 -64',9));
 case 'neurologue':return clinic36(brain(5,-4,.95));
 case 'nutritionniste':return clinic36(dot(0,0,83,white,8)+fruit(-25,6,.67)+plant31(32,-9,.42));
 case 'podologue':return clinic36(path('M-17 -60Q-65 -16 -30 6Q-14 35 -27 61Q1 107 23 63L26 20Q84 -88 -17 -60',sk,8)+many(5,i=>dot(-37+i*21,-66+4*i,13-i,sk,4))+'','soft');
 case 'radiologue':return clinic36(scan(1,-16));
 case 'allergologue':return clinic36(source(-15,-32)+many(4,i=>dot(i*25-43,41+i%2*22,11,gold,5)));
 case 'psychiatre':return clinic36(brain(1,-23,.68)+msg36(talkdots(),7,65,.69));
 case 'sagefemme':return clinic36(babe(7,-24,.88));
 case 'picoter':return side('unsure')+palm(296,172,'hold',.9)+needle(238,251,1)+needle(265,222,.64);
 case 'consulter':return pair31(cross5(309,294,.7,white)+msg36(hurt(0,-3,.46),167,79,.76),'unsure','soft',219);
 case 'consulter.document':return side('flat','down')+doc36(lines26(0,27,.65))+zoom16(254,244,.64);
 case 'prescrire':return clinic36(rx(0,0,.97)+pencil5(32,0,.76,25)+pill26(18,103,.68,-23));
 case 'diagnostiquer':return clinic36(zoom16(0,-35,.86,bio36(0,0,.5))+tick31(0,75,.71));
 case 'platrer':return side('soft')+phys(302,253)+cast(236,289,.98)+arrow36(262,183,.61);
 case 'reeduquer':return clinic36(kneecap(0,0,.74)+again36(17,-99,.58));
 case 'tolerer':return side('flat')+vol31(285,143,.68)+tick31(289,266,.8);
 case 'tolerer.texture':return tap36(rect(296,227,147,141,sand)+many(16,i=>dot(249+(i%4)*32,184+Math.floor(i/4)*29,10,orange,4))+tick31(287,96,.72),'flat');
 case 'hydrater':return face('soft')+cream(294,311,.86)+press(111,218)+drop(133,189,.46,white);
 case 'hydrater.eau':return side('smile')+reach(227,251,'hold',32,.75)+glass12(249,182,.86)+drop(337,220,.79);
 case 'assourdir':return side('dislike')+press(69,188,-10)+vol31(294,132,1.08)+hurt(256,241,.72);
 case 'enrouler':return side('flat')+phys(300,246)+cast(248,279,.69)+again36(294,148,.71);
 case 'enrouler.cable':return side('soft')+many(3,i=>oval(279+i*11,248,55,72,none,9,dark))+line('M244 302L209 334H311',9)+again36(293,100,.63)+reach(215,279,'hold',42,.72);
 case 'tapoter':return side('soft')+palm(278,197,'flat',89/84)+bench31(282,225,1.05)+dn31(293,122,.56)+lines11(345,200,.54,69);
 case 'stimuler':return role36(lamp26(-3,-15,.65)+sound11(17,65,.53)+star(-42,66,.54));
 case 'endormir':return side('soft','down')+reach(240,306,'flat',86,.91)+babe(254,247,.87,true)+curve36(285,98,.85,blue);
 }
 }

 if(L==='n38'){
 const cream='#ffecb6',crust='#df933f',cocoa='#85412f';
 const bowl=(x=295,y=279,s=.92,c=teal)=>tr(path('M-97 -29H97Q75 70 0 70Q-75 70 -97 -29Z',c,7)+oval(0,-29,97,19,white,6),x,y,s);
 const pan=(x=291,y=299,s=.92,c=dark)=>tr(line('M-65 0L-137 -16',22,c)+path('M-89 -29H93L62 24H-59Z',c,8)+oval(0,-24,92,19,gold,6),x,y,s);
 const crumbs=(x=299,y=237,s=1,c=crust)=>tr(many(12,i=>dot((i*53)%107-53,i*23%87-41,6+i%6,c,2)),x,y,s);
 const wheat=(x,y,s=1,r=0)=>tr(line('M0 101V-82',10,wood31)+many(4,i=>tr(oval(-25,0,26,16,gold,5)+oval(25,-9,26,16,gold,5),0,i*35-78)),x,y,s,r);
 const cake=(x,y,s=.83,c=cream)=>tr(dish(0,52,1)+rect(0,0,156,107,c,19)+line('M-74 10H75',10,cocoa)+oval(0,-44,77,23,white,6),x,y,s);
 const candy=(x,y,s=1,c=red,r=0)=>tr(path('M-43 -16L-98 -49V49L-43 16M43 16L98 49V-49L43 -16',c,7)+dot(0,0,54,c,7)+line('M-19 -47Q7 -15 -23 45M17 -46Q45 -11 15 45',10,white),x,y,s,r);
 const mortar=(x=293,y=253,s=1)=>tr(bowl(0,17,.92,gray)+pipe('M-17 -13L44 -117',wood31,32,6),x,y,s);
 const scoop=(fraction=1,c=cream)=>hold31(tr(spoon12(0,0,1.21,53),259,217)+oval(306,178,38,26,white,6)+oval(306,184+(1-fraction)*10,32,18*fraction,c,3)+arrow36(304,89,.63));
 const bread=(x,y,s=1,r=0)=>tr(path('M-50 70V-17Q-80 -20 -72 -48Q-59 -85 7 -79Q94 -76 72 -24L51 -17V70Z',cream,12,crust)+dot(-24,-29,6,crust)+dot(11,4,6,crust)+dot(-13,30,7,crust),x,y,s,r);
 const jar=(x=296,y=211,s=.9,c=cream)=>tr(rect(0,0,126,172,pale,30)+rect(0,27,104,98,c,15,4)+rect(0,-89,123,36,teal),x,y,s);
 const eat=(v,c=cream)=>side('soft','down')+bowl()+oval(295,255,87,19,c,6)+v;
 const sp=(v='',e='soft')=>side(e,'down')+reach(220,244,'hold',54,.8)+spoon12(259,179,.94,37)+v;
 const sauce=(v,c=red)=>hold31(v+tr(glass12(0,0,.63,0,c),254,119,1,118)+drop(315,175,.48,c));
 const butter=(x,y,s,c=gold)=>tr(path('M-80 -15L-46 -47H63L87 -10L59 45H-68Z',c,7)+line('M-68 -10L68 -10',6,wood31),x,y,s);
 const scrub=(x=293,y=208,r=0)=>tr(rect(0,0,108,72,gold,14)+rect(0,25,108,25,teal)+dot(-24,-9,8,wood31,3)+dot(10,-16,6,wood31,3),x,y,.89,r);
 const drops=(x=298,y=186,c=blue)=>many(3,i=>drop(x+37*(i-1),y+i%2*39,.42,c));
 const cloth=(x=270,y=228,s=.88)=>tr(path('M-77 -62Q-10 -86 60 -52L86 58Q0 29 -71 66Z',ice,8)+line('M-48 -1L-53 38M17 -50L44 16',8,teal),x,y,s);
 const tray=(v)=>hold31(rect(293,312,166,42,sand,8)+v);
 const meal=(v)=>side('soft','down')+dish(292,294,.92)+v;
 const flakes=(c=gold)=>many(7,i=>dot(288+((i*37)%55)-24,172+i*10,5+i%3,c,3));
 const zip=(v,c=ice)=>side('soft','down')+arch21(294,209,1.11,c)+v+reach(235,224,'hold',40,.83);
 const slab=(x,y,c=red)=>tr(oval(0,0,77,36,brown31,8)+oval(0,0,60,25,c,4)+oval(14,0,19,10,cream,3),x,y,1,-7);
 switch(z){
 case 'pincee':return eat(reach(259,139,'hold',72,.92)+flakes(white),ice);
 case 'cuilleree':return scoop(1,gold);
 case 'cuilleree.soupe':return sp(oval(293,139,28,22,orange,5)+bowl(291,310,.88)+oval(291,284,78,17,orange,4)+drop(305,197,.44,orange));
 case 'demicuilleree':return scoop(.48,gold)+line('M262 178H349',5,red);
 case 'texture':return eat(zoom16(277,130,.85,crumbs(2,0,.81))+crumbs(292,255,.48,cocoa));
 case 'texture.tissu':return tap36(rect(286,195,160,176,teal)+many(5,i=>tr(line('M-69 0Q-34 -18 0 0T70 0',7,white),285,127+33*i)));
 case 'gras':return meal(slab(291,260,orange)+drops(295,133,gold));
 case 'pateux':return sp(bowl()+path('M269 136Q307 95 317 162L333 252Q299 285 261 243Q295 216 269 136',sand,7),'chew');
 case 'onctueux':return eat(path('M238 253Q217 228 275 217Q217 190 293 178Q321 158 297 133Q381 168 321 202Q373 219 339 254Z',cream,7)+line('M275 218Q303 230 327 213M288 179Q300 194 331 180',6,crust));
 case 'granuleux':return sp(dot(286,133,47,sand,5)+crumbs(286,132,.74,cocoa)+crumbs(303,217,.59,crust));
 case 'gluant':return sp(bowl()+many(3,i=>tr(line('M0 0Q-15 43 0 117',12,teal),268+22*i,145))+oval(291,130,39,19,teal,6)+oval(293,258,75,14,teal,5));
 case 'gluant.main':return side('unsure')+palm38()+splash16(287,202,.55,teal)+drop(300,259,.51,teal)+drop(267,289,.46,teal);
 case 'rassis':return aid36(bread(0,0,1)+line('M-31 -71L0 -23L-17 1L28 66',6,brown31)+crumbs(49,85,.52),'dislike');
 case 'fondant':return aid36(butter(-4,-10,.87,cocoa)+splash16(10,48,.91,cocoa)+drop(32,8,.53,brown31)+dn31(0,-108,.53));
 case 'fondant.dessert':return show38(cake(0,1,.88,cocoa)+splash16(-14,-33,.53,brown31)+drop(0,10,.61,cocoa),'tasty');
 case 'saignant':return meal(slab(289,270)+noseArrow(307,231,119,1)+drop(335,159,.38,red));
 case 'gourmandise':return role36(candy(0,-12,.89,red,-29)+spark21(-64,-73,.49)+heart5(16,79,.68));
 case 'tentant':return side('tasty')+cake(287,248,.84)+heart5(291,107,.84);
 case 'provision':return aid36(crate31(0,17,1.01)+bottle26(-45,-62,.54)+bread(20,-51,.61)+fruit(54,-42,.44));
 case 'peremption':return side('flat','down')+calendar31(279,110,.87,red)+redCross(286,131,.57)+jar(275,285,.53)+arrow36(347,218,.46);
 case 'salete':return side('dislike')+top5(290,204,.81,ice)+splash16(303,226,.46,cocoa);
 case 'salete.sol':return full(130,38,.87,{exp:'unsure'})+line('M46 364H359',8,wood31)+splash16(270,336,.89,wood31)+dn31(273,222,.83);
 case 'corvee':return side('weary5')+pipe('M214 45L319 281',wood31,16,6)+rect(313,309,126,60,teal)+reach(282,201,'hold',33,.88)+drop(98,173,.54);
 case 'jetable':return side('flat')+glass12(280,85,.6,-18,white)+arrow36(292,180,.61)+path('M218 241H360L344 344H236Z',gray,7)+line('M209 239H368',12);
 case 'toxique':return bottle26(174,213,1.67,teal)+ex26(277,238,1.08);
 case 'arete':return tr(path('M-153 -53L-93 0L-153 53Z M75 -57L151 0L75 57Z',ice,8)+dot(101,-10,9)+line('M-95 0H78',11)+many(5,i=>tr(line('M-21 -56L0 0L-21 56',8),i*33-64,0)),201,207)+dn31(204,81,.74);
 case 'ustensile':return spoon12(81,211,1.66)+tr(pipe('M0 -20V119',wood31,25,7)+rect(0,-61,91,131,teal,17)+many(3,i=>line('M'+(i*25-25)+' -104v79',9,white)),203,211)+tr(pipe('M0 0V112',teal,24,7)+oval(0,-58,36,74,none,9)+oval(0,-58,16,74,none,6),310,211);
 case 'epaississant':return glass12(163,239,1.31)+tr(rect(0,0,112,133,ice,11)+drop(0,0,.85,teal),254,102,.84,44)+many(10,i=>dot(175+31*(i%2)+i*2,138+9*i,5+i%2,white,3))+dn31(294,252,.93);
 case 'mouliner':return hold31(bowl(289,291,.92)+rect(291,185,142,86,steel,19)+line('M293 139V97H347V71',13)+many(5,i=>line('M'+(244+i*23)+' 228v35',10,orange))+curve36(254,71,.5));
 case 'mouliner.peche':return side('soft')+pipe('M226 305L341 61',wood31,14,6)+line('M341 61L354 299',5,steel)+disk26(275,232,.61)+again36(275,232,.83)+reach(240,278,'hold',23,.83)+ripple21(324,326,.78);
 case 'emincer':return tray(many(4,i=>oval(238+i*31,263-i*3,19,36,'#dab4df',5))+tr(path('M0 0H110V46H0Z',gray,6)+rect(-25,18,62,24,dark),256,184,.88,-10)+dn31(296,90,.61));
 case 'poivrer':return meal(flakes(dark)+tr(rect(0,0,65,104,cocoa,10)+rect(0,54,68,21,steel,6),264,115,.83,-39)+reach(251,132,'hold',39,.75));
 case 'huiler':return hold31(pan()+bottle26(260,111,.62,gold,131)+drop(316,201,.59,gold));
 case 'huiler.porte':return zip(rect(284,200,52,79,gray)+line('M284 161V240',12)+bottle26(254,80,.55,gold,121)+drop(309,148,.35,gold),sand);
 case 'enrober':return eat(reach(236,213,'hold',47)+pipe('M235 210L289 240',wood31,10,4)+dot(297,242,31,crust,6)+crumbs(311,249,.53));
 case 'enrober.chocolat':return eat(fruit(285,163,.73)+drop(280,218,.42,cocoa)+splash16(283,180,.42,cocoa)+up31(358,138,.57),cocoa);
 case 'napper':return sauce(dish(288,282,.94)+slab(288,256,crust)+splash16(287,244,.65,red));
 case 'napper.doux':return sauce(cake(290,274,.84)+splash16(295,241,.61,cocoa),cocoa);
 case 'dresser':return side('soft','down')+rect(284,249,185,182,sand)+dot(283,252,60,white,6)+spoon12(355,252,.86)+reach(207,254,'hold',47,.79)+dn31(290,90,.73);
 case 'dresser.assiette':return meal(many(3,i=>tr(oval(0,-32,22,33,lime,4),286,264,.74,i*120))+fruit(280,249,.47)+reach(220,232,'hold',64)+dn31(286,141,.61));
 case 'dresser.animal':return side('soft')+G(74,268,194,304,211,158,'point',0,.84)+oval(294,289,50,59,crust,6)+dot(291,215,55,sand,7)+oval(247,224,16,42,cocoa,5)+oval(342,224,16,42,cocoa,5)+dot(273,207,6)+dot(309,207,6)+oval(290,228,13,10,dark)+tick31(304,105,.7);
 case 'saucer':return meal(splash16(296,294,.74,cocoa)+bread(265,220,.76,-37)+reach(229,213,'hold',43));
 case 'racler':return eat(spoon12(264,202,.94,144)+reach(233,183,'hold',31)+go36(294,114,.75),sand);
 case 'racler.vitre':return zip(pipe('M220 188L351 188',dark,16,5)+pipe('M266 186L246 246',teal,21,6)+dn31(324,103,.63)+drops(290,277));
 case 'eponger':return hold31(splash16(302,286,.91,blue)+scrub(284,237)+dn31(291,123,.71));
 case 'eponger.front':return face38()+drop(240,164,.47)+cloth(140,112,.71)+G(115,282,57,239,92,113,'hold',17,.85);
 case 'degraisser':return hold31(pan(290,285,.92)+scrub(276,231,14)+spark21(348,167,.46)+go36(292,111,.83));
 case 'degraisser.four':return side('soft')+rect(288,211,177,218,gray)+many(3,i=>dot(235+i*52,132,13,white,4))+rect(287,235,148,128,dark)+scrub(288,242,11)+reach(243,243,'hold',54)+spark21(341,189,.37);
 case 'engloutir':return side('bite')+bread(239,194,.65,29)+reach(262,233,'hold',32,.91)+A31(333,199,180,.67)+crumbs(198,250,.46);
 case 'fermenter':return side('soft')+jar(287,249,.98,orange)+many(8,i=>dot(263+i%3*29,197+Math.floor(i/3)*31,10,white,4))+clock31(291,80,.71);
 case 'rafraichir':return side('soft')+glass12(287,259,.91)+cube12(295,128,.63,ice)+dn31(354,162,.58)+ice12(252,78,.55);
 case 'rafraichir.soi':return face38()+G(92,279,73,340,117,243,'flat',21,.78)+drops(115,166)+drop(249,177,.58)+drop(292,237,.42);
 }
 function face38(){return P('rest5',185,151,.95)}
 function palm38(){return G(117,273,190,325,286,218,'palm',12,1.17,true)}
 }

 if(L==='n39'){
 const medal=(x=294,y=189,s=.85)=>tr(path('M-58 -93H-14L0 -31L14 -93H58L16 2H-16Z',teal,7)+dot(0,35,63,gold,7)+star(0,31,.7,white),x,y,s);
 const ball=(x,y,s=.82,b=false)=>tr(dot(0,0,62,b?orange:white,7)+(b?line('M0 -58V58M-59 0H59M-34 -49Q-10 -1 -35 47M34 -49Q10 -1 35 47',6):path('M0 -30L29 -8L18 24H-18L-29 -8Z',dark,5)+line('M0 -29V-58M29 -8L56 -21M18 24L34 47M-18 24L-34 47M-29 -8L-56 -21',6)),x,y,s);
 const stopwatch=(x=290,y=210,s=1)=>tr(line('M0 -58V-82M-23 -82H22M51 -51L67 -71',12,dark)+clock31(0,4,1,62),x,y,s);
 const surf=(x,y,s=.9,r=20)=>tr(oval(0,0,50,146,gold,7)+line('M-41 -42H41M-44 -7H44M-41 34H41',14,blue),x,y,s,r);
 const trophy=(x=293,y=207,s=.87)=>tr(oval(-51,-34,35,42,none,12,orange)+oval(51,-34,35,42,none,12,orange)+path('M-61 -89H61Q58 3 13 20V68H52V93H-52V68H-13V20Q-58 3 -61 -89Z',gold,7)+star(0,-40,.54,orange),x,y,s);
 const royal=(x=288,y=181,s=1,c=gold)=>tr(path('M-66 57L-85 -39L-37 -5L0 -75L34 -5L85 -39L66 57Z',c,7)+line('M-66 30H66',7)+dot(0,3,16,teal,5)+dot(-85,-37,11,c,5)+dot(85,-37,11,c,5)+dot(0,-75,10,c,5),x,y,s);
 const gem=(x,y,s=1,c=ice)=>tr(path('M-41 -39H41L71 -6L0 61L-71 -6Z',c,8)+line('M-71 -6H71M-24 -37L-39 -4L0 56L40 -4L19 -37',5),x,y,s);
 const die=(x=286,y=218,s=1,n=5)=>tr(rect(0,0,124,125,white,17)+many(n,i=>dot([0,-34,34,-34,34][i],[0,-34,34,34,-34][i],11,dark)),x,y,s,16);
 const scores=(a,b)=>rect(282,161,182,106,dark)+tag36(a+'–'+b,283,160,57,white);
 const speaker=(x=292,y=219,s=1)=>tr(rect(0,0,134,213,gray)+dot(0,-52,29,ink,6)+dot(0,37,54,dark,6)+dot(0,37,28,ink,5)+dot(0,37,13,white,3),x,y,s);
 const lights=(c=red)=>path('M28 45H372V69H28Z',c,6)+many(5,i=>tr(path('M-23 0L0 39L23 0Z',[teal,gold,red,blue,orange][i],5),58+70*i,70));
 const crowd=(x=200,y=206,s=1)=>tr(many(5,i=>silhouette(i*65-130,(i%2)*30,.63,[blue,sand,teal,orange,blue][i])),x,y,s);
 const wand=(x=285,y=181,c=gold)=>tr(pipe('M-39 126L26 -14',wood31,16,6)+star(29,-35,1,c)+spark21(-50,-56,.4)+spark21(64,34,.32,blue),x,y);
 const pad=(v,e='soft')=>side(e)+v+reach(251,296,'hold',17,.87);
 const music=(x=286,y=91,s=.75)=>note26(x,y,s,dark);
 const stand=(e='smile')=>P(e,117,165,.83,true,'right',0,368);
 const big=(v,e='smile')=>stand(e)+v;
 const magicHat=(c)=>path('M218 246L287 62Q302 94 360 246Z',c,9)+oval(289,251,96,21,c,7)+path('M238 202H337L349 229H229Z',gold,6)+star(287,167,.46,white);
 const cane=(x,y,s=1)=>tr(pipe('M-40 57L-4 109L44 74',red,14,5)+line('M-40 57V-59M44 74V-59',10,dark)+rect(0,-57,166,76,orange,13),x,y,s);
 const mike=(x=255,y=257,s=1,r=-29)=>tr(pipe('M0 0V94',gray,30,7)+dot(0,0,36,dark,6)+line('M-25 11H25',6,white),x,y,s,r);
 const podium=(x,y,s=1)=>tr(path('M-84 -36H85L57 68H-62Z',wood31,8)+line('M-15 -36L-7 -78L-34 -101',11)+rect(-2,-39,190,25,sand),x,y,s);
 const halls=(v)=>path('M29 32H371V76H29Z M29 71L93 72Q85 199 52 221L77 366H29Z M371 71H307Q311 200 347 221L319 366H371Z',red,7)+v;
 const banner=(v)=>tag36('1',201,81,56,teal)+v;
 const hook=(v='')=>G(66,248,128,326,232,260,'hold',43,.8)+v;
 const movie=(v)=>tab36(v,287,211,.92);
 const gestures=(v='')=>P('open',188,164,.78)+G(126,250,53,310,71,162,'palm',-1,.91)+G(244,250,330,314,311,162,'palm',1,.91,true)+v;
 const blueDice=()=>die(285,207,.98,3);
 switch(z){
 case 'essai':return side('flat')+target26(305,152,.99)+reach(211,257,'flat',57)+ball21(227,201,.4,teal)+A31(260,190,-34,.48);
 case 'essai.vetement':return P('soft',195,124,.72,false,'down')+top5(196,275,.91,orange)+G(129,273,85,315,95,217,'hold',-9,.7)+G(256,273,307,315,302,218,'hold',19,.73,true)+ask31(324,94,.7);
 case 'defi':return standing('walk',.74,-17,84)+path('M119 366L313 114L376 366Z',gray,7)+flag36(334,91,.59)+up31(237,158,.68);
 case 'reprise':return tap36(pc36(path('M-22 -34L35 0L-22 34Z',teal,5))+again36(292,80,.54));
 case 'reprise.match':return standing('run',.76,-12,66)+ball(301,296,.74)+again36(284,131,1);
 case 'suite':return tap36(many(3,i=>card11(281,68+i*124,.79,i===2?orange:ice,i))+dn31(355,232,.7)+ring11(280,316,.84,teal));
 case 'suite.histoire':return side('soft','down')+book31(285,258,.92)+go36(288,123,.89);
 case 'perdant':return side('unsure')+scores(0,1)+A31(229,83,90,.45)+drop(111,176,.37)+ball(300,280,.68);
 case 'chance':return role36(die(3,5,.98)+stars31(-20,-93,.55));
 case 'malchance':return side('unsure')+die(284,211,.87,1)+lines11(293,128,.73,0,red);
 case 'finale':return pair31(trophy(203,91,.65)+ball(201,300,.73),'flat','flat',185);
 case 'rassurant':return alt36(msg36(tick31(0,-8,.62),202,78,.8),'soft','soft');
 case 'celebre':return P('smile',195,183,.92)+many(3,i=>star(64+i*135,i===1?51:101,.67,gold))+crowd(201,319,.73);
 case 'foule':return crowd(195,118,1)+P('soft',194,203,.7,false,'',0,322)+crowd(198,286,1.01);
 case 'foule.roue':return crowd(203,117,1.04)+wheel11('')+silhouette(331,257,.67,blue);
 case 'public':return halls(P('smile',200,172,.65,false,'',0,295))+crowd(200,299,.78);
 case 'public.lieu':return stand()+tower21(292,173,.8)+people26(293,295,.77);
 case 'spectateur':return side('soft')+halls39()+eye16(281,83,.69);
 case 'tapage':return side('dislike')+speaker(294,214,.88)+echo26(244,101,-123,.75,red);
 case 'chahut':return pair31(many(3,i=>lines11(96+i*103,109,.72,[0,12,0][i],[teal,orange,red][i]))+G(72,270,156,312,185,209,'palm',13,.72),'laugh','laugh',193);
 case 'personnage':return P('smile',201,145,.88)+book31(196,303,1.42)+star(261,292,.63);
 case 'heros':return P('smile',193,157,.86)+medal(192,297,.68)+marks36(195,69,.83);
 case 'heros.reel':return alt36(cross5(203,93,.61)+star(102,268,.5),'smile','soft');
 case 'magique':return pad(wand(286,174,teal)+spark21(221,58,.58),'hush');
 case 'hasard':return die(122,229,1.11,5)+die(277,145,1.04,3)+ask31(258,303,.67);
 case 'kilometre':return path('M49 294L100 126H276L358 294Z',gray,7)+line('M76 247H323',10,white)+rect(198,149,236,100,white,10)+tag36('1 km',201,151,62,teal);
 case 'tribune':return many(3,i=>tr(rect(0,0,265-36*i,34,steel)+many(3,j=>silhouette(-85+j*85, -35,.33,[teal,blue,orange][j])),200,313-i*95));
 case 'tribune.orateur':return podium(194,236,1.54)+lines11(104,73,.57,-44);
 case 'fleche.direction':return A31(200,200,0,2.46,teal);
 case 'arc.forme':return dot(197,213,130,white,6,steel)+line('M67 213A130 130 0 0 1 327 213',22,teal)+dot(67,213,13)+dot(327,213,13);
 case 'extraterrestre':return path('M57 167C32 -3 365 -3 343 167Q333 259 217 339Q199 352 182 339Q61 248 57 167Z',lime,9)+tr(oval(0,0,57,25,dark,8),133,194,1,39)+tr(oval(0,0,57,25,dark,8),265,194,1,-39)+line('M174 281Q203 296 226 281',8);
 case 'spirale':return line('M203 197C221 176 239 217 205 228C157 246 125 174 179 144C268 92 340 203 271 274C196 353 40 265 81 151C123 19 304 14 357 151',17,teal);
 case 'acrobate':return line('M44 351H356',11,dark)+tr(full(0,0,.87,{1:G(39,160,105,106,117,24,'flat',88,.67),'-1':G(-39,160,-105,106,-117,24,'flat',-88,.67,true)}),198,365,1,180)+lines11(51,336,.5,-48)+lines11(354,336,.5,48);
 case 'roi':return big(royal()+pipe('M90 252Q119 318 158 253',gold,12,5)+gem(123,292,.31,red));
 case 'reine':return big(royal(290,162,1,'#efb2ee')+many(7,i=>dot(68+i*16,260+29*Math.sin(i*.52),10,white,4))+gem(287,279,.58));
 case 'prince':return role36(royal(0,-27,.76)+star(0,73,.68,blue));
 case 'princesse':return role36(royal(0,-32,.69,pink)+gem(0,65,.8,'#bff2ff'));
 case 'chevalier':return big(path('M218 125H369V237Q356 306 294 329Q222 292 218 237Z',steel,8)+star(293,209,1.1,gold),'flat');
 case 'pirate':return big(path('M211 103H359L333 210H212Z',dark,6)+line('M213 83V333',11,wood31)+line('M251 134L314 189M311 132L251 187',13,white)+oval(167,156,19,18,dark,5)+line('M85 108L176 154',7));
 case 'fee':return oval(179,275,73,100,'#a4f5ef',6)+oval(61,256,46,80,'#a4f5ef',6)+stand()+wand(296,195,pink)+spark21(281,79,.53);
 case 'sorcier':return big(magicHat(blue)+spark21(266,313,.55));
 case 'sorciere':return big(magicHat('#664d91')+tr(pipe('M-56 0H76',wood31,14,5)+path('M-15 0L-86 -26V26Z',gold,7),303,314,.87,18));
 case 'lutin':return big(path('M210 240Q249 70 341 85L374 146Q314 95 341 240Z',green,8)+rect(283,237,157,41,red)+dot(370,150,20,white,6)+spark21(273,307,.52));
 case 'vampire':return P('open',193,155,.93)+path('M154 212L164 233L170 212Z M214 212L225 232L234 212Z',white,4)+path('M96 276L46 211L82 367H309L342 207L271 279L198 359Z',dark,8)+path('M142 268L197 288L240 268V320L197 293L142 320Z',red,6);
 case 'geant':return full(130,7,.97)+roof(293,300,.71)+up31(287,151,.86);
 case 'superheros':return path('M106 230L353 368H165Z',red,8)+full(153,7,.96,{1:G(39,160,81,114,123,58,'hold',23,.72)})+star(151,182,.51,gold)+spark21(321,54,.54);
 case 'concert':return side('open')+mike(225,207,.81)+music(306,101,.82)+reach(261,277,'hold',26,.9)+crowd(207,339,.76);
 case 'concert.roue':return wheel11(mike(189,180,.62)+music(297,121,.83)+speaker(323,267,.66));
 case 'orchestre':return pair31(music(211,88,.76)+pipe('M219 120L153 299',wood31,11,5)+duoHands()+book31(203,291,.71),'flat','soft',188);
 case 'chorale':return pair31(sibling(200,197,.66,'adult','neutral','open',360,'short',blue)+book31(200,305,.96)+music(184,79,.6),'open','open',176);
 case 'festival':return lights()+P('smile',143,187,.67)+music(276,174,.85)+crowd(204,314,.84);
 case 'clown':return P('laugh',194,158,.98)+dot(194,184,23,red,5)+path('M188 297L124 264V323L192 301L264 323V267Z',gold,6)+dot(193,296,15,red,5)+star(322,112,.51);
 case 'magicien':return big(rect(285,214,129,126,dark,9)+rect(285,251,132,33,red)+oval(284,285,97,19,dark,5)+spark21(302,91,.82)+spark21(233,104,.4));
 case 'animateur':return side('open')+people26(286,283,.84)+flag36(289,130,.88)+hook();
 case 'animateur.tv':return side('open')+movie(silhouette(0,0,.57))+mike(214,221,.69);
 case 'jongleur':return gestures(ball21(89,79,.55,teal)+ball21(208,49,.56,gold)+ball21(308,83,.55,red));
 case 'opera':return halls(P('yawn',197,202,.77,false,'',0,368)+music(280,121,.49));
 case 'bal':return alt36(music(208,81,.63)+lines11(65,102,.52)+lines11(310,113,.49,23),'smile','smile');
 case 'profiter':return side('happy5')+lamp26(298,114,1.02)+ripple21(291,266,1.05)+heart5(230,207,.56);
 case 'animer':return blueDice()+side('open')+hook()+people26(281,91,.61);
 case 'animer.emission':return side('open')+mike(225,199,.65)+pc36(lines26(1,-13,.75),304,144,.82)+hook();
 case 'mimer':return gestures(msg36(talkdots(),292,63,.66)+sign5(292,61,.63));
 case 'annoncer':return side('open')+path('M202 184L313 118V248L202 205Z',gold,7)+pipe('M232 212L241 273',dark,14,5)+hook()+echo26(337,178,0,.45,teal);
 case 'annoncer.score':return side('open')+scores(2,1)+mike(224,221,.74)+hook();
 case 'chahuter':return standing('jump',.8,0,46)+person2(314,222,.56,'laugh')+lines11(299,148,.84,20);
 case 'relancer':return side('soft')+reach(228,230,'flat',60)+ball(293,177,.81)+curve36(273,90,.87);
 case 'relancer.jeu':return tap36(tab36(again36(0,0,.56))+card5(316,95,.58,13));
 case 'relayer':return pair31(pipe('M154 320L255 197',gold,21,6)+duoHands()+go36(206,92,.63));
 case 'bluffer':return side('flat')+card5(239,204,.94,-16)+card5(299,214,.99,13,blue)+reach(255,288,'hold',41)+ask31(312,76,.56);
 }
 function halls39(){return tab36(silhouette(0,-2,.55),287,226,.98)+line('M214 301H363',14,wood31)}
 }

 if(L==='n40'){
 const wool=(x,y,s=.7)=>tr(many(7,i=>tr(dot(0,-43,34,white,6),0,0,1,i*360/7))+oval(0,6,48,56,gray,6)+dot(-22,2,7)+dot(22,2,7)+oval(0,27,13,8,dark,3),x,y,s);
 const grass=(x,y,s=1)=>tr(many(5,i=>tr(line('M0 0V-71',14,green),i*19-38,0,1,13*(i-2))),x,y,s);
 const ski=(x,y,s=.7,r=15)=>tr(path('M-13 -101Q0 -153 13 -101V126H-13Z',teal,7)+rect(0,18,31,54,gray,5),x,y,s,r);
 const patch=(x=290,y=279,s=.95)=>tr(oval(0,0,81,29,wood31,7)+grass(0,6,.87),x,y,s);
 const wind=(x=280,y=163,s=.82)=>tr(line('M-91 0H56C115 0 115 -78 52 -60M-57 -36H12M-73 39H43Q93 39 66 86',12,blue),x,y,s);
 const green35=(x,y,s=1)=>tr(path('M-81 33L0 -88L78 33Z',green,7)+rect(0,64,28,58,wood31),x,y,s);
 const dab=(x,y,s=.78,c=wood31)=>splash16(x,y,s,c);
 const moon40=(x,y,s=1)=>tr(path('M-16 -70Q-45 32 66 29A70 70 0 1 1 -16 -70Z',gold,7),x,y,s);
 const night=()=>rect(201,196,357,346,'#243555',18)+moon40(289,112,.87)+star(77,63,.45,gold)+star(191,62,.43,white);
 const layer=(x=275,y=291,s=.84)=>tr(path('M-97 -68H98V69H-97Z',ice,7)+many(2,i=>ripple21(0,i*56-30,.84)),x,y,s);
 const bush=(x,y,s=1)=>tr(many(7,i=>tr(oval(0,-25,15,29,red,5),0,0,1,i*360/7))+dot(0,0,20,gold,5),x,y,s);
 const seed=(x,y,s=1,r=0)=>tr(path('M-67 41Q-47 -57 75 -38Q43 55 -67 41Z',lime,7)+line('M-79 51L42 -18',8,green),x,y,s,r);
 const bud=(x=286,y=157,s=.78)=>tr(line('M0 0V162',12,green)+seed(28,116,.57)+bush(0,0),x,y,s);
 const thorn=(x,y,s=.9,r=0)=>tr(line('M0 93V-93',14,green)+many(4,i=>tr(path('M0 22L47 -18L0 -5Z',lime,7),0,i*42-70,i%2?1:-1,0,1)),x,y,s,r);
 const arm=(x=304,y=195)=>G(103,266,187,337,x,y,'hold',57,.96);
 const pet=(x=295,y=259,s=.9,c=sand)=>tr(oval(-68,-21,27,57,wood31,7)+oval(68,-21,27,57,wood31,7)+oval(0,1,69,72,c,7)+dot(-29,-4,8)+dot(29,-4,8)+oval(0,18,14,10,dark,4)+line('M-21 36Q-12 51 0 34Q9 54 20 36M0 20V36',5),x,y,s);
 const bird=(x,y,s=1)=>tr(path('M-62 -28L-94 -47L-82 20L-49 14C-1 81 75 47 61 -11C67 -86 -22 -86 -26 -22Z',gold,7)+dot(32,-39,7)+path('M62 -46L91 -28L59 -19Z',orange,5)+oval(-16,10,34,20,orange,5),x,y,s);
 const bee=(x,y,s=1)=>tr(oval(-23,-48,23,35,ice,7)+oval(21,-48,23,35,ice,7)+oval(-4,10,68,45,gold,7)+line('M-31 -25V45M0 -31V47',15,dark)+dot(48,3,30,dark)+dot(54,-6,7,white),x,y,s);
 const ice40=(y=320,s=1)=>oval(232,y,146*s,38*s,ice,7)+line('M257 '+y+'l32 -15m-8 29l29 -15',8,white);
 const patch40=()=>path('M206 356L222 315Q269 284 367 315L380 356Z',wood31,6);
 const raking=(v='')=>side('soft','down')+patch40()+v+tr(pipe('M0 -112V102',wood31,15,6)+line('M-64 89H54',16)+many(6,i=>tr(line('M0 94V121',8,steel),-61+i*22,0)),272,200,.96,-18)+reach(283,201,'hold',47,.82);
 const cloudy=(x=286,y=104,s=1)=>splash16(x,y,s,gray);
 const leafPile=(x,y,s=1)=>tr(many(5,i=>tr(seed(0,0,.45),39*Math.cos(i*1.31),20*Math.sin(i*1.31),1,i*71)),x,y,s);
 const pile=(x=292,y=301,s=.97)=>tr(oval(0,0,85,35,wood31,7)+leafPile(0,-21,.92),x,y,s);
 const ladder=(x=275,y=220,s=1)=>tr(many(3,i=>rect(i*47-47,0,39,171,sand,4))+many(2,i=>rect(0,i*91-49,171,24,wood31,4)),x,y,s);
 const fruitTree=(x=286,y=206,s=1)=>tree26(x,y,s)+many(3,i=>fruit(x+s*(i-1)*42,y+s*(i%2*42-52),.36*s));
 const snow=(x,y,s,c=ice)=>tr(path('M-98 88L-4 -97L102 88Z',gray,8)+path('M-52 0L-4 -97L53 1L20 -13L-4 11L-22 -18Z',c,6),x,y,s);
 const reflect=(x,y,s=1)=>tr(oval(0,0,91,111,ice,8)+line('M29 -80L58 -34M56 -75L68 -56',7,white)+silhouette(0,23,.81,teal),x,y,s);
 const tilt=(v)=>tr(standing('walk',.74,0,0),-23,123,1,-16)+v;
 const softcall=(v)=>side('flat','down')+v+tr(sound11(0,0,.49),254,167,-1,44,1);
 const plank=(c)=>side('soft')+star(300,190,.94)+rect(289,189,157,180,c,8)+eye16(283,314,.6);
 const sack=(x,y,s=1)=>tr(path('M-39 -68L-60 -95H58L42 -66Q102 72 64 85H-64Q-96 51 -39 -68Z',sand,7)+line('M-43 -63H47',9)+seed(0,10,.69),x,y,s);
 switch(z){
 case 'glissant':return ice40(334)+tilt(lines11(276,297,.8,65,red)+go36(299,352,.7));
 case 'glissant.sol':return side('unsure','down')+dab(289,316,1.02,blue)+foot31(282,237,.92,teal,-22)+A31(305,167,0,.78);
 case 'profond':return side('flat','down')+layer(288,206,.99)+rect(288,301,196,55,blue,2)+dn31(288,205,.94);
 case 'profond.trou':return side('flat','down')+path('M206 159H237V326H334V159H374V369H206Z',wood31,7)+dn31(284,218,1.09);
 case 'tordu':return aid36(pipe('M-22 -110L23 -4L-35 34L3 95',gold,19,6)+noseArrow(2,4,168,.72),'flat');
 case 'tordu.cheville':return side('unsure','down')+pipe('M278 124L264 213L308 264',sk,55,7)+foot31(290,290,.83,blue,31)+burst(258,212,.59);
 case 'poilu':return side('soft')+arm()+many(10,i=>tr(line('M-2 4Q6 -11 -5 -14',4,ink),213+i*9,302-i*11+(i%2)*20));
 case 'poilu.animal':return side('smile')+many(14,i=>tr(path('M-20 -52L-5 -97L21 -53',sand,6),294,212,.95,i*26))+pet(294,212,.86);
 case 'epineux':return side('flat')+thorn(259,212,.91,-19)+thorn(323,225,.86,22)+ex26(285,77,.56);
 case 'epine':return side('flat')+bud(261,113,1.08)+path('M264 196L312 181L265 223Z',green,6)+noseArrow(310,177,141,.56);
 case 'bord':return side('flat')+table21(282,275,1.05)+ball21(345,228,.65)+dn31(349,134,.68);
 case 'bord.eau':return full(124,42,.81)+path('M32 344H212V376H32Z',sand,7)+water5(294,340,.69)+dn31(215,263,.67);
 case 'bordure':return standing('walk',.79,-30,46)+path('M51 326H233V365H51Z',gray,7)+line('M232 364H360',8)+A31(277,279,127,.66);
 case 'reflet':return side('soft','down')+oval(269,299,113,63,ice,8)+tr(silhouette(0,0,.5,teal),268,297,1,180)+ripple21(269,298,.97);
 case 'reflet.miroir':return side('soft')+reflect(284,193,.97);
 case 'transparent':return plank('#a7eff54c')+tick31(357,309,.44);
 case 'opaque':return plank('#38495f')+redCross(277,312,.62);
 case 'obscurite':return night()+P('flat',132,196,.78,true,'right',0,357)+lamp26(284,278,.63,gray)+sign5(283,276,.65);
 case 'obscurite.chambre':return night()+P('rest5',126,202,.69,true,'',0,321)+bed21(191,315,.86);
 case 'lueur':return night()+P('soft',132,184,.8,true,'right',0,355)+dot(286,260,65,'#514847',0)+lamp26(283,258,.56);
 case 'rafale':return side('unsure')+wind(300,144,.85)+seed(282,280,.62,-27)+seed(354,241,.46,-52);
 case 'rafale.roue':return wheel11(wind(295,126,.82)+seed(308,230,.5,38));
 case 'boueux':return side('unsure')+foot31(294,234,.91,teal)+dab(303,265,.93)+dab(234,185,.25)+dab(273,144,.33);
 case 'deluge':return side('unsure')+cloudy()+many(9,i=>line('M'+(242+(i%3)*52)+' '+(169+Math.floor(i/3)*66)+'l-18 46',12,blue));
 case 'verglas':return side('unsure')+ice40(302,.96)+carSmall(292,251,.87)+ice12(278,99,.91);
 case 'givre':return aid36(seed(0,3,1.14)+many(3,i=>ice12(-58+53*i,12-i*29,.48)));
 case 'beige':return rect(200,201,263,265,'#e7d2ad',33,9);
 case 'ovale':return oval(202,202,161,103,teal,10);
 case 'cycle':return many(3,i=>tr(dot(0,-115,39,[orange,blue,teal][i],7)+A31(105,-53,57,.69,teal),201,198,1,120*i));
 case 'rotation':return circleArrow(200,203,2.14,teal)+cube12(200,205,1.08,gold);
 case 'secheresse':return side('unsure')+lamp26(293,86,.82)+patch40()+line('M222 326L265 343L303 309M265 343L303 351',7)+drop(285,221,.8)+sign5(286,216,.72);
 case 'rosee':return role36(seed(0,10,1.17)+drop(19,-35,.62)+drop(-33,-13,.45)+lamp26(39,-103,.52));
 case 'ecume':return side('soft')+ripple21(289,248,1.18)+ripple21(278,309,1.14)+many(3,i=>wash5(244+i*47,209+i%2*17,.65));
 case 'clairiere':return oval(202,320,164,49,green,6)+oval(203,308,85,40,lime,5)+green35(82,214,.76)+green35(320,197,.86)+full(203,88,.64);
 case 'enclos':return side('soft')+wool(293,171,.92)+ladder(290,268,1);
 case 'verger':return full(94,93,.73)+fruitTree(218,157,.71)+fruitTree(296,254,.94);
 case 'taniere':return side('soft')+path('M199 304Q220 74 316 160L377 304Z',gray,7)+path('M251 304Q266 133 337 304Z',dark,7)+pet(295,271,.4,wood31);
 case 'ronces':return side('flat')+thorn(249,210,.88,15)+thorn(311,239,.87,-28)+many(6,i=>dot(261+i%3*24,117+Math.floor(i/3)*19,14,'#5d3465',4));
 case 'petale':return side('soft')+bud(288,199,.93)+noseArrow(306,152,107,.76);
 case 'elevage':return side('smile')+roof(291,134,.82)+wool(252,276,.65)+wool(336,284,.56);
 case 'compost':return side('soft')+pile()+seed(259,82,.55)+fruit(330,90,.61)+dn31(289,187,.63);
 case 'engrais':return aid36(sack(0,0,1.06)+many(5,i=>dot(25+i*13,94-i%2*16,8,wood31,4)));
 case 'toilettage':return hold31(pet(292,255,.88)+tr(rect(0,0,145,24,teal)+many(9,i=>line('M'+(i*15-60)+' 13v32',7)),293,118,.91,15)+dn31(302,67,.44));
 case 'tornade':return cloudy(203,99,1.55)+many(6,i=>tr(oval(0,0,119-i*19,21,gray,6),201+Math.sin(i)*16,158+34*i,1,-7));
 case 'eclipse':return lamp26(180,202,2.08)+dot(214,193,97,dark,7);
 case 'eclipse.lune':return globe26(172,220,.68)+lamp26(55,219,.53)+dot(309,219,52,'#ce7454',6)+line('M230 186L361 164M230 251L361 279',6,steel);
 case 'avalanche':return snow(168,198,1.52,white)+many(7,i=>dot(193+i*23,128+i*30,34-i,white,5))+A31(302,141,48,.87);
 case 'apiculteur':return job36(bee(-11,-81,.75)+many(3,i=>rect(0,i*42-2,151,39,gold))+rect(0,83,52,25,dark));
 case 'bucheron':return role36(tree26(12,0,.88)+tr(pipe('M0 -59V92',wood31,19,5)+path('M-16 -84H46L79 -23L-17 -46Z',gray,6),-49,19,.89,-27));
 case 'apprivoiser':return side('soft')+pet(309,207,.69)+reach(213,256,'flat',78)+heart5(247,103,.66)+dot(243,238,11,wood31,4);
 case 'apprivoiser.oiseau':return side('soft')+bird(276,187,.85)+reach(219,247,'flat',80)+heart5(253,86,.5);
 case 'ratisser':return raking()+A31(296,111,180,.63);
 case 'ratisser.feuilles':return raking(leafPile(249,298,.83))+seed(325,230,.55);
 case 'fertiliser':return side('soft')+patch(284,326)+tr(sack(0,0,.75),259,149,1,118)+many(6,i=>dot(299+((i*19)%47),191+i*16,7,wood31,4))+reach(219,197,'hold',44);
 case 'faucher':return side('flat')+grass(291,317,1.28)+pipe('M239 94L303 302',wood31,17,6)+path('M294 294Q185 318 184 283Q204 339 306 326Z',gray,7)+reach(279,231,'hold',45)+A31(325,180,180,.59);
 case 'patauger':return oval(185,332,145,40,ice,6)+standing('walk',.8,18,41)+many(3,i=>drop(233+i*44,290-i%2*54,.48));
 case 'patauger.mer':return standing('walk',.79,20,44)+water5(202,304,1.25)+lamp26(301,103,.7);
 case 'degeler':return side('soft')+cube12(278,137,1.29,ice)+drop(311,235,.51)+dab(279,306,.91,blue);
 case 'degeler.route':return side('soft')+carSmall(280,250,.86)+ripple21(287,329,.87)+lamp26(285,83,.71)+drop(241,171,.51);
 case 'devorer':return side('bite')+fruit(220,197,.97)+reach(229,246,'hold',27,.9)+A31(328,164,169,.57)+A31(324,232,201,.57);
 case 'devorer.livre':return side('happy5','down')+book31(279,252,.95)+many(3,i=>go36(240+48*i,137,.36))+heart5(267,68,.55);
 case 'grogner':return side('angry5')+line('M211 159L244 131L271 185L304 123L354 179',12,red)+sound11(246,244,.74);
 case 'grogner.chien':return side('unsure')+pet(300,220,.88)+echo26(238,240,154,.71,red);
 case 'bourdonner':return softcall(bee(303,247,.86)+tr(wavy16(0,0,.68),318,115,1,90));
 case 'bourdonner.oreille':return P('unsure',172,159,.94)+sound11(279,154,1.07)+G(256,280,323,339,270,203,'point',-13,.75,true);
 case 'beler':return softcall(wool(292,246,.97));
 case 'coasser':return softcall(oval(298,250,73,52,lime,7)+many(2,i=>dot(260+77*i,208,23,lime,6)+dot(260+77*i,206,9))+line('M251 251Q293 299 343 249',8));
 case 'couver':return side('soft')+oval(287,273,93,39,wood31,7)+many(3,i=>oval(233+i*52,259,22,29,white,5))+bird(287,200,.93);
 }
 }

 throw Error('Dessin non défini '+k)
}


// Extensions du pilote et de la liste de l’application. Les poses partagent les calques du moteur de personnages.
function atelier41(a,id,k){
 if(k==='trousersdown'||k==='trousersup')return habits90(a,k);
 const red='#ef4148',deep='#2067bd',purple='#8059ca',dark='#243552',turq='#05b6ac',mint='#b4f0d5',sun='#ffbb1c',brown='#a86439';
 const N=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join('');
 const {skin,clothes:shirt,pants}=a.colors,base=370;
 const theme=(v,x=200,y=140,s=1,turn=false,angle=0,exp='',bot=base)=>bust(a,id,{x,y,s,turn,angle,exp:v,gaze:exp,base:bot});
 const A=(pts,kind='hold',r=0,scale=1,mirror=false,w=31)=>arm(a,pts,w)+handAt(a,pts[4],pts[5],kind,r,scale,mirror);
 const armR=(x,y,kind='point',r=0,s=.94)=>A([221,293,285,342,x,y],kind,r,s,true);
 const Q=(x,y,s=1)=>tr(line('M-29 -29C-28 -79 47 -67 28 -20C22 -5 -4 -8 -4 20',28,ink)+line('M-29 -29C-28 -79 47 -67 28 -20C22 -5 -4 -8 -4 20',15,gold)+dot(-4,52,12,gold,6),x,y,s);
 const note=(x,y,s=1,r=0)=>tr(path('M-23 22V-34L31 -47V10H23V-26L-15 -17V22Z',ink,2)+oval(-30,25,16,12,ink,3)+oval(16,13,16,12,ink,3),x,y,s,r);
 const watch=(x,y,s=1)=>tr(dot(0,0,61,white,8)+N(12,i=>tr(line('M0 -43V-51',5),0,0,1,30*i))+line('M0 -34V0L26 16',9)+dot(0,0,6,red,3),x,y,s);
 const cloud=(x,y,s=1)=>tr(path('M-56 46C-105 49 -109 -12 -71 -18Q-65 -55 -28 -49C-13 -81 42 -71 47 -45Q81 -50 86 -16C123 6 96 53 66 47Q43 67 16 54Q-24 70 -56 46Z',white,8),x,y,s);
 const ball41=(x,y,s=1,f=red)=>tr(dot(0,0,41,f,6)+line('M-27 -3Q-25 -18 -11 -23',7,white),x,y,s);
 const other=a.isNeutral?a:initialAvatar(a.glasses==='round'?'pony':'school')
 const tiny=(b,x,y,s,flip=false,exp='smile',side=true)=>tr(bust(b,id,{x:150,y:146,s:.95,turn:side,exp}).body,x,y,flip?-s:s,0,s)
 const leg=(d,x,y,r=0)=>pipe(d,pants,29,6)+tr(path('M-14 -11H12Q22 -9 29 -5Q46 -1 39 13H-15Q-20 4 -14 -11Z',white,6)+line('M-15 5H33',3,gray),x,y,1,r);
 const short=(p,hand='fist',r=0,s=.6)=>arm(a,p,21,{edge:5})+handAt(a,p[4],p[5],hand,r,s)
 const full=(hx,hy,rot,arms,legs,exp='happy5',lean=0)=>{
   const h=head(a,id,hx,hy,.55,exp,false,'',rot,true),tx=hx+lean,ty=hy+53;
   return legs+h.back+pipe('M'+hx+' '+(hy+22)+'L'+tx+' '+(ty+19),skin,20,5)+tr(path('M-33 7 Q-24 -11 0 0Q27 -9 33 7L39 89Q0 99 -39 89Z',shirt,6)+((a.outfit==='polo'||a.outfit==='tunic')?line('M-18 2Q0 18 18 2M0 10V35',4):''),tx,ty)+arms+h.main
 }
 const arrow41=(x,y,r,s=1,c=lime)=>tr(path('M-50 -12H6V-30L53 0 6 30V12H-50Z',c,6),x,y,s,r)
 const fingers=(x,y,r=0,s=1)=>tr(path('M-14 28Q-25 16 -25 5Q-30 -13 -16 -16L13 -22Q31 -24 28 -10Q35 2 28 8Q33 18 21 23L4 28Z',skin,6)+line('M-15 -5L27 -11M-14 6L28 2M-12 17L22 12',3.7),x,y,s,r)
 if(hands41[k])return hands41[k].replaceAll('__SKIN__',skin).replaceAll('__CUFF__',shirt)
 switch(k){
 case 'duodance':return tr(atelier41(a,id,'dance'),-12,91,.56)+tr(atelier41(other,id,'dance'),417,91,-.56,0,.56)+note(199,57,.77,-12)
 case 'drink':{
  const p=theme('taste',140,144,1.05,true,-6,'down')
  const x=p.x+p.s*27,y=p.y+p.s*41
  const glass=tr(path('M0 0H106L95 133Q52 147 12 133Z','#e5f6ff',7)+path('M6 9L98 68L90 128Q52 141 17 128Z','#4dbdfa',0)+line('M20 32L25 92',7,white)+line('M2 0Q47 -14 104 0Q61 14 2 0Z',5),x,y,.97,-34)
  return p.body+arm(a,[221,310,298,345,279,240],34)+g('glass',glass)+fingers(276,228,-13,1.13)
 }
 case 'eat':{
  const p=theme('bite',141,139,1.02,true,0,'down')
  return p.body+arm(a,[210,295,299,337,302,233])+tr(pipe('M0 0H124',steel,10,5)+oval(-7,0,32,12,steel,5)+path('M-32 -7Q-13 -42 17 -4Z',mandarin,4),202,197,1,15)+fingers(303,227,16)+bowlAt(141,330,.89)
 }
 case 'go':return tr(movement(a,id,'walk'),-21,2,1)+arrow41(309,143,0,1.18)
 case 'sleep':{
   const h=head(a,id,146,189,.91,'rest5',false,'',-37)
   return box(29,113,331,234,42,ice,8)+box(47,137,219,202,38,white,6)+h.back+path('M126 252Q215 159 317 208L291 331H148Z',shirt,6)+h.main+path('M48 320Q125 304 173 250Q254 161 358 199L375 352Q208 376 46 354Z',shirt,8)+line('M60 339Q155 315 200 248Q266 187 363 222',7,white)+path('M280 29Q253 109 346 103A60 60 0 1 1 280 29Z',gold,7)+star(342,45,21,gold,5)
 }
 case 'break':return theme('rest5',146,143,.96,false,7).body+arm(a,[64,293,90,351,225,339],31)+handAt(a,228,339,'flat',86,.72)+arm(a,[230,292,212,340,120,323],31)+handAt(a,121,323,'flat',-85,.74)+dot(311,104,66,deep,7)+box(283,71,19,66,5,white,0)+box(319,71,19,66,5,white,0)
 case 'thinkchin':case 'thinkside':{
  const side=k==='thinkside',p=theme('soft',124,225,.84,true,-5,'up')
  return p.body+(side?A([61,333,29,315,61,252],'point',12,.77):A([178,332,208,348,148,339],'point',-11,.74,true))+g('thought-empty',dot(197,161,8,white,5)+dot(212,137,12,white,5)+cloud(257,80,1.06))
 }
 case 'cry':{const p=theme('unsure',194,143,1.07);return p.body+p.at(tear(-42,41,.52)+tear(43,40,.53)+tear(-57,70,.36),0,0)}
 case 'want':case 'applewant':case 'ballwant':case 'reachball':{
  const p=theme('soft',140,146,1.02,true,0,'right')
  const open=path('M245 302L272 264Q288 225 306 232Q311 237 306 251L299 262L345 250Q376 245 370 261Q370 271 322 295Q298 307 282 300L270 313Z',skin,6)+line('M303 264Q327 251 335 275',4)
  return p.body+A([64,291,74,343,145,293],'flat',50,.88)+arm(a,[216,300,224,346,266,295],30)+open+(k==='want'?'':k==='applewant'?fruit(300,154,1.18):ball41(304,k==='reachball'?118:165,1.34,k==='reachball'?blue:red))
 }
 case 'sing':case 'mic':{
  const p=theme('happy5',143,146,1.05,true,-8)
  return p.body+note(297,88,1.15,6)+note(338,184,.67,9)+(k==='mic'?arm(a,[222,295,306,343,261,268],32)+tr(pipe('M0 24V125',dark,23,5)+dot(0,0,31,gray,6)+line('M-29 0H28',5),223,205,1,-30)+fingers(263,273,2):rays(222,184,-8,1.42))
 }
 case 'turn':return tr(movement(a,id,'walk'),10,3,.9)+path('M122 277C-42 300 27 375 199 375C356 375 423 306 298 279L293 295C377 327 290 350 200 350C94 350 18 321 125 298L130 316L176 276L119 254Z',lime,6)
 case 'dance':return full(195,96,-14,short([164,162,123,194,69,156],'palm',-29)+short([222,161,262,123,295,64],'palm',22),leg('M172 233L126 288L116 350',116,350,-3)+leg('M212 233L257 278L304 253',304,251,-62),'happy5',-4)+note(57,67,.86,4)+note(338,181,.8,13)
 case 'wheel':return line('M74 186L92 279H251L298 347H351',12)+path('M77 172H103L126 251H245V266H101Z',red,6)+leg('M172 255H257L298 322',300,325,-10)+dot(142,286,82,gray,8)+dot(142,286,66,white,6)+N(6,i=>tr(line('M0 -66V66',3),142,286,1,i*30))+dot(142,286,12,gray,5)+dot(288,353,19,gray,6)+tr(theme('happy5',156,129,.9,false,-8).body,61,9,.64)+short([118,195,71,168,60,122],'palm',-20)+short([199,195,252,176,288,104],'palm',21)+note(304,49,.73)+note(349,179,.65)
 case 'give':case 'giveball':{
  const obj=k==='giveball'?ball41(209,228,.81):box(175,197,67,62,9,sun,6)
  return tiny(a,4,74,.66)+tiny(other,396,74,.66,true)+arm(a,[63,292,106,339,178,271],23)+handAt(a,180,270,'flat',76,.69)+arm(other,[329,299,312,341,255,287],23)+handAt(other,247,284,'flat',-80,.67,true)+obj+arrow41(198,70,0,.97)
 }
 case 'smell':case 'flower':return theme('rest5',141,140,.98,true,6).body+line('M216 144Q237 123 248 150T284 143M225 173Q242 158 253 178T295 164',7,deep)+(k==='flower'?line('M315 238L286 365',12,green)+N(6,i=>tr(dot(0,-26,20,pink,5),312,229,1,60*i))+dot(312,229,19,gold,5)+armR(299,310,'hold',4):line('M262 211C327 209 289 116 351 106',8,turq))
 case 'forget':case 'forgetbag':return theme('unsure',122,224,.8,true,0,'up').body+dot(205,152,8,white,5)+dot(225,132,11,white,5)+'<g stroke-dasharray="12 15">'+oval(254,76,110,52,white,7)+'</g>'+(k==='forgetbag'?box(242,35,26,23,7,none,5)+box(217,46,77,68,15,coral,6)+box(228,75,54,30,6,gold,4):'')+line('M308 193L352 149M318 211L369 193',7,gray)
 case 'stop':return theme('refuse',145,139,.97).body+A([211,295,231,329,289,220],'palm',3,1.69,true,39)+rays(332,115,-50,1.35,red)
 case 'raise':case 'help':return theme(k==='help'?'unsure':'soft',142,173,.91).body+A([221,308,279,254,289,101],'palm',7,1.13,true,34)+(k==='help'?rays(331,83,-14,1.26,red):arrow41(352,196,-90,.83))
 case 'yes':return theme('smile',165,153,1.05,false,5,'down').body+line('M308 125Q332 171 300 206',10,green)+path('M291 166L290 220L342 198',green,5)+checkMark(309,296,1.16)
 case 'no':return theme('refuse',151,140,.98).body+A([74,275,72,350,222,261],'flat',36,.84)+A([239,290,226,354,101,266],'flat',-39,.85,true)+redCross(312,101,1.13)
 case 'me':case 'chest':return theme('smile',195,137,1).body+(k==='me'?A([95,296,89,347,176,292],'point',71,.85):A([295,285,303,352,202,298],'flat',-48,.99,true))
 case 'watch':return theme('soft',139,128,.9,false,0,'down').body+arm(a,[66,299,116,331,270,312],34)+handAt(a,286,307,'hold',37,.83)+line('M222 292L229 338',23,ink)+watch(225,314,.46)+A([227,278,336,228,273,235],'point',-147,.81,true)
 case 'pair':return tr(movement(other,id,'sit').replace(/<g data-part="position" transform="translate\(51 134\)[^>]+>.*?<\/g>/,''),382,91,-.72,0,.72)+full(124,101,13,short([81,171,55,211,41,264],'flat',182)+short([139,168,156,220,202,251],'hold',34,.81),leg('M91 241L78 296L67 344',69,344,-3)+leg('M126 242L154 288L163 342',166,342,-7),'smile',-14)+arrow41(329,117,-90,.87)


 case 'lostmeaning':return theme('unsure',149,151,1.01,false,-6).body+Q(308,101,1.21)+A([74,291,44,344,91,227],'point',7,.89)+A([224,301,289,345,336,263],'flat',61,.98,true)
 case 'notthat':return theme('refuse',126,169,.87,true).body+A([200,293,241,343,287,239],'point',18,.9,true)+redCross(296,94,1.48)
 case 'alone':return tiny(other,404,78,.66,true)+theme('unsure',100,190,.74,true).body+A([145,287,168,320,197,212],'palm',8,1.07,true)+arrow41(274,84,0,1.18,red)
 case 'because':return dot(68,202,53,sun,8)+arrow41(199,201,0,1.13)+dot(329,202,53,turq,8)
 case 'becauserain':return cloud(87,156,.69)+N(3,i=>tear(49+39*i,228+(i%2)*35,.48))+arrow41(215,208,0,.84)+path('M276 250C211 207 292 160 336 189Q397 195 371 235Q351 271 276 250Z',waterBlue,7)+line('M280 218Q296 203 322 213',7,white)
 case 'correct':return theme('taste',122,200,.85,true).body+path('M142 83Q142 25 251 25Q364 25 364 82Q364 141 243 141L192 163L203 135Q142 127 142 83Z',white,7)+redCross(200,82,.48)+arrow41(251,82,0,.47)+checkMark(308,82,.52)+rays(214,238,-14,1.1)
 case 'metoo':return tiny(other,401,92,.65,true)+tiny(a,-3,92,.65)+A([53,287,51,342,105,298],'point',53,.55)+arm(other,[344,286,349,341,289,296],27)+handAt(other,289,296,'point',-55,.52,true)+tr(line('M-46 -15H46M-46 15H46',24,ink)+line('M-46 -15H46M-46 15H46',11,turq),200,68,1.06)
 case 'you':return theme('soft',123,152,.95,true).body+A([169,297,219,323,275,258],'point',69,.97)+Q(312,103,1.08)
 case 'doneq':return box(35,91,196,237,22,white,9)+box(85,63,97,52,15,steel,7)+N(3,i=>checkMark(84,157+63*i,.41)+line('M130 '+(156+i*63)+'h65',10,ink))+Q(308,175,1.52)
 case 'duration':return watch(144,194,1.92)+Q(323,171,1.3)+tr(path('M-121 -20H-98V-9H98V-20H120V22H98V11H-98V22H-121Z',gold,6),201,349,1)
 case 'undress':{
  const p=theme('soft',158,172,.93,false,0,'down')
  return p.body+path('M75 193L107 187Q148 236 215 188L248 200L298 252L258 276L236 252L222 337Q154 312 86 337L78 256L51 282L15 248Z',shirt,8)+line('M86 299Q163 280 226 298M94 314Q140 303 192 310',6,shade(shirt,.64))+fingers(94,264,17,.81)+fingers(232,255,-27,.81)+arrow41(318,167,-90,1.29)
 }
 case 'tapopen':case 'tapclose':{
  const on=k==='tapopen'
  return path('M71 313V179Q71 130 121 130H251Q323 130 323 204V215H263V200Q263 184 235 184H144Q128 184 128 203V313Z',steel,8)+box(52,301,94,33,8,gray,7)+box(255,202,76,26,6,gray,7)+box(86,94,39,44,6,steel,7)+box(43,74,128,32,12,turq,7)+tr(hand(a,'hold'),125,72,1.44,2)+tr(path('M-54 -3Q-17 -47 43 -12L49 -27L69 15L19 19L28 3Q-14 -24 -45 11Z',on?green:red,6),271,77,on?1:-1,0,1)+(on?falls(277,236,115)+line('M246 355Q265 338 294 365Q311 344 342 357',8,waterBlue):tear(293,296,.98)+redCross(292,301,1.12))
 }
 case 'washhands':return tr(waterTap(29,73),-25,-65,1.95)+falls(189,169,102)+pipe('M45 345L171 289',skin,45)+pipe('M358 324L233 285',skin,45)+handAt(a,223,280,'flat',-67,1.49,true)+handAt(a,170,264,'flat',64,1.57)+N(5,i=>dot([117,176,244,282,137][i],[229,212,201,235,261][i],i%2===0?17:11,ice,5))
 case 'haircut':{
  const p=theme('smile',145,156,1.02)
  return p.body+tr(oval(-20,48,15,22,none,9,red)+oval(20,48,15,22,none,9,red)+path('M-19 26L44 -88L42 -46L-5 34ZM19 26L-44 -88L-42 -46L5 34Z',steel,5)+dot(0,0,6,white,4),286,141,1.13,-28)+line('M295 269Q321 300 339 278M307 313Q280 342 260 327',8,a.isNeutral?ink:a.colors.hair)
 }
 case 'fatherchristmas':{
  const b=avatar({...a,age:'senior',gender:'man',beard:'full',hairStyle:'short',headwear:'none',outfit:'tee',colors:{...a.colors,hair:white,clothes:red}})
  if(a.isNeutral){b.isNeutral=true;b.colors.skin=white}
  return bust(b,id,{x:182,y:194,s:1.14,exp:'happy5',base:370}).body+(a.isNeutral?path('M86 217Q99 265 167 266Q243 270 277 217Q284 313 182 342Q85 319 86 217Z',white,7):'')+path('M70 135Q107 1 230 37Q302 52 333 146L295 168Q271 103 267 140Z',red,7)+path('M71 124Q180 76 286 122Q305 141 283 165Q174 124 79 166Q53 153 71 124Z',white,7)+dot(330,161,31,white,7)
 }
 case 'bride':{
  const p=theme('smile',172,151,1)
  return path('M18 345Q76 241 66 131Q75 19 166 19Q281 22 279 157L365 339Z','#e9f5ff',6)+p.body+path('M84 294Q135 322 172 281Q207 320 255 294L281 369H56Z',white,6)+N(6,i=>tr(N(5,j=>tr(dot(0,-8,6,white,2),0,0,1,72*j))+dot(0,0,6,gold,2),99+i*29,77-9*Math.sin(i*.62),1))+tr(line('M-24 3L-2 67L27 6M1 8L-2 70',11,green)+N(5,i=>tr(dot(0,-23,19,i%2?pink:white,5),0,0,1,i*72))+dot(0,0,20,coral,5),284,288,1.17)
 }
 case 'emerge':return box(225,192,155,170,5,steel,7)+line('M229 220H380',8,blue)+pipe('M261 285V103Q265 72 300 84Q316 91 316 119V187',gray,14,6)+pipe('M260 247H128M260 304H128',gray,15,6)+tr(movement(a,id,'up').replace(/<g data-part="position" transform="translate\(307 137\)[^>]+>.*?<\/g>/,''),-18,28,.82)+path('M15 295Q45 269 75 295T135 295T195 295T255 295L266 363H15Z',waterBlue,6)+line('M30 333Q58 310 87 333T146 333T205 333',7,white)+arrow41(65,98,-90,.79)
 case 'trapeze':return line('M51 20L75 102M348 20L325 101',10,brown)+pipe('M65 98H335',gold,15,5)+full(201,163,0,short([172,231,134,186,105,102],'fist',143,.77)+short([230,226,267,186,300,102],'fist',-150,.77),leg('M181 294L105 328L46 302',49,302,-116)+leg('M222 294L274 315L334 344',337,344,-13))
 case 'gym':return full(174,92,-9,short([140,158,85,162,48,136],'flat',-54,.53)+short([207,156,252,106,271,46],'flat',20,.53),leg('M161 230L149 291L147 349',147,348,2)+leg('M200 227L273 227L324 178',326,180,-42),'smile')+line('M47 375H357',8,turq)
 case 'attendant':{
  const p=theme('smile',133,160,.94)
  return p.body+path('M90 245L132 264L173 243L168 271L141 281L168 327L143 329L120 284Z',red,6)+tr(path('M-72 -8L-17 -12L-40 -69L-20 -72L12 -12H61Q93 0 61 12H12L-20 72L-40 69L-17 12L-72 8L-89 30H-98L-92 0L-98 -30H-89Z',blue,7),299,129,.83,-32)+line('M279 278V250H321V278',10)+box(253,267,107,94,14,mandarin,7)+line('M278 271V355M331 271V355',7)
 }
 case 'words':case 'apps':{
  const shape=path('M30 115V74Q30 50 56 50H143L183 95H337Q366 95 366 129V312Q366 346 336 346H59Q30 346 30 312Z',k==='apps'?turq:gold,10)+line('M34 122H363',8)
  return shape+(k==='apps'?N(4,i=>box(117+i%2*96,148+Math.floor(i/2)*96,71,71,14,[white,coral,gold,deep][i],6)):path('M120 156H277Q306 156 306 185V250Q306 273 278 273H216L160 314L166 273H120Q90 273 90 245V186Q90 156 120 156Z',white,8)+N(3,i=>dot(147+i*52,215,12)))
 }
 case 'mainboard':return path('M26 168L199 27L372 168H339V361H60V168Z',white,10)+path('M16 160L199 14L384 160L360 184L199 60L39 184Z',coral,8)+N(6,i=>box(91+i%3*77,171+Math.floor(i/3)*82,62,63,10,[turq,gold,blue,coral,purple,green][i],5))
 case 'youtube':return box(16,75,368,250,60,'#ff0033',0)+path('M164 135L273 200L164 265Z',white,0)
 case 'whatsapp':return path('M35 368L58 284A163 163 0 1 1 122 346Z','#18bc60',8,'#107c43')+path('M99 263A124 124 0 1 1 143 304L79 322L99 263Z',none,15,white)+path('M141 119L164 117L186 167Q187 171 169 189Q185 228 226 236L247 212L292 232Q289 277 249 278Q183 270 137 201Q111 151 141 119Z',white,0)
 case 'spotify':return dot(200,200,175,'#1ed760')+line('M85 142Q211 104 312 164',28,'#121212')+line('M100 204Q206 171 292 221',23,'#121212')+line('M112 264Q200 236 274 277',19,'#121212')
 case 'anghami':return box(26,26,348,348,83,'#29124f',0)+N(4,i=>{const R=130-i*29;return tr(line('M'+R+' 0A'+R+' '+R+' 0 1 1 0 -'+R,19,['#fd437c','#ff9046','#ffd451','#b472ff'][i]),200,196,1,-10+i*24)})+path('M233 177L231 237C233 276 169 289 169 256Q167 227 211 229V150L274 130V163Z',white,0)
 }
 throw Error('Forme inconnue '+k)
}


const hands41={"handturnpage":"<g transform=\"translate(11.29245283018868 11.29245283018868) scale(0.9853798281141953)\"><path d=\"M0 0 C3.2 2.6 5.6 5.1 7 9 C7 10.3 7 11.6 7 13 C7.6 12.9 8.2 12.8 8.8 12.6 C33.6 7.7 54.6 7.8 77.2 20.2 C87.2 26.3 98.4 35.4 102 47 C102 49.4 102 49.4 101.7 51.6 C101.6 52.4 101.5 53.1 101.4 53.9 C101 56 101 56 100 59 C100.3 59.3 100.7 59.7 101 60 C101.2 61.9 101.2 61.9 101.2 64.4 C101.2 65.2 101.2 66 101.2 66.9 C100.9 71.3 99.9 75.6 99 80 C99.8 80 100.6 80 101.4 80 C141.2 79.5 141.2 79.5 151 86 C154.5 89.4 155.5 92.1 156 97 C156.8 97 157.5 96.9 158.3 96.9 C165.2 96.6 170.4 96.9 176 101 C178.3 103.4 179 104.9 180 108 C180.2 116.8 180.3 125.5 180.3 134.3 C180.4 139.8 180.4 145.3 180.4 150.9 C180.5 156.7 180.5 162.5 180.6 168.4 C180.6 174.1 180.6 179.7 180.7 185.5 C180.8 201.7 180.9 217.8 181 234 C181 238.5 181.1 243 181.1 247.6 C181.1 251.5 181.1 255.4 181.2 259.5 C181.2 262.8 181.2 266.2 181.2 269.7 C181 276.2 180.4 281.7 179 288 C180.1 290.6 180.1 290.6 181.9 292.6 C184.8 296.4 185.7 299 185.8 303.9 C183.3 310.6 173.8 314 167.9 317.1 C166.9 317.7 165.8 318.3 164.7 318.8 C161.5 320.6 158.3 322.3 155 324 C153 325 151.1 326.1 149.1 327.1 C144.1 329.8 139.1 332.4 134 335 C132.9 335.6 131.7 336.2 130.5 336.8 C125.1 339.4 121 341 115 340 C108.9 334.8 106.1 328 102.7 320.9 C102 319.7 101.4 318.4 100.7 317.1 C96.7 308.9 95.2 303.1 96 294 C88.8 293.3 81.8 292.9 74.6 292.9 C72.7 292.9 70.8 292.9 68.8 292.9 C66.8 292.9 64.8 292.9 62.8 292.9 C60.8 292.9 58.8 292.9 56.8 292.9 C25.5 292.9 25.5 292.9 15.5 298.6 C10 301.7 3.8 301.9 -2.3 300.5 C-6 299.3 -8.9 298 -12.2 295.9 C-36.2 281.5 -91.5 292.1 -118.6 295.6 C-125 296.3 -129.5 296.5 -135 293 C-139.2 288.4 -139 285.3 -139.1 278.8 C-139.1 275.6 -139.1 272.4 -139.1 269.1 C-139.1 265.5 -139.1 262 -139.1 258.2 C-139.1 254.3 -139.1 250.4 -139.1 246.4 C-139.1 242.4 -139.1 238.4 -139.1 234.3 C-139.1 204.9 -138.9 175.6 -138.7 146.2 C-138.7 142.3 -138.6 138.5 -138.6 134.5 C-138.6 131 -138.5 127.4 -138.5 123.8 C-138.5 122.2 -138.5 122.2 -138.4 114.3 C-138 107.5 -137.6 105.7 -133.8 100.3 C-128.4 96.4 -121.3 96.7 -115 97 C-115 96.3 -114.9 95.6 -114.9 94.9 C-113.4 89.9 -110.4 86.5 -106 83.7 C-80 71.7 -41.4 78.2 -15 85.9 C-4 89.5 6.3 95.7 16 102 C17.2 100.8 18.4 99.6 19.6 98.4 C20.3 97.8 21 97.1 21.7 96.4 C23.5 94.5 25.1 92.6 26.8 90.6 C30 86.8 33.7 84 37.8 81.1 C38.5 80.6 39.3 80.1 40 79.6 C65.8 62 65.8 62 77 62 C68.8 52.7 56.5 47.5 44.5 45.4 C34.8 44.3 25.5 44.8 16 47 C16.2 47.7 16.3 48.4 16.5 49.2 C17.3 53.8 17.6 58.3 17 63 C14.8 66.1 13.4 67.5 9.8 68.8 C6.1 69.1 3.2 68 -0.2 66.7 C-0.9 66.4 -1.6 66.2 -2.3 65.9 C-4 65.3 -5.6 64.7 -7.2 64.1 C-10.4 62.9 -13.6 61.7 -16.8 60.5 C-19.1 59.6 -21.5 58.8 -23.8 57.9 C-25 57.5 -26.1 57 -27.3 56.6 C-28.3 56.2 -29.4 55.8 -30.5 55.4 C-31 55.2 -31 55.2 -33.4 54.3 C-36.9 52.6 -39.3 50.5 -41 47 C-41.5 42.7 -41.3 40.6 -39.1 36.8 C-38.2 35.8 -37.4 34.7 -36.5 33.7 C-36 33.1 -35.6 32.6 -35.1 32 C-34.2 30.8 -33.3 29.7 -32.3 28.6 C-30.5 26.4 -28.8 24.2 -27.1 22.1 C-26.7 21.7 -26.7 21.7 -25.1 19.7 C-23.5 17.6 -21.8 15.5 -20.2 13.4 C-19.8 12.7 -19.3 12.1 -18.8 11.5 C-17.8 10.2 -16.9 9 -15.9 7.7 C-11.4 1.9 -7.6 -1.1 0 0 Z \" fill=\"#07121D\" transform=\"translate(167,20)\"/>\n<path d=\"M0 0 C3.3 2.6 3.3 2.6 4.2 5.1 C4.6 7.5 4.4 9 3.8 11.4 C3.7 11.8 3.7 11.8 3.2 14 C3 14.9 2.8 15.9 2.6 16.9 C-6.1 56.7 -12.6 98.1 -12.6 138.9 C-12.6 140.2 -12.6 141.4 -12.7 142.7 C-12.7 150.1 -12.1 157 -10.4 164.2 C-15 162.8 -19.5 161.1 -24 159.2 C-24.6 159 -25.3 158.7 -26 158.5 C-31.4 156.3 -31.4 156.3 -33.8 155.2 C-57.8 147 -88.3 149.5 -112 157.5 C-114.4 158.2 -114.4 158.2 -116.4 158.2 C-116.6 116.8 -116.5 75.4 -116.1 34 C-116.1 29.8 -116.1 25.7 -116.1 21.4 C-116 17.6 -116 13.7 -115.9 9.7 C-115.9 6.3 -115.9 2.8 -115.9 -0.7 C-115.4 -8.8 -115.4 -8.8 -112.4 -13.8 C-89.9 -36 -22.6 -16.7 0 0 Z \" fill=\"#FAF9F9\" transform=\"translate(174.4375,126.75)\"/>\n<path d=\"M0 0 C0.3 7 -0.9 13.2 -2.4 20 C-5 31.8 -5 31.8 -5.5 36.3 C-6 40 -6 40 -6.9 43.1 C-8.2 47.5 -9.1 51.9 -10 56.4 C-10.4 58.3 -10.7 60.1 -11.1 62 C-11.9 65.8 -12.7 69.6 -13.5 73.4 C-15.9 85.4 -18.8 97.2 -22 109 C-26.8 107.1 -26.8 107.1 -28.9 105.9 C-33.6 103.9 -39 104.5 -44 105 C-48.6 107 -51.1 109.7 -53.3 114.2 C-55.2 119.1 -54.1 123.2 -52.4 127.9 C-50.5 132.3 -48.2 135.8 -45.2 139.4 C-44 141 -44 141 -44 143 C-44.7 143.4 -45.3 143.7 -46 144.1 C-64.8 154.1 -81.6 166.2 -91 186 C-91.3 186 -91.7 186 -92 186 C-92.7 161 -89.5 136.8 -86.1 112.1 C-85.9 111.2 -85.9 111.2 -85.3 106.7 C-83.6 94.4 -81.4 82.2 -79 70 C-78.6 67.7 -78.2 65.5 -77.8 63.2 C-77.4 61.4 -77 59.6 -76.7 57.8 C-76.5 56.8 -76.4 55.9 -76.2 54.9 C-74.8 47.8 -71.8 43.4 -67 38 C-66.3 37.1 -65.5 36.2 -64.8 35.2 C-54 22.8 -39.3 13 -24 7 C-23 6.6 -21.9 6.2 -20.8 5.7 C-6.4 0 -6.4 0 0 0 Z \" fill=\"#F9F8F8\" transform=\"translate(260,85)\"/>\n<path d=\"M0 0 C18.2 -0.4 18.2 -0.4 24 2 C25 2.4 26 2.8 27.1 3.3 C36.8 7.7 44.3 13.8 52 21 C52.8 21.7 53.6 22.5 54.4 23.2 C60.1 28.6 67.4 36.4 68.3 44.5 C68.3 45 68.3 45 68.3 47.3 C68.3 48.4 68.3 49.4 68.3 50.5 C68.3 51.6 68.3 52.7 68.2 53.8 C68.2 54.9 68.2 56.1 68.2 57.2 C68.2 64.5 67.6 71.4 66.5 78.6 C65.2 88.3 65.9 97.5 68 107 C67.4 107.2 66.9 107.5 66.3 107.7 C54.3 112.9 42.8 118.5 31.7 125.4 C30.9 125.9 30.1 126.4 29.2 126.9 C28.5 127.4 27.8 127.8 27 128.3 C25 129 25 129 22.9 128.3 C20.4 126.6 18.9 124.4 17 122 C15.3 120.7 13.5 119.4 11.7 118.2 C1.5 110.9 -4.4 102 -8 90 C-8.9 85.7 -9.2 81.3 -9.6 76.9 C-11 62.8 -17.9 52.5 -26.4 41.7 C-35.1 30.5 -35.1 30.5 -35.6 23.8 C-35 20 -35 20 -33 17 C-29.9 14.9 -27.9 14.3 -24.1 14.6 C-15.2 16.3 -9.1 22.8 -3.6 29.7 C0.4 35 4.2 40.5 8 45.9 C10.5 49.3 12.2 51.6 15.9 53.5 C21.6 52.6 25.7 48.5 29.5 44.3 C31 42.3 32 40.7 31.9 38.2 C30.5 34.9 28.1 32.5 25.7 29.9 C25.2 29.4 24.7 28.9 24.2 28.3 C22.8 26.9 21.4 25.4 20 24 C19.4 23.4 18.8 22.8 18.3 22.2 C14.5 20.2 10.4 19.9 6.2 19.3 C5.4 19.2 4.5 19.1 3.6 18.9 C1.4 18.6 -0.8 18.3 -3 18 C-2.5 13.3 -2 8.6 -0.9 3.9 C-0.8 3.2 -0.6 2.4 -0.4 1.7 C-0.3 1.1 -0.1 0.6 0 0 Z \" data-part=\"skin\" fill=\"__SKIN__\" transform=\"translate(248,181)\"/>\n<path d=\"M0 0 C5.8 -0.2 5.8 -0.2 11 0 C11 12 11 24 11.1 36.1 C11.1 39.4 11.1 42.8 11.1 46.3 C11.1 64 10.9 81.7 10.2 99.4 C9.8 112.9 9.9 126.4 9.9 139.9 C9.9 142.8 9.9 145.6 10 148.5 C10 155.3 10 162.2 10 169 C14.8 168.2 19.2 167.1 23.8 165.6 C50.4 157.1 84.1 156.2 110.1 167.9 C115.9 170.7 121.7 173.4 127 177 C130 177.4 131.5 177.2 134.2 175.8 C134.9 175.3 135.6 174.8 136.3 174.2 C150.5 164.3 166 162.8 183 162.4 C184.3 162.3 185.7 162.2 187.1 162.2 C196.7 162 196.7 162 200.4 164.9 C202.2 167.3 202.2 167.3 203.6 169.7 C205.1 172.2 206.7 173.7 208.9 175.5 C209.9 176.3 211 177.1 212 178 C212 178.3 212 178.7 212 179 C210.5 179 209.1 179.1 207.6 179.1 C200.9 179.2 194.2 179.3 187.6 179.4 C185.3 179.5 183 179.5 180.6 179.6 C168.4 179.8 156.2 180.1 144 181 C143.7 182 143.3 183 143 184 C138.3 187.6 133.2 188.6 127.4 188.4 C122.8 187.6 119.6 185.4 116.1 182.4 C113.7 180.8 112.2 180.5 109.2 180.3 C108.3 180.2 107.3 180.1 106.3 180 C105.2 180 104.1 179.9 103 179.8 C102.4 179.8 102.4 179.8 99.5 179.6 C68.5 177.7 36.6 177.4 5.9 182.6 C3.2 183 0.7 183.2 -2 183 C-2.7 182.3 -3.3 181.7 -4 181 C-4.5 151.5 -4.4 122.1 -4.4 92.6 C-4.4 84.2 -4.4 75.8 -4.4 67.2 C-4.5 59.2 -4.5 51.2 -4.5 43 C-4.5 39.3 -4.5 39.3 -4.5 20.7 C-4.3 15.2 -4.2 9.7 -4 4 C-2.7 2.7 -1.4 1.4 0 0 Z \" fill=\"#019BF4\" transform=\"translate(41,125)\"/>\n<path d=\"M0 0 C4 -0 8 -0 12 -0 C13.4 -0.1 14.7 -0.1 16.1 -0.1 C38.1 -0.1 38.1 -0.1 45 4 C47.2 6.1 47.2 6.1 48.2 11.1 C48.3 17.7 48.4 24.2 48.3 30.7 C48.3 32.6 48.3 32.6 48.3 42.5 C48.3 44.6 48.3 44.6 48.3 55 C48.3 59.1 48.3 63.2 48.3 67.5 C48.3 77.7 48.3 87.9 48.2 98.1 C44.9 97 44.4 96.3 42.2 93.6 C30.9 80.2 15.1 69.3 -2.4 66.7 C-6.8 66.2 -11.3 65.6 -15.8 65.1 C-15.1 57.7 -13.7 50.6 -12.3 43.3 C-11.8 40.8 -11.3 38.4 -10.8 35.9 C-10.3 33.3 -9.8 30.8 -9.3 28.1 C-8.7 25.6 -8.2 23 -7.7 20.3 C-7.2 17.9 -6.7 15.5 -6.2 13 C-5.8 10.7 -5.3 8.5 -4.9 6.2 C-3.5 0.2 -3.5 0.2 0 0 Z \" fill=\"#F9F8F8\" transform=\"translate(266.7529296875,107.854736328125)\"/>\n<path d=\"M0 0 C1.9 0.7 1.9 0.7 4 2 C5 4.5 5 4.5 5.8 7.4 C6 8.4 6.2 9.4 6.5 10.4 C7 13 7 13 7 16 C8 15.7 9 15.3 10.1 14.9 C11.4 14.5 12.8 14 14.1 13.6 C14.5 13.4 14.5 13.4 16.1 12.9 C23.7 10.3 30.8 9.8 38.8 9.8 C39.2 9.8 39.2 9.8 41.6 9.8 C59.2 9.7 74.7 15.5 87.8 27.1 C98.6 36.8 98.6 36.8 99.4 43.2 C99 46 99 46 97.7 47.6 C95 49.8 92.7 49.6 89.3 49.5 C86 48.8 84.5 47.2 82.1 44.9 C69.5 33.8 54.1 30.4 37.8 30.5 C28.5 30.8 19.9 32.5 11 35 C11.3 35.9 11.6 36.8 11.9 37.7 C12.2 38.8 12.6 40 13 41.2 C13.4 42.3 13.7 43.5 14.1 44.7 C14.9 47.6 15.2 50 15 53 C11.8 54.1 10.2 54.1 7 52.9 C6.4 52.6 5.8 52.3 5.2 52 C-1.2 49 -8 46.6 -14.8 44.4 C-17.8 43.5 -20.7 42.4 -23.5 41.1 C-23.8 41 -23.8 41 -25.5 40.3 C-27 39 -27 39 -28 36.7 C-28 33.5 -27 32.2 -24.8 29.8 C-24.4 29.3 -23.9 28.8 -23.4 28.2 C-22.4 27.1 -21.3 26 -20.3 24.8 C-19.8 24.2 -19.3 23.6 -18.7 23 C-15.1 18.7 -11.8 14.2 -8.4 9.7 C-5.8 6.3 -3.2 3 0 0 Z \" fill=\"#4EE722\" transform=\"translate(162,27)\"/>\n<path d=\"M0 0 C4.3 0 8.6 0 13 0 C14 1 15 2 16 3 C16.3 15.3 16.3 27.5 16.3 39.8 C16.3 43.6 16.3 43.6 16.3 62.6 C16.3 66.6 16.3 66.6 16.2 86.7 C16.2 94.6 16.2 102.6 16.1 110.8 C16.1 130.5 16.1 150.3 16 170 C12 166 12 166 10.2 163.4 C8 161 8 161 0 158 C0 105.9 0 53.7 0 0 Z \" fill=\"#0197F2\" transform=\"translate(323,126)\"/>\n<path d=\"M0 0 C2.5 2.7 4.1 5.9 6 9 C6.9 10.4 7.9 11.8 8.8 13.2 C9.1 13.6 9.1 13.6 10.3 15.5 C11.4 17 12.4 18.5 13.4 20.1 C13.9 20.8 14.3 21.5 14.8 22.2 C15.2 22.8 15.6 23.5 16.1 24.1 C17 26 17 26 17 30 C1.5 38.4 -14.1 46.8 -29.8 54.9 C-31.7 55.8 -33.6 56.8 -35.5 57.8 C-38 59 -38 59 -40.7 59 C-44 57.6 -44.5 56.2 -46 53 C-47 50.6 -47.9 48.2 -48.8 45.8 C-50.6 41.7 -52.7 37.7 -54.8 33.8 C-56.1 30.8 -56.7 29.2 -56 26 C-54 24.2 -54 24.2 -50.9 22.4 C-50.4 22.1 -49.8 21.8 -49.3 21.5 C-37.5 14.7 -25.5 8.2 -13 3 C-11.8 2.4 -10.6 1.9 -9.4 1.3 C-3.6 -0.9 -3.6 -0.9 0 0 Z \" data-part=\"sleeve\" fill=\"__CUFF__\" transform=\"translate(327,293)\"/>\n<path d=\"M0 0 C5.9 5 9.5 12.5 11 20 C11.3 23.1 11.5 26.3 11.6 29.4 C12.2 35.4 13.6 41.2 15 47 C14.7 47 14.7 47 13.1 47.1 C-6.6 47.7 -25.3 48.5 -43 58 C-44.7 58.7 -46.3 59.4 -48 60 C-49.8 54.6 -49.6 49.9 -47.4 44.7 C-37.3 24 -20.6 9.8 0 0 Z \" fill=\"#F7F6F6\" transform=\"translate(220,233)\"/>\n<path d=\"M0 0 C1.5 2 2.9 3.8 4 6 C5 5.7 6 5.3 7 5 C5.4 16.9 2.9 28.6 0.4 40.3 C0.2 41.3 0.2 41.3 -0.9 46.3 C-1.9 51.2 -3 56.1 -4 61 C-3.3 61 -3.3 61 0.3 61 C21.2 61.1 35 70.9 50 84.6 C52.4 86.7 54.7 88.8 57 91 C54.8 93.2 53.9 93.5 51 94 C48 94 48 94 46.6 92.8 C46.1 92.3 45.6 91.7 45.1 91.1 C34.1 79.7 21.1 70.8 4.9 69.7 C3.5 69.6 2.1 69.5 0.6 69.4 C-0.1 69.4 -0.8 69.4 -1.6 69.3 C-3.4 69.2 -5.2 69.1 -7 69 C-7.1 70.3 -7.2 71.6 -7.4 72.9 C-7.9 77.7 -8.9 82.3 -10 87 C-8.7 87 -7.4 86.9 -6.1 86.9 C-4.4 86.9 -2.7 86.9 -1 87 C-0.6 87 -0.6 87 1.4 87.1 C10 88 15.4 94 21 100 C21.5 100.5 22 101 22.5 101.6 C23.9 103.1 23.9 103.1 26 106 C25.9 110.7 22 114.6 19 118 C15.8 121 13.4 122.9 9 123.3 C1.8 120.2 -2.1 112.4 -6.4 106.1 C-10 100.8 -14.2 96.2 -18.7 91.7 C-20.9 89.1 -22 87.2 -23 84 C-22.5 83.7 -22.5 83.7 -20 82 C-17.8 82.4 -17.8 82.4 -16 83 C-15.2 80 -15 77.5 -15.1 74.4 C-15.1 69.7 -14.1 65.6 -12.9 61.2 C-10 49.4 -7.6 37.4 -5.3 25.5 C-5 24 -4.7 22.5 -4.5 21 C-4.2 19.7 -3.9 18.4 -3.7 17 C-3 14 -3 14 -2 13 C-1.6 10.8 -1.3 8.6 -0.9 6.4 C-0.8 5.2 -0.6 4 -0.4 2.8 C-0.3 1.9 -0.1 1 0 0 Z \" fill=\"#10161F\" transform=\"translate(255,112)\"/>\n<path d=\"M0 0 C0.3 0 0.7 0 1 0 C1.3 3 1.7 5.9 2 9 C2.7 9 3.3 9 4 9 C4.3 8.3 4.7 7.7 5 7 C5 7.8 5.1 8.6 5.1 9.4 C5.2 12.9 5.3 16.4 5.4 19.9 C5.5 21.1 5.5 22.3 5.6 23.6 C5.6 24.2 5.6 24.2 5.7 27.1 C5.7 28.2 5.8 29.3 5.8 30.4 C6 33 6 33 7 35 C7.1 38.6 7.1 42.3 7.1 45.9 C7.1 48.1 7.1 50.3 7.1 52.6 C7.1 54.9 7.1 57.2 7.1 59.6 C7.1 60.8 7.1 60.8 7 66.7 C7 72.5 7 78.2 7 84 C8.1 83.5 9.2 83 10.3 82.6 C29.5 74.4 52.6 74.4 73 77 C73 77.3 73 77.7 73 78 C67.4 79.9 62.5 80.2 56.6 80.1 C55.7 80.1 54.9 80.1 54.1 80.1 C52 80.1 50 80 48 80 C50.9 82.9 53.1 82.4 57.1 82.6 C58.4 82.7 59.7 82.8 61 82.9 C61.5 82.9 61.5 82.9 64 83 C64 83.3 64 83.7 64 84 C63.5 84 63.5 84 61.2 84.1 C57 84.3 52.7 84.5 48.4 84.8 C47.7 84.8 47.7 84.8 44 84.9 C34.2 85.5 25.4 87.1 16 90 C15.5 90.2 15.5 90.2 12.9 90.9 C11.3 91.4 9.7 91.9 8.1 92.4 C5.4 93.2 2.8 93.7 0 94 C-0.3 93.7 -0.7 93.3 -1 93 C-1.1 88.8 -1.1 84.6 -1.1 80.4 C-1.1 77.8 -1.1 75.2 -1.1 72.4 C-1.1 69.6 -1.1 66.8 -1.1 63.9 C-1.1 61 -1.1 58.2 -1.1 55.3 C-1.1 36.9 -0.9 18.4 0 0 Z \" fill=\"#021529\" transform=\"translate(51,201)\"/>\n<path d=\"M0 0 C2.4 0.7 2.4 0.7 5 2 C5.8 4.6 5.8 4.6 6 7 C6.6 7 6.6 7 9.9 6.9 C11.6 6.9 13.3 6.9 15 7 C15.4 7 15.4 7 17.4 7.1 C26 8 31.4 14 37 20 C37.2 20.3 37.2 20.3 38.5 21.6 C39.9 23.1 39.9 23.1 42 26 C41.9 30.7 38 34.6 35 38 C31.8 41 29.4 42.9 25 43.3 C17.8 40.2 13.9 32.4 9.6 26.1 C6 20.8 1.8 16.2 -2.7 11.7 C-4.9 9.1 -6 7.2 -7 4 C-6 3.3 -5 2.7 -4 2 C-1.8 2.4 -1.8 2.4 0 3 C0 2 0 1 0 0 Z \" fill=\"#0E1119\" transform=\"translate(239,192)\"/>\n<path d=\"M0 0 C0.3 0 0.7 0 1 0 C1 8.9 1 17.8 1 27 C3.3 26 5.6 25 8 24 C27 18.1 47.4 17.5 67 20 C67 20.3 67 20.7 67 21 C61.4 22.9 56.5 23.2 50.6 23.1 C49.7 23.1 48.9 23.1 48.1 23.1 C46 23.1 44 23 42 23 C44.9 25.9 47.1 25.4 51.1 25.6 C52.4 25.7 53.7 25.8 55 25.9 C55.5 25.9 55.5 25.9 58 26 C58 26.3 58 26.7 58 27 C57.5 27 57.5 27 55.2 27.1 C51 27.3 46.7 27.5 42.4 27.8 C41.7 27.8 41.7 27.8 38 27.9 C29.4 28.4 21.6 29.6 13.4 32.1 C9.9 33 6.6 33.7 3 34 C0.8 31.8 0.5 31 0 28 C-0.1 25.8 -0.1 23.7 -0.1 21.5 C-0.1 20.2 -0.1 19 -0.1 17.7 C-0.1 16.4 -0.1 15.1 -0.1 13.8 C-0.1 12.4 -0.1 11.1 -0 9.8 C-0 6.5 -0 3.3 0 0 Z \" fill=\"#0E1C29\" transform=\"translate(57,258)\"/>\n<path d=\"M0 0 C1.2 0.1 2.5 0.2 3.7 0.2 C7.2 0.5 10.6 0.7 14 1 C14 1.3 14 1.7 14 2 C12.7 2.1 11.4 2.2 10.1 2.4 C6.2 2.8 6.2 2.8 4 5 C7.6 5.2 7.6 5.2 26 6 C26 6.3 26 6.7 26 7 C25.2 7 24.4 7 23.6 7 C-14.1 7.8 -14.1 7.8 -28 15 C-29.7 15.7 -31.3 16.4 -33 17 C-33.7 16.3 -34.3 15.7 -35 15 C-34.3 13.7 -33.7 12.4 -33 11 C-33.7 10.3 -34.3 9.7 -35 9 C-24.3 2.8 -12.4 -1 0 0 Z \" fill=\"#0C1827\" transform=\"translate(212,281)\"/>\n<path d=\"M0 0 C1 0 2 0.1 3 0.1 C4 0.1 5 0.2 6 0.2 C6.4 0.2 6.4 0.2 8.3 0.3 C8.3 1.9 8.3 3.6 8.3 5.3 C7.2 5.4 6.1 5.4 5 5.5 C1.3 6.3 1.3 6.3 -0.4 8.4 C-2 11.9 -2.1 14.5 -2.2 18.3 C-2.2 19.6 -2.2 20.9 -2.3 22.3 C-2.3 23.7 -2.3 25.1 -2.3 26.5 C-2.4 29.2 -2.4 32 -2.5 34.7 C-2.5 35.3 -2.5 35.3 -2.5 38.4 C-2.7 41.3 -2.7 41.3 -3.7 43.3 C-3.9 51.3 -4 59.3 -4 67.3 C-4.1 72.2 -4.1 77.2 -4.1 82.2 C-4.2 87.4 -4.2 92.6 -4.3 97.9 C-4.3 103.1 -4.3 108.3 -4.4 113.6 C-4.5 126.5 -4.6 139.4 -4.7 152.3 C-5 152.3 -5.4 152.3 -5.7 152.3 C-5.8 127.5 -5.8 102.8 -5.9 78 C-5.9 70.9 -5.9 63.8 -6 56.5 C-6 49.8 -6 43.1 -6 36.2 C-6 30 -6 23.7 -6 17.3 C-5.9 12.7 -5.8 8.1 -5.7 3.3 C-2.7 0.3 -2.7 0.3 0 0 Z \" fill=\"#159EDE\" transform=\"translate(42.69921875,125.70703125)\"/>\n<path d=\"M0 0 C4.4 -0.4 8.8 -0.5 12.6 2.1 C16 5.1 19 8.5 22 12 C20.3 15.7 18.3 17.6 15 20 C10.6 17 8.2 13.6 5.4 9.2 C4 7 4 7 1.6 4.1 C0 2 0 2 0 0 Z \" data-part=\"skin\" fill=\"__SKIN__\" transform=\"translate(251,207)\"/>\n<path d=\"M0 0 C0.9 0 1.8 0 2.7 0 C3.6 0 4.5 0 5.4 0 C7.8 0.1 7.8 0.1 10.8 1.1 C12 3.2 12 3.2 12.8 5.1 C10.8 7.1 10.8 7.1 7.6 7.4 C6.4 7.3 5.1 7.3 3.8 7.3 C2.6 7.3 1.3 7.3 0 7.3 C-3.2 7.1 -3.2 7.1 -5.2 6.1 C-8.4 5.9 -11.6 5.8 -14.8 5.7 C-16.8 5.6 -16.8 5.6 -20.2 5.1 C-20.8 4.1 -21.5 3.2 -22.2 2.1 C-21.2 1.1 -21.2 1.1 -19.4 1 C-19.1 1 -19.1 1 -17.2 1.1 C-16.4 1.1 -15.6 1.1 -14.7 1.1 C-13.9 1.1 -13.9 1.1 -9.6 1.2 C-8.8 1.2 -8 1.2 -7.2 1.2 C-6.8 1.2 -6.8 1.2 -4.9 1.2 C-2.6 1.1 -2.4 0.1 0 0 Z \" fill=\"#020D17\" transform=\"translate(120.1796875,278.8671875)\"/>\n<path d=\"M0 0 C1.5 2 2.9 3.8 4 6 C5 5.7 6 5.3 7 5 C5.9 12.7 4.6 20.4 3 28 C2.3 27.3 1.7 26.7 1 26 C0 26.3 -1 26.7 -2 27 C-4.3 23.6 -4.2 22.8 -3.7 18.9 C-3.6 18 -3.5 17.1 -3.4 16.2 C-3 14 -3 14 -2 13 C-1.6 10.8 -1.3 8.6 -0.9 6.4 C-0.8 5.2 -0.6 4 -0.4 2.8 C-0.3 1.9 -0.1 1 0 0 Z \" fill=\"#0B131D\" transform=\"translate(255,112)\"/>\n<path d=\"M0 0 C1 0 2 0 3 0.1 C3.5 0.1 3.5 0.1 6.1 0.1 C6.8 0.1 7.6 0.2 8.4 0.2 C8.4 1.8 8.4 3.5 8.4 5.2 C7.3 5.3 6.2 5.3 5.1 5.4 C1.4 6.2 1.4 6.2 -0.3 8.3 C-1.9 11.8 -2 14.4 -2 18.2 C-2.1 19.5 -2.1 20.8 -2.1 22.2 C-2.1 23.6 -2.2 25 -2.2 26.4 C-2.2 29.1 -2.2 31.9 -2.3 34.6 C-2.3 35.8 -2.3 37 -2.3 38.3 C-2.6 41.2 -2.6 41.2 -4.6 43.2 C-4.7 36.4 -4.7 29.6 -4.7 22.8 C-4.7 20.9 -4.8 18.9 -4.8 16.9 C-4.8 15.1 -4.8 13.3 -4.8 11.4 C-4.8 9.7 -4.8 7.9 -4.8 6.2 C-4.5 0.3 -4.5 0.3 0 0 Z \" fill=\"#3AB7F8\" transform=\"translate(42.6015625,125.8046875)\"/>\n<path d=\"M0 0 C0 0.3 0 0.7 0 1 C-1.3 1.1 -2.6 1.2 -3.9 1.4 C-7.8 1.8 -7.8 1.8 -10 4 C-2.7 4.3 4.5 4.7 12 5 C12 5.3 12 5.7 12 6 C-0.9 6.3 -13.7 6.7 -27 7 C-25.7 6.3 -24.4 5.7 -23 5 C-23.3 4.3 -23.7 3.7 -24 3 C-26.3 2.6 -28.7 2.3 -31 2 C-22.3 -3.8 -9.8 -0.8 0 0 Z \" fill=\"#0D1E2D\" transform=\"translate(226,282)\"/>\n<path d=\"M0 0 C7.6 0 15.2 0 23 0 C22.3 1.3 21.7 2.6 21 4 C21.3 4.7 21.7 5.3 22 6 C14.1 6 6.2 6 -2 6 C-2 5.7 -2 5.3 -2 5 C-0.9 4.7 0.3 4.4 1.4 4.1 C5 3 5 3 6 2 C5 1.8 5 1.8 0 1 C0 0.7 0 0.3 0 0 Z \" fill=\"#01060E\" transform=\"translate(212,281)\"/>\n<path d=\"M0 0 C10.6 0.8 10.6 0.8 15 3 C15 6 15 6 13.8 7.7 C11.6 9.3 10.4 9.3 7.7 9.2 C6.9 9.2 6.1 9.2 5.3 9.2 C2.5 9 -0.2 8.6 -3 8 C-0.6 6.1 1.1 5 4 4 C3.7 3 3.3 2 3 1 C2 0.7 1 0.3 0 0 Z \" fill=\"#12212F\" transform=\"translate(128,279)\"/>\n<path d=\"M0 0 C0.3 0 0.7 0 1 0 C1 0.6 1.1 1.2 1.1 1.8 C1.2 2.6 1.3 3.4 1.4 4.2 C1.4 5 1.5 5.8 1.6 6.6 C2 9.1 2.9 10.8 4 13 C4.5 15.7 4.5 18.3 4 21 C2 23.5 2 23.5 0 25 C-0.9 19.2 -1 13.9 -0.6 8 C-0.5 7.2 -0.5 6.5 -0.4 5.7 C-0.3 3.8 -0.1 1.9 0 0 Z \" fill=\"#040810\" transform=\"translate(317,227)\"/>\n<path d=\"M0 0 C1.9 -0.1 3.8 -0.1 5.8 -0.2 C6.3 -0.2 6.3 -0.2 9 -0.3 C12.3 0 13.6 0.8 16 3 C14.3 3.7 12.7 4.3 11 5 C11 5.3 11 5.7 11 6 C9.7 6 8.5 6.1 7.2 6.1 C6.5 6.1 5.8 6.2 5 6.2 C3 6 3 6 0 4 C0 2.7 0 1.4 0 0 Z \" fill=\"#060F1A\" transform=\"translate(191,284)\"/>\n<path d=\"M0 0 C0.3 0 0.7 0 1 0 C1 8.9 1 17.8 1 27 C3.3 26 5.6 25 8 24 C10.4 24.3 10.4 24.3 12 25 C10.7 26.5 10.7 26.5 9 28 C8 28 7 28 6 28 C5.3 29.3 4.7 30.6 4 32 C2 30.4 2 30.4 0 28 C-0.5 25 -0.5 25 -0.4 21.5 C-0.4 20.2 -0.4 19 -0.4 17.7 C-0.3 16.4 -0.3 15.1 -0.2 13.8 C-0.2 12.4 -0.2 11.1 -0.2 9.8 C-0.1 6.5 -0.1 3.3 0 0 Z \" fill=\"#2C333E\" transform=\"translate(57,258)\"/>\n<path d=\"M0 0 C1.3 0 2.6 0 4 0 C5.3 2.1 6 3.5 5.9 6 C4.7 8.6 3.1 10.1 1 12 C-1.3 8.5 -1.7 6.1 -2 2 C-1.3 1.3 -0.7 0.7 0 0 Z \" fill=\"#080A0F\" transform=\"translate(229,237)\"/>\n<path d=\"M0 0 C0.7 1 1.3 2 2 3 C3 2.3 4 1.7 5 1 C5 2.3 5 3.6 5 5 C5.7 5 6.3 5 7 5 C6.7 8 6.3 10.9 6 14 C5.3 13.3 4.7 12.7 4 12 C3 12.3 2 12.7 1 13 C-1.3 9.5 -1.1 8.8 -0.6 4.8 C-0.5 3.9 -0.4 3 -0.3 2.1 C-0.2 1.4 -0.1 0.7 0 0 Z \" fill=\"#1A232D\" transform=\"translate(252,126)\"/>\n<path d=\"M0 0 C0.3 0.7 0.7 1.3 1 2 C3.1 2.6 3.1 2.6 5 3 C5 4.7 5 6.3 5 8 C3.1 9.1 3.1 9.1 1 10 C0.3 9.7 -0.3 9.3 -1 9 C-1.1 2.2 -1.1 2.2 0 0 Z \" fill=\"#05070A\" transform=\"translate(257,109)\"/>\n<path d=\"M0 0 C0.3 0 0.7 0 1 0 C0.9 1.5 0.7 3 0.6 4.4 C0.5 5.3 0.4 6.1 0.3 6.9 C0 9 0 9 -1 10 C-1 12.3 -1 14.7 -1 17 C-1.7 17 -2.3 17 -3 17 C-3.3 17.7 -3.7 18.3 -4 19 C-3.6 12.2 -2.4 6.3 0 0 Z \" fill=\"#252C37\" transform=\"translate(260,92)\"/>\n<path d=\"M0 0 C2.2 -0.3 2.2 -0.3 4.6 -0.2 C5.4 -0.2 6.3 -0.1 7.1 -0.1 C7.4 -0.1 7.4 -0.1 9 0 C9 1 9 2 9 3 C5.4 3 1.7 3 -2 3 C-1.3 2 -0.7 1 0 0 Z \" fill=\"#01111F\" transform=\"translate(218,283)\"/>\n<path d=\"M0 0 C0.6 0 0.6 0 3.8 0.1 C3.8 0.5 3.8 0.8 3.8 1.1 C2.7 1.4 1.7 1.7 0.6 1.9 C-2.8 3 -4.6 3.9 -7.2 6.1 C-7.2 4.8 -7.2 3.5 -7.2 2.1 C-4.1 0.1 -3.5 -0.1 0 0 Z \" data-part=\"skin\" fill=\"__SKIN__\" transform=\"translate(222.1875,195.875)\"/>\n<path d=\"M0 0 C0.3 0 0.7 0 1 0 C1 2 1 4 1 6 C1.8 6.3 1.8 6.3 6 8 C4.6 9.5 4.6 9.5 3 11 C2.3 11 1.7 11 1 11 C-0.3 7.2 -0.1 4.1 0 0 Z \" fill=\"#D2D3D6\" transform=\"translate(171,282)\"/>\n<path d=\"M0 0 C0.3 0 0.7 0 1 0 C1.7 3.6 2.3 7.3 3 11 C1 10.3 -1 9.7 -3 9 C-2.3 8.7 -1.7 8.3 -1 8 C-0.6 6.2 -0.6 6.2 -0.4 3.9 C-0.3 2.6 -0.1 1.3 0 0 Z \" fill=\"#BFC0C5\" transform=\"translate(161,280)\"/>\n<path d=\"M0 0 C1 0.3 2 0.7 3 1 C0.3 3.7 -2.3 6.3 -5 9 C-5.7 8.7 -6.3 8.3 -7 8 C-4.7 5.4 -2.4 2.7 0 0 Z \" fill=\"#4CD82B\" transform=\"translate(162,27)\"/>\n<path d=\"M0 0 C-0.7 1.3 -1.3 2.6 -2 4 C-5 3.4 -6.4 2.7 -9 1 C-5.8 -0.1 -3.3 -0.1 0 0 Z \" fill=\"#04080E\" transform=\"translate(83,280)\"/>\n<path d=\"M0 0 C0.7 0.7 1.3 1.3 2 2 C-1.4 2.6 -1.4 2.6 -5 3 C-5.7 2.3 -6.3 1.7 -7 1 C-3.4 -1.1 -3.4 -1.1 0 0 Z \" fill=\"#011D35\" transform=\"translate(65,289)\"/>\n<path d=\"M0 0 C1.6 1.8 1.6 1.8 3 4 C2.7 7 2.2 7.8 0 10 C-1 6.3 -1 3.7 0 0 Z \" fill=\"#2C313C\" transform=\"translate(255,112)\"/>\n<path d=\"M0 0 C0.6 0 0.6 0 3.8 0.1 C3.8 0.4 3.8 0.7 3.8 1.1 C-0.3 2.4 -3.9 3.3 -8.2 3.1 C-7.9 2.4 -7.5 1.7 -7.2 1.1 C-4.4 0.1 -2.8 -0 0 0 Z \" fill=\"#19202A\" transform=\"translate(120.1875,277.9375)\"/>\n<path d=\"M0 0 C1.1 1.7 1.1 1.7 2 4 C1.5 6.4 1.5 6.4 0.6 8.8 C0.3 9.5 0 10.3 -0.3 11.2 C-0.5 11.8 -0.8 12.4 -1 13 C-1.3 13 -1.7 13 -2 13 C-1.9 11.4 -1.7 9.8 -1.6 8.2 C-1.5 7.3 -1.4 6.4 -1.3 5.5 C-1 3 -1 3 0 0 Z \" fill=\"#030712\" transform=\"translate(250,143)\"/>\n<path d=\"M0 0 C1 3.4 1.3 6.5 1 10 C0 10.7 -1 11.3 -2 12 C-1.9 10.6 -1.7 9.1 -1.6 7.7 C-1.5 6.9 -1.4 6.1 -1.3 5.3 C-1 3 -1 3 0 0 Z \" fill=\"#515964\" transform=\"translate(248,147)\"/></g>","handturnkey":"<g transform=\"translate(11.29245283018868 11.29245283018868) scale(0.9602425876010782)\"><path d=\"M0 0 C5.3 -0 10.5 -0 15.9 -0.1 C20.9 -0.1 25.9 -0.1 31.1 -0.1 C35.7 -0.1 40.3 -0.1 45.1 -0.1 C55.3 0.2 62.5 1.3 70.4 7.5 C74.9 12 76.3 17.1 77.2 23.2 C77.3 25.7 77.3 28.2 77.3 30.6 C77.3 32 77.3 33.4 77.3 34.8 C77.3 36.2 77.3 37.7 77.2 39.1 C77.2 40.6 77.2 42 77.2 43.5 C77.2 47.1 77.2 50.7 77.2 54.2 C77.7 53.9 78.2 53.6 78.6 53.3 C98.2 40.9 118.4 31.5 142.2 33.2 C162.4 36.9 181.2 49 197.2 61.2 C197.9 61.8 198.7 62.4 199.4 63 C213.8 74.6 217.7 95 221.8 112.1 C222.5 115.2 223.3 118.4 224.1 121.5 C224.4 123 224.8 124.5 225.2 126.1 C226.5 131.4 227.8 136.7 229.2 142 C229.5 142.8 229.7 143.5 229.9 144.3 C230.3 146 230.7 147.6 231.2 149.2 C231.8 149.4 232.4 149.5 233 149.6 C241 151.1 241 151.1 244.1 155 C244.7 155.8 245.4 156.6 246 157.4 C246.7 158.4 247.5 159.3 248.2 160.2 C249.1 161.4 250 162.5 250.9 163.6 C253.3 166.6 255.6 169.6 257.9 172.6 C259 174.1 260.2 175.5 261.3 176.9 C263 179 264.6 181.1 266.2 183.2 C266.6 183.8 266.6 183.8 268.6 186.4 C270.6 190 270.7 192.1 270.2 196.2 C268.1 199 268.1 199 265.1 201.5 C264.5 202 264 202.4 263.4 202.9 C258.3 207.3 253 211.4 247.7 215.5 C244.2 218.2 240.8 221.1 237.4 224 C233.3 227.5 229.1 230.9 224.8 234.2 C222.6 235.9 220.4 237.7 218.3 239.5 C217.6 240 216.9 240.6 216.2 241.2 C214.7 242.4 213.3 243.5 211.9 244.7 C202.8 252.2 202.8 252.2 197.1 252.2 C193.3 251 191.8 249.3 189.2 246.2 C188.9 246 188.9 246 187.7 244.6 C183.1 239.5 179 234.1 175 228.6 C173.8 226.9 172.6 225.3 171.4 223.6 C171.1 223.2 171.1 223.2 169.7 221.3 C168.5 219.6 167.1 218 165.8 216.4 C164.1 214.2 163.7 213 163.5 210.2 C163.4 209.6 163.4 208.9 163.3 208.2 C163.2 206.6 163.2 205 163.1 203.4 C162.2 201.2 162.2 201.2 159.1 199.8 C157.4 199.2 155.8 198.7 154.2 198.2 C133.3 191.7 121 182 108.2 164.2 C102.9 157.3 97.1 152.9 89.8 148.5 C85.7 146 81.9 143.2 78.2 140.2 C78.2 140.9 78.2 141.6 78.1 142.3 C78.1 145.4 78 148.5 77.9 151.6 C77.9 152.2 77.9 152.2 77.8 154.8 C77.5 164.1 76.5 172.8 69.9 179.8 C52.8 194.2 20.1 186.5 0 186.5 C-5.3 186.5 -10.6 186.5 -16 186.6 C-18.6 186.6 -18.6 186.6 -31.4 186.6 C-36 186.6 -40.7 186.6 -45.5 186.6 C-63.7 186 -63.7 186 -71.3 179 C-88.2 159.4 -78.1 117.2 -78.1 94.2 C-78.2 87.5 -78.2 80.8 -78.2 73.9 C-78.2 67.5 -78.2 61.1 -78.2 54.5 C-78.3 48.6 -78.3 42.6 -78.3 36.6 C-77.6 16.1 -77.6 16.1 -71.6 8.4 C-52.1 -6.7 -23.2 0 0 0 Z \" fill=\"#05101B\" transform=\"translate(98.8125,101.75)\"/>\n<path d=\"M0 0 C5.2 -0 10.4 -0.1 15.8 -0.1 C20.8 -0.1 25.8 -0.1 30.9 -0.1 C35.5 -0.1 40.1 -0.1 44.8 -0.2 C55.8 0.3 55.8 0.3 62.8 4.3 C66 7.9 67.7 10 67.9 14.9 C67.9 16.5 67.9 18 67.8 19.6 C67.8 21.3 67.8 22.9 67.8 24.6 C67.8 26.4 67.8 28.1 67.8 29.9 C67.8 31.7 67.8 33.4 67.8 35.3 C67.8 39.6 67.8 44 67.8 48.3 C67.4 48.5 67.4 48.5 65.7 49.3 C56.4 53.8 50.4 59 45.8 68.3 C44.4 68.3 43.1 68.3 41.8 68.3 C41.6 67.7 41.5 67.1 41.3 66.4 C38.6 55.9 32.5 48.6 23.8 42.3 C20.5 40.7 17.2 39.4 13.8 38.3 C13.5 38.2 13.5 38.2 12 37.7 C2 35.8 -9.3 36.4 -18.2 41.3 C-30.9 49.1 -40.2 59.8 -44.7 74.1 C-47.7 86.4 -47.7 99.8 -41.7 111.2 C-35.6 121.4 -28.4 128.6 -16.9 132.4 C-6.4 135 5 134.1 14.8 129.3 C22 124.8 28.6 118.5 32.5 110.8 C35.2 107.9 36.1 107.7 40 107.2 C43 107.4 43 107.4 45.8 108.3 C48.1 110.8 49.8 113.5 51.6 116.4 C55.5 121.8 61.5 125.2 67.8 127.3 C67.9 132.2 67.9 137.1 68 141.9 C68 143.3 68.1 144.7 68.1 146.1 C68.1 147.5 68.1 148.8 68.1 150.2 C68.2 151.4 68.2 152.6 68.2 153.9 C67.5 159.1 65 162.2 61.2 165.6 C47.7 175 15.7 168.6 -0.1 168.6 C-5.3 168.7 -10.6 168.7 -16.1 168.7 C-21.1 168.7 -26.1 168.7 -31.3 168.7 C-35.9 168.8 -40.6 168.8 -45.3 168.8 C-56.3 168.3 -56.3 168.3 -62.2 164.3 C-76.6 148 -67.5 105.9 -67.5 85.6 C-67.5 78.8 -67.5 72 -67.6 65 C-67.6 58.6 -67.6 52.1 -67.6 45.4 C-67.6 39.4 -67.6 33.5 -67.6 27.3 C-67.2 9.7 -67.2 9.7 -62.8 4.6 C-48 -6.5 -17.4 0 0 0 Z \" fill=\"#00A7B3\" transform=\"translate(98.25,110.6875)\"/>\n<path d=\"M0 0 C0.7 0.3 1.4 0.7 2.1 1 C12.5 6 21.9 12 31 19 C31.8 19.6 32.6 20.2 33.4 20.8 C49 33.4 52.9 58.4 56.4 77.1 C57.5 82.1 58.9 87 60.2 92 C63.3 103.3 63.3 103.3 63 108 C61.2 110.5 61.2 110.5 58.4 112.4 C57.9 112.7 57.9 112.7 55.4 114.6 C54.8 115 54.3 115.4 53.7 115.8 C50.8 117.9 48 120.1 45.2 122.3 C44.6 122.8 44 123.2 43.4 123.7 C34.5 130.7 26 138.1 17.6 145.7 C15.9 147.1 14.1 148.1 12 149 C11.2 148.2 10.4 147.5 9.5 146.7 C5.8 143.5 2 142.6 -2.8 141.5 C-20.1 137 -30.7 128.5 -41.2 114.2 C-47.7 105.5 -55 99.4 -64.3 93.7 C-76.5 86.1 -76.5 86.1 -79.4 79.1 C-80.5 75.3 -80.9 71.9 -80 68 C-78.1 64.6 -75.9 61.7 -72.1 60.3 C-62.3 58.8 -55.4 60.6 -47 66 C-44.1 68.2 -41.4 70.5 -38.6 72.8 C-29.3 80.6 -29.3 80.6 -23.3 81.6 C-18.3 80.7 -15.2 79.4 -11.9 75.6 C-8 69.1 -6.1 61.4 -5 54 C-4.9 53.6 -4.9 53.6 -4.4 51.4 C-4.1 48.2 -4.1 46.1 -5 43 C-8.4 39.2 -12.2 36.3 -16.3 33.3 C-19.6 30.7 -22.5 27.6 -25.5 24.5 C-28.5 22.7 -30.4 22.8 -33.8 23.5 C-37.5 24.4 -41.1 25.6 -44.6 27 C-52.9 30.1 -61 32.2 -70 31 C-73 29.7 -74.6 28.3 -77 26 C-78.2 22.4 -78.3 19.8 -78 16 C-74.1 10.3 -68.8 7.4 -63 4 C-62.2 3.5 -61.5 3.1 -60.7 2.6 C-41.2 -8 -20 -9.7 0 0 Z \" data-part=\"skin\" fill=\"__SKIN__\" transform=\"translate(258,150)\"/>\n<path d=\"M0 0 C5.2 4.5 9.9 9.4 14.2 14.8 C19 13.9 19 13.9 21.1 12.7 C24.4 11.3 27.7 11.2 31.2 11.8 C34 13.6 35.7 14.8 37.2 17.8 C37.7 26.9 35.2 35.1 33 43.9 C32.6 45.5 32.2 47.2 31.8 48.8 C31.6 49.6 31.6 49.6 30.6 53.6 C30.2 55 29.9 56.4 29.5 57.9 C28.2 61.8 26.7 64.6 24.2 67.8 C20.9 69.4 17.8 69.3 14.2 68.8 C9.3 67.3 4.6 65.5 -0.1 63.6 C-1.4 63.1 -2.7 62.6 -4 62.1 C-19 56.3 -19 56.3 -24.8 52.8 C-26.4 49.6 -26.2 46.3 -25.8 42.8 C-23.4 38.9 -20.7 36.9 -16.8 34.8 C-17 32.4 -17 32.4 -17.8 29.8 C-19.1 29.1 -20.4 28.4 -21.8 27.8 C-23.1 26.8 -24.4 25.9 -25.8 24.9 C-36.5 17.6 -49.1 16 -61.8 16.8 C-65.9 17.4 -69.8 18.5 -73.8 19.8 C-74.7 20.1 -75.7 20.4 -76.7 20.7 C-86.4 24.3 -93.6 30.5 -101.5 37 C-105.3 39.9 -108.8 40.1 -113.5 40 C-117.1 39.6 -119.1 38.3 -121.8 35.8 C-124.2 31.6 -125.5 27.9 -124.6 23 C-119 8.8 -102.8 -1.5 -89.8 -8.2 C-60.5 -21.6 -25.6 -20.7 0 0 Z \" fill=\"#4EE823\" transform=\"translate(211.76171875,54.23046875)\"/>\n<path d=\"M0 0 C3.5 0.8 4.8 2.6 7.2 5.3 C7.6 5.8 8 6.3 8.5 6.8 C12.3 11.2 15.8 15.9 19.3 20.7 C22.3 24.7 25.4 28.6 28.4 32.5 C26.9 36.3 24.7 38.2 21.6 40.7 C20.6 41.5 19.6 42.2 18.6 43.1 C18.1 43.5 17.5 43.9 17 44.3 C14.4 46.4 11.9 48.5 9.4 50.6 C5.1 54.2 0.7 57.8 -3.7 61.3 C-7.4 64.2 -11 67.1 -14.6 70 C-20.5 74.9 -26.5 79.7 -32.6 84.5 C-35.6 83.2 -37.4 81.9 -39.5 79.3 C-40 78.6 -40.5 78 -41.1 77.3 C-41.6 76.6 -42.2 75.9 -42.7 75.2 C-43.3 74.5 -43.9 73.7 -44.5 73 C-48.7 67.7 -52.9 62.2 -56.9 56.7 C-58.6 54.5 -58.6 54.5 -59.6 53.5 C-60.1 50.9 -60.1 50.9 -59.6 47.5 C-57.6 44.9 -55.2 42.8 -52.7 40.7 C-52 40.1 -51.3 39.4 -50.6 38.8 C-45.4 34.2 -40.1 29.8 -34.6 25.5 C-32.9 24.2 -31.2 22.9 -29.6 21.5 C-28.7 20.9 -27.9 20.2 -27.1 19.5 C-25.4 18.2 -23.8 16.9 -22.1 15.6 C-19.6 13.6 -17.1 11.5 -14.6 9.5 C-14.3 9.3 -14.3 9.3 -13 8.3 C-11.4 7 -9.8 5.8 -8.2 4.5 C-7.8 4.2 -7.8 4.2 -5.3 2.2 C-2.6 0.5 -2.6 0.5 0 0 Z \" data-part=\"sleeve\" fill=\"__CUFF__\" transform=\"translate(331.55859375,260.453125)\"/>\n<path d=\"M0 0 C5.2 4.5 9.9 9.4 14.2 14.8 C19 13.9 19 13.9 21.1 12.7 C24.4 11.3 27.7 11.2 31.2 11.8 C34 13.6 35.7 14.8 37.2 17.8 C37.7 26.9 35.2 35.1 33 43.9 C32.6 45.5 32.2 47.2 31.8 48.8 C31.6 49.6 31.6 49.6 30.6 53.6 C30.2 55 29.9 56.4 29.5 57.9 C28.2 61.8 26.7 64.6 24.2 67.8 C20.9 69.4 17.8 69.3 14.2 68.8 C9.3 67.3 4.6 65.5 -0.1 63.6 C-1.4 63.1 -2.7 62.6 -4 62.1 C-19 56.3 -19 56.3 -24.8 52.8 C-26.4 49.6 -26.2 46.3 -25.8 42.8 C-23.4 38.9 -20.7 36.9 -16.8 34.8 C-17 32.4 -17 32.4 -17.8 29.8 C-19.1 29.1 -20.4 28.4 -21.8 27.8 C-23.1 26.8 -24.4 25.9 -25.8 24.9 C-36.5 17.6 -49.1 16 -61.8 16.8 C-65.9 17.4 -69.8 18.5 -73.8 19.8 C-74.7 20.1 -75.7 20.4 -76.7 20.7 C-86.4 24.3 -93.6 30.5 -101.5 37 C-105.3 39.9 -108.8 40.1 -113.5 40 C-117.1 39.6 -119.1 38.3 -121.8 35.8 C-124.2 31.6 -125.5 27.9 -124.6 23 C-119 8.8 -102.8 -1.5 -89.8 -8.2 C-60.5 -21.6 -25.6 -20.7 0 0 Z M-113.9 19.7 C-116.4 22.5 -116.7 23.4 -117 27.3 C-116.9 28.4 -116.8 29.6 -116.8 30.8 C-113.8 32.8 -113.8 32.8 -111.1 33.3 C-106.8 32.6 -105.2 30.8 -102.2 27.9 C-89.2 16.3 -73 8.7 -55.4 8.4 C-49.9 8.6 -45 9.3 -39.8 10.8 C-39.4 10.8 -39.4 10.8 -37.5 11.3 C-26.4 13.9 -16.5 21 -9.2 29.6 C-7.7 31.9 -6.7 34.2 -5.8 36.8 C-6.6 37.3 -7.5 37.8 -8.4 38.4 C-9.5 39.1 -10.6 39.8 -11.8 40.5 C-12.9 41.2 -14 41.9 -15.1 42.6 C-16 43.3 -16.9 44 -17.8 44.8 C-17.8 46.1 -17.8 47.4 -17.8 48.8 C-10.6 51.7 -3.3 54.4 4.1 57 C5.1 57.4 6.1 57.7 7.1 58.1 C8.1 58.5 9.1 58.8 10.1 59.2 C10.9 59.5 11.8 59.8 12.7 60.1 C15.3 60.8 17.5 60.9 20.2 60.8 C21.7 54.9 23.2 49 24.7 43.1 C25 42.2 25 42.2 26 38 C26.4 36.4 26.9 34.8 27.3 33.1 C27.5 32.4 27.5 32.4 28.4 28.6 C29.1 25.5 29.4 22.9 29.2 19.8 C27.6 19.1 27.6 19.1 25.2 18.8 C22.8 20 22.8 20 20.2 21.8 C15.8 24.8 15.8 24.8 13.1 24.7 C10.6 23.5 9.6 22 8.1 19.8 C-3 5 -17.6 -4.1 -35.5 -8.5 C-66 -13.6 -92.7 -1.9 -113.9 19.7 Z \" fill=\"#021416\" transform=\"translate(211.76171875,54.23046875)\"/>\n<path d=\"M0 0 C0 0.7 0.1 1.4 0.1 2.2 C0.4 8.2 0.8 12.4 5 17 C10.2 21.3 14.4 22.5 21.1 22.3 C22 22.2 22.9 22.2 23.9 22.1 C25.7 22 27.6 21.9 29.5 21.9 C30.3 21.8 31.1 21.8 32 21.7 C32.6 21.8 33.3 21.9 34 22 C36.5 25.7 36.2 28.4 36.1 32.7 C36.1 33.4 36.1 34.1 36.1 34.8 C36.1 36.5 36 38.3 36 40 C33 41 33 41 29.5 39.6 C23.4 37.2 17.5 36.9 11.2 38.8 C6.3 41 2.4 43.6 -0.2 48.4 C-1.9 54.1 -1.3 60.2 -1 66 C-10.1 64.9 -14.3 61 -20.3 54.3 C-22 51.9 -23 49.8 -24 47 C-25 47 -26 47 -27.1 47 C-31.7 46.9 -36.2 46.8 -40.8 46.7 C-42.4 46.7 -44 46.6 -45.7 46.6 C-47.2 46.6 -48.7 46.5 -50.3 46.5 C-51.7 46.5 -53.1 46.5 -54.5 46.4 C-58 46 -58 46 -59.8 44.5 C-60.2 44 -60.6 43.5 -61 43 C-63.9 42.5 -63.9 42.5 -67.1 42.4 C-69.1 42.3 -71 42.2 -73 42 C-73.3 41.7 -73.7 41.3 -74 41 C-74.1 38.2 -74 35.5 -73.9 32.8 C-74 30 -74 30 -74.6 27.9 C-75 26 -75 26 -73 22 C-56.8 22 -40.7 22 -24 22 C-23.7 20.3 -23.3 18.7 -23 17 C-18.4 8.9 -9.9 0 0 0 Z \" fill=\"#F7B505\" transform=\"translate(173,165)\"/>\n<path d=\"M0 0 C7.3 4 13.3 9.8 16.6 17.5 C16.6 18.8 16.6 20.1 16.6 21.5 C12.7 21.6 8.9 21.7 5 21.8 C3.9 21.8 2.7 21.9 1.6 21.9 C-6.7 22 -6.7 22 -10.4 19 C-11 18.1 -11.7 17.3 -12.4 16.5 C-15.1 15.6 -17.5 15.8 -20.4 16.5 C-23.5 18.3 -24.9 19.7 -26.7 22.8 C-27.5 26 -27.8 28.2 -27.4 31.5 C-26.7 32.2 -26.1 33 -25.4 33.8 C-21.9 38.8 -22.7 45.4 -22.7 51.3 C-22.6 53.7 -22.6 56.2 -22.5 58.7 C-22.5 59.8 -22.5 60.8 -22.5 62 C-22.4 64.5 -22.4 64.5 -21.4 65.5 C-18.7 65.6 -16 65.5 -13.4 65.5 C-12.7 62.8 -12 60.2 -11.4 57.5 C-5.8 57.1 -5.8 57.1 -3.5 58.9 C-0.9 60.8 0.8 60.9 3.9 61.1 C4.8 61.2 5.7 61.3 6.6 61.3 C7.3 61.4 7.9 61.4 8.6 61.5 C3.8 69.9 -1.5 74.7 -10.5 78.3 C-18.8 80.7 -26.7 80.6 -34.6 77.1 C-44 71.7 -50.1 64.3 -53.6 54 C-56.3 41.8 -54.8 29.3 -48.7 18.3 C-38 1.7 -19.3 -8 0 0 Z \" fill=\"#949FB2\" transform=\"translate(114.359375,157.5390625)\"/>\n<path d=\"M0 0 C1.7 1.1 1.7 1.1 3.2 2.6 C3.5 2.8 3.5 2.8 4.9 4.2 C5.5 4.8 6.1 5.4 6.7 6 C10.9 10.1 15 13.8 19.9 17.1 C22.5 19.2 23.8 20.3 24.7 23.5 C24.8 26.4 24.5 29.1 24 32 C23.8 33.1 23.6 34.1 23.5 35.2 C21.8 43.5 19.5 51.6 13.4 57.6 C9.2 60.1 5.9 60.5 1 60 C-4.6 57.3 -9.2 53 -13.9 48.9 C-21.8 42.2 -29 38.4 -39.5 38.6 C-43.6 39.2 -46.3 40.3 -49.2 43.2 C-51 46 -51 46 -51.4 49.5 C-52 53 -52 53 -54.4 55.9 C-57 58 -57 58 -59 58 C-60 44.6 -60 44.6 -56.6 38.9 C-52.9 34.3 -48.6 31.7 -43 30 C-35.5 28.9 -29 30.5 -22 33 C-21.9 30.6 -21.9 28.2 -21.8 25.8 C-21.8 25.1 -21.8 24.4 -21.7 23.7 C-21.7 20.4 -21.8 18.3 -23.5 15.5 C-23.8 15.3 -23.8 15.3 -25 14 C-24.3 14 -23.7 14 -23 14 C-23.5 13.2 -24 12.4 -24.6 11.6 C-25 10.8 -25.5 9.9 -26 9 C-25 7 -25 7 -23.1 6.1 C-20.5 5.2 -17.9 4.3 -15.2 3.4 C-14.3 3.1 -13.4 2.7 -12.5 2.4 C-11.6 2.1 -10.7 1.8 -9.8 1.5 C-9 1.2 -8.2 0.9 -7.4 0.6 C-4.8 -0.1 -2.7 -0.3 0 0 Z \" fill=\"#0E1117\" transform=\"translate(230,172)\"/>\n<path d=\"M0 0 C5.2 -0 10.4 -0.1 15.8 -0.1 C20.8 -0.1 25.8 -0.1 30.9 -0.1 C35.5 -0.1 40.1 -0.1 44.8 -0.2 C55.8 0.3 55.8 0.3 62.8 4.3 C63.1 5.3 63.4 6.3 63.8 7.3 C60.3 7.3 56.9 7.3 53.3 7.3 C37.8 7.4 22.2 7.4 6.7 7.5 C4 7.5 4 7.5 -9.8 7.5 C-14.9 7.5 -20.1 7.6 -25.4 7.6 C-30.2 7.6 -35 7.6 -39.9 7.7 C-51.2 8.3 -51.2 8.3 -58.2 13.3 C-61 24.4 -59.4 38.5 -59.3 49.6 C-59.3 56.2 -59.3 62.8 -59.3 69.6 C-59.3 76.5 -59.3 83.4 -59.3 90.6 C-59.3 97.5 -59.3 104.5 -59.3 111.6 C-59.3 128.8 -59.3 146.1 -59.2 163.3 C-60.6 163.3 -61.9 163.3 -63.2 163.3 C-70.5 152.4 -67.8 138.2 -67.7 125.5 C-67.7 119 -67.7 112.6 -67.7 105.9 C-67.7 99.2 -67.7 92.4 -67.7 85.4 C-67.7 78.6 -67.7 71.8 -67.7 64.8 C-67.6 10.2 -67.6 10.2 -62.8 4.6 C-48 -6.5 -17.4 0 0 0 Z \" fill=\"#1CB5BE\" transform=\"translate(98.25,110.6875)\"/>\n<path d=\"M0 0 C2.6 2 2.6 2 5.4 4.6 C8.5 7.7 11.6 10.5 15.2 13 C16.9 14.4 16.9 14.4 18 16 C18.4 19.5 17.8 22.6 17 26 C16.9 26.8 16.8 27.6 16.6 28.4 C15.7 33.6 14.1 39.4 10 43 C7.3 43.6 7.3 43.6 4 43 C1.3 41.3 -0.9 39.2 -3.2 37.1 C-4.5 35.9 -5.7 34.8 -7 33.7 C-7.5 33.2 -8 32.7 -8.6 32.2 C-10 31 -10 31 -12 30 C-12 29.7 -12 29.7 -12 28.1 C-12 25.1 -12 22.2 -11.9 19.3 C-11.9 18.3 -11.9 17.3 -11.9 16.3 C-11.9 15.3 -11.9 14.3 -11.9 13.3 C-11.9 12.4 -11.9 11.5 -11.9 10.6 C-12 8 -12.4 5.6 -13 3 C-4.1 -0.6 -4.1 -0.6 0 0 Z \" data-part=\"skin\" fill=\"__SKIN__\" transform=\"translate(228,181)\"/>\n<path d=\"M0 0 C8 -0.1 15.9 -0.1 23.9 -0.1 C26.1 -0.1 28.4 -0.2 30.8 -0.2 C32.9 -0.2 35.1 -0.2 37.3 -0.2 C38.3 -0.2 38.3 -0.2 43.4 -0.2 C44.9 -0.2 46.4 -0.1 48 0 C48.7 0.7 49.3 1.3 50 2 C49.7 3.3 49.3 4.6 49 6 C33.2 6 17.3 6 1 6 C0.7 4 0.3 2 0 0 Z \" fill=\"#8D5F03\" transform=\"translate(99,194)\"/>\n<path d=\"M0 0 C5.5 -0.3 11.1 -0.5 16.6 -0.6 C17.4 -0.7 17.4 -0.7 21.4 -0.9 C25.8 -1 29.7 -1 34 0 C36.5 2.3 37.6 4.3 38.9 7.4 C40.1 10.3 41.7 11.9 44 14 C43.7 15 43.3 16 43 17 C42.7 17.2 42.7 17.2 41 18 C40.8 18.5 40.8 18.5 40 21 C35.1 18.9 32.7 15.4 30 11 C29.1 8 29.1 8 29 6 C28.4 6 28.4 6 25.1 6.1 C22.9 6.2 22.9 6.2 21 6 C20.3 5.3 19.7 4.7 19 4 C19.3 3.3 19.7 2.7 20 2 C13.4 1.7 6.8 1.3 0 1 C0 0.7 0 0.3 0 0 Z \" fill=\"#0F1818\" transform=\"translate(115,211)\"/>\n<path d=\"M0 0 C2.2 0.4 2.2 0.4 4 1 C3.3 1 2.7 1 2 1 C1.9 1.6 1.8 2.2 1.7 2.8 C0.8 5.6 -0.3 6.2 -2.6 7.9 C-8.2 12.5 -10.9 18.6 -14 25 C-15 25 -16 25 -17 25 C-17.3 25.7 -17.7 26.3 -18 27 C-16.7 15.9 -11.2 9.3 -3 2 C-2 1.3 -1 0.7 0 0 Z \" fill=\"#A7B0C0\" transform=\"translate(81,160)\"/>\n<path d=\"M0 0 C1.2 0 2.3 0.1 3.5 0.1 C4.7 0.2 5.9 0.2 7.1 0.2 C8 0.3 8.8 0.3 9.8 0.4 C10.1 1.7 10.4 3 10.8 4.4 C4.8 4.4 -1.1 4.4 -7.2 4.4 C-3.2 0.4 -3.2 0.4 0 0 Z \" fill=\"#7A5202\" transform=\"translate(138.234375,194.609375)\"/>\n<path d=\"M0 0 C6.9 0 13.9 0 21 0 C21 0.3 21 0.7 21 1 C15.7 1 10.4 1 5 1 C4.7 2.7 4.3 4.3 4 6 C2.7 6 1.4 6 0 6 C0 4 0 2 0 0 Z \" fill=\"#EAAE0D\" transform=\"translate(99,200)\"/>\n<path d=\"M0 0 C0 0.3 0 0.7 0 1 C-9.9 1 -19.8 1 -30 1 C-20.1 -3.9 -10.7 -1.7 0 0 Z \" fill=\"#58EE28\" transform=\"translate(172,62)\"/>\n<path d=\"M0 0 C0 3 0 3 -2 6 C-2.1 8.7 -2.1 8.7 -2 11 C-0 11.7 2 12.3 4 13 C4 13.7 4 14.3 4 15 C-1.6 15.2 -1.6 15.2 -5 13 C-5.5 9.6 -5.7 7.2 -3.9 4.2 C-2.7 2.7 -1.3 1.4 0 0 Z \" fill=\"#49C72D\" transform=\"translate(100,72)\"/>\n<path d=\"M0 0 C1 0.3 2 0.7 3 1 C0.4 4 -2.4 5.5 -6 7 C-7.3 7 -8.6 7 -10 7 C-7.2 3.7 -3.8 1.9 0 0 Z \" fill=\"#47D32A\" transform=\"translate(237,73)\"/>\n<path d=\"M0 0 C-1.3 4 -3.4 4.9 -7 7 C-7.7 7 -8.3 7 -9 7 C-7.2 2.6 -5 0 0 0 Z \" data-part=\"sleeve\" fill=\"__CUFF__\" transform=\"translate(324,267)\"/>\n<path d=\"M0 0 C-1.6 4.3 -4.5 6.3 -8 9 C-8.7 8.7 -9.3 8.3 -10 8 C-8.7 6.7 -7.4 5.3 -6.1 4 C-5.8 3.6 -5.8 3.6 -3.9 1.8 C-2 0 -2 0 0 0 Z \" fill=\"#011C2B\" transform=\"translate(73,157)\"/>\n<path d=\"M0 0 C0.3 0 0.7 0 1 0 C1.3 3.6 1.7 7.3 2 11 C-0.3 10.7 -2.6 10.3 -5 10 C-4.7 9.3 -4.3 8.7 -4 8 C-2.7 8 -1.4 8 0 8 C0 5.4 0 2.7 0 0 Z \" fill=\"#BD8A09\" transform=\"translate(170,220)\"/>\n<path d=\"M0 0 C0 0.7 0 1.3 0 2 C-1.8 3.7 -1.8 3.7 -4 5.6 C-4.7 6.3 -5.5 6.9 -6.2 7.5 C-6.8 8 -7.4 8.5 -8 9 C-8.3 8.3 -8.7 7.7 -9 7 C-3.3 0 -3.3 0 0 0 Z \" fill=\"#19A7B4\" transform=\"translate(41,113)\"/>\n<path d=\"M0 0 C2.4 -0.2 2.4 -0.2 5 0 C5.7 1 6.3 2 7 3 C6.6 5.2 6.6 5.2 6 7 C5.8 6.2 5.5 5.4 5.2 4.6 C4.8 3.7 4.4 2.9 4 2 C1.9 1.2 1.9 1.2 0 1 C0 0.7 0 0.3 0 0 Z \" fill=\"#D4960E\" transform=\"translate(202,187)\"/>\n<path d=\"M0 0 C0.7 0 1.3 0 2 0 C2 0.7 2 1.3 2 2 C1.3 2 0.7 2 0 2 C-0.1 2.8 -0.2 3.6 -0.4 4.4 C-1 7 -1 7 -3 9 C-3.3 8 -3.7 7 -4 6 C-2.2 2.8 -2.2 2.8 0 0 Z \" fill=\"#E4AC06\" transform=\"translate(154,176)\"/>\n<path d=\"M0 0 C0.7 0 1.3 0 2 0 C0.8 3.5 -0.7 6.1 -3 9 C-3.3 8 -3.7 7 -4 6 C-2.2 2.8 -2.2 2.8 0 0 Z \" fill=\"#141615\" transform=\"translate(152,175)\"/></g>","handturndoorknob":"<g transform=\"translate(11.29245283018868 11.29245283018868) scale(0.965166908563135)\"><path d=\"M0 0 C2 -0 2 -0 12.2 -0.1 C14.2 -0.1 14.2 -0.1 23.9 -0.1 C27.5 -0.1 31 -0.1 34.7 -0.1 C44.5 0.6 50.1 2 57.1 8.8 C62.8 15.5 63.1 23.1 62.9 31.5 C62.9 32 62.9 32 62.8 34.4 C62.8 36.8 62.7 39.1 62.7 41.5 C64 41.2 65.2 40.9 66.6 40.5 C71.7 39.4 76.6 39.2 81.9 39.2 C82.3 39.2 82.3 39.2 84.5 39.2 C88.2 39.2 91.1 39.3 94.6 40.5 C100 42.3 105.7 41.5 111.4 41.3 C119.9 41.2 126.5 42.9 133.8 47.4 C138.2 49.9 142.3 51.3 147.2 52.4 C154.4 54.2 159.8 56.9 165.7 61.5 C166.4 62.1 167.2 62.6 168 63.2 C180.6 74.1 186.7 93.4 193.4 108.2 C197.2 116.5 201.2 124.6 205.7 132.5 C206 133.1 206.4 133.7 206.7 134.3 C214.5 147.9 214.5 147.9 219.7 150.5 C223.2 150.7 226.6 150.6 230.2 150.3 C234.5 150.5 237.2 152.1 240.7 154.5 C241 154.7 241 154.7 242.4 155.7 C244.1 156.9 245.8 158.2 247.5 159.4 C248.8 160.4 250.1 161.4 251.4 162.4 C252.1 162.9 252.8 163.4 253.5 163.9 C255.8 165.6 258.1 167.2 260.4 168.9 C261.2 169.4 262 170 262.8 170.6 C264.3 171.7 265.8 172.7 267.3 173.8 C269.5 175.4 271.6 176.9 273.7 178.5 C274.4 179.1 275.2 179.6 276 180.2 C279.3 182.9 281.4 184.7 283 188.8 C282.5 194.3 280.2 198.1 277.4 202.8 C276.9 203.8 276.3 204.7 275.8 205.7 C274.1 208.7 272.4 211.6 270.7 214.5 C270.2 215.4 269.7 216.2 269.2 217.1 C263.6 226.4 257.8 235.6 251.7 244.5 C251.3 245 251.3 245 249.5 247.7 C235.3 268.5 235.3 268.5 228.7 274.5 C225.5 275.2 225.5 275.2 221.7 274.5 C218.1 272.5 214.9 270 211.7 267.5 C210.7 266.8 209.8 266 208.8 265.3 C207.3 264.1 205.7 262.9 204.2 261.7 C198.3 257.2 192.4 252.8 186.4 248.5 C172.7 238.5 172.7 238.5 170.7 233.5 C170.6 230.2 170.6 230.2 170.7 227.5 C170.3 227.4 170.3 227.4 168.5 226.7 C165.8 225.6 163.5 224.3 161.1 222.8 C154.5 219.5 149 220.6 142.1 222 C128.5 223.9 114.8 223.3 101.7 219.4 C89.4 215.9 76.3 216.6 63.7 216.5 C63.6 217.6 63.5 218.6 63.4 219.7 C61.6 237.1 61.6 237.1 54.3 243.8 C41.1 254.7 18.5 250 2.5 249.9 C-1.4 250 -5.4 250 -9.4 250 C-13.2 250 -17 250 -20.9 250 C-22.6 250 -22.6 250 -31.4 250 C-40.4 249.5 -47 248.2 -54.6 243.4 C-65.3 231.7 -64.3 220.8 -64.5 204.8 C-64.5 178.1 -64.5 151.4 -64.6 124.8 C-64.6 115.4 -64.6 106.1 -64.6 96.5 C-64.6 87.6 -64.6 78.7 -64.6 69.6 C-64.6 61.4 -64.7 53.2 -64.7 44.7 C-64.2 17.9 -64.2 17.9 -57.3 9.5 C-42.8 -5.2 -18.9 -0 0 0 Z \" fill=\"#06101A\" transform=\"translate(85.3125,70.5)\"/>\n<path d=\"M0 0 C6.6 4.1 13.2 9 18.6 14.6 C20.2 16.1 21.7 16.4 23.9 16.8 C20.9 8.4 15.1 2.8 8.9 -3.2 C16.7 -4.1 23.7 -0.9 30.3 3.3 C35.6 7.3 40.2 12 44.8 16.7 C46.9 18.8 46.9 18.8 48.9 19.8 C48.4 18.3 47.9 16.8 47.4 15.4 C47.2 14.6 46.9 13.8 46.6 12.9 C45.9 10.8 45.9 10.8 44.9 8.8 C52.1 9.9 57.6 14.1 62.5 19.4 C69.8 28.4 74.5 39 79.1 49.6 C98.5 93.8 98.5 93.8 113.3 104.9 C114.9 106.8 114.9 106.8 114.9 109 C113.5 112.9 111.6 116.4 109.6 119.9 C109.1 120.7 108.7 121.5 108.2 122.3 C100 136.8 90.4 150.1 80.1 163.1 C78.7 165 77.3 166.9 75.9 168.8 C72.3 167.5 69.1 165.8 65.9 163.7 C56.1 157.7 56.1 157.7 50.3 158.3 C47.2 158.9 44.1 159.6 41 160.3 C27.9 163 15.2 162.9 2.5 158.8 C-9.6 155.2 -21.4 155.4 -33.9 155.3 C-52.2 155 -52.2 155 -60.1 149.8 C-62.6 147.3 -63.9 145.1 -64.5 141.6 C-64.6 137.3 -64.6 135.4 -61.9 131.9 C-56.4 127.7 -53.4 126.4 -46.3 126.6 C-45.5 126.6 -45.5 126.6 -41.7 126.7 C-38.5 126.8 -35.3 126.9 -32.1 127 C-22.3 127.1 -15.9 126.6 -7.7 121.2 C0.8 113.5 6.5 104 8.9 92.8 C9.1 89.2 9 85.6 9.1 82 C9.1 81 9.1 80.1 9.1 79.1 C9.1 73.3 8.5 68.3 6.9 62.8 C6.6 61.8 6.4 60.8 6.1 59.8 C1.5 44.5 -8.6 32.1 -21.2 22.4 C-24.4 20.6 -25.7 20.4 -29.3 20.8 C-30.3 20.9 -31.2 21.1 -32.2 21.2 C-35.1 21.8 -37.9 22.5 -40.7 23.3 C-45.9 24.8 -50.8 25.8 -56.1 24.8 C-59.3 22.6 -59.3 22.6 -61.1 19.8 C-61.8 16.9 -61.8 16.9 -61.1 13.8 C-55.1 4.2 -42.7 -1.4 -32.2 -4.6 C-20.8 -6.9 -10.2 -5.3 0 0 Z \" data-part=\"skin\" fill=\"__SKIN__\" transform=\"translate(187.13671875,123.23828125)\"/>\n<path d=\"M0 0 C1.9 -0 1.9 -0 11.6 -0.1 C15.3 -0.1 19 -0.1 22.7 -0.1 C24.4 -0.1 24.4 -0.1 33 -0.2 C40.6 0.3 43.2 0.5 48.8 5.9 C54.7 13.3 54.3 22.2 54.1 31.4 C53.7 35.6 53.2 38 50.1 40.9 C47.8 42.7 45.3 44.1 42.6 45.5 C37.8 48 35.3 51.2 33.4 56.1 C33 57.2 32.5 58.2 32.1 59.3 C31 59.1 29.8 59 28.6 58.8 C12.8 57.1 -0.8 58.1 -14.3 67.3 C-27.5 77.5 -35 90.7 -38.5 106.8 C-40.8 120.9 -39.9 137 -33.1 149.6 C-31.1 152.6 -29.1 155.5 -26.9 158.3 C-26.3 159.1 -25.8 159.8 -25.3 160.6 C-18.7 168.9 -8.3 175.1 2.1 177.3 C6.7 177.6 11.1 177.6 15.7 177.5 C16.3 177.5 16.3 177.5 19.3 177.5 C22.3 177.4 25.2 177.4 28.1 177.3 C28.2 177.7 28.2 177.7 28.3 179.6 C28.4 180.6 28.4 181.6 28.5 182.6 C28.6 183.5 28.7 184.5 28.7 185.5 C29.5 190.9 31.9 194.1 35.8 198 C40.5 201.7 46.5 203.4 52.1 205.3 C53 220.7 53 220.7 48.7 226.8 C43.8 231.5 41.1 231.4 34.2 231.7 C32.6 231.7 32.6 231.7 24.2 231.7 C22.4 231.7 22.4 231.7 13.3 231.7 C9.5 231.7 5.7 231.7 1.8 231.7 C-2 231.7 -5.7 231.7 -9.6 231.7 C-13.2 231.7 -16.8 231.7 -20.6 231.7 C-23.9 231.7 -27.2 231.7 -30.6 231.7 C-43.4 231.1 -43.4 231.1 -48.9 226.7 C-49.3 226.1 -49.8 225.6 -50.2 225 C-50.7 224.4 -51.2 223.9 -51.6 223.3 C-66.3 199.2 -55.2 142.2 -55.2 114.9 C-55.3 105.4 -55.3 96 -55.3 86.2 C-55.3 77.2 -55.3 68.1 -55.3 58.9 C-55.3 50.5 -55.4 42.2 -55.4 33.6 C-54.9 14.3 -54.9 14.3 -50.9 6.3 C-38.9 -5.4 -15.3 0 0 0 Z \" fill=\"#00A9B4\" transform=\"translate(85.875,79.6875)\"/>\n<path d=\"M0 0 C2.9 2.1 5.4 4.6 8 7 C8.7 7.6 9.3 8.2 10 8.8 C20.2 18 26.6 31.5 28.3 45.1 C29.4 58.7 26.6 70.9 18.7 82.2 C15.1 86.3 10.9 88.7 6 91 C5.7 91.2 5.7 91.2 4 92 C1.6 92 -0.9 92 -3.3 91.9 C-4.8 91.9 -6.3 91.9 -7.8 91.8 C-11 91.8 -14.1 91.7 -17.2 91.6 C-31.1 91.4 -31.1 91.4 -37.3 95.9 C-39 97 -39 97 -43 97 C-53.4 92.3 -60.9 83 -66 73 C-70.6 62.2 -71.2 46.5 -68.1 35.1 C-67 31.9 -65.6 29 -64 26 C-63.5 25 -63 24.1 -62.5 23.1 C-57.1 13.9 -48.4 4.4 -38 1 C-36.3 1.3 -34.7 1.6 -33 2 C-30.3 2.1 -27.6 2.2 -24.9 2.2 C-24.2 2.3 -23.4 2.3 -22.7 2.3 C-17 2.2 -11.9 1.3 -6.4 -0.4 C-3.7 -1.1 -2.5 -1 0 0 Z \" fill=\"#FBBB10\" transform=\"translate(161,152)\"/>\n<path d=\"M0 0 C8.6 6.5 15.7 14 21.1 23.4 C22.7 25.9 24.4 27.8 26.6 29.8 C27.4 29.4 28.3 29.1 29.1 28.8 C32.9 27.7 35.7 27.3 39.6 27.8 C45.1 30.8 45.1 30.8 46.6 33.8 C47.6 41.7 44.4 47.4 41 54.4 C40.5 55.5 39.9 56.7 39.4 57.9 C38.3 60.2 37.2 62.4 36.1 64.7 C34.8 67.3 33.6 69.9 32.4 72.4 C31.8 73.7 31.2 74.9 30.6 76.1 C30.2 77.2 29.7 78.2 29.2 79.2 C27.3 82.3 25.7 83.9 22.6 85.8 C16.2 86.6 13 84.6 7.9 81.1 C7.1 80.6 7.1 80.6 3.5 78.1 C2.7 77.6 2.7 77.6 -1 75 C-2.5 74 -4 73 -5.6 71.9 C-22.1 60.7 -22.1 60.7 -23.4 56.8 C-23.4 53.4 -23.1 51.7 -21.4 48.8 C-18.1 45.5 -14.9 44 -10.4 42.8 C-15.3 32 -25.1 25.6 -35.5 20.8 C-47.2 16.5 -61.8 15.7 -73.7 19.7 C-82.9 23.4 -90.7 27.6 -98.3 34 C-102.1 37.1 -105.1 38.6 -109.9 39.1 C-115 38.6 -118 37.1 -121.7 33.6 C-123.9 30 -124.6 26.9 -124.4 22.8 C-121.8 12.6 -112.2 4.9 -104 -1 C-72.1 -21.8 -31.2 -22.4 0 0 Z \" fill=\"#4FE823\" transform=\"translate(287.41796875,61.23046875)\"/>\n<path d=\"M0 0 C5.2 0.7 8.4 3.6 12.4 6.8 C14.1 8.1 15.8 9.3 17.5 10.6 C18.3 11.3 19.2 11.9 20 12.6 C23.6 15.3 27.2 17.9 30.8 20.5 C32.5 21.8 34.2 23 35.9 24.3 C37 25.1 38.1 25.9 39.3 26.7 C41 27.9 41 27.9 43.5 30.5 C44 36.4 39.6 41.8 36.7 46.6 C36.1 47.6 35.5 48.6 34.9 49.6 C29.3 59 23.4 68.2 17.5 77.5 C16.8 78.5 16.1 79.6 15.4 80.7 C11.5 86.7 7.4 92.4 3.2 98.1 C2.7 98.9 2.2 99.6 1.6 100.3 C1.1 100.9 0.6 101.6 0.1 102.3 C-0.3 102.9 -0.7 103.5 -1.2 104.1 C-2.5 105.5 -2.5 105.5 -5.5 106.5 C-7.8 105.1 -9.8 103.7 -11.9 102.1 C-12.3 101.9 -12.3 101.9 -13.8 100.7 C-15.7 99.3 -17.6 97.9 -19.5 96.5 C-20.5 95.7 -21.6 94.9 -22.7 94.1 C-24.6 92.6 -26.6 91.2 -28.6 89.7 C-31.6 87.3 -34.8 85 -37.9 82.7 C-41.9 79.7 -45.7 76.7 -49.5 73.5 C-48.9 69.4 -46.8 67.2 -44.1 64.1 C-28.3 45.7 -14.9 25.1 -4.4 3.2 C-3.1 0.6 -2.9 0.5 0 0 Z \" data-part=\"sleeve\" fill=\"__CUFF__\" transform=\"translate(314.50390625,229.54296875)\"/>\n<path d=\"M0 0 C8.6 6.5 15.7 14 21.1 23.4 C22.7 25.9 24.4 27.8 26.6 29.8 C27.4 29.4 28.3 29.1 29.1 28.8 C32.9 27.7 35.7 27.3 39.6 27.8 C45.1 30.8 45.1 30.8 46.6 33.8 C47.6 41.7 44.4 47.4 41 54.4 C40.5 55.5 39.9 56.7 39.4 57.9 C38.3 60.2 37.2 62.4 36.1 64.7 C34.8 67.3 33.6 69.9 32.4 72.4 C31.8 73.7 31.2 74.9 30.6 76.1 C30.2 77.2 29.7 78.2 29.2 79.2 C27.3 82.3 25.7 83.9 22.6 85.8 C16.2 86.6 13 84.6 7.9 81.1 C7.1 80.6 7.1 80.6 3.5 78.1 C2.7 77.6 2.7 77.6 -1 75 C-2.5 74 -4 73 -5.6 71.9 C-22.1 60.7 -22.1 60.7 -23.4 56.8 C-23.4 53.4 -23.1 51.7 -21.4 48.8 C-18.1 45.5 -14.9 44 -10.4 42.8 C-15.3 32 -25.1 25.6 -35.5 20.8 C-47.2 16.5 -61.8 15.7 -73.7 19.7 C-82.9 23.4 -90.7 27.6 -98.3 34 C-102.1 37.1 -105.1 38.6 -109.9 39.1 C-115 38.6 -118 37.1 -121.7 33.6 C-123.9 30 -124.6 26.9 -124.4 22.8 C-121.8 12.6 -112.2 4.9 -104 -1 C-72.1 -21.8 -31.2 -22.4 0 0 Z M-114.6 18.2 C-117 21.6 -116.8 23.7 -116.4 27.8 C-115.4 29.7 -115.4 29.7 -113.4 30.8 C-110.4 31.5 -110.4 31.5 -106.4 30.8 C-103.9 29 -101.6 27.1 -99.3 25.1 C-85.3 13.8 -69.2 8.5 -51.4 9.3 C-35.3 10.5 -22.4 17.4 -10.7 28.3 C-5.8 33.6 -1.5 39.5 -0.4 46.8 C-1.3 47.1 -2.3 47.4 -3.2 47.7 C-3.8 47.9 -3.8 47.9 -6.9 49 C-8.1 49.4 -9.2 49.8 -10.5 50.2 C-11.4 50.7 -12.4 51.2 -13.4 51.8 C-14.1 54.4 -14.1 54.4 -14.4 56.8 C-10.6 59.3 -6.8 61.9 -2.9 64.5 C-1.8 65.2 -0.8 65.9 0.3 66.6 C3.4 68.7 6.5 70.7 9.6 72.8 C10.4 73.3 11.2 73.8 12 74.4 C15.6 76.7 17.2 77.8 21.6 77.8 C22.1 76.6 22.6 75.4 23.2 74.1 C27.4 64.6 27.4 64.6 28.5 62.2 C29.2 60.6 29.9 59 30.6 57.3 C32.8 52.5 35.1 47.8 37.7 43.1 C38.8 40.3 38.4 38.6 37.6 35.8 C31.7 36.4 26.2 38 20.6 39.8 C20.3 38.9 20 38 19.8 37.1 C15 23.7 3.2 11.6 -8.4 3.8 C-9.3 3.2 -10.2 2.6 -11.1 1.9 C-19.2 -3.2 -27.2 -5.3 -36.4 -7.2 C-37 -7.4 -37.6 -7.6 -38.3 -7.8 C-67.7 -14.2 -93.7 -1.4 -114.6 18.2 Z \" fill=\"#031416\" transform=\"translate(287.41796875,61.23046875)\"/>\n<path d=\"M0 0 C0.2 0.3 0.2 0.3 1 2 C0.4 2.4 -0.3 2.8 -0.9 3.2 C-15.7 13.2 -24.7 25.6 -29.5 42.9 C-32.6 56.9 -29.4 74.4 -22.5 86.7 C-19.1 92.1 -15.6 96.6 -11 101 C-11 101.7 -11 102.3 -11 103 C-21.1 103.5 -30.5 101.9 -38.8 95.8 C-46.6 89.4 -51.7 83 -56 74 C-56.2 73.7 -56.2 73.7 -57.1 72.2 C-61.7 61.2 -60.7 43.4 -56.9 32.3 C-50.3 16.8 -41 7.3 -26 0 C-17.5 -2.8 -8.5 -3.1 0 0 Z \" fill=\"#F9B70E\" transform=\"translate(114,147)\"/>\n<path d=\"M0 0 C2.9 2.1 5.4 4.6 8 7 C8.7 7.6 9.3 8.2 10 8.8 C20.2 18 26.6 31.5 28.3 45.1 C29.4 58.7 26.6 70.9 18.7 82.2 C15.1 86.3 10.9 88.7 6 91 C5.7 91.2 5.7 91.2 4 92 C1.6 92 -0.9 92 -3.3 91.9 C-4.8 91.9 -6.3 91.9 -7.8 91.8 C-11 91.8 -14.1 91.7 -17.2 91.6 C-31.1 91.4 -31.1 91.4 -37.3 95.9 C-39 97 -39 97 -43 97 C-53.3 92.4 -61 83 -66 73 C-68.1 67 -69.2 61.4 -69 55 C-68.3 55 -67.7 55 -67 55 C-66.6 55.7 -66.3 56.4 -65.9 57.2 C-60.4 68.1 -54.4 72.6 -43 77 C-38.9 78.2 -34.9 78.2 -30.7 78.2 C-30 78.2 -29.2 78.2 -28.5 78.2 C-18.3 78.3 -8.7 74.4 -0.6 68.2 C4.4 63.5 7.4 58.3 10 52 C10.3 51.3 10.6 50.7 11 50 C14.8 40.8 14.2 28.9 11.4 19.5 C8.9 12.9 5.1 7.4 -0.6 3 C-3.4 1.8 -6 1.3 -9 1 C-9 0.7 -9 0.3 -9 0 C-5.6 -0.9 -3.3 -1.2 0 0 Z \" fill=\"#C9910A\" transform=\"translate(161,152)\"/>\n<path d=\"M0 0 C1.9 -0 1.9 -0 11.6 -0.1 C15.3 -0.1 19 -0.1 22.7 -0.1 C24.4 -0.1 24.4 -0.1 33 -0.2 C41.1 0.3 41.1 0.3 47.1 4.3 C47.5 5 47.5 5 49.1 8.3 C46.5 8.3 43.8 8.3 41 8.3 C29 8.4 17 8.4 4.9 8.5 C2.8 8.5 2.8 8.5 -7.8 8.5 C-9.8 8.5 -9.8 8.5 -19.9 8.6 C-23.6 8.6 -27.3 8.6 -31.1 8.7 C-39.9 9.3 -39.9 9.3 -44.9 14.3 C-50.5 25.6 -47.1 51.9 -47.1 63.3 C-47.1 72.5 -47.1 81.7 -47.1 91.2 C-47 100.9 -47 110.6 -47 120.6 C-47 130.3 -47 140 -47 150 C-46.9 174.1 -46.9 198.2 -46.9 222.3 C-48.9 221.7 -50.8 221 -52.9 220.3 C-64.1 192.3 -55.2 144.9 -55.2 115 C-55.3 105.5 -55.3 96 -55.3 86.2 C-55.3 77.2 -55.3 68.2 -55.3 58.9 C-55.3 50.5 -55.4 42.2 -55.4 33.6 C-54.9 14.3 -54.9 14.3 -50.9 6.3 C-38.9 -5.4 -15.3 0 0 0 Z \" fill=\"#1EB6C0\" transform=\"translate(85.875,79.6875)\"/>\n<path d=\"M0 0 C0.3 0 0.7 0 1 0 C1.3 1.1 1.5 2.2 1.8 3.3 C2.2 4.8 2.5 6.2 2.9 7.7 C3 8 3 8 3.4 9.9 C6.2 21.1 11.6 30 20 38 C20 38.7 20 39.3 20 40 C9.9 40.5 0.5 38.9 -7.8 32.8 C-15.6 26.4 -20.7 20 -25 11 C-25.4 10.3 -25.8 9.6 -26.2 8.9 C-27 7 -27 7 -27 3 C-26 3 -25 3 -24 3 C-23.8 3.8 -23.5 4.6 -23.3 5.4 C-22 8 -22 8 -20 8.8 C-19.5 8.8 -19.5 8.8 -17 9 C-16.2 9.1 -15.4 9.1 -14.6 9.2 C-12 9.4 -9.6 9.4 -7 9 C-4 6.5 -4 6.5 -2 4 C-1.3 4 -0.7 4 0 4 C0 2.7 0 1.4 0 0 Z \" fill=\"#C38C09\" transform=\"translate(83,210)\"/>\n<path d=\"M0 0 C0.6 0 0.6 0 3.6 0 C4.5 0 5.4 0.1 6.3 0.1 C6 1.7 5.7 3.4 5.3 5.1 C4.6 5.2 4 5.4 3.3 5.5 C-8.8 8.5 -20 14.2 -27.5 24.5 C-32.9 33.2 -35.8 41.8 -35.8 52.1 C-35.8 53.2 -35.8 54.3 -35.8 55.5 C-35.8 56.6 -35.8 57.8 -35.8 58.9 C-35.7 60.1 -35.7 61.3 -35.7 62.5 C-35.7 65.3 -35.7 68.2 -35.7 71.1 C-36.7 70.4 -37.7 69.7 -38.7 69.1 C-38.7 68.4 -38.7 67.7 -38.7 67.1 C-39.7 67.1 -40.7 67.1 -41.7 67.1 C-45 55.5 -43.9 41.1 -39.2 30.1 C-32 15.9 -23.6 8.3 -9.7 1.1 C-6.3 -0.1 -3.6 -0 0 0 Z \" fill=\"#F1CF58\" transform=\"translate(97.6875,145.9375)\"/>\n<path d=\"M0 0 C0.7 1.7 0.7 1.7 1 4 C-0.3 6.2 -0.3 6.2 -2.1 8.6 C-8.1 16.7 -12.1 24.9 -12.1 35.1 C-12.1 36.2 -12.1 37.4 -12.1 38.6 C-12.1 39.8 -12.1 41 -12.1 42.2 C-12.1 43.5 -12.1 44.7 -12 46 C-12 49 -12 52 -12 55 C-12.7 54.3 -13.3 53.7 -14 53 C-16.5 55.5 -17 57.7 -18 61 C-23.7 52.5 -22.9 39.8 -22 30 C-20.2 20.3 -16.1 10.2 -9.4 2.8 C-7 1 -7 1 -3 1 C-2 0.7 -1 0.3 0 0 Z \" fill=\"#0C1215\" transform=\"translate(105,162)\"/>\n<path d=\"M0 0 C2 1.1 2 1.1 3 3 C2.7 8.9 1.1 11.7 -2.8 16 C-5.7 19.3 -8.5 22.6 -11 26.2 C-13 29 -13 29 -15 30 C-18 30.2 -18 30.2 -21 30 C-23 28 -23 28 -23.3 25.9 C-23.3 18.4 -21.9 13.2 -17.2 7.3 C-12.4 2 -7.5 -1 0 0 Z \" fill=\"#FDF9F0\" transform=\"translate(132,163)\"/>\n<path d=\"M0 0 C1 1 2 2 3 3 C3.7 2.7 4.3 2.3 5 2 C5.3 10.2 5.7 18.5 6 27 C5 26.3 4 25.7 3 25 C3 24.3 3 23.7 3 23 C2 23 1 23 0 23 C0 15.4 0 7.8 0 0 Z \" fill=\"#FCD95A\" transform=\"translate(56,190)\"/>\n<path d=\"M0 0 C1 0 2 0 3 0 C3.2 0.8 3.5 1.6 3.8 2.4 C4 2.9 4 2.9 5 5 C7.1 5.8 7.1 5.8 9 6 C9.9 9.2 10.5 12.5 11.1 15.8 C11.2 16.7 11.4 17.7 11.6 18.7 C11.7 19.5 11.9 20.2 12 21 C9.1 20 8.1 19.1 6.4 16.5 C5.9 15.6 5.4 14.6 4.9 13.6 C4.4 12.7 3.9 11.7 3.4 10.7 C2.9 9.8 2.5 8.9 2 8 C1.6 7.3 1.2 6.6 0.8 5.9 C0 4 0 4 0 0 Z \" fill=\"#D3A214\" transform=\"translate(56,213)\"/>\n<path d=\"M0 0 C5.9 4.3 14.7 11 17 18 C16.3 18 15.7 18 15 18 C15 17.3 15 16.7 15 16 C13.7 16.3 12.4 16.7 11 17 C10.5 16.3 10 15.5 9.5 14.7 C2.3 4.6 2.3 4.6 -3 2 C-6.4 1.2 -6.4 1.2 -9 1 C-9 0.7 -9 0.3 -9 0 C-5.6 -0.9 -3.3 -1.2 0 0 Z \" fill=\"#C18707\" transform=\"translate(161,152)\"/>\n<path d=\"M0 0 C0.3 0 0.7 0 1 0 C1.3 7.3 1.7 14.5 2 22 C1 21.3 0 20.7 -1 20 C-1 19.3 -1 18.7 -1 18 C-2 18 -3 18 -4 18 C-4 16.7 -4 15.4 -4 14 C-2.7 14 -1.4 14 0 14 C0 9.4 0 4.8 0 0 Z \" fill=\"#F8D049\" transform=\"translate(60,195)\"/>\n<path d=\"M0 0 C2.2 0 4 1.8 4 3 C4 5.2 2.2 7 0 7 C-1.7 7 -3 5.7 -3 3 C-3 1.3 -1.7 0 0 0 Z \" fill=\"#181311\" transform=\"translate(232,133.99977924)\"/>\n<path d=\"M0 0 C0.7 0.3 1.3 0.7 2 1 C-0.6 4.3 -3.3 7.6 -6 11 C-6.7 10.3 -7.3 9.7 -8 9 C-6.9 7.7 -5.7 6.4 -4.6 5.1 C-3.9 4.3 -3.3 3.6 -2.6 2.8 C-1.8 1.9 -0.9 0.9 0 0 Z \" fill=\"#E6C85B\" transform=\"translate(74,155)\"/>\n<path d=\"M0 0 C0.7 1 1.3 2 2 3 C1.7 4.7 1.7 4.7 1 7 C0.8 9.6 0.6 12.2 0.4 14.8 C0.4 15.4 0.4 16.1 0.3 16.9 C0.2 18.6 0.1 20.3 0 22 C-0.3 22 -0.7 22 -1 22 C-1 19.1 -1 16.2 -1.1 13.2 C-1.1 12.4 -1.1 11.6 -1.1 10.8 C-1.1 10 -1.1 9.2 -1.1 8.3 C-1.1 7.6 -1.1 6.9 -1.1 6.1 C-1 4 -0.6 2.1 0 0 Z \" fill=\"#504014\" transform=\"translate(84,188)\"/>\n<path d=\"M0 0 C0.7 0 1.3 0 2 0 C3.9 3.1 4.2 5.4 4 9 C3 9.3 2 9.7 1 10 C0.7 6.7 0.3 3.4 0 0 Z \" fill=\"#C0880D\" transform=\"translate(92,207)\"/>\n<path d=\"M0 0 C0.7 0.3 1.3 0.7 2 1 C-0.6 4 -3.3 6.9 -6 10 C-7 9.7 -8 9.3 -9 9 C-6 6 -3.1 3.1 0 0 Z \" fill=\"#181A18\" transform=\"translate(107,153)\"/>\n<path d=\"M0 0 C0.3 0.7 0.7 1.3 1 2 C-0.1 4.3 -0.1 4.3 -1.8 7 C-2.3 7.9 -2.8 8.8 -3.4 9.7 C-5 12 -5 12 -8 14 C-6.7 10.4 -5.1 7.4 -2.9 4.2 C-2.3 3.4 -1.8 2.6 -1.2 1.8 C-0.8 1.2 -0.4 0.6 0 0 Z \" fill=\"#002836\" transform=\"translate(60,157)\"/>\n<path d=\"M0 0 C2 3.9 2.5 6.7 3 11 C1.7 10.3 0.4 9.7 -1 9 C-0.7 6 -0.3 3.1 0 0 Z \" fill=\"#DFA80E\" transform=\"translate(65,223)\"/>\n<path d=\"M0 0 C0.7 0.3 1.3 0.7 2 1 C-4 8.7 -4 8.7 -9 10 C-8.1 8.9 -7.1 7.8 -6.2 6.7 C-5.7 6.1 -5.1 5.5 -4.6 4.8 C-3.1 3.1 -1.6 1.6 0 0 Z \" fill=\"#48D426\" transform=\"translate(182,71)\"/>\n<path d=\"M0 0 C0.3 0 0.7 0 1 0 C1.3 2.3 1.7 4.6 2 7 C1.7 7.2 1.7 7.2 0 8 C-0.6 10.6 -0.6 10.6 -1 13 C-1.3 13 -1.7 13 -2 13 C-2.2 8.1 -2.2 4.5 0 0 Z \" fill=\"#C09611\" transform=\"translate(94,186)\"/>\n<path d=\"M0 0 C0.7 1 1.3 2 2 3 C1 3.3 0 3.7 -1 4 C-1.3 5 -1.7 6 -2 7 C-3.3 6.7 -4.6 6.3 -6 6 C-4 4 -2 2 0 0 Z \" fill=\"#DBAC17\" transform=\"translate(110,161)\"/>\n<path d=\"M0 0 C0.3 0 0.7 0 1 0 C0.7 3 0.3 5.9 0 9 C-0.7 9 -1.3 9 -2 9 C-2.3 9.7 -2.7 10.3 -3 11 C-2.4 7.1 -1.6 3.7 0 0 Z \" fill=\"#3E3617\" transform=\"translate(88,177)\"/>\n<path d=\"M0 0 C0.6 1.8 0.6 1.8 1 4 C0.1 6.2 0.1 6.2 -1 8 C-1.7 7.3 -2.3 6.7 -3 6 C-2.6 3.1 -2.1 2.1 0 0 Z \" data-part=\"sleeve\" fill=\"__CUFF__\" transform=\"translate(268,297)\"/>\n<path d=\"M0 0 C0.7 0.3 1.3 0.7 2 1 C2 1.7 2 2.3 2 3 C1.3 3 0.7 3 0 3 C0.3 4.3 0.7 5.6 1 7 C0.3 7.3 0.3 7.3 -3 9 C-2 6 -1 3.1 0 0 Z \" data-part=\"sleeve\" fill=\"__CUFF__\" transform=\"translate(310,232)\"/>\n<path d=\"M0 0 C0.7 0 1.3 0 2 0 C1.3 1.7 0.7 3.3 0 5 C-0.7 5 -1.3 5 -2 5 C-2 6 -2 7 -2 8 C-2.7 8 -3.3 8 -4 8 C-2.9 5 -1.8 2.7 0 0 Z \" fill=\"#D8A30D\" transform=\"translate(102,170)\"/>\n<path d=\"M0 0 C3.4 1.4 5 3 7 6 C4 6 4 6 1.8 4.1 C0 2 0 2 0 0 Z \" data-part=\"skin\" fill=\"__SKIN__\" transform=\"translate(243,138)\"/>\n<path d=\"M0 0 C0.3 0 0.7 0 1 0 C1.3 3 1.7 5.9 2 9 C1.3 9 0.7 9 0 9 C-0.7 7.3 -1.3 5.7 -2 4 C-1.3 4 -0.7 4 0 4 C0 2.7 0 1.4 0 0 Z \" fill=\"#B2810D\" transform=\"translate(83,210)\"/>\n<path d=\"M0 0 C3.8 0.5 6.1 1.5 9 4 C6.7 4 4.4 4 2 4 C1.3 2.7 0.7 1.4 0 0 Z \" data-part=\"skin\" fill=\"__SKIN__\" transform=\"translate(232,132)\"/>\n<path d=\"M0 0 C0.7 0 1.3 0 2 0 C0.8 2.5 -0 4 -2 6 C-3 5.7 -4 5.3 -5 5 C-3.4 3.3 -1.7 1.6 0 0 Z \" fill=\"#012130\" transform=\"translate(126,125)\"/></g>","handturndial":"<g transform=\"translate(11.29245283018868 11.29245283018868) scale(0.8919788965393901)\"><path d=\"M0 0 C1.3 0 2.7 0 4.1 0 C32.5 0.5 57.1 10.2 78.8 28.4 C81.1 27.3 83.3 26.1 85.6 24.8 C89.8 23 92.2 22.9 96.8 23.4 C99.2 25.3 100.5 26.7 101.8 29.4 C101.9 32.3 101.9 35.1 101.9 37.9 C101.9 39.7 101.9 41.4 101.9 43.1 C101.9 44.9 101.9 46.7 101.9 48.6 C101.9 50.4 101.9 52.2 101.9 54 C101.8 58.5 101.8 63 101.8 67.4 C102.2 67.4 102.2 67.4 104 67.4 C105 67.4 106 67.4 107 67.4 C107.5 67.4 107.5 67.4 109.9 67.3 C117.7 67.6 123.8 70.4 129.8 75.3 C134.9 80.6 137.5 86.5 139.8 93.4 C140.3 125.9 140.1 158.3 140.1 190.8 C140.1 199.9 140.2 209.1 140.2 218.6 C140.2 227.4 140.2 236.1 140.2 245.1 C140.2 249.2 140.2 249.2 140.2 269.6 C139.7 295.1 139.7 295.1 132.6 302.7 C125.3 310.3 118.3 314 107.8 314.8 C103.8 315 99.8 315.3 95.8 315.4 C95.1 317.2 94.4 318.9 93.7 320.7 C93.3 321.7 92.9 322.6 92.5 323.6 C91.8 326.4 91.8 326.4 92.5 328.4 C92.9 329.1 93.4 329.8 93.8 330.4 C97.1 336 98 341.6 99.1 347.9 C99.2 349 99.4 350 99.6 351 C101.2 360.5 101.2 360.5 99.8 365.4 C98.2 368 96.8 369.1 93.9 370 C71.2 374.5 47.4 374.7 24.3 374.8 C22.4 374.8 20.4 374.8 18.4 374.9 C16.6 374.8 14.7 374.8 12.8 374.8 C12 374.8 12 374.8 7.9 374.8 C3.9 374.4 1.9 373.9 -1.2 371.4 C-3.6 367.2 -3.8 362.4 -4.3 357.7 C-4.4 356.9 -4.5 356.2 -4.6 355.4 C-5.1 350.7 -5.2 346.1 -5 341.3 C-5.2 339.4 -5.2 339.4 -7.1 336.9 C-8.1 336.1 -9.1 335.3 -10.2 334.4 C-11.8 333.1 -13.4 331.9 -15.1 330.6 C-15.9 329.9 -16.8 329.2 -17.7 328.5 C-22.5 324.6 -26.5 320.4 -30.2 315.4 C-36 315.1 -41.7 315 -47.5 315 C-49.3 315 -49.3 315 -58.3 314.9 C-65.8 314.9 -73.3 314.9 -80.8 314.9 C-82.5 314.9 -82.5 314.9 -91.5 314.9 C-93.2 314.9 -93.2 314.9 -101.4 314.9 C-113.2 314.3 -122.4 312.5 -131 304.1 C-153.4 276.9 -140.4 223 -140.4 191.2 C-140.5 182.5 -140.5 173.8 -140.5 164.9 C-140.5 156.6 -140.5 148.3 -140.5 139.8 C-140.5 132.1 -140.5 124.5 -140.5 116.6 C-140 88.1 -140 88.1 -129.6 76.7 C-123.5 70.9 -116.3 68.8 -108.2 67.4 C-97.1 67.4 -86.1 67.3 -75 67.3 C-71.7 67.3 -71.7 67.3 -54.7 67.3 C-47.6 67.4 -40.6 67.4 -33.3 67.4 C-26.2 67.4 -19.2 67.4 -11.9 67.4 C5.7 67.4 23.3 67.4 40.8 67.4 C41.5 64.5 42.1 61.5 42.8 58.4 C44.5 56.3 44.5 56.3 46.4 55 C49.8 52.5 49.8 52.5 50.8 50.4 C50.2 50.2 49.7 49.9 49.1 49.6 C46.8 48.4 44.7 47.1 42.6 45.7 C38.1 43 33.6 41 28.8 39.2 C28.2 38.9 27.5 38.7 26.9 38.4 C5.8 30.8 -17.8 33.2 -38.5 40.6 C-41.2 41.8 -43.7 43 -46.2 44.4 C-47.2 45 -48.2 45.5 -49.2 46.1 C-55 49.3 -60.3 52.8 -65.3 57.1 C-68.9 59.8 -72.6 59.8 -76.9 59.7 C-80.5 59.3 -82.5 57.9 -85.2 55.4 C-88.1 51.1 -88.8 47.7 -88.2 42.4 C-81.6 27.1 -63.2 16.8 -48.7 9.9 C-32.9 3.2 -17.1 -0.1 0 0 Z \" fill=\"#09121B\" transform=\"translate(210.1875,23.5625)\"/>\n<path d=\"M0 0 C4.3 -0 8.6 -0.1 13.1 -0.1 C16.8 -0.1 20.6 -0.2 24.5 -0.2 C39.2 0.3 55.5 2.5 68.9 9.2 C74.1 9.7 74.1 9.7 76.9 9.2 C79.8 6.5 81.2 3.6 82.9 0.2 C90.4 -0.2 95.9 0.1 102 4.7 C107.2 9 110.3 12.6 111.9 19.2 C112.3 51.2 112.3 83.2 112.3 115.3 C112.3 124.4 112.4 133.5 112.4 142.9 C112.4 151.5 112.4 160.2 112.5 169.1 C112.5 177.1 112.5 185.1 112.5 193.4 C111.9 212.2 111.9 212.2 106.9 222.2 C102.9 226.3 99.7 229.1 93.9 230.2 C90.3 230.3 86.6 230.3 82.9 230.2 C85.9 225.6 88.9 221.2 92.3 217 C101.8 204.9 106.4 194.1 106.2 178.7 C106 175.7 105.7 173.9 104.4 171.3 C102.6 167.5 103 165.6 103.6 161.7 C105 151.6 104.1 142.6 98.5 133.9 C95.4 130.1 92.3 127.6 87.9 125.3 C83.1 122.6 80.8 119.5 77.8 114.9 C72.2 106.8 64.2 99 54.9 95.2 C52.8 95.1 52.8 95.1 50.7 95.2 C49.5 94.8 48.2 94.5 46.9 94.2 C45.3 91.5 44 88.8 42.8 86 C40 79.8 36.1 75.5 31.4 70.7 C29.3 68.6 27.5 66.6 25.9 64.2 C25.9 63.5 25.9 62.8 25.9 62.2 C9.8 53.9 -6 49 -24.1 48.8 C-25.2 48.8 -26.3 48.8 -27.4 48.7 C-38.1 48.8 -47.7 50.9 -57.1 55.9 C-57.8 56.2 -58.5 56.5 -59.2 56.9 C-65.2 60.1 -70.8 63.8 -76.1 68.2 C-76.7 68.7 -77.3 69.2 -78 69.7 C-91.6 82.1 -99 100.9 -100.9 118.7 C-102.3 135.6 -102.3 154.7 -91.7 169 C-91.3 169.6 -90.8 170.2 -90.4 170.7 C-88 174.5 -87.9 177.1 -88.1 181.5 C-88.3 188.3 -87.1 192.7 -83.1 198.2 C-78.4 203.4 -73.4 208.1 -67.9 212.6 C-62.8 217 -58.8 222.5 -55.1 228.2 C-55.1 228.8 -55.1 229.5 -55.1 230.2 C-67.7 230.3 -80.3 230.4 -92.9 230.5 C-96.5 230.6 -100.1 230.6 -103.8 230.7 C-107.3 230.7 -110.7 230.7 -114.2 230.8 C-117.4 230.8 -120.6 230.8 -123.9 230.8 C-132.9 230.1 -138.2 228.2 -144.5 221.6 C-145 220.8 -145.5 220 -146.1 219.2 C-146.6 218.4 -147.2 217.6 -147.8 216.7 C-160.2 192.4 -150.3 142.1 -150.3 115.4 C-150.3 106.6 -150.4 97.8 -150.4 88.8 C-150.4 84.6 -150.4 84.6 -150.4 63.5 C-150.4 55.8 -150.4 48.1 -150.4 40.2 C-150 17.5 -150 17.5 -144.9 9.9 C-140.4 5.6 -136.1 2.7 -130.1 1.2 C-122.1 1 -114 0.9 -106 0.8 C-103.5 0.8 -103.5 0.8 -90.9 0.7 C-88.2 0.7 -88.2 0.7 -74.9 0.6 C-72.3 0.6 -72.3 0.6 -59.4 0.5 C-49.2 0.4 -39 0.3 -28.8 0.3 C-19.2 0.2 -9.6 0.1 0 0 Z \" fill=\"#C5CEDD\" transform=\"translate(229.067138671875,98.834716796875)\"/>\n<path d=\"M0 0 C9.1 1.5 17.1 9.1 22.7 16.2 C28.9 24.8 30.7 31.7 30 42.2 C28.7 52.6 24.6 63 20.6 72.5 C19.1 76.1 17.9 79.9 16.7 83.6 C28.9 74.6 32.5 59.7 35.7 45.6 C36.6 41.3 37.2 37 37.7 32.6 C42.2 34.7 44.6 37.4 46.8 41.8 C50.4 53 47.2 65.3 42.7 75.6 C40.9 79.4 39.1 83 37.1 86.7 C36 89.1 35.2 91 34.7 93.6 C41.4 88.7 46.2 82.1 49.7 74.6 C50.3 74.6 51 74.6 51.7 74.6 C52.8 93.5 43.3 105.8 32.1 120.1 C24.5 129.9 18.4 139.6 14.7 151.6 C13.9 151.6 13.1 151.7 12.3 151.7 C-12.4 152.3 -35.1 153.7 -59 160.1 C-61.3 160.6 -61.3 160.6 -64.3 160.6 C-65.8 159.2 -65.8 159.2 -67.3 157.2 C-70.2 153.8 -73.2 151 -76.7 148.2 C-84.9 141.7 -90.9 134.6 -96.3 125.6 C-102.6 115.3 -110.1 107.5 -119.4 99.9 C-124 96.2 -127.4 92.4 -129.3 86.6 C-129.7 83.6 -129.8 80.7 -129.3 77.6 C-126.7 74.3 -123.6 71.1 -119.3 70.2 C-109.9 69.7 -101.8 74.1 -94.6 79.7 C-92.1 82 -89.7 84.3 -87.3 86.6 C-72.7 100.6 -72.7 100.6 -62.1 101.2 C-48.5 100.7 -38.9 91.5 -29 83.1 C-27.6 81.9 -26.2 80.7 -24.8 79.6 C-11.7 68.8 -2.5 52.9 1.2 36.5 C1.7 31.8 -0.1 29.1 -2.7 25.4 C-3.3 24.6 -3.9 23.8 -4.6 23 C-8.1 18.2 -8.8 13.9 -8.7 8 C-8.3 5.6 -8.3 5.6 -6.2 2.5 C-3.3 0.6 -3.3 0.6 0 0 Z \" data-part=\"skin\" fill=\"__SKIN__\" transform=\"translate(277.3125,199.375)\"/>\n<path d=\"M0 0 C-2.4 4.3 -5.3 7.9 -8.4 11.7 C-30.5 38.9 -30.5 38.9 -30.3 47.8 C-29.8 51.5 -28 53.7 -25.7 56.6 C-22.7 59.1 -19.6 58.7 -15.8 58.5 C-8 57.1 -3.1 48.9 1.6 43 C4.2 39.8 6.9 36.6 9.6 33.4 C14.2 28 18.6 22.6 23 17 C28 21.6 32.7 27 34.8 33.6 C35 36 35 36 32.6 39.1 C31.8 40.1 30.9 41 30 42 C27.6 49.2 28.8 55.8 31.8 62.7 C32.9 64.9 34.2 66.7 35.8 68.7 C38 72 38 72 38.1 75.1 C37.7 76.9 37.7 76.9 37 79 C36.7 80 36.4 80.9 36.1 81.9 C32.1 93.4 25.9 102.8 17 111 C16.6 111.4 16.6 111.4 14.5 113.6 C13.7 114.4 12.8 115.2 12 116 C11.5 116.5 11 116.9 10.6 117.4 C2.9 124.6 -6.6 128.8 -17 130 C-17.4 130.1 -17.4 130.1 -19.5 130.6 C-22.9 131.1 -24.8 131 -28 130 C-32.9 126.5 -37 122 -41.3 117.7 C-44.8 114.2 -48.7 111.5 -53 109 C-53.4 108.7 -53.4 108.7 -55.5 107.5 C-63 103.5 -70.6 102.8 -79 104 C-81.8 105.5 -81.8 105.5 -84 107 C-85 107 -86 107 -87 107 C-96.9 89.9 -101.2 69.9 -97.1 50.4 C-92.6 31.9 -81.2 16.4 -65.8 5.4 C-46.5 -7 -21 -9.4 0 0 Z \" fill=\"#009CF9\" transform=\"translate(233,160)\"/>\n<path d=\"M0 0 C30.2 -1 55.7 7.6 79.2 27 C80.8 28.3 82.3 29.7 83.9 31.1 C88.3 29.7 90.9 27.4 94.1 24.2 C94.7 23.8 95.3 23.5 95.9 23.1 C97.2 23.4 98.5 23.7 99.9 24.1 C99.9 38.9 99.9 53.8 99.9 69.1 C90.9 69.1 90.9 69.1 87.5 68.1 C86.7 67.9 86 67.7 85.2 67.5 C84.4 67.3 83.7 67.1 82.9 66.8 C81.2 66.4 79.5 65.9 77.9 65.5 C77 65.2 76.2 65 75.4 64.8 C71.5 63.7 67.6 62.7 63.7 61.8 C63.3 61.7 63.3 61.7 61.6 61.2 C60 60.9 58.4 60.5 56.9 60.1 C56.5 58.4 56.2 56.8 55.9 55.1 C59.8 51.8 63.8 48.5 67.9 45.1 C56.8 30.4 37.6 23.3 20.2 19.5 C-5.4 16.3 -30.2 21.5 -52.1 35.1 C-55.2 37.3 -58.2 39.6 -61.1 42.1 C-64.7 45 -64.7 45 -68.2 45.4 C-71.1 45.1 -71.1 45.1 -73 44 C-74.8 40.9 -74.5 38.6 -74.1 35.1 C-72.5 32.8 -71.1 31.2 -69.1 29.3 C-68.5 28.7 -68 28.2 -67.4 27.7 C-49.2 10.9 -24.7 0.9 0 0 Z \" fill=\"#4EE823\" transform=\"translate(204.130859375,30.92626953125)\"/>\n<path d=\"M0 0 C1.1 0 2.3 0 3.4 0 C17.4 0.3 29.4 4.1 42.2 9.4 C42.2 10.1 42.2 10.8 42.2 11.4 C41.6 11.4 40.9 11.4 40.2 11.4 C40.4 13.6 40.4 13.6 41.2 16.4 C42.1 17.2 43 18 43.9 18.8 C46.2 21.4 46.2 21.4 46.4 24.8 C44.9 29.4 42.6 32.1 39.2 35.4 C41.7 36.1 43.6 36.4 46.2 36.4 C43.5 40.8 40.4 44.7 37.1 48.6 C33.5 52.8 29.9 57.1 26.5 61.4 C17.8 71.9 17.8 71.9 12.6 73 C8.7 73.3 5.6 73.3 2.2 71.2 C-0.8 68.3 -2.4 65.6 -3 61.5 C-3.4 54.7 -1.2 51.2 2.9 46 C3.2 45.6 3.2 45.6 4.6 43.7 C6.5 41.3 8.4 38.8 10.2 36.4 C11.5 34.8 12.8 33.1 14.1 31.4 C17 27.7 19.9 24 22.8 20.3 C24.3 18.3 25.8 16.4 27.2 14.4 C25.7 13.8 24.1 13.1 22.5 12.5 C21.6 12.1 20.7 11.8 19.8 11.4 C7.6 6.8 -9.5 7.9 -21.7 12.2 C-31.2 16.1 -39 20.6 -46.8 27.4 C-47.4 27.9 -48 28.5 -48.6 29 C-57.4 36.9 -63.6 49.2 -66.8 60.4 C-67.1 61.7 -67.5 62.9 -67.8 64.1 C-71.8 80.7 -68.5 99.5 -60.9 114.5 C-60.7 114.9 -60.7 114.9 -59.7 116.7 C-58.8 118.4 -58.8 118.4 -58.8 120.4 C-58.2 120.1 -58.2 120.1 -55.7 118.4 C-49.5 115.3 -42.5 116.1 -35.8 116.4 C-34.4 119.1 -34.7 121.4 -34.8 124.4 C-35.7 124.4 -36.7 124.4 -37.6 124.4 C-38.9 124.3 -40.1 124.3 -41.4 124.3 C-42.7 124.3 -43.9 124.3 -45.2 124.2 C-48.6 124.4 -50.8 124.7 -53.8 126.4 C-56.5 130.4 -56.3 134.8 -55.8 139.4 C-54.3 142.8 -54.3 142.8 -52.8 145.4 C-51.8 148.4 -51.8 148.4 -52.7 151.1 C-53 151.9 -53.4 152.7 -53.8 153.4 C-56.6 152.8 -58.3 152 -60.2 149.6 C-63.5 144.2 -64.8 140.7 -64.4 134.3 C-64.4 128.3 -65.5 125.6 -69.1 121 C-72.5 115.7 -74 109.4 -75.8 103.4 C-75.9 102.9 -75.9 102.9 -76.9 100.2 C-78 95.2 -78 90.5 -78 85.4 C-78 84.4 -78 83.4 -78 82.4 C-77.7 59 -71.4 41.2 -56 23.4 C-49.4 16.4 -41.3 11.6 -32.9 7.2 C-32.3 6.9 -31.6 6.5 -31 6.2 C-21.1 1.3 -10.9 -0.1 0 0 Z \" fill=\"#06121F\" transform=\"translate(204.75,146.5625)\"/>\n<path d=\"M0 0 C1.5 -0 3 -0 4.5 -0 C5.2 -0 5.2 -0 8.8 -0 C9.4 -0 9.4 -0 12.6 -0.1 C15.6 0.2 15.6 0.2 17.6 2.2 C18.2 4.3 18.7 6.4 19.2 8.6 C19.4 9.7 19.7 10.8 19.9 12 C20.2 13.1 20.4 14.1 20.6 15.2 C20.8 15.8 21 16.5 21.2 17.1 C21.9 20.5 21.7 23.8 21.6 27.2 C18.2 27.7 14.8 28.2 11.3 28.6 C10.4 28.8 9.4 28.9 8.5 29 C-8.8 31.4 -26.1 31.3 -43.5 31.3 C-44.5 31.3 -44.5 31.3 -49.6 31.3 C-50.5 31.3 -50.5 31.3 -55.3 31.3 C-57 31.3 -58.8 31.3 -60.5 31.3 C-61.8 31.3 -63.1 31.2 -64.4 31.2 C-66.8 28.8 -66 23 -66.1 19.8 C-66.2 18.8 -66.3 17.8 -66.3 16.8 C-66.4 15.8 -66.4 14.9 -66.5 13.9 C-66.5 13.1 -66.6 12.2 -66.6 11.3 C-66.6 11 -66.6 11 -66.4 9.2 C-59.6 4.7 -50.6 3.9 -42.6 2.6 C-41.9 2.4 -41.3 2.3 -40.6 2.2 C-27.2 -0 -13.5 0 0 0 Z \" data-part=\"sleeve\" fill=\"__CUFF__\" transform=\"translate(280.375,358.8125)\"/>\n<path d=\"M0 0 C3.2 0.4 3.2 0.4 6.2 2.4 C8.2 5.4 8.2 5.4 8.3 8.6 C6.9 13.6 4.3 16.6 0.9 20.5 C0.2 21.2 -0.4 22 -1 22.7 C-2.3 24.2 -3.6 25.7 -4.9 27.2 C-7.1 29.7 -9.2 32.3 -11.3 34.8 C-12.6 36.4 -14 38 -15.4 39.5 C-16.9 41.3 -18.3 43.1 -19.8 45 C-24 50.2 -24 50.2 -27.9 51.2 C-30.8 50.4 -30.8 50.4 -33.1 48.2 C-34.9 45.1 -35.1 43.9 -34.8 40.4 C-33.7 38.4 -33.7 38.4 -32.1 36.5 C-31.5 35.8 -31 35.1 -30.4 34.3 C-29.8 33.6 -29.1 32.8 -28.5 32.1 C-27.2 30.5 -25.9 28.9 -24.6 27.2 C-24.3 26.8 -24.3 26.8 -22.7 24.8 C-19.2 20.5 -16 16 -12.7 11.6 C-10 7.9 -7.1 4.6 -3.8 1.4 C-2.8 0.4 -2.8 0.4 0 0 Z \" fill=\"#F3F3F5\" transform=\"translate(242.75,162.625)\"/>\n<path d=\"M0 0 C1.1 -0 2.1 -0 3.2 -0.1 C9.6 -0.1 14.4 0.6 20.2 3.2 C18.5 5.2 18.5 5.2 16.2 7.2 C13.6 7.6 13.6 7.6 10.6 7.5 C9.6 7.4 8.5 7.4 7.4 7.3 C6.2 7.3 5.1 7.2 3.9 7.2 C-6.8 6.9 -15 7.6 -24.8 12.2 C-25.8 12.7 -26.8 13.1 -27.8 13.6 C-37.4 18.3 -45.4 25.7 -51.8 34.2 C-52.4 35 -52.9 35.7 -53.5 36.5 C-62.8 49.6 -65.6 65.5 -66.8 81.2 C-71 75 -70 68.5 -69.8 61.2 C-69.8 60.4 -69.8 59.6 -69.8 58.7 C-68.8 44.3 -59.8 30.3 -50.1 19.9 C-35.9 6.6 -19.5 0.1 0 0 Z \" fill=\"#41AFF2\" transform=\"translate(205.8125,154.75)\"/>\n<path d=\"M0 0 C0.3 0.3 0.3 0.3 2 2 C-1.2 10.7 -5.2 17.8 -11 25 C-11.7 25.9 -12.4 26.7 -13.1 27.6 C-22.5 38.6 -33.9 47.3 -48.4 49.7 C-49.3 49.8 -50.1 49.9 -51 50 C-51.9 50.1 -52.8 50.3 -53.8 50.4 C-58.2 50.8 -60.9 50.7 -64.7 48.2 C-66.9 46.2 -69 44.2 -71 42 C-69 41 -69 41 -66.9 41.4 C-57.8 43.2 -47.4 43.2 -39 39 C-37.9 38.6 -36.9 38.2 -35.8 37.7 C-19.6 31.4 -9.8 21.3 -2 6 C-1.3 4 -0.6 2 0 0 Z \" fill=\"#016AAE\" transform=\"translate(267,240)\"/>\n<path d=\"M0 0 C2.5 0.2 2.5 0.2 4.5 2.2 C4.5 9 1.2 13.6 -2.5 19.1 C-3.1 20 -3.6 20.9 -4.2 21.8 C-8.3 28 -8.3 28 -9.5 29.2 C-12.4 29.5 -12.4 29.5 -15.5 29.2 C-17.5 26.2 -17.5 26.2 -17.3 23.8 C-16.5 21.1 -15.4 19.1 -13.8 16.7 C-13.3 15.8 -12.8 15 -12.2 14.2 C-12 13.7 -12 13.7 -10.6 11.6 C-10 10.7 -9.5 9.8 -8.9 8.9 C-3.4 0.3 -3.4 0.3 0 0 Z \" fill=\"#09111C\" transform=\"translate(266.5,119.75)\"/>\n<path d=\"M0 0 C2.4 0.8 2.4 0.8 4.4 2.8 C4.9 7.1 4.8 11.4 4.8 15.8 C4.8 17 4.8 18.2 4.8 19.4 C4.8 20.6 4.8 21.7 4.8 22.9 C4.8 24 4.8 25 4.8 26.1 C4.4 28.8 4.4 28.8 3.1 30.7 C1.4 31.8 1.4 31.8 -1.1 32.1 C-3.6 31.8 -3.6 31.8 -5.6 29.8 C-6 25.4 -5.9 20.9 -5.9 16.4 C-5.9 15.1 -5.9 13.9 -5.9 12.6 C-5.9 11.4 -5.9 10.2 -5.9 8.9 C-5.9 7.8 -5.9 6.7 -5.9 5.6 C-5.6 2.8 -5.6 2.8 -4.2 0.9 C-2.6 -0.2 -2.6 -0.2 0 0 Z \" fill=\"#0E1722\" transform=\"translate(206.5625,106.1875)\"/>\n<path d=\"M0 0 C3.1 0.4 3.1 0.4 5 2.2 C5.5 3.1 6.1 3.9 6.6 4.8 C7.2 5.7 7.8 6.6 8.3 7.5 C8.9 8.5 9.5 9.4 10.1 10.4 C10.7 11.3 11.3 12.2 11.9 13.1 C14.3 16.8 16 19.5 16.6 23.9 C16.1 26.4 16.1 26.4 14.1 28.4 C11.7 28.8 11.7 28.8 9.1 28.4 C7.3 26.6 7.3 26.6 5.7 24.1 C5.1 23.2 4.5 22.3 3.9 21.3 C3.3 20.4 2.7 19.4 2.1 18.4 C1.4 17.4 0.8 16.5 0.1 15.5 C-5.5 7.1 -5.5 7.1 -4.9 2.4 C-2.9 0.4 -2.9 0.4 0 0 Z \" fill=\"#0B141F\" transform=\"translate(145.90625,121.6015625)\"/>\n<path d=\"M0 0 C1.1 -0 2.2 -0 3.3 -0 C4.5 -0 5.7 0 6.8 0 C7.4 0 7.4 0 10.3 -0 C11.4 -0 12.5 -0 13.7 0 C14.7 0 15.7 0 16.8 0 C19.3 0.4 19.3 0.4 21.2 1.8 C22.3 3.4 22.3 3.4 22.7 6 C22.3 8.4 22.3 8.4 20.3 10.4 C17.7 10.7 17.7 10.7 14.3 10.7 C13.1 10.7 11.9 10.7 10.7 10.7 C9.4 10.7 8.1 10.7 6.8 10.6 C5.6 10.7 4.3 10.7 3 10.7 C1.8 10.7 0.6 10.7 -0.6 10.7 C-1.7 10.7 -2.8 10.7 -4 10.7 C-6.7 10.4 -6.7 10.4 -8.7 8.4 C-9 6 -9 6 -8.7 3.4 C-6.2 -0 -4 0 0 0 Z \" fill=\"#0F1620\" transform=\"translate(95.65625,218.6015625)\"/>\n<path d=\"M0 0 C0.7 0.7 1.3 1.3 2 2 C1.9 4.9 1.9 4.9 1 8 C-1 9.9 -1 9.9 -3.5 11.5 C-4.4 12 -5.4 12.6 -6.3 13.2 C-7.3 13.8 -8.2 14.3 -9.2 14.9 C-10.2 15.5 -11.2 16.1 -12.1 16.8 C-19.2 21.1 -19.2 21.1 -22.7 20.8 C-25 20 -25 20 -27 18 C-27.6 15.7 -27.6 15.7 -27 13 C-24.7 10.9 -22 9.4 -19.3 7.9 C-18.6 7.4 -17.9 7 -17.1 6.6 C-15.7 5.7 -14.3 4.9 -12.9 4.1 C-11.3 3.2 -9.7 2.2 -8.2 1.2 C-5.3 -0.4 -3.2 -0.4 0 0 Z \" fill=\"#0A121E\" transform=\"translate(309,161)\"/>\n<path d=\"M0 0 C4.2 1.1 7.7 3.1 11.4 5.3 C12.1 5.7 12.9 6.1 13.6 6.5 C20.8 10.6 20.8 10.6 23.3 12.9 C23.7 15.5 23.7 15.5 23.3 17.9 C21.3 19.9 21.3 19.9 18.8 20.3 C13.9 19.7 10.3 17.5 6.1 15.1 C5.3 14.6 4.5 14.2 3.7 13.7 C-3.3 9.8 -3.3 9.8 -5.7 6.9 C-6.1 4.3 -6.1 4.3 -5.7 1.9 C-2.7 -0.1 -2.7 -0.1 0 0 Z \" fill=\"#09121E\" transform=\"translate(106.6796875,163.1015625)\"/>\n<path d=\"M0 0 C-0.4 4.5 -0.9 8.9 -2 13.3 C-3.3 18.8 -3.6 24.4 -4 30 C-8.5 23.3 -7.6 15.1 -6.7 7.3 C-6.2 5.2 -6.2 5.2 -5 2 C-3.2 0.7 -2.2 0 0 0 Z \" fill=\"#48B6F9\" transform=\"translate(143,206)\"/>\n<path d=\"M0 0 C0.7 0 1.3 0 2 0 C3.4 2 3.4 2 4.9 4.7 C8 10 10.8 14.5 16 18 C11.4 21 11.4 21 8 21 C4.3 14.1 1.3 7.8 0 0 Z \" fill=\"#0072BB\" transform=\"translate(138,246)\"/>\n<path d=\"M0 0 C2.7 0.4 2.7 0.4 6 2 C8.1 5.1 9.8 8.4 11 12 C10.7 12.7 10.3 13.3 10 14 C9.4 13.7 8.8 13.3 8.2 13 C6 12 6 12 3 12 C2.7 12.7 2.3 13.3 2 14 C1.3 12.4 0.6 10.8 -0.1 9.2 C-0.5 8.4 -0.9 7.5 -1.3 6.6 C-2 4 -2 4 -1.1 1.7 C-0.7 1.1 -0.4 0.6 0 0 Z \" fill=\"#151C29\" transform=\"translate(322,230)\"/>\n<path d=\"M0 0 C3.8 1.6 6.2 4 9 7 C8.2 8.9 8.2 8.9 7 11 C5.2 11.8 5.2 11.8 3 12 C1.1 10.6 1.1 10.6 -0.8 8.6 C-1.4 7.9 -2 7.2 -2.6 6.6 C-3.1 6 -3.5 5.5 -4 5 C-3.7 4.3 -3.3 3.7 -3 3 C-2.3 3 -1.7 3 -1 3 C-0.7 2 -0.3 1 0 0 Z \" fill=\"#070B13\" transform=\"translate(152,295)\"/>\n<path d=\"M0 0 C0.7 0 1.3 0 2 0 C2 4.3 2 8.6 2 13 C1 13 0 13 -1 13 C-1 12.3 -1 11.7 -1 11 C-2.6 11 -4.3 11 -6 11 C-4 7.4 -2 3.7 0 0 Z \" data-part=\"skin\" fill=\"__SKIN__\" transform=\"translate(327,274)\"/>\n<path d=\"M0 0 C3.7 0.9 3.7 0.9 7 2 C6.7 3 6.3 4 6 5 C3 5 0.1 5 -3 5 C-3 4 -3 3 -3 2 C-2 1.3 -1 0.7 0 0 Z \" fill=\"#1CA5F1\" transform=\"translate(226,158)\"/>\n<path d=\"M0 0 C-0.2 2.4 -0.2 2.4 -1 5 C-3.2 6.5 -4.4 7 -7 7 C-7.2 4.6 -7.2 4.6 -7 2 C-4 0 -4 0 0 0 Z \" fill=\"#171C24\" transform=\"translate(108,163)\"/>\n<path d=\"M0 0 C0.3 0 0.7 0 1 0 C1.2 2.3 1.4 4.5 1.6 6.8 C1.7 8.1 1.9 9.3 2 10.6 C2 14 2 14 0 17 C-0.4 19 -0.7 21 -1 23 C-1.7 22.3 -2.3 21.7 -3 21 C-2.6 19.2 -2.1 17.4 -1.6 15.6 C-0.4 10.5 -0.3 5.2 0 0 Z \" fill=\"#98A2B4\" transform=\"translate(336,276)\"/>\n<path d=\"M0 0 C0.7 0.3 1.3 0.7 2 1 C1.7 1.4 1.7 1.4 0.1 3.3 C-3.1 7.3 -4.3 9.9 -5 15 C-5.3 15 -5.7 15 -6 15 C-6.3 11.9 -6.4 9 -6 6 C-3.6 3 -3.6 3 -1 1 C-0.7 0.7 -0.3 0.3 0 0 Z \" data-part=\"skin\" fill=\"__SKIN__\" transform=\"translate(154,271)\"/>\n<path d=\"M0 0 C0 0.7 0 1.3 0 2 C-8.2 1.7 -16.5 1.3 -25 1 C-25 0.7 -25 0.3 -25 0 C-21.6 -0.2 -18.2 -0.4 -14.8 -0.6 C-14.3 -0.6 -14.3 -0.6 -11.8 -0.7 C-10.9 -0.8 -9.9 -0.8 -9 -0.9 C-8.1 -0.9 -7.3 -1 -6.4 -1 C-4.1 -1 -2.2 -0.7 0 0 Z \" fill=\"#1C212D\" transform=\"translate(268,98)\"/>\n<path d=\"M0 0 C0.7 0.7 1.3 1.3 2 2 C1.2 4 0.5 6 -0.3 7.9 C-0.7 9 -1.2 10.1 -1.6 11.3 C-2.1 12.2 -2.5 13.1 -3 14 C-4 14.3 -5 14.7 -6 15 C-4 10 -2 5 0 0 Z \" fill=\"#0183CE\" transform=\"translate(267,240)\"/>\n<path d=\"M0 0 C0.3 0.2 0.3 0.2 2 1 C3.4 6.3 3.2 10.9 1 16 C0.7 16 0.3 16 0 16 C0 10.7 0 5.4 0 0 Z \" fill=\"#070713\" transform=\"translate(326,245)\"/>\n<path d=\"M0 0 C0.3 0 0.7 0 1 0 C1.1 0.8 1.3 1.6 1.4 2.5 C1.6 3.6 1.8 4.6 1.9 5.8 C2.1 6.8 2.3 7.9 2.5 9 C2.9 11.4 3.4 13.7 4 16 C3.3 16.3 2.7 16.7 2 17 C-0.3 13.4 -0.2 10.4 -0.1 6.2 C-0.1 5.7 -0.1 5.7 -0.1 2.7 C-0 1.8 -0 0.9 0 0 Z \" fill=\"#AEB9C9\" transform=\"translate(139,278)\"/>\n<path d=\"M0 0 C0.7 0.2 0.7 0.2 4 1 C3.8 2.9 3.8 2.9 3 5 C0.9 6.2 0.9 6.2 -1 7 C-0.7 4.7 -0.3 2.4 0 0 Z \" fill=\"#301F19\" transform=\"translate(295,276)\"/>\n<path d=\"M0 0 C0.3 0 0.7 0 1 0 C1 3.3 1 6.6 1 10 C-0.3 9.3 -1.6 8.7 -3 8 C-2.5 4.6 -1.9 2.9 0 0 Z \" data-part=\"skin\" fill=\"__SKIN__\" transform=\"translate(327,275)\"/>\n<path d=\"M0 0 C1.3 1.3 2.6 2.6 4 4 C3.4 4.1 2.8 4.2 2.1 4.4 C0 5 0 5 -2 7 C-3 6.7 -4 6.3 -5 6 C-3.3 4 -1.7 2 0 0 Z \" fill=\"#0296E3\" transform=\"translate(256,177)\"/>\n<path d=\"M0 0 C0.3 1 0.7 2 1 3 C-0.2 5.5 -0.2 5.5 -1.9 8.2 C-2.5 9.1 -3.1 10 -3.7 10.9 C-4.1 11.6 -4.5 12.3 -5 13 C-5.7 11.3 -5.7 11.3 -6 9 C-4.8 6.6 -4.8 6.6 -3.1 4.2 C-2.5 3.5 -1.9 2.7 -1.3 1.8 C-0.9 1.2 -0.5 0.6 0 0 Z \" fill=\"#202A39\" transform=\"translate(255,133)\"/>\n<path d=\"M0 0 C1.7 0 3 1.3 3 2 C3 3.7 1.7 5 0 5 C-1.1 5 -2 4.1 -2 2 C-2 0.9 -1.1 0 0 0 Z \" fill=\"#0D0D10\" transform=\"translate(317,283.99983443)\"/>\n<path d=\"M0 0 C0.3 0 0.7 0 1 0 C1.2 2.3 1.2 2.3 1 5 C-1 6.8 -1 6.8 -3 8 C-3.3 7.3 -3.7 6.7 -4 6 C-2.7 4 -1.4 2 0 0 Z \" fill=\"#40A7E4\" transform=\"translate(151,180)\"/>\n<path d=\"M0 0 C0.7 0 1.3 0 2 0 C1.7 0.7 1.3 1.3 1 2 C0.7 1.3 0.3 0.7 0 0 Z M-2 3 C-0 3.7 2 4.3 4 5 C1.4 6.5 0.1 7 -3 7 C-2.7 5.7 -2.3 4.4 -2 3 Z \" fill=\"#030910\" transform=\"translate(276,193)\"/>\n<path d=\"M0 0 C1.3 0.3 2.6 0.7 4 1 C1.4 2.6 -1.3 4.3 -4 6 C-2 2 -2 2 0 0 Z \" fill=\"#52DF2E\" transform=\"translate(295,58)\"/>\n<path d=\"M0 0 C0.7 0 1.3 0 2 0 C0.7 2.9 -0.7 4.9 -3 7 C-3.7 6.7 -4.3 6.3 -5 6 C-3.4 4 -1.7 2 0 0 Z \" fill=\"#171217\" transform=\"translate(314,313)\"/></g>","handturnsteering":"<g transform=\"translate(11.29245283018868 11.29245283018868) scale(0.8673158855751674)\"><path d=\"M0 0 C4.9 3.7 9.5 7.8 14 12 C14.4 12.3 14.4 12.3 16.2 14 C33 29.6 47.5 54.1 51.2 76.8 C51.8 79.6 51.8 79.6 53 82 C55.8 83.9 58.5 85.1 61.7 86.4 C73.7 92.2 83.5 105.1 89 117 C94 131.4 88.5 150.3 85.4 164.5 C85 166.8 84.9 168.9 84.9 171.2 C84.9 171.6 84.9 171.6 84.9 173.5 C84.9 174.3 84.9 175 84.9 175.8 C84.9 176.2 84.9 176.2 85 178.2 C85 180.1 85 182.1 85 184 C85.7 184.1 86.5 184.2 87.2 184.2 C90.7 185.2 91.8 186.2 94 189 C95 191.3 95.9 193.5 96.8 195.9 C97.3 197.4 97.8 198.8 98.3 200.2 C98.5 201 98.8 201.7 99.1 202.5 C100.1 205.2 101.1 207.8 102.2 210.4 C102.5 211.4 102.9 212.3 103.3 213.2 C104 215 104.7 216.8 105.5 218.6 C107.6 224 108.8 228.2 108 234 C105.2 238.4 100.3 239.8 95.6 241.6 C95.2 241.7 95.2 241.7 93 242.6 C91.1 243.3 89.2 244 87.3 244.8 C84.9 245.6 82.6 246.5 80.3 247.4 C76.3 249 72.3 250.5 68.2 252 C67 252.5 65.7 253 64.4 253.5 C52.1 258 52.1 258 46 257 C42.4 254.1 41.1 251.4 39.7 247.1 C39.6 246.5 39.6 246.5 38.6 243.6 C38.2 242.4 37.8 241.2 37.4 239.9 C37.1 238.8 36.7 237.6 36.3 236.4 C29.3 214.9 29.3 214.9 30 208 C30.4 207.2 30.8 206.4 31.2 205.6 C32.3 202 31.3 200 29.9 196.7 C29 195 29 195 27 194 C26.7 194.6 26.5 195.1 26.2 195.7 C23.7 200.4 19.6 204.1 16 208 C15.1 209 14.2 209.9 13.3 210.9 C5.7 219 -2.6 225.2 -12 231 C-12.7 231.4 -13.3 231.8 -14 232.2 C-42 249.1 -76.7 255.5 -109 249.9 C-144.6 242.3 -176.1 223.1 -198 194 C-200.5 199 -201.3 201.4 -200 207 C-199.8 212.5 -200.3 217 -201.8 222.2 C-202.2 223.6 -202.6 224.9 -203 226.3 C-203.4 227.7 -203.8 229 -204.2 230.4 C-204.6 231.8 -205 233.2 -205.4 234.6 C-211.1 253.7 -211.1 253.7 -216 257 C-220.9 257.4 -224.7 256.7 -229.3 255.1 C-229.9 254.9 -230.5 254.7 -231.2 254.5 C-241.2 251 -251.1 247.1 -261 243.2 C-263 242.4 -264.9 241.6 -266.9 240.9 C-267.4 240.7 -267.4 240.7 -269.6 239.9 C-270.4 239.6 -271.2 239.3 -272 239 C-274.3 237.9 -275.5 237.1 -277 235 C-278.3 230.5 -277.9 227.6 -276.3 223.3 C-276 222.2 -275.6 221.1 -275.2 220 C-274.8 218.9 -274.4 217.7 -273.9 216.6 C-273.7 216 -273.7 216 -272.7 213.1 C-271.8 210.7 -271 208.4 -270.2 206.1 C-269.2 203.5 -268.2 200.8 -267.3 198.1 C-266.8 196.8 -266.3 195.4 -265.8 194.1 C-265.6 193.6 -265.6 193.6 -264.6 190.8 C-262.6 187.3 -260.5 185.9 -257 184 C-256.3 184 -255.7 184 -255 184 C-254.2 171.3 -255.9 159.3 -258.2 146.8 C-260.5 134.3 -261.8 122.6 -255.4 111.1 C-248 99.2 -238.4 88.4 -225 83.2 C-222.3 81.6 -222 80.1 -221.1 77.1 C-220.8 76.1 -220.5 75.1 -220.2 74.1 C-220.1 73.6 -220.1 73.6 -219.2 70.9 C-212.1 48.3 -200.8 29.7 -184 13 C-183.8 12.8 -183.8 12.8 -182.6 11.6 C-133.8 -37.6 -54.8 -39.4 0 0 Z M-157.5 41.1 C-166 49.8 -173.2 59.3 -177 71 C-133.9 84.4 -133.9 84.4 -120 83 C-117.4 81.2 -117.4 81.2 -114.9 78.8 C-106.6 71.5 -96.4 67.9 -85.4 67.8 C-72.4 67.9 -61.2 72.4 -51.6 81.3 C-48.1 83.6 -46.2 83.3 -42 83 C-38.8 82.4 -35.6 81.7 -32.4 80.9 C-30.5 80.5 -28.7 80 -26.8 79.6 C-24.9 79.1 -23 78.7 -21 78.2 C-19.1 77.7 -17.2 77.3 -15.2 76.8 C0.3 73.1 0.3 73.1 7 70 C2.4 60 -2.2 51.9 -10 44 C-11 42.7 -12 41.4 -13 40.1 C-27.4 23.6 -49.4 15.2 -70.4 11.4 C-103.9 7.8 -133.3 18 -157.5 41.1 Z M-168 118 C-169.6 120.6 -171 123.1 -172 126 C-171.3 129.4 -171.3 129.4 -170 132 C-168.3 135.4 -168.6 139.2 -169 143 C-170 145 -170.9 147 -172 149 C-171.7 150.3 -171.3 151.7 -171 153 C-171.1 154.9 -171.3 156.7 -171.4 158.6 C-171.5 166.3 -167.9 170.4 -163 176 C-162.7 176.4 -162.7 176.4 -161.1 178.5 C-146.8 195.7 -126.1 207.6 -104 211 C-104.6 198.8 -105.9 186.7 -107.4 174.6 C-107.6 172.8 -107.8 170.9 -108 169 C-110 153.8 -110 153.8 -116 148.5 C-116.9 147.9 -117.7 147.3 -118.6 146.7 C-121.9 144.4 -123.6 141.5 -125.6 138.1 C-130.5 130.8 -136.5 128.9 -144.7 125.9 C-145.8 125.4 -147 125 -148.1 124.6 C-154.7 122.1 -161.3 119.9 -168 118 Z M-18.1 123.2 C-19.4 123.7 -20.7 124.2 -22.1 124.7 C-25.7 126.1 -29.4 127.5 -33 129 C-33.8 129.3 -34.7 129.7 -35.6 130 C-40.5 132.2 -42.9 135.1 -45.4 139.8 C-48 144.4 -50.2 147.2 -54.6 150.3 C-59.1 154.2 -59.9 157.5 -60.9 163.2 C-61.3 166.4 -61.6 169.7 -61.9 172.9 C-62.1 174.5 -62.3 176 -62.5 177.7 C-63 182.4 -63.5 187.2 -64 192 C-64.4 195.4 -64.7 198.8 -65.1 202.2 C-65.3 203.7 -65.5 205.2 -65.6 206.7 C-65.8 207.8 -65.9 208.9 -66 210 C-47.4 210.2 -30.8 198.5 -17 187 C-13.4 183.8 -10.2 180.6 -7 177 C-6.2 176.1 -5.4 175.3 -4.6 174.4 C-0.4 169.3 1.5 165.8 1.4 159.1 C1.4 158 1.3 156.9 1.2 155.8 C1 153 1 153 1.6 150.8 C2.2 148.1 0.9 146.3 -0.3 143.9 C-1.5 140.8 -1.3 138.2 -1 135 C-0.5 133.8 0 132.5 0.6 131.3 C2 128 2 128 1.9 125.9 C0.7 123.2 -0.6 120.6 -2 118 C-7.4 118 -13.2 121.4 -18.1 123.2 Z \" fill=\"#060F1A\" transform=\"translate(301,131)\"/>\n<path d=\"M0 0 C1.9 0.5 3.8 0.9 5.7 1.3 C33.2 8 59.9 29 76 51.9 C91.5 74.8 100.3 100.7 99 128.5 C94.9 127.9 92 125.6 88.7 123.2 C87.6 122.4 86.5 121.6 85.4 120.9 C84.9 120.5 84.3 120.1 83.8 119.7 C82 118.5 80.2 117.6 78.2 116.7 C75 114.5 75 114.5 73.8 111.1 C73.7 109.8 73.5 108.4 73.4 107.1 C73.1 105.7 72.9 104.2 72.7 102.8 C72.6 102.4 72.6 102.4 72.4 100.6 C68.9 78.9 54.1 58 37.3 44.3 C25.3 35.1 13.4 28.4 -1 23.5 C-2 23.2 -3 22.8 -4.1 22.4 C-26.7 15.3 -54 18.1 -75.6 27.5 C-79.5 29.3 -83.2 31.4 -87 33.5 C-87.9 34.1 -88.9 34.6 -89.9 35.2 C-97.3 39.6 -103.4 45.2 -109.6 51.2 C-110.7 52.3 -111.8 53.3 -113 54.3 C-128 68 -136.3 89 -140 108.5 C-140 109.6 -140.1 110.7 -140.2 111.8 C-141 114.5 -141 114.5 -143.4 116.4 C-144.4 116.9 -145.4 117.4 -146.5 118 C-151.5 120.7 -155.8 123.6 -160.2 127.3 C-162 128.5 -162 128.5 -164 128.5 C-165.3 99 -156.7 70.5 -137.9 47.3 C-135.7 44.7 -133.3 42.1 -131 39.5 C-130.5 39 -130 38.5 -129.5 38 C-109.5 16.3 -81.1 0.1 -51.4 -3.3 C-34.2 -4.6 -16.7 -4.5 0 0 Z \" fill=\"#40495D\" transform=\"translate(248.95703125,115.4619140625)\"/>\n<path d=\"M0 0 C0.3 0.1 0.3 0.1 2.1 0.5 C14.4 3.8 26.4 9.9 37 17 C40.3 16.9 41.3 15.7 43.8 13.4 C46.3 11.3 47.1 11 50.6 10.4 C54.7 11.1 56.2 11.8 59 15 C62 22.8 63.8 31 65.8 39.1 C66.1 40.5 66.4 41.8 66.7 43.2 C66.9 43.8 66.9 43.8 67.7 47.1 C68 48.2 68.2 49.4 68.5 50.6 C69.2 55.3 69.1 59.3 66.5 63.4 C58.5 68.6 45.7 65.5 36.8 64.8 C35.1 64.6 33.5 64.5 31.8 64.4 C30.2 64.2 28.7 64.1 27 64 C25.6 63.9 24.2 63.8 22.7 63.6 C19 63 17 62.2 14 60 C12.3 57.6 12 56 11.6 53.1 C12.1 49.3 13.5 47.8 16 45 C16 44.3 16 43.7 16 43 C-10.8 28.9 -38.6 25.6 -68.1 33 C-84.7 37.5 -98.5 46.4 -111.7 57.2 C-115.2 59.9 -117.4 60.3 -121.9 60.2 C-125.2 59.9 -127.3 58.9 -130 57 C-132.7 53.7 -133.9 50.8 -134.5 46.6 C-133.1 36.3 -126.2 30.9 -118.8 24.5 C-85.7 -2.8 -41.2 -10.2 0 0 Z \" fill=\"#4EE822\" transform=\"translate(256,50)\"/>\n<path d=\"M0 0 C1.3 1.6 2.5 3.3 3.6 4.9 C16.7 23.3 34.5 36.8 56 44 C57.1 44.4 58.2 44.7 59.3 45.1 C84.8 53.3 111.1 51.6 135.5 40.7 C155.3 31.4 170.1 17.4 183 0 C186.2 0.3 189 0.7 192 2 C193.5 3.9 194.3 5.8 195.2 8 C196 10 196 10 197.9 12.2 C198.2 12.8 198.6 13.4 199 14 C194.5 28.4 176.5 43.6 164 51 C163.4 51.3 162.9 51.7 162.3 52 C145.8 62 129.1 68.9 110 72 C108.9 72.2 107.8 72.4 106.7 72.6 C73.5 76.4 41.6 67.9 14.5 48.6 C6.3 42.5 -1.1 35.6 -8 28 C-8.5 27.5 -9 27 -9.4 26.4 C-15.1 20.2 -15.1 20.2 -17 17 C-16.9 15 -16.9 15 -16 13 C-15.6 12.1 -15.3 11.2 -14.9 10.3 C-11.1 2.6 -11.1 2.6 -7.9 0.8 C-5.3 0.2 -2.7 0 0 0 Z \" fill=\"#3E475A\" transform=\"translate(125,301)\"/>\n<path d=\"M0 0 C-0 0.7 -0 1.4 -0 2 C-0.1 5.1 -0.1 8.2 -0.2 11.2 C-0.2 12.3 -0.2 13.4 -0.3 14.5 C-0.3 15.5 -0.3 16.5 -0.3 17.6 C-0.3 18.5 -0.3 19.5 -0.3 20.4 C0.1 23.5 0.9 24.8 3 27 C7 27.9 8.9 27.6 12.6 25.7 C15.4 23.9 18.2 22 21 20 C21.9 19.4 22.8 18.7 23.8 18 C25.5 16.9 27.1 15.7 28.8 14.5 C33.2 11.5 36.4 10.5 41.8 10.6 C44 11 44 11 47.1 13.1 C49 16 49 16 49.6 19.3 C48.8 24.2 47.3 27.3 44 31 C42.9 31.8 41.8 32.6 40.7 33.4 C31.6 39.8 31.6 39.8 30.5 43.9 C30.2 48.3 30.9 52.6 31.7 56.9 C33.3 67.3 32.3 76.4 26.5 85.3 C24.6 87.8 22.8 90.3 20.4 92.4 C18.6 94.5 17.8 96.5 16.9 99.1 C15 104 15 104 14 106 C8.3 105.5 3.7 104.4 -1.5 102.1 C-2.8 101.6 -4.1 101 -5.4 100.5 C-6.6 100 -7.8 99.5 -9 99 C-13.6 97.2 -18.3 95.5 -23 94 C-22.9 93.6 -22.9 93.6 -22.5 91.9 C-20.5 80.9 -22.6 69.7 -25 59 C-25.3 58.7 -25.7 58.3 -26 58 C-27.7 47.2 -30.3 31.1 -24.7 21.3 C-23 19.2 -23 19.2 -21 17 C-20.1 16 -19.3 15 -18.4 13.9 C-6.4 0 -6.4 0 0 0 Z \" data-part=\"skin\" fill=\"__SKIN__\" transform=\"translate(77,224)\"/>\n<path d=\"M0 0 C10 4.9 17.9 12.4 22.7 22.5 C26.1 31.1 25.6 42.8 22.4 51.4 C17.2 62.7 10.4 69 -0.7 74.4 C-8.6 77.6 -17.7 77.6 -25.8 75.6 C-36.7 71.5 -45.1 63.6 -50.6 53.4 C-54.8 44.7 -54.8 34.4 -52.5 25.1 C-49.4 16.4 -43.3 8.5 -35.6 3.4 C-32.3 1.8 -29 0.5 -25.6 -0.6 C-18.1 -3.1 -7.4 -2.8 0 0 Z \" fill=\"#7B869B\" transform=\"translate(230.5625,208.625)\"/>\n<path d=\"M0 0 C5.3 2 9 4.4 13 8.5 C13.3 8.8 13.3 8.8 14.6 10.1 C20.4 16.2 26.7 23.6 27.2 32.3 C27.3 43.2 26.3 53.4 23.4 63.9 C20.7 74.2 20.4 83.4 22 94 C21.5 94.2 21.5 94.2 19 95 C12.6 97 6.3 99.2 0.1 102 C-2.3 103.2 -4.9 104.2 -7.4 105.2 C-7.8 105.4 -7.8 105.4 -9.8 106.3 C-12 107 -12 107 -15 107 C-15.2 106.2 -15.4 105.5 -15.6 104.7 C-17.7 97.3 -20.5 92.9 -25.9 87.5 C-32 80.4 -33.2 71.5 -33.1 62.5 C-33.1 61.7 -33.1 61 -33.1 60.2 C-33.1 56.6 -32.9 53.5 -32 50 C-31.3 44.9 -31.3 44.9 -32 42 C-34.1 39.1 -36.7 37 -39.4 34.8 C-40.8 33.6 -42.1 32.4 -43.5 31.2 C-44.1 30.7 -44.8 30.1 -45.4 29.6 C-47.7 27.3 -48.8 25 -49.3 21.8 C-49.4 18.1 -49.4 15.7 -47.5 12.4 C-43.9 10.4 -41 10.2 -37 11 C-30.1 13.5 -24.3 17.7 -18.5 22.1 C-12.1 26.9 -12.1 26.9 -7.4 27.4 C-4 27 -4 27 -2.3 25.8 C-0.5 23.3 -0.6 21.5 -0.5 18.5 C-0.5 17.4 -0.4 16.3 -0.4 15.2 C-0.4 14.1 -0.3 13 -0.3 11.8 C-0.3 10.7 -0.2 9.6 -0.2 8.4 C-0.1 5.6 -0.1 2.8 0 0 Z \" data-part=\"skin\" fill=\"__SKIN__\" transform=\"translate(356,224)\"/>\n<path d=\"M0 0 C0.3 0.1 0.3 0.1 2.1 0.5 C14.4 3.8 26.4 9.9 37 17 C40.3 16.9 41.3 15.7 43.8 13.4 C46.3 11.3 47.1 11 50.6 10.4 C54.7 11.1 56.2 11.8 59 15 C62 22.8 63.8 31 65.8 39.1 C66.1 40.5 66.4 41.8 66.7 43.2 C66.9 43.8 66.9 43.8 67.7 47.1 C68 48.2 68.2 49.4 68.5 50.6 C69.2 55.3 69.1 59.3 66.5 63.4 C58.5 68.6 45.7 65.5 36.8 64.8 C35.1 64.6 33.5 64.5 31.8 64.4 C30.2 64.2 28.7 64.1 27 64 C25.6 63.9 24.2 63.8 22.7 63.6 C19 63 17 62.2 14 60 C12.3 57.6 12 56 11.6 53.1 C12.1 49.3 13.5 47.8 16 45 C16 44.3 16 43.7 16 43 C-10.8 28.9 -38.6 25.6 -68.1 33 C-84.7 37.5 -98.5 46.4 -111.7 57.2 C-115.2 59.9 -117.4 60.3 -121.9 60.2 C-125.2 59.9 -127.3 58.9 -130 57 C-132.7 53.7 -133.9 50.8 -134.5 46.6 C-133.1 36.3 -126.2 30.9 -118.8 24.5 C-85.7 -2.8 -41.2 -10.2 0 0 Z M-88 14 C-89.2 14.6 -90.3 15.1 -91.6 15.7 C-101 20.4 -109.1 26.2 -117 33 C-117.9 33.8 -118.9 34.6 -119.9 35.4 C-125.6 40.6 -125.6 40.6 -126.6 44.3 C-126.7 46.4 -126.7 46.4 -126 50 C-124 52 -124 52 -121 52.6 C-116.2 52.5 -113.4 49.4 -109.8 46.3 C-88.9 29 -63.7 21.9 -36.8 21.8 C-35.6 21.7 -34.3 21.7 -33 21.7 C-25.8 21.7 -19.5 22.3 -12.5 24.3 C-10.2 24.9 -7.9 25.4 -5.6 25.8 C0.7 27.2 6.3 30.2 12 33 C12.4 33.2 12.4 33.2 14.4 34.1 C19 36.3 22.9 38.9 27 42 C26.6 42.5 26.2 43 25.7 43.6 C20.1 50.7 20.1 50.7 20 55 C21.8 56.8 24.4 56.4 26.8 56.5 C28 56.6 29.3 56.7 30.5 56.8 C31.1 56.8 31.1 56.8 34.4 57.1 C35.6 57.2 36.9 57.2 38.1 57.3 C45.4 57.8 52.7 58.1 60 58 C62.1 50.8 59 43.4 57.3 36.3 C57 34.8 56.6 33.2 56.2 31.7 C55.9 30.2 55.5 28.7 55.2 27.2 C54.9 25.9 54.5 24.6 54.2 23.2 C53 20 53 20 50.9 18.5 C50.2 18.4 49.6 18.2 49 18 C47.9 19.1 46.7 20.2 45.6 21.4 C44.9 22 44.3 22.6 43.6 23.3 C42 25 42 25 41 27 C37.1 26.4 34.3 24.4 31 22.3 C10.4 9.4 -10.6 3.4 -35 3.5 C-36.6 3.5 -38.3 3.5 -39.9 3.5 C-56.9 3.8 -72.7 6.3 -88 14 Z \" fill=\"#031416\" transform=\"translate(256,50)\"/>\n<path d=\"M0 0 C3.5 7.5 6.4 15.1 9.2 22.9 C9.5 23.5 9.5 23.5 10.6 26.6 C11.1 27.7 11.5 28.9 12 30.1 C12.3 31.2 12.7 32.2 13.1 33.3 C14 36 14 36 14 39 C-30.9 57 -30.9 57 -37 57 C-38.3 53 -39.5 49.1 -40.8 45.1 C-41.2 44 -41.5 42.9 -41.9 41.8 C-42.6 39.6 -43.3 37.4 -44 35.1 C-44.6 33.1 -45.3 31.1 -46 29.1 C-46.2 28.3 -46.5 27.4 -46.8 26.5 C-47.1 25.7 -47.3 25 -47.6 24.2 C-48.1 21.5 -47.8 19.6 -47 17 C-41 12.1 -31.8 10.1 -24.5 7.6 C-21.5 6.5 -18.5 5.4 -15.5 4.3 C-15.1 4.1 -15.1 4.1 -13.3 3.4 C-11.9 2.9 -10.5 2.4 -9.2 1.8 C-5.8 0.5 -3.6 0 0 0 Z \" data-part=\"sleeve\" fill=\"__CUFF__\" transform=\"translate(387,323)\"/>\n<path d=\"M0 0 C2 0 2 0 4.6 0.2 C5 0.3 5 0.3 7.2 0.5 C10.7 1.1 13.7 2.5 17 4 C19.5 4.8 22 5.6 24.4 6.4 C29.9 8.2 35 10.2 40 13 C41.5 13.8 43 14.5 44.5 15.2 C45.7 15.8 46.8 16.4 48 17 C47.2 22.5 45.7 27.8 44.2 33.1 C43.9 34.1 43.7 35 43.4 35.9 C41.4 42.7 39.3 49.4 37 56 C32.8 55.6 29.2 54.8 25.2 53.3 C24.3 53 23.3 52.6 22.3 52.2 C21.2 51.8 20.1 51.4 19 51 C17.8 50.5 16.5 50.1 15.2 49.6 C11.1 48.1 7 46.6 2.9 45.1 C1.5 44.6 0 44 -1.4 43.5 C-2.8 43 -4.1 42.5 -5.5 42 C-6.7 41.5 -8 41.1 -9.2 40.6 C-12 39 -12 39 -13.1 36.8 C-13 32.9 -11.9 29.9 -10.5 26.3 C-10 24.9 -9.4 23.4 -8.9 21.9 C-8.3 20.4 -7.7 18.8 -7.1 17.2 C-6.6 15.7 -6 14.2 -5.4 12.6 C-1.2 1.2 -1.2 1.2 0 0 Z \" data-part=\"sleeve\" fill=\"__CUFF__\" transform=\"translate(45,324)\"/>\n<path d=\"M0 0 C9 0.7 17.7 2.9 26.4 4.9 C29.5 5.7 32.6 6.4 35.7 7.1 C37.1 7.4 38.6 7.8 40 8.1 C44.1 9 48.2 9.8 52.3 10.5 C52.9 10.7 53.4 10.8 54 11 C54.2 11.3 54.2 11.3 55 13 C54.3 14.7 53.5 16.4 52.6 18 C49 26.1 49.1 34.3 49 43 C41.5 42.1 34.9 39.6 27.9 36.9 C26.6 36.5 25.4 36 24.1 35.6 C13.8 31.6 13.8 31.6 10.8 26.8 C10.7 26.4 10.7 26.4 9.9 24.8 C8.4 21.7 5.9 20.5 3 19 C-0.4 17.8 -0.4 17.8 -3 17 C-3.3 10.6 -2.2 5.9 0 0 Z \" fill=\"#7C879D\" transform=\"translate(120,210)\"/>\n<path d=\"M0 0 C0.9 2.5 0.9 2.5 1.7 5.8 C1.9 6.8 2.2 7.8 2.4 8.9 C2.9 11.7 3.1 14.2 3 17 C2.4 17.2 1.8 17.3 1.2 17.5 C-3.6 19 -7.4 20.3 -11 24 C-11.6 25.1 -12.1 26.3 -12.7 27.4 C-15.5 31.8 -17.5 32.6 -22.3 34.3 C-23.7 34.8 -25.2 35.3 -26.6 35.9 C-28.1 36.4 -29.6 36.9 -31.1 37.4 C-32.6 38 -34.1 38.5 -35.6 39.1 C-46.6 43 -46.6 43 -49 43 C-49 42.1 -49.1 41.3 -49.1 40.4 C-49.5 31.7 -51.2 24.2 -54 16 C-54.3 14.7 -54.7 13.3 -55 12 C-46.5 8.9 -37.8 7 -29 4.9 C-27.5 4.6 -26 4.2 -24.4 3.9 C-21.6 3.2 -18.7 2.5 -15.8 1.9 C-13.5 1.4 -11.3 0.8 -9 0.3 C-3.3 -1.1 -3.3 -1.1 0 0 Z \" fill=\"#7E899F\" transform=\"translate(313,210)\"/>\n<path d=\"M0 0 C0.5 0.2 0.5 0.2 2.9 1 C7.3 2.2 11.4 2.3 15.8 2.2 C16.6 2.3 17.3 2.3 18.1 2.3 C23.9 2.3 29.3 1.3 35 0 C32.9 18 30.5 36 28 54 C24.5 54 21 54 17.6 54.1 C17.1 54.1 17.1 54.1 14.6 54.1 C13.6 54.1 12.7 54.1 11.7 54.1 C10.8 54.1 9.9 54.1 9 54.1 C7 54 7 54 6 53 C5.5 49.5 5 46.1 4.6 42.6 C4.3 40.4 4.1 38.3 3.8 36.1 C3.5 33.8 3.2 31.6 2.9 29.2 C2.7 27 2.4 24.8 2.1 22.5 C0 5.7 0 5.7 0 0 Z \" fill=\"#7D889D\" transform=\"translate(199,290)\"/>\n<path d=\"M0 0 C3 1.4 5.6 2.7 8 5 C8.2 7.5 8.2 7.5 7.8 10.2 C7.6 11.1 7.5 12 7.4 12.9 C7.2 13.6 7.1 14.3 7 15 C4 14.7 2.2 14.1 -0.3 12.4 C-2.8 8.8 -2.4 6.4 -2 2 C-1.3 1.3 -0.7 0.7 0 0 Z \" data-part=\"skin\" fill=\"__SKIN__\" transform=\"translate(309,263)\"/>\n<path d=\"M0 0 C1.3 0.7 2.6 1.3 4 2 C4.5 9.3 4.5 9.3 2.3 12.4 C-0.2 14.1 -2 14.7 -5 15 C-5.6 12 -6 9.1 -6 6 C-4.2 3.4 -4.2 3.4 -2 2 C-1.3 2 -0.7 2 0 2 C0 1.3 0 0.7 0 0 Z \" data-part=\"skin\" fill=\"__SKIN__\" transform=\"translate(121,263)\"/>\n<path d=\"M0 0 C1.7 0 3.3 0 5 0 C7 2 7 2 7.4 4.9 C7 8 7 8 5.2 10.4 C3 12 3 12 0 12 C0 8 0 4.1 0 0 Z \" data-part=\"skin\" fill=\"__SKIN__\" transform=\"translate(117,284)\"/>\n<path d=\"M0 0 C1.6 0.3 3.3 0.7 5 1 C5 4.6 5 8.3 5 12 C0 10 0 10 -2 8 C-2.2 5 -2.2 5 -2 2 C-1.3 1.3 -0.7 0.7 0 0 Z \" data-part=\"skin\" fill=\"__SKIN__\" transform=\"translate(310,284)\"/>\n<path d=\"M0 0 C3.9 1.8 3.9 1.8 5 4 C0.2 8.9 0.2 8.9 -2 10 C-2.2 3.9 -2.2 3.9 -2 2 C-1.3 1.3 -0.7 0.7 0 0 Z \" data-part=\"skin\" fill=\"__SKIN__\" transform=\"translate(309,263)\"/>\n<path d=\"M0 0 C1 1.3 2 2.6 3 4 C3.7 3.3 4.3 2.7 5 2 C5.1 4.9 5.1 4.9 5 8 C4.3 8.7 3.7 9.3 3 10 C2 10 1 10 0 10 C0 6.7 0 3.4 0 0 Z \" data-part=\"skin\" fill=\"__SKIN__\" transform=\"translate(118,285)\"/>\n<path d=\"M0 0 C1.1 1.7 1.1 1.7 2 4 C1.7 5.7 1.3 7.3 1 9 C-2.6 9 -6.3 9 -10 9 C-10 8.7 -10 8.3 -10 8 C-7 8 -4.1 8 -1 8 C-0.7 5.4 -0.3 2.7 0 0 Z \" fill=\"#3FCC20\" transform=\"translate(315,99)\"/>\n<path d=\"M0 0 C0.7 0.3 1.3 0.7 2 1 C1.8 1.3 1.8 1.3 0.6 2.7 C-1.1 5.2 -1.6 7 -2 10 C-3 10.3 -4 10.7 -5 11 C-5.3 8.3 -5.3 8.3 -5 5 C-2.5 2.1 -2.5 2.1 0 0 Z \" fill=\"#2D2425\" transform=\"translate(112,261)\"/>\n<path d=\"M0 0 C6.1 0.6 12 1.5 18 3 C18 3.3 18 3.7 18 4 C11.2 4.4 6.2 3.8 0 1 C0 0.7 0 0.3 0 0 Z \" fill=\"#46C724\" transform=\"translate(235,54)\"/>\n<path d=\"M0 0 C0 2.6 0 5.3 0 8 C-0.3 7 -0.7 6 -1 5 C-2.3 5.3 -3.6 5.7 -5 6 C-5 4.7 -5 3.4 -5 2 C-1.1 0 -1.1 0 0 0 Z \" data-part=\"skin\" fill=\"__SKIN__\" transform=\"translate(314,285)\"/>\n<path d=\"M0 0 C0 3 0 3 -1.3 4.8 C-1.9 5.4 -2.4 6.1 -3 6.7 C-3.6 7.3 -4.1 7.9 -4.7 8.6 C-5.1 9 -5.6 9.5 -6 10 C-6.3 8.7 -6.7 7.4 -7 6 C-4.7 4 -2.4 2 0 0 Z \" fill=\"#52E42F\" transform=\"translate(283,95)\"/>\n<path d=\"M0 0 C0.7 0.3 1.3 0.7 2 1 C1.5 1.4 1.1 1.8 0.6 2.2 C-1.1 4.1 -2 5.8 -3 8 C-3.7 8 -4.3 8 -5 8 C-5 9 -5 10 -5 11 C-5.7 10.7 -6.3 10.3 -7 10 C-2.9 2.4 -2.9 2.4 0 0 Z \" fill=\"#151D2C\" transform=\"translate(305,230)\"/>\n<path d=\"M0 0 C0.7 0.3 1.3 0.7 2 1 C-0.6 2.7 -3.3 4.3 -6 6 C-7 5.3 -8 4.7 -9 4 C-7.5 3.3 -6.1 2.6 -4.6 1.9 C-4.2 1.7 -4.2 1.7 -2.2 0.8 C-1.4 0.5 -0.7 0.3 0 0 Z \" fill=\"#0E3619\" transform=\"translate(174,79)\"/>\n<path d=\"M0 0 C1 1 2 2 3 3 C3.2 6.7 3.2 6.7 3 10 C2.3 10 1.7 10 1 10 C0.7 6.7 0.3 3.4 0 0 Z \" data-part=\"skin\" fill=\"__SKIN__\" transform=\"translate(123,237)\"/>\n<path d=\"M0 0 C0.7 0 1.3 0 2 0 C2.7 3 3.3 5.9 4 9 C3 8.3 2 7.7 1 7 C1 6.3 1 5.7 1 5 C0.3 4.7 -0.3 4.3 -1 4 C-0.7 2.7 -0.3 1.4 0 0 Z \" fill=\"#2A1C18\" transform=\"translate(322,295)\"/>\n<path d=\"M0 0 C1.3 0.7 2.6 1.3 4 2 C3.7 2.7 3.3 3.3 3 4 C0.4 4.6 0.4 4.6 -2 5 C-2 4 -2 3 -2 2 C-1.3 2 -0.7 2 0 2 C0 1.3 0 0.7 0 0 Z \" data-part=\"skin\" fill=\"__SKIN__\" transform=\"translate(121,263)\"/>\n<path d=\"M0 0 C0.7 0 1.3 0 2 0 C2.3 2.6 2.7 5.3 3 8 C2 7.3 1 6.7 0 6 C-0.2 2.9 -0.2 2.9 0 0 Z \" fill=\"#47DE27\" transform=\"translate(310,83)\"/></g>","handopenbox":"<g transform=\"translate(11.29245283018868 11.29245283018868) scale(0.7380688124306326)\"><path d=\"M0 0 C0.3 0.7 0.5 1.4 0.8 2.2 C2 5 3.3 7.5 4.8 10.1 C14.4 27.5 18.2 43.9 18.3 63.7 C18.3 65.1 18.4 66.5 18.4 68 C18.4 69.4 18.4 70.7 18.4 72.1 C18.4 72.8 18.4 72.8 18.5 75.9 C18 79 18 79 16.4 80.8 C13.5 82.3 10.7 83.2 7.5 84 C6.9 84.2 6.9 84.2 3.7 85.1 C3 85.2 3 85.2 -0.3 86.1 C-1 86.3 -1 86.3 -4.3 87.2 C-20.1 91.5 -20.1 91.5 -24.7 90.2 C-27 89 -28.9 87.6 -31 86 C-31.7 86.7 -32.3 87.3 -33 88 C-43.6 98.3 -54.2 101.9 -68.8 102.6 C-69.7 102.6 -70.6 102.6 -71.5 102.7 C-73.7 102.8 -75.8 102.9 -78 103 C-77.6 103.9 -77.3 104.8 -76.9 105.7 C-76.4 106.8 -75.9 108 -75.4 109.2 C-75 110.3 -74.5 111.5 -74 112.7 C-72.9 116.2 -72.7 117.6 -74 121 C-75.5 123.2 -76.9 125.2 -78.6 127.2 C-79 127.8 -79.5 128.3 -79.9 128.9 C-81.3 130.6 -82.6 132.3 -84 134 C-84.7 134.8 -85.3 135.7 -86 136.5 C-88 139 -90 141.5 -92 144 C-98.4 152 -104.8 160 -111.1 168.1 C-113.7 171.4 -116.4 174.7 -119 178 C-123.1 183.1 -127.1 188.2 -131.1 193.3 C-133.1 195.9 -135.1 198.4 -137.1 200.9 C-137.6 201.6 -138.1 202.2 -138.6 202.9 C-139.6 204.1 -140.6 205.3 -141.6 206.6 C-144.9 210.8 -144.9 210.8 -146 213 C-144.7 213.3 -143.4 213.5 -142 213.8 C-137.4 214.9 -133.1 216.2 -128.7 217.8 C-127.1 218.3 -125.5 218.9 -123.8 219.4 C-122.1 220 -120.4 220.6 -118.6 221.2 C-103.6 226.4 -88.6 231.5 -73.4 236.4 C-71.6 237 -69.8 237.5 -68 238.1 C-61.6 240.2 -55.2 242.3 -48.8 244.3 C-45.4 245.4 -41.9 246.6 -38.5 247.7 C-37.5 248 -36.6 248.3 -35.6 248.6 C-34.8 248.9 -33.9 249.2 -33 249.4 C-32.3 249.7 -31.6 249.9 -30.9 250.1 C-28.6 251.2 -27.5 252 -26 254 C-22.6 274.7 -24.8 297.1 -24.8 318 C-24.8 323.5 -24.8 328.9 -24.8 334.5 C-24.8 339.7 -24.8 344.9 -24.8 350.2 C-24.8 355 -24.8 359.8 -24.8 364.8 C-25 376 -25 376 -27 382 C-30.2 385.4 -34 385.9 -38.4 386.9 C-39.9 387.3 -41.5 387.6 -43 388 C-44.7 388.3 -46.4 388.7 -48.1 389.1 C-51.6 389.9 -55.1 390.7 -58.7 391.5 C-60.5 391.9 -62.4 392.3 -64.3 392.7 C-73.7 394.8 -83.1 397 -92.6 399.2 C-104.7 402.1 -116.8 404.9 -129 407.6 C-135.7 409.2 -142.5 410.7 -149.2 412.2 C-166.5 416.2 -183.7 420.1 -201 424 C-202.5 424.4 -202.5 424.4 -210.4 426.1 C-219.5 428.2 -228.6 430.3 -237.8 432.3 C-240.6 433 -243.4 433.6 -246.3 434.3 C-248.9 434.8 -251.6 435.4 -254.3 436.1 C-256.6 436.6 -258.9 437.1 -261.3 437.6 C-282.5 442 -282.5 442 -294 436 C-295.5 435.3 -296.9 434.6 -298.4 433.9 C-305.9 430.5 -313.2 426.9 -320.6 423.2 C-328.7 419.1 -337 415.2 -345.2 411.4 C-356.5 406.1 -367.8 400.7 -379 395.2 C-380.2 394.6 -381.4 394 -382.6 393.4 C-383.7 392.9 -384.8 392.3 -385.9 391.8 C-386.8 391.3 -387.8 390.9 -388.7 390.4 C-391 389 -391 389 -393 386 C-393.2 376.5 -393.3 366.9 -393.3 357.4 C-393.3 351.6 -393.3 345.7 -393.3 339.7 C-393.3 333.6 -393.3 327.4 -393.2 321.1 C-393.3 314.9 -393.3 308.8 -393.3 302.4 C-393.3 296.6 -393.3 290.7 -393.3 284.7 C-393.3 279.3 -393.3 273.9 -393.3 268.3 C-393 256 -393 256 -391 252 C-391.4 251.6 -391.9 251.2 -392.3 250.7 C-392.6 250.4 -392.6 250.4 -394 248.9 C-394.6 248.4 -395.1 247.8 -395.7 247.2 C-397.6 243.9 -397.4 241.7 -397 238 C-395.9 235.4 -394.7 233.2 -393.2 230.8 C-392.8 230.1 -392.4 229.4 -392 228.7 C-390.7 226.5 -389.4 224.2 -388 222 C-387.1 220.4 -386.1 218.8 -385.2 217.2 C-379.4 207.6 -373.5 198 -367.6 188.5 C-363.9 182.5 -360.3 176.4 -356.9 170.3 C-354.3 165.8 -351.7 161.4 -349 157 C-347.9 155.2 -346.8 153.4 -345.7 151.5 C-338.8 140 -331.9 128.5 -324.9 117 C-324.2 115.8 -323.5 114.7 -322.8 113.5 C-320.9 110.3 -318.9 107.2 -317 104 C-316.5 103.1 -315.9 102.2 -315.4 101.3 C-314.9 100.5 -314.4 99.6 -313.9 98.8 C-313.5 98.1 -313 97.4 -312.6 96.7 C-307.9 91.7 -298.9 92.4 -292.9 91.9 C-287.7 91.4 -282.5 91 -277.1 90.6 C-274.3 90.4 -274.3 90.4 -260.1 89.3 C-254.2 88.8 -248.2 88.3 -242.1 87.9 C-236.2 87.4 -230.3 86.9 -224.2 86.5 C-180.2 83 -180.2 83 -171 83 C-170.9 82.1 -170.9 81.2 -170.8 80.3 C-168.4 63.6 -157.3 45.7 -144.4 34.8 C-131.1 24.3 -118.5 20.9 -101.3 20.9 C-98.9 20.9 -96.4 21 -93.8 21 C-92.5 21 -92.5 21 -85.9 21 C-80.8 21 -75.7 21 -70.5 21.1 C-68.2 21.1 -66 21.1 -63.6 21.1 C-58 21 -58 21 -53 20 C-52.8 19.6 -52.8 19.6 -51.7 17.6 C-49.3 13.9 -46 13 -41.9 11.7 C-41.5 11.5 -41.5 11.5 -39.4 10.8 C-36.6 9.9 -33.8 8.9 -31 8 C-29.9 7.6 -28.9 7.3 -27.8 6.9 C-24.4 5.8 -21 4.7 -17.7 3.6 C-16.6 3.2 -15.6 2.9 -14.5 2.5 C-13.4 2.2 -12.4 1.8 -11.4 1.5 C-10.5 1.2 -9.6 0.9 -8.7 0.6 C-5.7 -0.1 -3 -0.1 0 0 Z \" fill=\"#020B17\" transform=\"translate(466,34)\"/>\n<path d=\"M0 0 C0 38.3 0 76.6 0 116 C-5.1 117.2 -5.1 117.2 -31 123 C-37.2 124.4 -43.4 125.9 -49.6 127.3 C-66.1 131.1 -82.7 134.8 -99.2 138.5 C-109.9 140.8 -120.5 143.3 -131.1 145.9 C-142.2 148.6 -153.3 150.9 -164.5 153.4 C-170.5 154.7 -176.5 156 -182.4 157.4 C-193.4 159.9 -204.4 162.3 -215.4 164.8 C-217.2 165.2 -219 165.6 -220.8 166 C-222.5 166.3 -224.3 166.7 -226 167.1 C-226.8 167.3 -226.8 167.3 -230.7 168.1 C-234.8 169 -238.9 169.5 -243 170 C-243 128.4 -243 86.8 -243 44 C-227.2 40.7 -211.4 37.5 -195.6 34.6 C-193.5 34.2 -191.4 33.8 -189.2 33.4 C-165.9 29 -142.5 24.8 -119.2 20.6 C-55.5 9.2 -55.5 9.2 -33.6 4.8 C-28.7 3.8 -23.8 2.9 -18.9 2.4 C-15 2 -15 2 -11.4 0.9 C-8 0 -8 0 0 0 Z \" fill=\"#00B7B6\" transform=\"translate(432,295)\"/>\n<path d=\"M0 0 C-6.6 8.8 -13.2 17.6 -20.2 26.1 C-25.1 32 -29.7 38.2 -34.3 44.4 C-38.2 49.7 -42.2 54.9 -46.4 60 C-50 64.5 -53.7 69.1 -57.2 73.8 C-57.5 74.2 -57.5 74.2 -59.4 76.6 C-61 79 -61 79 -62 82 C-64.5 82.4 -67.1 82.8 -69.6 83.2 C-71.9 83.6 -74.1 83.9 -76.3 84.3 C-82.2 85.2 -88 86.2 -93.8 87.1 C-94.4 87.2 -94.4 87.2 -97.1 87.6 C-99.2 87.9 -101.3 88.3 -103.3 88.6 C-108 89.3 -112.6 90.1 -117.3 90.9 C-125.2 92.2 -133.1 93.5 -141 94.8 C-209.2 106 -209.2 106 -232.3 110.2 C-233.7 110.4 -235.1 110.7 -236.5 110.9 C-237.7 111.1 -238.8 111.3 -240 111.6 C-242.7 112 -245.3 112.1 -248 112 C-244.1 104.7 -239.7 97.8 -235.1 90.9 C-228.7 81.2 -222.4 71.3 -216.3 61.4 C-212.2 55 -208.2 48.6 -204 42.2 C-199.9 35.8 -195.8 29.4 -191.8 23 C-191.3 22.2 -190.8 21.4 -190.3 20.7 C-189.9 20 -189.5 19.3 -189 18.6 C-188 17 -188 17 -187 16 C-167.5 13.1 -147.7 11.7 -128.1 10.1 C-106.4 8.2 -84.8 6.4 -63.1 4.2 C-53.5 3.3 -44 2.7 -34.3 2.3 C-30.7 2 -27.4 1.6 -23.9 0.9 C-16 -0.6 -8 -0.2 0 0 Z \" fill=\"#016E72\" transform=\"translate(363,160)\"/>\n<path d=\"M0 0 C3.9 1.3 7.5 2.6 11.3 4.2 C12.3 4.7 13.3 5.1 14.4 5.6 C15.5 6.1 16.7 6.6 17.8 7.1 C30.1 12.3 42.4 17.5 54.7 22.6 C56.3 23.3 58 24 59.6 24.7 C73.1 30.2 86.5 35.6 100 41 C100 82.6 100 124.2 100 167 C95.1 165.4 90.9 163.6 86.3 161.3 C85.6 161 85.6 161 81.7 159.1 C80.9 158.7 80.9 158.7 76.9 156.7 C65.4 151.1 54 145.6 42.4 140.2 C32.6 135.8 23 131.1 13.3 126.2 C12.1 125.6 10.9 125 9.6 124.4 C1.1 120.1 1.1 120.1 0 119 C-0.1 110.3 -0.1 101.6 -0.1 92.9 C-0.1 87.5 -0.1 82.1 -0.1 76.6 C-0.1 70.9 -0.1 65.3 -0.1 59.4 C-0.1 53.8 -0.1 48.1 -0 42.3 C-0 28.2 -0 14.1 0 0 Z \" fill=\"#00B6B5\" transform=\"translate(81,297)\"/>\n<path d=\"M0 0 C0 2.6 0 5.3 0 8 C-3.2 9.7 -5.7 10.1 -9.2 9.9 C-16.4 9.8 -23.2 11.2 -30.2 12.4 C-33.4 13 -36.6 13.5 -39.8 14.1 C-41.6 14.4 -43.3 14.7 -45.2 15 C-56.3 16.9 -67.5 18.7 -78.7 20.6 C-81.1 21 -83.4 21.3 -85.9 21.7 C-99.8 24 -113.7 26.2 -127.6 28.3 C-141.6 30.3 -155.5 32.9 -169.4 35.3 C-174.2 36.2 -179 37.1 -183.8 37.9 C-184.5 38 -185.2 38.1 -185.9 38.2 C-189.3 38.8 -192.5 39.1 -196 39 C-194.9 36 -193.8 33.7 -192 31 C-189.2 30.2 -189.2 30.2 -185.7 29.7 C-185 29.6 -185 29.6 -181.7 29.1 C-180.4 28.9 -179 28.6 -177.6 28.4 C-176.3 28.2 -175 28 -173.6 27.8 C-171.1 27.4 -168.6 27 -166.1 26.6 C-160.7 25.8 -155.4 24.9 -150 24 C-144.3 23.1 -138.7 22.2 -133 21.2 C-65.8 10.4 -65.8 10.4 -37.3 5.4 C-5.8 0 -5.8 0 0 0 Z M-6 10 C-4 10.3 -2 10.7 0 11 C0 27.2 0 43.3 0 60 C-26.9 65.1 -53.7 70.1 -80.6 75 C-81.6 75.2 -81.6 75.2 -86.4 76.1 C-88.2 76.4 -90 76.7 -91.9 77 C-95.2 77.7 -98.4 78.3 -101.7 79 C-103.1 79.2 -104.5 79.5 -106 79.8 C-107.2 80.1 -108.4 80.3 -109.6 80.6 C-116.8 81.5 -122.2 79.3 -128.7 76.4 C-130.4 75.7 -132.1 75 -133.8 74.2 C-135.5 73.5 -137.2 72.8 -139 72 C-142.2 70.7 -145.4 69.3 -148.6 68 C-150.2 67.4 -151.8 66.7 -153.5 66.1 C-155.1 65.4 -156.7 64.7 -158.4 64.1 C-172 58.5 -185.5 52.9 -199 47 C-199 45.7 -199 44.4 -199 43 C-192.4 41.9 -185.9 40.8 -179.3 39.7 C-178.4 39.5 -178.4 39.5 -173.8 38.8 C-162.7 36.9 -151.7 35.2 -140.6 33.7 C-136.4 33.1 -132.2 32.3 -128 31.5 C-121.8 30.3 -115.7 29.4 -109.4 28.5 C-103.6 27.7 -97.8 26.8 -92 25.6 C-83.4 23.7 -74.7 22.7 -66 21.5 C-58.3 20.5 -50.7 19.2 -43.2 17.8 C-36 16.4 -28.7 15.4 -21.5 14.3 C-20 14.1 -18.5 13.9 -16.9 13.6 C-13.3 13.1 -9.7 12.5 -6 12 C-6 11.3 -6 10.7 -6 10 Z \" fill=\"#016E71\" transform=\"translate(301,250)\"/>\n<path d=\"M0 0 C8.2 12.9 16.1 27.6 15 43.3 C14.6 43.5 14.6 43.5 12.3 44.5 C8.9 46.4 7 48.3 4.5 51.2 C-2.1 58 -10.5 62.4 -20 63.3 C-22.8 63.3 -25.6 63.2 -28.4 63.1 C-39.2 62.8 -47 62.9 -56 69.3 C-57.5 70.4 -59.1 71.4 -60.6 72.5 C-61.3 73 -62 73.4 -62.7 73.9 C-67.6 77 -72.7 79 -78.3 79.8 C-81.9 79.2 -83.5 78.1 -86 75.3 C-86.7 72.1 -86.7 72.1 -86 68.3 C-81.8 62.4 -76.2 57.8 -70.5 53.3 C-66.2 49.8 -61.8 46.3 -57.6 42.7 C-56.9 42.1 -56.3 41.6 -55.6 41 C-53 38.4 -52 36.3 -51.8 32.6 C-51.9 31.8 -51.9 31.1 -52 30.3 C-53.9 30 -55.9 29.7 -58 29.3 C-58.1 29.7 -58.1 29.7 -58.7 31.6 C-60.3 35 -61.9 36.1 -65 38.1 C-69 40.8 -72.4 43.6 -75.7 47 C-84.3 55.8 -84.3 55.8 -89.7 56.8 C-92 56.3 -92 56.3 -93.8 55.3 C-95 53.3 -95 53.3 -94.8 50.1 C-92.4 39.3 -82.3 29.9 -74.3 22.8 C-72.7 21.1 -72.4 19.6 -72 17.3 C-84.2 21 -92.3 29.7 -99 40.3 C-100.6 43.7 -101.8 46.8 -103 50.3 C-107.9 50.7 -112.9 51 -118 51.3 C-116.2 38.9 -109 27.7 -101 18.3 C-100.5 17.7 -100 17.1 -99.6 16.5 C-92.7 7.8 -83.3 3 -73 -0.7 C-65.8 -1.3 -65.8 -1.3 -58 -1.4 C-56.6 -1.4 -56.6 -1.4 -49.5 -1.5 C-48 -1.5 -48 -1.5 -40.7 -1.5 C-37.7 -1.5 -34.8 -1.5 -31.7 -1.5 C-2.1 -1.8 -2.1 -1.8 0 0 Z \" data-part=\"skin\" fill=\"__SKIN__\" transform=\"translate(421.96875,64.66015625)\"/>\n<path d=\"M0 0 C3 1.9 3.2 3.1 4.2 6.4 C4.7 9.4 5 12.4 5.3 15.4 C5.4 16.2 5.4 16.2 5.8 20.7 C5.9 21.6 5.9 21.6 6.4 26.2 C6.6 28 6.7 29.8 6.9 31.7 C9.1 54.1 9.1 54.1 6.2 58.4 C0.9 59.2 -2.4 57.9 -6.9 55.2 C-8.8 54.4 -8.8 54.4 -10.7 54.4 C-13.8 56 -15.2 58.6 -17 61.5 C-17.4 62.1 -17.8 62.7 -18.2 63.4 C-36.9 94 -42.3 127.6 -41.5 163.1 C-41.5 164.4 -41.5 165.7 -41.5 167 C-41.5 167.6 -41.5 167.6 -41.4 170.5 C-41.8 173.4 -41.8 173.4 -43.1 175.3 C-44.8 176.4 -44.8 176.4 -48.1 176.8 C-52.3 175.2 -52.7 174.6 -54.8 170.8 C-55.8 168.7 -56.8 166.6 -57.8 164.4 C-58.3 163.3 -58.8 162.1 -59.4 160.9 C-71.2 133.5 -70.8 101.1 -61.6 72.9 C-57 59.6 -51.4 45.7 -42.8 34.4 C-43.6 34.2 -44.4 34 -45.2 33.8 C-49.7 32.1 -53 29.4 -56.8 26.4 C-56.9 23.8 -56.9 23.8 -55.8 20.4 C-53.9 19.3 -53.9 19.3 -51.3 18.2 C-50.3 17.8 -49.3 17.3 -48.3 16.9 C-41 13.9 -33.7 11.1 -26.4 8.2 C-24.8 7.6 -23.2 7 -21.5 6.3 C-3.4 -0.7 -3.4 -0.7 0 0 Z \" fill=\"#020D14\" transform=\"translate(93.75,141.5625)\"/>\n<path d=\"M0 0 C2.8 1.9 2.8 1.9 5 4 C5.3 4.2 5.3 4.2 7 5 C6.8 5.6 6.7 6.1 6.5 6.7 C5.6 10.8 5.4 14.8 6 19 C9.2 24.4 13.4 26.6 19 29 C19 29.3 19 29.7 19 30 C4.9 31.3 -9.2 32.5 -23.2 33.8 C-27.2 34.2 -31.1 34.5 -35.2 34.9 C-56.5 36.8 -77.8 38.7 -99.2 40.4 C-106 41 -106 41 -112 42 C-116.3 42.4 -120.6 42.7 -124.9 43.1 C-126 43.2 -127.2 43.2 -128.3 43.3 C-134.3 43.8 -140.1 44.1 -146 44 C-147.8 39.2 -149.7 34.4 -151.5 29.6 C-152 28.3 -152.5 26.9 -153.1 25.5 C-153.3 24.8 -153.3 24.8 -154.6 21.5 C-155.1 20.3 -155.5 19.1 -156 17.9 C-157 15 -157 15 -157 13 C-146.2 11.1 -135.4 10.3 -124.4 9.6 C-111.2 8.7 -97.9 7.7 -84.6 6.6 C-66.9 5 -49.1 3.7 -31.4 2.4 C-29.2 2.2 -27.1 2 -24.9 1.9 C-23 1.7 -21.1 1.6 -19.1 1.4 C-1 -0.1 -1 -0.1 0 0 Z \" fill=\"#00B5B4\" transform=\"translate(322,123)\"/>\n<path d=\"M0 0 C3.8 4.6 5.6 9.9 7.8 15.4 C8.2 16.4 8.7 17.4 9.1 18.5 C12.1 26 12.1 26 11.7 30.1 C9.1 34.5 6.5 38.8 3.8 43 C2.5 45 1.2 47 -0.1 48.9 C-0.7 49.9 -1.4 51 -2.1 52 C-5.1 56.6 -8 61.3 -11 66 C-12.2 67.8 -13.3 69.7 -14.5 71.5 C-14.8 72 -14.8 72 -16.2 74.2 C-21.5 82.5 -21.5 82.5 -23.3 85.3 C-24.4 87.1 -25.6 88.9 -26.7 90.7 C-29.7 95.4 -32.6 100 -35.6 104.6 C-41.2 113.5 -46.9 122.4 -52.6 131.4 C-53 132.1 -53.5 132.9 -54 133.7 C-57 138.4 -60 143.2 -63 148 C-66.8 146.2 -69.1 144 -72.1 141 C-74.7 138.3 -76.9 136.1 -80 134 C-78.4 129.7 -76.3 125.9 -73.9 121.9 C-73.7 121.6 -73.7 121.6 -72.6 119.8 C-66.9 110.1 -61 100.5 -55.2 90.9 C-51.7 85.2 -48.3 79.5 -44.9 73.8 C-44.4 73 -43.9 72.2 -43.5 71.4 C-42 69 -40.5 66.5 -39 64 C-26.2 42.6 -13.3 21.1 0 0 Z \" fill=\"#00B2B1\" transform=\"translate(157,142)\"/>\n<path d=\"M0 0 C3.9 3.4 5.9 7.2 8 11.8 C8.2 12.2 8.2 12.2 9.1 14.1 C12.3 21.2 14.4 28.4 16 36 C16.2 36.9 16.4 37.8 16.6 38.7 C17.2 43.7 17.1 48.8 17.1 53.9 C17.1 54.9 17.1 56 17 57.1 C17 59.7 17 62.4 17 65 C9.7 68.2 2.4 70.4 -5.4 72.2 C-5.9 72.4 -5.9 72.4 -8.6 73.1 C-12.9 74.1 -16.6 75 -21 75 C-21.1 73.8 -21.2 72.7 -21.3 71.4 C-22.9 52 -27.4 31.1 -42 17 C-42 16.3 -42 15.7 -42 15 C-41.4 14.8 -41.4 14.8 -38.3 13.7 C-32.7 11.8 -27.1 10 -21.6 8.1 C-20.6 7.7 -20.6 7.7 -15.7 6.1 C-14.7 5.8 -14.7 5.8 -10.1 4.2 C-8.4 3.6 -6.6 3 -4.9 2.4 C-1 1 -1 1 0 0 Z \" data-part=\"sleeve\" fill=\"__CUFF__\" transform=\"translate(467,40)\"/>\n<path d=\"M0 0 C1 12.9 2 25.7 3 39 C1.3 38.2 1.3 38.2 -7 34 C-12.9 35.5 -14.7 39.1 -18 44 C-36.9 72.8 -45.2 104.4 -46.6 138.6 C-46.6 139.6 -46.6 140.6 -46.7 141.7 C-46.8 144.1 -46.9 146.6 -47 149 C-57.8 132.8 -58 105.9 -55.3 87.5 C-51.9 67.1 -44.7 48.5 -32.8 31.6 C-31.1 29.2 -30 27.2 -29.4 24.3 C-30 22 -30 22 -32.2 20.2 C-33.1 19.7 -34 19.2 -35 18.7 C-35.9 18.2 -36.9 17.7 -37.8 17.1 C-38.5 16.8 -39.3 16.4 -40 16 C-37.2 12.5 -33.5 11.4 -29.4 9.9 C-27.9 9.3 -26.4 8.7 -24.8 8.1 C-23.2 7.5 -21.6 6.9 -20 6.3 C-18.4 5.7 -16.8 5.1 -15.2 4.5 C-3.4 0 -3.4 0 0 0 Z \" fill=\"#55C33F\" transform=\"translate(90,151)\"/>\n<path d=\"M0 0 C4.3 0.7 7.8 1.5 11.8 2.9 C12.3 3 12.3 3 14.7 3.9 C15.8 4.2 16.9 4.6 18 5 C19.4 5.5 20.8 5.9 22.2 6.4 C26.5 7.8 30.8 9.4 35 10.9 C51.6 17 68.3 22.5 85 28 C85 28.7 85 29.3 85 30 C67.5 33.3 49.9 36.6 32.4 39.8 C30.8 40 29.1 40.3 27.5 40.6 C25.9 40.9 24.4 41.2 22.8 41.5 C21.4 41.7 20.1 42 18.7 42.2 C12.5 43.3 6.2 44.1 0 45 C0 30.1 0 15.3 0 0 Z \" fill=\"#016C6F\" transform=\"translate(309,263)\"/>\n<path d=\"M0 0 C0 2 0 4 0 6 C-14.9 9.1 -29.9 11.7 -44.9 14.2 C-50.9 15.2 -57 16.1 -63 17.1 C-84.2 20.6 -105.4 24.1 -126.6 27.3 C-140.6 29.3 -154.5 31.9 -168.4 34.3 C-173.2 35.2 -178 36.1 -182.8 36.9 C-183.5 37 -184.2 37.1 -184.9 37.2 C-188.3 37.8 -191.5 38.1 -195 38 C-193.9 35 -192.8 32.7 -191 30 C-188.2 29.2 -188.2 29.2 -184.7 28.7 C-184 28.6 -184 28.6 -180.7 28.1 C-179.4 27.9 -178 27.6 -176.6 27.4 C-175.3 27.2 -174 27 -172.6 26.8 C-170.1 26.4 -167.6 26 -165.1 25.6 C-159.7 24.8 -154.4 23.9 -149 23 C-143.3 22.1 -137.7 21.2 -132 20.2 C-98.2 14.8 -64.4 9.3 -30.7 3.5 C-8.7 -0.3 -8.7 -0.3 0 0 Z \" fill=\"#01ADAB\" transform=\"translate(300,251)\"/>\n<path d=\"M0 0 C-1.5 3.4 -3.5 5.9 -5.8 8.8 C-6.6 9.7 -7.4 10.7 -8.2 11.7 C-8.5 11.9 -8.5 11.9 -9.6 13.3 C-17.1 22.3 -24.4 31.5 -31.5 40.8 C-39 50.6 -46.7 60.2 -54.5 69.9 C-56.1 71.9 -57.8 74 -59.4 76 C-60 76.7 -60.5 77.3 -61.1 78 C-64.9 82.8 -64.9 82.8 -66 85 C-68 84.7 -70 84.3 -72 84 C-71.4 80.3 -69.7 78 -67.4 75.1 C-67.1 74.6 -66.7 74.1 -66.3 73.5 C-65.4 72.4 -64.5 71.2 -63.6 70 C-61.8 67.8 -60.1 65.5 -58.3 63.2 C-49.6 51.7 -40.9 40.3 -32 29 C-31.5 28.3 -31 27.7 -30.5 27 C-25.2 20.3 -20 13.7 -14.7 7.1 C-13.5 5.7 -12.5 4.3 -11.5 2.8 C-8.5 -0.9 -4.4 -0.1 0 0 Z \" fill=\"#017579\" transform=\"translate(378,158)\"/>\n<path d=\"M0 0 C10.2 2.5 20 6 29.9 9.4 C46.7 15.2 63.6 20.8 80.6 26.3 C89.4 29.1 98.2 32.1 107 35 C107 35.7 107 36.3 107 37 C96.2 39.9 88.7 38 78.3 34.2 C75.2 33.1 72 32 68.8 30.9 C67.1 30.2 65.4 29.6 63.7 29 C57.4 26.8 51.1 24.7 44.8 22.6 C42.6 21.8 40.3 21 38 20.3 C33.6 18.8 29.1 17.3 24.7 15.8 C22.6 15.1 20.6 14.4 18.5 13.7 C16.6 13.1 14.8 12.5 12.9 11.8 C8.4 10.2 4.2 8.2 0 6 C0 4 0 2 0 0 Z \" fill=\"#03ADA9\" transform=\"translate(309,252)\"/>\n<path d=\"M0 0 C-0.3 1 -0.7 2 -1 3 C-6.4 4.7 -11.9 5.5 -17.5 6.4 C-19.1 6.7 -20.8 6.9 -22.4 7.2 C-24.1 7.4 -25.8 7.7 -27.5 7.9 C-36.8 9.4 -46.1 10.8 -55.3 12.6 C-62.6 13.9 -69.8 15 -77.1 16 C-85.6 17.2 -93.9 18.5 -102.3 20.3 C-107.9 21.4 -113.5 22.1 -119.2 22.9 C-124.4 23.6 -129.6 24.5 -134.8 25.5 C-145.5 27.6 -156.2 28.7 -167 30 C-167.3 28.7 -167.7 27.4 -168 26 C-143.3 21.4 -118.5 17.5 -93.7 13.7 C-78.9 11.4 -64.2 9.1 -49.5 6.6 C-48.1 6.4 -46.7 6.2 -45.3 5.9 C-39.1 4.9 -33 3.8 -26.9 2.8 C-26.3 2.7 -26.3 2.7 -23.5 2.2 C-21.5 1.8 -19.6 1.5 -17.6 1.1 C-11.7 0.1 -6 -0.2 0 0 Z \" fill=\"#001824\" transform=\"translate(296,259)\"/>\n<path d=\"M0 0 C3.4 -0.2 3.4 -0.2 7 0 C7.3 0.5 7.3 0.5 9 3 C8.6 3.4 8.2 3.9 7.8 4.3 C2.7 10 -1.9 16 -6.5 22.1 C-9.2 25.6 -12 29.2 -14.8 32.7 C-15.3 33.4 -15.9 34.2 -16.5 35 C-19.5 38.8 -22.5 42.7 -25.5 46.5 C-33.4 56.6 -41.1 66.8 -48.6 77.1 C-49.1 77.7 -49.5 78.3 -50 79 C-50.5 79.7 -50.9 80.5 -51.4 81.2 C-51.9 81.8 -52.5 82.4 -53 83 C-54.3 83 -55.6 83 -57 83 C-56.4 79.9 -55.5 78 -53.6 75.5 C-53 74.9 -52.5 74.2 -52 73.5 C-51.4 72.8 -50.9 72.1 -50.3 71.4 C-50 71 -50 71 -48.6 69.1 C-46.7 66.7 -44.9 64.4 -43 62 C-41.8 60.4 -40.6 58.9 -39.4 57.3 C-37 54.3 -34.7 51.3 -32.3 48.2 C-29.4 44.5 -26.5 40.7 -23.6 36.9 C-22.8 35.9 -22 34.9 -21.1 33.8 C-19.9 32.1 -18.6 30.4 -17.3 28.8 C-12.8 23 -8.2 17.3 -3.5 11.6 C-1 8.4 1.6 5.3 4 2 C2.7 1.3 1.4 0.7 0 0 Z \" fill=\"#001B27\" transform=\"translate(358,159)\"/>\n<path d=\"M0 0 C4.5 1 4.5 1 10 3 C11 3.3 11 3.3 16 5 C18.2 5.8 20.4 6.5 22.7 7.3 C25.1 8.1 27.6 8.9 30.1 9.8 C32.6 10.6 35.1 11.5 37.7 12.4 C42.7 14.1 47.7 15.8 52.6 17.5 C55 18.3 57.3 19 59.7 19.9 C66 22 72.3 24 78.6 26 C79.4 26.3 80.2 26.6 81 27 C81.2 27.5 81.2 27.5 82 30 C77 31.3 74.8 30.2 69.9 28.5 C68.3 27.9 66.6 27.3 65 26.8 C63.3 26.2 61.6 25.6 59.8 24.9 C59 24.7 59 24.7 54.8 23.2 C48.3 20.9 41.8 18.6 35.3 16.3 C28.2 13.8 21.1 11.3 14 9 C12.4 8.5 10.8 7.9 9.2 7.4 C8.8 7.3 8.8 7.3 6.8 6.6 C3.2 5.4 -0.4 4.2 -4 3 C-2.7 2 -1.4 1 0 0 Z \" fill=\"#001726\" transform=\"translate(313,260)\"/>\n<path d=\"M0 0 C7.9 2 15.5 4.5 23.2 7.2 C24.2 7.6 25.3 7.9 26.4 8.3 C28.9 9.2 31.5 10.1 34 11 C32.4 13.6 31.5 14.8 28.7 15.8 C25.5 16 23.5 15.5 20.6 14.4 C19.6 14.1 18.6 13.7 17.5 13.3 C16.5 13 15.4 12.6 14.4 12.2 C13.9 12 13.9 12 11.2 11.1 C3.5 8.3 3.5 8.3 0 6 C-0.2 2.9 -0.2 2.9 0 0 Z \" fill=\"#01A19D\" transform=\"translate(309,252)\"/>\n<path d=\"M0 0 C3 1 3 1 4.2 3 C4.5 3.8 4.8 4.6 5.2 5.4 C5.5 6.2 5.9 7 6.2 7.9 C7 10 7 10 7 12 C2.6 12.5 -1.7 13 -6.1 13.5 C-6.7 13.6 -6.7 13.6 -9.8 13.9 C-10.4 14 -10.4 14 -13.4 14.3 C-14.5 14.5 -15.6 14.6 -16.7 14.7 C-20.2 15 -23.6 15 -27 15 C-23.6 12.7 -20 11 -16.3 9.2 C-11.8 7 -7.4 4.7 -3.2 1.9 C-2.1 1.3 -1.1 0.7 0 0 Z \" fill=\"#00B1B0\" transform=\"translate(376,137)\"/>\n<path d=\"M0 0 C0.7 0.3 1.3 0.7 2 1 C1.7 2.3 1.3 3.6 1 5 C3.3 5.3 5.6 5.7 8 6 C8 6.3 8 6.7 8 7 C5.1 7.3 2.3 7.7 -0.6 8 C-1 8 -1 8 -3 8.3 C-7.7 8.8 -12.3 9.1 -17 9 C-13.8 6.8 -10.4 5.1 -6.9 3.3 C-6.3 3 -5.7 2.6 -5 2.3 C-3.4 1.5 -1.7 0.7 0 0 Z \" fill=\"#039A9B\" transform=\"translate(366,143)\"/>\n<path d=\"M0 0 C4.3 1.3 8.6 2.6 13 4 C13 4.3 13 4.7 13 5 C11.3 5.3 9.5 5.7 7.8 6 C7.3 6.1 7.3 6.1 4.9 6.6 C2.2 7 -0.3 7.1 -3 7 C-1.1 2.2 -1.1 2.2 0 0 Z \" fill=\"#019FA0\" transform=\"translate(108,282)\"/>\n<path d=\"M0 0 C1.8 0.5 1.8 0.5 11 3 C11 3.7 11 4.3 11 5 C6.7 5.7 2.4 6.3 -2 7 C-2.3 6.3 -2.7 5.7 -3 5 C-2.5 4.5 -2 4.1 -1.5 3.6 C-1 3.1 -0.5 2.6 0 2 C0 1.3 0 0.7 0 0 Z \" fill=\"#029D9F\" transform=\"translate(405,284)\"/>\n<path d=\"M0 0 C4.1 0.4 7.5 0.9 11 3 C10.3 3.7 9.7 4.3 9 5 C2.8 4.7 2.8 4.7 0.1 2.4 C-0.3 2 -0.6 1.5 -1 1 C-0.7 0.7 -0.3 0.3 0 0 Z \" fill=\"#00101B\" transform=\"translate(322,264)\"/>\n<path d=\"M0 0 C0.7 0 1.3 0 2 0 C0.5 3.5 -1.6 6 -4.1 8.8 C-4.5 9.1 -4.5 9.1 -6.3 11.2 C-6.9 11.8 -7.4 12.4 -8 13 C-8.7 12.7 -9.3 12.3 -10 12 C-8.5 10.2 -7 8.4 -5.6 6.6 C-5.2 6.1 -5.2 6.1 -3.1 3.5 C-1 1 -1 1 0 0 Z \" data-part=\"skin\" fill=\"__SKIN__\" transform=\"translate(327,76)\"/>\n<path d=\"M0 0 C0.7 0.3 1.3 0.7 2 1 C-1.6 4.6 -5.3 8.3 -9 12 C-9 8.3 -7.7 7.1 -5.4 4.4 C-3.7 2.7 -2 1.3 0 0 Z \" fill=\"#161821\" transform=\"translate(323,68)\"/>\n<path d=\"M0 0 C1.6 0.1 3.3 0.2 4.9 0.4 C5.8 0.4 6.7 0.5 7.6 0.6 C10 1 10 1 12 3 C10.5 3.2 10.5 3.2 3 4 C3 3.3 3 2.7 3 2 C2 1.3 1 0.7 0 0 Z \" fill=\"#00222D\" transform=\"translate(237,267)\"/>\n<path d=\"M0 0 C5.4 -0.2 9.8 0.5 15 2 C15 2.3 15 2.7 15 3 C11.4 3.3 7.7 3.7 4 4 C4 3.3 4 2.7 4 2 C2.7 1.3 1.4 0.7 0 0 Z \" fill=\"#002835\" transform=\"translate(187,275)\"/>\n<path d=\"M0 0 C1.2 0.5 1.2 0.5 7 3 C3.9 4.9 1.6 5.2 -2 5 C-1.3 3.4 -0.7 1.7 0 0 Z \" fill=\"#001824\" transform=\"translate(104,288)\"/>\n<path d=\"M0 0 C10.6 1 10.6 1 15 2 C15 2.3 15 2.7 15 3 C11.4 3 7.7 3 4 3 C4 2.3 4 1.7 4 1 C2.7 0.7 1.4 0.3 0 0 Z \" fill=\"#012531\" transform=\"translate(138,283)\"/>\n<path d=\"M0 0 C-0.7 1.3 -1.3 2.6 -2 4 C-4.3 3.7 -6.7 3.4 -9 3 C-9.3 2.3 -9.7 1.7 -10 1 C-6.5 -0.2 -3.6 -0.1 0 0 Z \" fill=\"#045F63\" transform=\"translate(378,158)\"/>\n<path d=\"M0 0 C2 0.1 4 0.1 6.1 0.2 C5.7 1.2 5.4 2.2 5.1 3.2 C2.1 2.9 -0.9 2.5 -3.9 2.2 C-1.9 0.2 -1.9 0.2 0 0 Z \" fill=\"#00111C\" transform=\"translate(147.9453125,281.8046875)\"/>\n<path d=\"M0 0 C2 0.1 4 0.1 6.1 0.2 C5.7 1.2 5.4 2.2 5.1 3.2 C2.1 2.9 -0.9 2.5 -3.9 2.2 C-1.9 0.2 -1.9 0.2 0 0 Z \" fill=\"#000E18\" transform=\"translate(227.9453125,268.8046875)\"/>\n<path d=\"M0 0 C1.7 0 3 1.3 3 2 C3 3.7 1.7 5 0 5 C-1.1 5 -2 4.1 -2 2 C-2 0.9 -1.1 0 0 0 Z \" fill=\"#038588\" transform=\"translate(308,235.99983443)\"/>\n<path d=\"M0 0 C2.6 0 5.3 0 8 0 C8 1.7 8 3.3 8 5 C5 3.6 2.6 2 0 0 Z \" fill=\"#029F9C\" transform=\"translate(291,251)\"/>\n<path d=\"M0 0 C3.3 0 6.6 0 10 0 C9.7 1 9.3 2 9 3 C6.9 3.7 6.9 3.7 5 4 C5 3.3 5 2.7 5 2 C3.4 1.7 1.7 1.3 0 1 C0 0.7 0 0.3 0 0 Z \" fill=\"#001D28\" transform=\"translate(286,259)\"/>\n<path d=\"M0 0 C0 0.3 0 0.7 0 1 C-5.7 3.1 -10 3 -16 2 C-16 1.7 -16 1.3 -16 1 C-10.6 0.3 -5.4 -0.1 0 0 Z \" data-part=\"skin\" fill=\"__SKIN__\" transform=\"translate(418,64)\"/>\n<path d=\"M0 0 C0.7 0.3 1.3 0.7 2 1 C2.3 2.3 2.7 3.6 3 5 C0.4 4.3 -2.3 3.7 -5 3 C-2 1 -2 1 0 0 Z \" fill=\"#002430\" transform=\"translate(381,283)\"/></g>","handn41flush":"<g transform=\"translate(17.885710852061052 11.292452830188681) scale(1.1987741857949767)\"><path d=\"M0 0 C2.1 1.4 2.1 1.4 2.7 3.6 C3.2 7 3.2 10.2 3.2 13.7 C3.2 15 3.2 16.4 3.2 17.8 C3.1 18.5 3.1 18.5 3.1 22.2 C3.1 25 3.1 27.9 3.1 30.7 C3 31.3 3 31.3 3 34.5 C3.1 35.5 3.1 36.4 3.1 37.4 C3.4 37.7 3.8 38.1 4.1 38.4 C4.4 40.8 4.4 40.8 4.1 43.4 C2.5 45.5 1.6 46.3 -1 46.9 C-1.4 47 -1.4 47 -3.3 47.2 C-7 48 -7.7 48.1 -10.2 51.2 C-10.8 52.3 -11.3 53.3 -11.9 54.4 C-12.6 55.2 -13.2 56 -13.9 56.9 C-15.9 59.4 -15.9 59.4 -17.1 62.8 C-19.4 68.5 -24.5 72.2 -29.8 74.9 C-35.6 75.9 -41.2 74.6 -46.9 73.4 C-48.2 73.3 -49.5 73.2 -50.9 73 C-53.6 72.7 -54.9 72.4 -57.3 71 C-60 69.4 -61.7 69 -64.8 68.5 C-69.9 67.7 -72.3 66 -75.9 62.4 C-76.9 63.5 -77.8 64.6 -78.8 65.7 C-79.4 66.3 -79.9 66.9 -80.5 67.5 C-82 69.5 -82.4 71 -82.9 73.4 C-82.2 73.5 -81.5 73.6 -80.8 73.6 C-77.5 74 -74.3 74.3 -71.1 74.7 C-70 74.8 -68.9 74.9 -67.7 75 C-57.8 76.1 -48 78 -40.9 85.4 C-36.5 91.7 -35 97.8 -35.9 105.4 C-36.9 108.3 -38.1 110.9 -39.9 113.4 C-40.2 113.6 -40.2 113.6 -41.9 114.4 C-42.9 119.7 -43.2 125 -43.5 130.3 C-44.6 147.9 -45.8 165.5 -47.9 183 C-48 184.3 -48.2 185.6 -48.3 187 C-50.8 206.1 -50.8 206.1 -57 212.3 C-62 215.4 -67.6 215.7 -73.3 215.6 C-74 215.6 -74 215.6 -77.5 215.6 C-78.2 215.6 -78.2 215.6 -81.8 215.5 C-83.3 215.5 -84.7 215.5 -86.2 215.5 C-89.8 215.5 -93.3 215.5 -96.9 215.4 C-98.6 232.6 -99.3 248.9 -97.5 266.2 C-96.9 272 -96.5 277.7 -97.9 283.4 C-100.1 286.4 -101.3 287.2 -104.9 288.4 C-126 288.7 -147.1 288.6 -168.2 288.7 C-171.2 288.7 -171.2 288.7 -186.4 288.7 C-192.1 288.7 -197.8 288.7 -203.6 288.7 C-208.9 288.8 -214.2 288.8 -219.6 288.8 C-231.9 288.4 -231.9 288.4 -237.9 285.4 C-239.8 283.2 -239.8 283.2 -240.9 280.4 C-240.4 273 -238.3 266 -236.3 258.9 C-236.2 258.3 -236.2 258.3 -235.3 255.3 C-234.5 252.3 -233.7 249.4 -232.9 246.4 C-233.3 246.3 -233.3 246.3 -235.7 245.5 C-247.1 241.6 -255.7 233.4 -261.5 223.1 C-264.8 216.6 -266.9 210.3 -267.9 203 C-268.6 198.4 -269.5 195.8 -272.9 192.4 C-274.4 187.9 -274.6 183.8 -273.2 179.3 C-271 174.5 -268.7 171.9 -263.9 169.4 C-255.5 167.3 -246.3 168.3 -237.8 168.3 C-233.4 168.3 -228.9 168.3 -224.3 168.3 C-222 168.3 -222 168.3 -210.1 168.4 C-205.4 168.4 -200.7 168.4 -195.9 168.4 C-184.2 168.4 -172.5 168.4 -160.9 168.4 C-161.2 167.4 -161.5 166.4 -161.9 165.4 C-162 163.1 -162.1 160.8 -162.2 158.5 C-162.2 157.8 -162.2 157.8 -162.3 154.3 C-162.3 152.9 -162.3 151.4 -162.4 149.9 C-162.5 146.8 -162.6 143.8 -162.6 140.8 C-162.8 137 -162.9 133.1 -163 129.2 C-163 126.7 -163.1 124.2 -163.2 121.7 C-163.2 121 -163.2 121 -163.3 117.7 C-164 113.9 -165.3 112.2 -167.9 109.4 C-169.9 105.4 -169.4 100.8 -168.9 96.4 C-166.7 89.5 -163 84.3 -156.9 80.4 C-148.3 76.5 -139.9 75.5 -130.6 74.6 C-124.1 74 -119.6 72.7 -113.9 69.4 C-112.9 69.1 -111.9 68.8 -110.9 68.4 C-109.6 66.1 -108.4 63.7 -107.3 61.3 C-100.7 47.6 -92.1 35.7 -81.9 24.4 C-81 23.5 -80.2 22.5 -79.3 21.6 C-70.8 12.6 -62.7 8.9 -50.4 7.8 C-48.3 7.6 -46.2 7.3 -44.1 7.1 C-43 7 -42 6.9 -40.9 6.8 C-36.5 6.3 -32.2 5.7 -27.9 5 C-27.1 4.9 -26.4 4.7 -25.6 4.6 C-19 3.5 -12.6 1.9 -6.2 -0 C-2.9 -0.6 -2.9 -0.6 0 0 Z \" fill=\"#131316\" transform=\"translate(288.8828125,11.58203125)\"/>\n<path d=\"M0 0 C33 0 66 0 100 0 C100 12.8 99.8 24.9 98.6 37.6 C98.5 39.1 98.3 40.6 98.2 42.2 C97.9 45.1 97.7 48.1 97.4 51 C97.1 54.4 96.8 57.7 96.5 61 C94.3 84.8 94.3 84.8 89.8 89.1 C84 92 78.8 91.5 72.4 91.5 C71 91.5 71 91.5 64.2 91.6 C61.4 91.6 58.6 91.6 55.8 91.6 C50.2 91.6 44.7 91.6 39.1 91.6 C36.6 91.6 34.2 91.6 31.6 91.6 C29.8 91.8 27.9 91.9 26 92 C24.2 94.7 23.6 96.1 22.8 99.1 C19.9 107.9 14.5 114.2 6.9 119.5 C5 121 5 121 3 124 C3 136.9 3 149.7 3 163 C-23.7 163 -50.5 163 -78 163 C-76.9 154 -76.9 154 -75.6 149.4 C-75.3 148.4 -75.1 147.4 -74.8 146.4 C-74.2 144.4 -73.7 142.3 -73.1 140.3 C-71.8 135.4 -70.6 131.1 -71 126 C-71.5 125.8 -71.5 125.8 -73.9 124.6 C-86.4 118.3 -97.2 110.9 -103 97.7 C-104.9 92.6 -105 89.7 -105 84 C-103 84 -103 84 -93 84 C-75.1 83.9 -57.2 83.8 -39.3 83.7 C-33.1 83.7 -26.8 83.6 -20.4 83.6 C-14.4 83.6 -8.5 83.5 -2.4 83.5 C0.4 83.5 0.4 83.5 14.3 83.4 C27 83 27 83 32 80 C34.9 75.8 35.5 72.2 35.3 67.2 C34.7 63.3 33.5 61.2 31 58 C24.9 54.5 19 54.5 12.1 54.3 C11.5 54.3 11.5 54.3 8.8 54.2 C6.2 54.1 3.6 54.1 1 54 C-0.1 36 0 18.1 0 0 Z \" fill=\"#FAFAFB\" transform=\"translate(136,127)\"/>\n<path d=\"M0 0 C1.3 5.9 1.1 11.8 1.1 17.8 C1.1 18.9 1.1 19.9 1.1 21 C1.1 22 1.1 23 1.1 24.1 C1.1 25 1.1 25.9 1.1 26.9 C1 29 1 29 0 30 C-1.7 30.1 -3.4 30.2 -5.1 30.2 C-8.7 30.5 -11.6 31 -15 32 C-17.3 34.7 -18.5 37.1 -19.8 40.4 C-21.4 44 -23.5 45.3 -27 47 C-27.9 47.3 -28.8 47.6 -29.8 47.9 C-32 49 -32 49 -33.3 52.1 C-33.5 53.1 -33.8 54 -34 55 C-32.7 55 -31.4 55 -30 55 C-30 55.7 -30 56.3 -30 57 C-34.1 59 -37.5 59.3 -42 59 C-43 58 -43 58 -43.1 55.9 C-43.1 47.2 -43.1 47.2 -42 43 C-45 44 -45 44 -46.1 45.9 C-46.5 46.7 -46.8 47.5 -47.1 48.3 C-47.5 49.1 -47.8 49.9 -48.1 50.7 C-48.9 52.8 -49.5 54.8 -50 57 C-55.9 56.1 -55.9 56.1 -57 55 C-57.5 48.7 -56.3 43.9 -54 38 C-56.4 39 -57.8 39.6 -59.2 41.8 C-59.4 42.1 -59.4 42.1 -60.2 43.9 C-60.5 44.6 -60.8 45.2 -61.2 45.9 C-62 47.9 -62.5 49.9 -63 52 C-65.4 52.1 -65.4 52.1 -68 52 C-70 50 -70 50 -70.4 46.3 C-70.3 41.6 -68.4 38.9 -66 35 C-66 33.7 -66 32.4 -66 31 C-69.3 31.2 -70.2 32.2 -72.6 34.6 C-73.6 35.7 -74.5 36.9 -75.5 38.1 C-75.8 38.4 -75.8 38.4 -77.1 39.9 C-83.5 47.7 -89.7 55.7 -95.3 64 C-98.7 68.9 -98.7 68.9 -102.3 69.9 C-103.2 70 -104.1 70 -105 70 C-106.2 66.6 -106 65.1 -104.8 61.6 C-104.1 60.3 -103.5 59 -102.8 57.8 C-102.5 57.1 -102.1 56.4 -101.7 55.7 C-95.2 43.3 -86.7 32 -77 22 C-76.3 21.2 -75.6 20.5 -74.8 19.7 C-67.7 12.4 -61.8 9.8 -51.6 8.8 C-50 8.7 -48.4 8.6 -46.8 8.5 C-32.4 7.6 -18.6 4.2 -4.6 0.6 C-2 0 -2 0 0 0 Z \" data-part=\"skin\" fill=\"__SKIN__\" transform=\"translate(291,19)\"/>\n<path d=\"M0 0 C0.1 0.5 0.1 0.5 0.7 3.2 C2.2 7.5 3.1 8.7 7 11 C16.5 13.9 27.8 14.9 37.4 12 C41.4 10.1 43.5 8.7 46 5 C46.4 3.3 46.7 1.7 47 0 C57.4 -0.7 67.3 -0 75.9 6.4 C77.2 7.7 77.2 7.7 79 10 C79.2 10.2 79.2 10.2 80 11 C80.1 12.8 80.2 14.6 80.2 16.4 C80.2 17.4 80.2 18.4 80.2 19.4 C80 22 80 22 78 24 C59.9 24.5 41.7 24.3 23.6 24.3 C18.4 24.3 13.2 24.3 7.9 24.4 C3 24.4 -1.9 24.4 -6.9 24.4 C-11.5 24.4 -16 24.4 -20.7 24.4 C-24.1 24.2 -27.5 24.1 -31 24 C-34 21 -34 21 -34.3 18.8 C-33.9 13.9 -33.3 10.7 -29.9 7.1 C-21.4 -0.4 -10.8 -0.2 0 0 Z \" fill=\"#F3F3F4\" transform=\"translate(163,95)\"/>\n<path d=\"M0 0 C9.5 -0.5 19 -0.6 28.5 -0.6 C34.3 -0.6 40.1 -0.6 46.1 -0.6 C49.1 -0.6 49.1 -0.6 64.5 -0.6 C70.6 -0.6 76.7 -0.6 82.9 -0.6 C128.4 -0.5 128.4 -0.5 134 4 C134.5 7.6 134.5 7.6 134 11 C133 12 132 13 131 14 C121.2 14.3 111.5 14.4 101.7 14.4 C95.7 14.4 89.8 14.4 83.6 14.4 C77.3 14.4 71 14.4 64.5 14.4 C58.2 14.4 51.9 14.4 45.4 14.4 C39.4 14.4 33.4 14.4 27.3 14.4 C21.7 14.4 16.2 14.4 10.5 14.4 C6.4 14.3 2.3 14.1 -2 14 C-5 11 -5 11 -5.5 8.1 C-5 5 -5 5 0 0 Z \" fill=\"#F3F3F4\" transform=\"translate(29,189)\"/>\n<path d=\"M0 0 C5.3 0 10.6 0 16 0 C15.7 2.1 15.3 4.2 15 6.3 C12.4 25.3 13.9 44.9 15 64 C3.4 64 -8.1 64 -20 64 C-23.2 32.4 -23.2 32.4 -20 26 C-18 23.5 -15.6 21.8 -12.9 20 C-6.2 15.3 -3.1 7.3 0 0 Z \" fill=\"#F9F9FA\" transform=\"translate(167,226)\"/>\n<path d=\"M0 0 C1.7 2.4 1.7 2.4 3 5 C4 6 4 6 6.1 6.2 C12.1 6.4 15.1 5.7 20 2 C21.3 2 22.6 2 24 2 C26 5 26 5 25.9 7.5 C25 10 25 10 22.7 11.8 C15.6 15.1 6.1 15.3 -1.5 13.4 C-4.1 12.3 -6 11 -8 9 C-8.4 6.1 -8.4 6.1 -8 3 C-5.2 0 -4.2 0 0 0 Z \" fill=\"#989BAA\" transform=\"translate(178,89)\"/>\n<path d=\"M0 0 C0.3 1 0.7 2 1 3 C1.4 3.2 1.4 3.2 3.5 4 C3.9 4.2 3.9 4.2 6 5 C7.3 8.9 6.2 11.1 5 15 C-0.9 14.1 -0.9 14.1 -2 13 C-2.2 8.1 -2.3 4.5 0 0 Z \" data-part=\"skin\" fill=\"__SKIN__\" transform=\"translate(236,61)\"/>\n<path d=\"M0 0 C-0.3 0.7 -0.7 1.3 -1 2 C-3.3 2.3 -5.7 2.4 -8.1 2.5 C-12.4 2.7 -16.5 2.9 -20.7 4.2 C-24 5 -24 5 -26.2 4.1 C-26.8 3.7 -27.4 3.4 -28 3 C-18.6 0.7 -9.7 -0.2 0 0 Z \" fill=\"#5F5E62\" transform=\"translate(167,86)\"/>\n<path d=\"M0 0 C2.2 0 4 1.8 4 4 C4 6.2 2.2 8 0 8 C-2.2 8 -4 6.2 -4 4 C-4 1.8 -2.2 0 0 0 Z \" data-part=\"skin\" fill=\"__SKIN__\" transform=\"translate(189,80.99977924)\"/>\n<path d=\"M0 0 C1 0 2 0 3 0 C2.7 2.3 2.3 4.6 2 7 C0.3 7.3 -1.3 7.7 -3 8 C-2.2 2.2 -2.2 2.2 0 0 Z \" fill=\"#0E0A09\" transform=\"translate(234,57)\"/>\n<path d=\"M0 0 C0.3 0 0.7 0 1 0 C1 4.6 1 9.2 1 14 C-1 14 -3 14 -5 14 C-4.4 13 -3.7 12 -3.1 10.9 C-0.9 7.2 -0.3 4.2 0 0 Z \" fill=\"#DADADB\" transform=\"translate(138,276)\"/>\n<path d=\"M0 0 C0.3 2.6 0.7 5.3 1 8 C0 8.3 -1 8.7 -2 9 C-2.7 8.3 -3.3 7.7 -4 7 C-4.1 3.9 -4.1 3.9 -4 1 C-1 0 -1 0 0 0 Z \" fill=\"#E2E2E4\" transform=\"translate(133,109)\"/>\n<path d=\"M0 0 C1 0 2 0 3 0 C3.7 2.6 4.3 5.3 5 8 C4 8 3 8 2 8 C-0.2 4.8 -0.2 3.7 0 0 Z \" fill=\"#141417\" transform=\"translate(163,95)\"/>\n<path d=\"M0 0 C0.7 0 1.3 0 2 0 C1.9 1.5 1.8 2.9 1.6 4.4 C1.6 5.2 1.5 6 1.4 6.8 C1 9 1 9 -1 11 C-1.1 3.4 -1.1 3.4 0 0 Z \" fill=\"#040409\" transform=\"translate(122,106)\"/>\n<path d=\"M0 0 C0.7 1 1.3 2 2 3 C0.7 5.3 -0.6 7.6 -2 10 C-2.7 9.7 -3.3 9.3 -4 9 C-2.8 5.9 -1.5 2.9 0 0 Z \" data-part=\"skin\" fill=\"__SKIN__\" transform=\"translate(193,68)\"/>\n<path d=\"M0 0 C1.3 0.3 2.6 0.7 4 1 C4 2.3 4 3.6 4 5 C3.3 5 2.7 5 2 5 C1.7 4.3 1.3 3.7 1 3 C-0.3 3.3 -1.6 3.7 -3 4 C-2 2.7 -1 1.4 0 0 Z \" fill=\"#362823\" transform=\"translate(222,49)\"/>\n<path d=\"M0 0 C0.3 0.7 0.7 1.3 1 2 C-0.2 5.1 -0.2 5.1 -2 8 C-3 8.3 -4 8.7 -5 9 C-3.8 5.5 -2.3 2.9 0 0 Z \" fill=\"#393A3E\" transform=\"translate(196,49)\"/>\n<path d=\"M0 0 C0.7 0.3 1.3 0.7 2 1 C1.5 1.8 1.5 1.8 -1 6 C-2.3 5.3 -3.6 4.7 -5 4 C-3.3 2.7 -1.7 1.4 0 0 Z \" data-part=\"skin\" fill=\"__SKIN__\" transform=\"translate(225,31)\"/>\n<path d=\"M0 0 C0.7 0.3 1.3 0.7 2 1 C0.3 3 -1.3 5 -3 7 C-3.7 6.3 -4.3 5.7 -5 5 C-3.3 3.3 -1.7 1.7 0 0 Z \" fill=\"#E1E1E3\" transform=\"translate(137,99)\"/>\n<path d=\"M0 0 C2.2 0.3 2.2 0.3 4 1 C1.6 2.6 1.6 2.6 -1 4 C-1.7 3.7 -2.3 3.3 -3 3 C-1.8 1.4 -1.8 1.4 0 0 Z \" fill=\"#525155\" transform=\"translate(261,82)\"/>\n<path d=\"M0 0 C0.7 1 1.3 2 2 3 C0.7 4.7 -0.6 6.3 -2 8 C-1.1 2.2 -1.1 2.2 0 0 Z \" fill=\"#2A1F1D\" transform=\"translate(230,63)\"/>\n<path d=\"M0 0 C1.3 0.3 2.6 0.7 4 1 C3 1 2 1 1 1 C1 2 1 3 1 4 C0 4 -1 4 -2 4 C-1.3 2.7 -0.7 1.4 0 0 Z \" fill=\"#16171E\" transform=\"translate(162,218)\"/>\n<path d=\"M0 0 C1 0 2 0 3 0 C2.3 1.3 1.7 2.6 1 4 C0 3.3 -1 2.7 -2 2 C-1.3 1.3 -0.7 0.7 0 0 Z \" fill=\"#222226\" transform=\"translate(166,205)\"/>\n<path d=\"M0 0 C1.7 0 3 1.3 3 2 C3 3.7 1.7 5 0 5 C-1.1 5 -2 4.1 -2 2 C-2 0.9 -1.1 0 0 0 Z \" fill=\"#E5E5E6\" transform=\"translate(240,113.99983442999999)\"/>\n<path d=\"M0 0 C0.7 0.7 1.3 1.3 2 2 C0.3 3.3 -1.3 4.6 -3 6 C-1.1 1.1 -1.1 1.1 0 0 Z \" fill=\"#211918\" transform=\"translate(202,73)\"/>\n<path d=\"M0 0 C0.7 0 1.3 0 2 0 C2 1 2 2 2 3 C0.3 3 -1.3 3 -3 3 C-1.6 1.5 -1.6 1.5 0 0 Z \" data-part=\"skin\" fill=\"__SKIN__\" transform=\"translate(226,68)\"/>\n<path d=\"M0 0 C0.7 0 1.3 0 2 0 C2 1.3 2 2.6 2 4 C1 4.3 0 4.7 -1 5 C-0.7 3.3 -0.3 1.7 0 0 Z \" fill=\"#100D0B\" transform=\"translate(247,63)\"/>\n<path d=\"M0 0 C1.3 0 2.6 0 4 0 C4 0.7 4 1.3 4 2 C2.7 2.3 1.4 2.7 0 3 C0 2 0 1 0 0 Z \" data-part=\"skin\" fill=\"__SKIN__\" transform=\"translate(257,74)\"/></g>"};

// Cadrage sur le vêtement. Les deux mains saisissent la ceinture.
// Un haut long couvre le corps dans les deux positions.
poseIds.push('n41.trousersdown','n41.trousersup')
function habits90(a,k) {
 const up=k==='trousersup',y=up?121:203
 const {skin,pants,clothes}=a.colors
 const waistband=shade(pants,.78)
 const top=g('shirt',path('M78 24Q163 3 249 24L256 217L77 218Z',clothes,8)+line('M87 40Q164 50 241 40',5,shade(clothes,.77)))
 const legs=g('trousers',path('M65 '+y+' Q48 '+(y+67)+' 63 366 Q96 377 145 368 L163 '+(y+76)+' L184 368 Q226 377 268 366 Q279 '+(y+63)+' 262 '+y+'Z',pants,8)
 +tr(path('M64 0 Q164 19 262 0L265 27Q163 47 61 27Z',waistband,7)+line('M62 67Q102 69 109 36 M219 36Q226 69 267 67 M163 38V74',5)
 +dot(163,22,8,gold,4)+box(116,4,14,36,4,pants,4)+box(198,4,14,36,4,pants,4),0,y)
 +line('M66 345Q106 353 144 346 M184 346Q225 353 265 345',5,waistband))
 const grip=()=>g('hand',path('M-25 -38Q-27 -8 -20 5 L-15 24Q-11 34 -3 30 Q6 37 13 30 Q24 34 27 20L30 -2 Q38 2 41 -4 Q44 -18 25 -23L9 -28 L5 -42Z',skin,6)
 +line('M-3 28L-6 11 M13 27L13 12 M30 -2Q23 -8 12 -8',4))
 function side(flip){
  const layer=arm(a,[69,40,34,Math.round(27+y*.46),58,y-22],37,{edge:6})+tr(grip(),67,y,.97,-6)
  return flip?tr(layer,327,0,-1,0,1):layer
 }
 const motion=g('direction',tr(path('M-16 -84H16V16H43L0 84L-43 16H-16Z','#50cd69',8),352,186,.96,up?180:0))
 return top+legs+side(false)+side(true)+motion
}
