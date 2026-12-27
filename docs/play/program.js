// A contract ends when its owner makes it out of the building. The first
// clause is the field note, the second the optional route hint in the folio.
export const cases=[
  ['Stage Door','Sylvie','the dresser',
    'The house takes a year from every performer at each encore. Take the contracts back.',
    'Stand on the blue switch and record a take. Your understudy will stay there. Run through, climb the stairs, lift the contract and use the exit.',
    'Sylvie unpicks the name from her uniform. Under the last stitch she finds three birthdays.'],
  ['The Night Porter','Silas','the percussionist',
    'Ring the brass bell. The watchman will turn away. Cross the moving beam in a dash.',
    'Ring the bell on the lower landing. Slip right for the contract and go up. Wait to the right of the beam until it moves toward you, then dash left.',
    'Silas pockets the bell. He means to wake his daughters for school himself.'],
  ['Borrowed Faces','Iris','the contralto',
    'A gold mask fools the watch and opens gold grilles. Dashing tears it away.',
    'Record someone on switch I. Put on the costume and walk, never dash, past the watchman. Take the stairs and head left.',
    'Iris sings a plain, unaccompanied note. For the first time in years it belongs to her.'],
  ['A Painted Winter','Lou','the dancer',
    'Turn the painted flat with the brass wheel. Watch the sightline it opens.',
    'Pocket the key. Climb to the wheel at the far left and turn it. Ring the bell beside it, then run right and go up to the vault.',
    'The first real snow is falling. Lou stands in it until the paint washes off.'],
  ['High Wire','Mirelle','the prop master',
    'The lift needs a body on the switch above you. Let a shadow take the long way round.',
    'Take the stairs to I and record there. Next time stay downstairs. Take the mask, then the lift at far right. Walk left while masked.',
    'Mirelle finds a brass service bell in her bag. “I can make that ring from the street.”'],
  ['Split Second','Gus','the illusionist',
    'Two switches. One vault. Leave a different accomplice on each landing.',
    'Record I on the lower left. Go up and record II on the right. Climb again, ring the bell and pass the double lock. Take the stairs on the left.',
    'Gus opens his fist and lets the missing Sundays fly out. One alights on your sleeve.'],
  ['The Mirror Ball','Ada','the harpist',
    'The service lift wakes when both shadows are in place. Its cage can pass through light.',
    'Record I. Wear the mask and go up to record II. Follow that route again and take the lift. Ring the bell on the right before crossing the ballroom.',
    'Ada packs away her harp and says she might try the drums.'],
  ['Slate & Rain','Kit','the costumer',
    'A rain-slick roof. A blacked-out stair. Find the switch below before crossing.',
    'Go down to I and record. Wait for that shadow to cut the lights before starting across. Take the key. On the roof ring the bell, turn the flat, then cross.',
    'Kit drapes a gold cloak over your shoulders. It fits as if you’d had it for years.'],
  ['The Glass Archive','Basil','the archivist',
    'Three signatures hold the vault shut. The third belongs to the night watch.',
    'Record I at lower left. Climb to record II. Take the mask downstairs to reach III. Finally climb, take the key and ride the lift. Dash through the beam.',
    'Basil replaces the ledgers with blank books. He has plans for a lending library.'],
  ['Counterweight','Noor','the fly operator',
    'Time a chain of lifts and locks. Your shadows cannot arrive before you recorded them.',
    'Take the mask to record I at bottom right. On the next take wait in costume for the lift and go left to II. Repeat, waiting for II, and climb to III. Follow your third shadow to the vault.',
    'Noor winds in the flying wires. She steps out on the pavement without a safety line.'],
  ['The Black Box','Fenn','the locksmith',
    'Let one self wake the lift, one breach the vault, and one make off with the key.',
    'Ring the bell, turn the wheel and record I on the left. Wait for I, ride up and wear the mask to record II. Repeat, take the key and double back to the stairs. Watch for the beam.',
    'Fenn studies the lock on the last contract. “This one takes a bow,” he says. “Four, actually.”'],
  ['The Last Bow','Vesper','the understudy',
    'Bow on a mark before you record it. Four bows at once break the final clause.',
    'Bow and record on I, then II up the stairs on the left. Take the costume to III on the right and do the same. Climb again. Wait for all three bows, dash and ride the lift. Bow on IV. Escape left.',
    'The last signature is yours. The watch in your pocket strikes once, then keeps going.'],
  ['The Ghost Light','Rook','the lookout',
    'Two bells keep a gate open for two seconds. Record a shadow at each bell. Be upstairs when they ring.',
    'Run left, ring I and record. Run right, ring II and record. Climb immediately, run right through the gate, wear the mask and take the lift. Find Rook’s contract on the left. For the garnet, wait three seconds at the start of both bell takes and make a detour upstairs.',
    'Rook lifts a trapdoor in the street. A knock from below, a hand at the curb. No voice in your ear. Just a friend.']
];

export const company=[
  ['Sylvie','Quick hands','Sweeps up contracts, keys and garnets as you pass them.','Pickups'],
  ['Silas','Borrowed bars','Adds five seconds to every take.','+5 sec'],
  ['Iris','Gilded thread','Extends disguises from just under six to nine seconds.','Masks'],
  ['Lou','Soft landing','Cuts dash recovery from 1.37 to 0.77 seconds.','Dash'],
  ['Mirelle','First bell','Rings the first service bell 1.2 seconds into each take.','Auto bell'],
  ['Gus','Body double','Draws the watch away on your first full alert each take.','Rescue'],
  ['Kit','Wardrobe call','Dresses you in a four-second disguise at the start of each take.','Auto mask'],
  ['Ada','Resonance','Each bell cuts all the searchlights for as long as it rings.','Blackout'],
  ['Basil','Tracing paper','Shadows pass you any key or garnet they pick up, right on cue.','Pass loot'],
  ['Noor','Latch wire','Ordinary switches stay down for two seconds after anyone steps off.','Delay'],
  ['Fenn','Ghost signature','Let a shadow steal a contract for you while you take the escape route.','Pass deed']
];
export const years=n=>n+' year'+(n===1?'':'s');

// A small coda for each complete set of five seals in the casebook.
export const post=[
  ['Rue des Lilas','You left a button in my sewing box. I stitched it on the dress I wore for my birthday. And the next one. And the one after that.'],
  ['The school gate','I woke the girls with the service bell, as promised. They took it away. I now get breakfast in bed at five past six, sharp.'],
  ['North pier','I sang into the wind today. A gull tried to take the high part. We have agreed to meet here again tomorrow.'],
  ['The winter garden','We hired the bandstand for a dance. It began to snow and I stood quite still in the middle of the floor. Everyone else did, too.'],
  ['Market square','The fruit seller wanted a moon for his little girl. I made her one from a broken chandelier. You can see it from the tram.'],
  ['Sunday, at home','I have learned a new trick. A whole afternoon can vanish if you put a good book in one hand and a pear in the other.'],
  ['The river ferry','First engagement on the drums. The boat shuddered on the downbeat. Nobody noticed the steam engine had stopped.'],
  ['Platform seven','The cloak has a second pocket, inside the lining. Look there before you pay for your ticket. You’re coming to visit, aren’t you?'],
  ['The free library','A man brought his book back forty years late. He stood at the desk, hat in hand. I showed him the blank page where the fine would go.'],
  ['Across the canal','I still rig wires. Today they carried twelve rows of washing across the water. The wind came up and we had ourselves a ballet.'],
  ['The locksmith’s shop','I keep the last lock on the counter. When the schoolchildren bow to it, I slip them a sweet. They’re teaching the dog.'],
  ['No forwarding address','I took the watch to bits this morning. A pin fell out, then a spring, then a tiny brass seat for a thirteenth passenger. Rook, I saved it for you.']
];

export const modes=['Story','Night Shift','Bare Hands','Guest'];
export const conditions=[
  'Recover contracts and spend liberated years on your company.',
  'Mirrored rooms, faster patrols and four fewer seconds on the watch.',
  'No crew perks or dashes. Cross against a moving beam. The watch is sharper.'
];
export const motionNames=['House rules','Rehearsal','Unseen'];
export const assists=[
  'Full speed, normal watchmen and searchlights.',
  'Slower action, four extra seconds and half the exposure.',
  'Four extra seconds. Guards and lamps cannot catch you.'
];
export const titleAt=i=>cases[i][0];
export const number=n=>String(n).padStart(2,'0');
export const clock=t=>Math.floor(t/3600)+':'+number(Math.floor((t/60)%60))+'.'+number(Math.floor((t%60)*100/60));
export const secs=t=>(Math.max(0,t)/60).toFixed(1);
export const role=id=>cases[id][1]+', '+cases[id][2];
