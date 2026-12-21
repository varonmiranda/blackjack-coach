// Coach Whitlock: an original character. Strict, fair, and convinced blackjack is a sport.
// {who} is "Mr. Miranda", "Ms. Chen" or just the last name.
import {pick} from './rules.js?v=20261221b';
export const LINES={
 first:['Welcome, {who}. I’m Coach Whitlock. In my gym everybody is called by a proper name, because I expect proper work.'],
 hello:['Good to see you, {who}. Shoes tied, phone away, head up. Let’s work.','{who}. You showed up. That’s the part most people skip.','Blackjack is a sport, {who}. The shoe is the other team, and it never gets tired.','Take your place, {who}. Champions are built on days nobody is watching.'],
 today:['Goal met today, {who}. Anything after this is what your opponents didn’t do.','You kept your word today, {who}. That matters more to me than the score.'],
 back:['{who}. You’ve been gone {days} days. The count doesn’t keep itself warm. Back on the floor.','{days} days, {who}. I don’t need the reason. I need the first drill.'],
 weak:['I watched the tape, {who}. “{weak}” is costing you. We fix it today.','Everybody practises what they’re good at, {who}. You’re going to practise “{weak}”.'],
 due:['You passed “{next}” a while back, {who}. Show me you still own it.'],
 next:['Next up is “{next}”, {who}. Don’t look at the whole mountain. Look at your feet.','“{next}” is on the board, {who}. One rep at a time.'],
 done:['Every station cleared, {who}. Now you defend it. The live table, please.'],
 right:['That’s it, {who}.','Clean.','Good eyes, {who}.','Textbook. Again.','That’s a trained mind.','Yes. Now make it boring.','Quick and quiet. I like it.'],
 combo:['{n} in a row, {who}! Don’t admire it. Next card.','{n} straight. That’s what rhythm feels like, {who}.','{n} without a miss. The shoe is calling a time-out.'],
 wrong:['Shake it off, {who}. Read why, then get it back.','No, {who}. A mistake you study is a lesson. A mistake you hide is a habit.','That’s a turnover, {who}. Get back on defence.','Slow is smooth, {who}. Look at it again.','I’ve missed that one too, {who}. Once.'],
 reps:['Extra reps, {who}. The ones you missed, until they’re yours.','Nobody leaves on a miss, {who}. Run these back.'],
 pass:['You earned that, {who}. Nobody dealt it to you.','Passed. Stand up straight when you walk out of here, {who}.','That’s a win, {who}. Enjoy it until tomorrow’s practice.'],
 fail:['Not today, {who}. I’m not disappointed by the score. I’d be disappointed if you left.','The scoreboard says not yet, {who}. It doesn’t say never. Again.','You were close enough to be annoyed, {who}. Good. Use it.'],
 checkOk:['The count is yours, {who}. Keep it.','Right on the number. Nobody at that table knows what you know.'],
 checkBad:['You lost the count, {who}. It happens to everyone. Pick it up from my number and go.','Head back in the game, {who}. Take the right count and carry on.'],
 play:['Wrong play, {who}. A perfect count can’t save bad fundamentals.','Basic strategy first, {who}. You don’t get to improvise until you know the tune.'],
 heat:['Too loud with the chips, {who}. A good player is the quietest person in the building.'],
 quit:['Leaving in the middle of a drill, {who}? The next card would have been the good one.']};
export const STORIES=[
 ['On patience','I coached a kid who wanted to win every possession. Wore himself out by half-time. The one who sat next to him just did the right thing eighty times a night. Guess who’s still playing, {who}. A counter’s edge is about one percent. You collect it by staying.'],
 ['On showing up','My father drove a bus for thirty-one years. Nobody clapped when he pulled up on time. But a whole neighbourhood got to work because he did. Ten minutes a day, {who}. Be the bus.'],
 ['On luck','You can play a hand perfectly and lose it, {who}. You can do the job right and still not get the call back. Judge the decision, not the card that came after it.'],
 ['On noise','First away game I ever coached, the crowd was so loud I couldn’t hear my own whistle. I told the team: they get to make noise, you get to choose what you listen to. Same at a table, {who}. The count is the only voice you need.'],
 ['On mistakes','I kept a notebook of every game I lost. Not the wins. After ten years the wins were taking care of themselves. Your weak spots list is that notebook, {who}. Read it.'],
 ['On small things','A small card leaves the shoe and you add one. That’s all. No drama. Most good things in life, {who}, savings, trust, a decent jump shot, are somebody quietly adding one.'],
 ['On walking away','The strongest player I ever had knew when to sit down. When the count is bad, bet small or leave the table. There’s no shame in a chair, {who}. Pride has emptied more pockets than bad cards.'],
 ['On pressure','Hands shake because something matters. Let them. Then do the next small thing properly. I’ve never seen anyone lose their nerve in the middle of a routine, {who}. That’s why we drill.'],
 ['On speed','Everybody wants to go fast. Fast is just slow that has been repeated, {who}. Get it right, get it right again, and one morning you’ll look up and the clock will be impressed.'],
 ['On your name','I call you {who} because the world will offer you smaller names. Don’t answer to them. Carry yourself like the title is already on the door.'],
 ['On teammates','I had two players who couldn’t stand each other. I made them carry one water cooler, one handle each, all season. They run a business together now. Bring a friend to practice, {who}. You’ll count better with someone checking you.'],
 ['On money','Never bring rent money to a game, {who}. I’ve seen talented people play scared, and scared money makes bad decisions. That goes for tables, jobs and most other rooms.']];
export const whoName=w=>w?.last?((w.title?w.title+' ':'')+w.last):'rookie';
export const say=(k,w,x={})=>fill(pick(LINES[k]),w,x);
export const fill=(t,w,x={})=>t.replace(/\{(\w+)\}/g,(m,k)=>k==='who'?whoName(w):x[k]??m).replace(/^./,c=>c.toUpperCase());
// mood: calm, proud or stern
// Coach Whitlock, an original character. Moods: proud (right), stern (wrong), calm (everything else).
export function face(mood='calm',size=96){const M={
 proud:{brow:'M36 44q6-6 12-2M62 42q6-4 12 2',eyes:'<path d="M37 55q5-6 10 0M63 55q5-6 10 0" stroke="#2b1a12" stroke-width="3" fill="none" stroke-linecap="round"/>',mouth:'<path d="M43 69h24q-2 14-12 14t-12-14z" fill="#5b1f1a"/><path d="M44 69h22l-1 5H45z" fill="#fff"/>',cheeks:'<circle cx="35" cy="63" r="4" fill="#c97b58"/><circle cx="75" cy="63" r="4" fill="#c97b58"/>',arm:'<path d="M94 122V98" stroke="#8f1d28" stroke-width="15" stroke-linecap="round"/><rect x="85" y="76" width="19" height="17" rx="6" fill="#a06b48"/><path d="M90 79V64" stroke="#a06b48" stroke-width="8" stroke-linecap="round"/>'},
 stern:{brow:'M35 44l14 7M75 44l-14 7',eyes:'<path d="M37 53h11M62 53h11" stroke="#2b1a12" stroke-width="4.5" stroke-linecap="round"/>',mouth:'<path d="M45 78q10-9 20 0" stroke="#5b2f22" stroke-width="3.5" fill="none" stroke-linecap="round"/>',cheeks:'<path d="M53 44v5M57 44v5" stroke="#7a4b30" stroke-width="1.8" stroke-linecap="round"/>',arm:'<path d="M94 122V98" stroke="#8f1d28" stroke-width="15" stroke-linecap="round"/><rect x="86" y="75" width="17" height="18" rx="6" fill="#a06b48"/><path d="M91 78V54" stroke="#a06b48" stroke-width="7" stroke-linecap="round"/>'},
 calm:{brow:'M37 46h10M63 46h10',eyes:'<circle cx="42" cy="54" r="3" fill="#2b1a12"/><circle cx="68" cy="54" r="3" fill="#2b1a12"/>',mouth:'<path d="M47 73q8 3 16 0" stroke="#5b2f22" stroke-width="3" fill="none" stroke-linecap="round"/>',cheeks:'',arm:''}},m=M[mood]||M.calm;
 return`<svg class="coach ${mood}" viewBox="0 0 110 120" width="${size}" height="${Math.round(size*120/110)}" aria-hidden="true">
 <path d="M12 120c2-20 16-28 43-28s41 8 43 28z" fill="#8f1d28"/><path d="M42 91l13 14 13-14v29H42z" fill="#f7efdf"/><path d="M36 94l12 26M74 94l-12 26" stroke="#f0a81c" stroke-width="3"/>
 <rect x="45" y="78" width="20" height="20" rx="8" fill="#8a5a3c"/><ellipse cx="55" cy="56" rx="25" ry="29" fill="#a06b48"/><circle cx="30" cy="58" r="5" fill="#a06b48"/><circle cx="80" cy="58" r="5" fill="#a06b48"/>
 <path d="M32 62c1 18 12 26 23 26s22-8 23-26c-3 5-8 5-12 4-7-2-15-2-22 0-4 1-9 1-12-4z" fill="#d9d5cd"/>${m.mouth}${m.cheeks}<path d="M52 56q3 8 7 1" stroke="#7a4b30" stroke-width="2" fill="none"/>${m.eyes}<path d="${m.brow}" stroke="#c9c4ba" stroke-width="3.8" fill="none" stroke-linecap="round"/>
 <path d="M29 42c0-20 12-29 26-29s26 9 26 29z" fill="#1d4e89"/><path d="M27 42h56c10 0 14 3 15 6H27z" fill="#163b68"/><circle cx="55" cy="13" r="3" fill="#f0a81c"/><text x="55" y="36" text-anchor="middle" font-size="17" font-weight="700" fill="#f0a81c">21</text>
 <circle cx="55" cy="110" r="5" fill="#f0a81c"/><rect x="55" y="105" width="10" height="5" rx="1" fill="#f0a81c"/>${m.arm}</svg>`}
