'use strict';
const games=[
 ['Mystery box','Make a point with a random object.','box'],
 ['Heads or tails','Flip a coin and defend your side.','coin'],
 ['Pick a number','Choose a hidden topic from 1 to 100.','cards'],
 ['Rapid fire','Five prompts, 30 seconds each.','bolt'],
 ['Boardroom','Handle a tough client conversation.','case'],
 ['Connect the dots','Link three words in one story.','dots'],
 ['Elevator pitch','Sell an idea in just one minute.','arrow'],
 ['Forbidden words','Avoid “just”, “very” and “really”.','mute'],
 ['Flip the argument','Switch sides halfway through.','swap'],
 ['Table topics','Take a position on an open question.','chat'],
 ['Your topic','Rehearse something on your mind.','edit']
];
const frames={
 'Freestyle':'Choose one idea. Make it concrete. Leave the listener with a takeaway.',
 'PREP':'Point · Reason · Example · Point',
 'STAR':'Situation · Task · Action · Result',
 'BLUF':'Bottom line · Context · What you need',
 'Story':'Past · Present · Future',
 'Pitch':'Problem · Solution · Benefit',
 'Briefing':'What? · So what? · Now what?',
 'Rule of three':'Name your idea · Give three reasons · Close'
};
const objects='an umbrella|a paperclip|a guitar|a pencil|a traffic light|a coffee cup|a compass|a spare key|a stopwatch|a backpack|a bridge|a postcard|a toy car|a notebook|a paintbrush|a camera|a candle|a suitcase|a mirror|a chessboard|a bicycle|a map|a battery|a ukulele|a doorbell|a seed|a kite|a ladder|a wallet|a raincoat|a bookmark|a pillow|a train ticket|a pair of shoes|a calendar|a window|a clock|a phone charger|a microphone|a water bottle'.split('|');
const concepts='leadership|trust|patience|ambition|creativity|teamwork|honesty|resilience|discipline|curiosity|public speaking|friendship|change|listening|decision making|purpose|risk|courage|generosity|ownership'.split('|');
const views='Every meeting should end in 15 minutes.|A four-day working week improves results.|Every manager should spend a day doing front-line work.|Cities should have a car-free day each week.|People should change careers at least once.|Schools should teach negotiation.|The best leaders speak last.|A team needs deadlines to be creative.|All presentations should be limited to three slides.|Working in an office improves collaboration.|Every adult should learn an instrument.|Books make better teachers than videos.|It is better to specialise early.|Artificial intelligence makes us more creative.|Travel is the best education.'.split('|');
const board='A release is three weeks late. Brief the CEO and ask for a decision.|A competitor quoted 30% less. Defend your proposal without cutting the price.|A sponsor asks why two reports show different figures. Respond before you know the cause.|Your client wants a feature outside scope. Keep the relationship and set a boundary.|A project has no measurable benefit yet. Make a case for another month.|A senior colleague takes credit for your team. Address it privately.|Explain cloud analytics to a finance director without technical jargon.|A stakeholder challenges your numbers in a crowded room. Respond calmly.|Ask the board to fund a data quality initiative.|Tell an exhausted team that priorities have changed again.|A demo has just failed. Keep the audience engaged.|A strong performer has missed three deadlines. Open the feedback conversation.|Convince a skeptical client to start with a small pilot.|Your team cannot commit to a deadline. Give the sponsor a useful update.|Explain a hiring freeze without losing the trust of the team.|A client asks for a discount in exchange for future work. Respond.|Pitch yourself for a larger leadership role using one example.|Explain a decision you got wrong and what you changed.|You have one minute to save a project from cancellation.|Ask a senior official to settle a disagreement between departments.'.split('|');
const questions='What would you teach a room full of strangers?|What is worth doing slowly?|When did being wrong help you?|What should we do with an extra hour each day?|Which small invention changed your life?|What is the best question you have been asked?|What does a good apology sound like?|What would you tell yourself five years ago?|When is it worth breaking a routine?|If your city could speak, what would it say?|Which memory would you frame as a photograph?|What makes someone easy to trust?|What should be free for everyone?|Which everyday habit will look strange in a century?|Which place makes you think clearly?|What does success cost?|What would you change about how we learn?|What do children understand better than adults?|Which decision deserves more thought than we give it?|What skill is worth learning badly at first?'.split('|');
const pitches='Sell an umbrella in the desert.|Pitch a phone-free Sunday to a group of friends.|Sell a bicycle to someone who drives everywhere.|Persuade a manager to cancel a regular meeting.|Get a neighbour to join your running club.|Convince a busy executive to learn the ukulele.|Make a case for a library that never closes.|Sell a notebook to someone with a smartphone.|Pitch a quiet room for a busy office.|Convince your team to try a new way of working.'.split('|');
const any=a=>a[Math.floor(Math.random()*a.length)];
const shuffle=a=>{let r=a.slice();for(let i=r.length-1;i>0;i--){let j=Math.floor(Math.random()*(i+1));[r[i],r[j]]=[r[j],r[i]]}return r};
const analogy=i=>'Use '+objects[i%40]+' to explain '+concepts[(i*7+1)%20]+'.';
const numbered=[...questions,...board,...views.map(x=>'Do you agree? '+x),...pitches,...Array.from({length:35},(_,i)=>analogy(i))];
function makeGame(i,num){
 const title=games[i][0];let q,rounds,side;
 switch(i){
 case 0:q='Use '+any(objects)+' to explain '+any(concepts)+'.';break;
 case 1:side=any(['Heads','Tails']);q=(side==='Heads'?'Defend':'Oppose')+' this idea. '+any(views);break;
 case 2:q=numbered[num-1];break;
 case 3:rounds=shuffle(questions).slice(0,5);q=rounds.join(' / ');break;
 case 4:q=any(board);break;
 case 5:q='Tell a story connecting '+shuffle(objects).slice(0,3).join(', ')+'.';break;
 case 6:q=any(pitches);break;
 case 7:case 9:q=any(questions);break;
 case 8:{const v=any(views);rounds=['Defend this. '+v,'Now oppose it. '+v];q='Argue both sides. '+v;break}
 default:q='';
 }
 return {i,title,q,num,side,rounds};
}
const filler=/\b(?:u+h+|u+m+|e+rm+|a+h+|h+m+|you know|i mean|basically|actually|literally|sort of|kind of)\b/gi;
const weak=/\b(?:i think|i guess|maybe|perhaps|i feel like|probably|just|very|really|a little bit|i would say|i'm not sure|we will try)\b/gi;
function analyse(s){
 const t=s.text||'',words=t.match(/[\p{L}\d]+(?:['’\-][\p{L}\d]+)*/gu)||[];
 const count=words.length,minutes=Math.max(1,s.seconds)/60;
 const group=r=>(t.match(r)||[]).map(x=>x.toLowerCase());
 const fills=group(filler),hedges=group(weak),banned=group(/\b(?:just|very|really)\b/gi);
 const wpm=Math.round(count/minutes),fpm=+(fills.length/minutes).toFixed(1);
 const repeats=words.filter((w,i)=>i&&w.toLowerCase()===words[i-1].toLowerCase());
 const completion=Math.min(1,s.seconds/s.length);
 const pace=Math.max(0,35-Math.max(0,110-wpm,wpm-160)*.5);
 const score=count>=10&&s.seconds>=10?Math.round(30*completion+pace+Math.max(0,35-4*fpm)):null;
 return {count,score,fills,hedges,banned,repeats,wpm,fpm};
}
