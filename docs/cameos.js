// Twelve paper silhouettes for the velvet programme. Coordinates share the
// die of a single cut-paper medallion. The hat, hair, collar and engraving
// belong to each sitter. Profiles face the centre when paired on the bill.
const gold='#f4c786',lit='#ffe2ad',shade='#1b111b';
const cut=(d,fill=shade)=>'<path fill="'+fill+'" d="'+d+'"/>';
const etch=(d,w=1.35,c=gold)=>'<path stroke="'+c+'" stroke-width="'+w+'" fill="none" stroke-linecap="round" stroke-linejoin="round" d="'+d+'"/>';
const disc=(x,y,r,fill=gold)=>'<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+fill+'"/>';
const diamond=(x,y,r,fill)=>cut('M'+x+' '+(y-r)+'l'+r+' '+r+'-'+r+' '+r+'-'+r+'-'+r+'Z',fill);
const eye=etch('M55 41q5-3 9-1l-4 1m-4 3 5-1-1 2',1.2);
const hair=etch('M31 35q1-14 18-13M35 32q5-7 13-8',.85);
const pearl=disc(44,54,2.2)+etch('M44 57v7')+diamond(44,66,3,lit);
const jacket=etch('M25 80 38 74 55 91 61 79 70 81M30 85l19 12',1.3);
const bow=cut('M40 73l12 4 10-4v10l-10-3-12 3z',lit)+disc(52,79,2.8,'#b92d3c');
const profiles=[
  // Sylvie, dresser. Pin cushion bun, pins and high scalloped collar.
  ['#d48053',disc(26,36,12,shade)+disc(29,28,11,shade)+
    cut('M17 31q-4 14 14 18l6-22z')+etch('M12 18l15 12m-9-17 9 17',1.5,shade)+disc(12,18,2.5,shade)+disc(18,13,2.5,shade),
   cut('M29 37Q38 5 60 24l5 10Q47 29 46 45L34 50Z')+eye+hair+
    etch('M20 29q6-7 13-1m-13 6q2 6 11 6M53 47a6 6 0 1 0 12 0a6 6 0 1 0-12 0l-10 1m22-2 3-1')+
    pearl+etch('M31 72q4 4 6-1 2 8 8 4 3 8 7 4l5-7m-31 7 19 14m-17-8 9 6')],
  // Silas, percussionist. Evening hat, waxed moustache and a bow tie.
  ['#89aeac',cut('M29 35 23 11 60 9 64 30 79 30 78 34 17 39 17 36Z'),
   cut('M20 35 79 29 77 34 20 39M57 55q7-7 10-2 6 3 8-2-3 11-18 4M53 64q8 2 12-2l-1 5-7 4z')+
    etch('M29 28 62 24l1 5-34 4zM32 16l4 10M34 48q-4 8 3 12')+eye+jacket+bow],
  // Iris, contralto. Feathered comb and a collar of pearls.
  ['#c67c70',cut('M43 24Q13 17 24 57l-9 14q25-2 29-20M29 31C-4 5 22 6 33 25 29-6 48 5 40 24Z'),
   cut('M23 42Q29 9 62 23L71 37Q58 33 41 49L26 67 35 47Z')+
    etch('M24 34q17 6 37-9M20 18l12 12m6-15-2 11M26 40q15 5 27-6')+
    diamond(43,32,5,'#e14941')+disc(43,32,1.8)+eye+pearl+
    Array.from({length:9},(_,i)=>disc(32+i*3.4,72+Math.sin(i*.33)*10,1.4)).join('')],
  // Lou, dancer. Bob, broad headband, star and a low-cut collar.
  ['#74aebb',cut('M15 56Q15 18 44 16 69 13 72 41L55 42 43 60Z'),
   cut('M21 42Q25 14 50 18L61 33 48 36 50 44 42 64H17L25 54Z')+
    etch('M20 35q27 4 49-5M26 43l-4 14m9-12-4 14m11-15-5 14',1.5)+eye+
    diamond(34,36,6,lit)+diamond(34,36,3,'#bf3741')+pearl+
    etch('M30 76Q35 94 59 80M39 82l3 13')],
  // Mirelle, prop master. A knotted kerchief, work apron and pencil.
  ['#d89150',cut('M42 24 26 15l-8-1 4 7 11 6-17-2 6 9 13-3M21 27q-11 21 13 39l7-21z'),
   cut('M29 46Q21 18 45 16 64 13 68 32Q49 21 29 46')+
    etch('M29 39Q45 19 66 28M25 24l8 3m-10 2 7-1M26 54l13-13',2)+
    cut('M45 44 36 25l-2 5 9 16',gold)+eye+disc(43,53,2.4)+
    etch('M31 74l3 17m24-15 1 15M27 79q20 11 37 5M45 92l-2-6')],
  // Gus, illusionist. Pointed beard, silver temple and broad cape.
  ['#a593c0',cut('M27 65 12 55 22 78 42 86 66 76 77 51 52 64M23 23q-6 24 15 34l7-29Z'),
   cut('M41 50Q54 69 66 60L65 79 51 72ZM18 18Q34 26 44 17T69 32L56 29Q34 48 18 18')+
    etch('M28 29Q46 25 47 20M30 36q8 13 9 13M23 65l22 27m25-27-10 21M58 65l4 9')+
    eye+diamond(48,78,6,'#c23740')+diamond(48,78,3,lit)],
  // Ada, harpist. Coiled braids and gold strings.
  ['#c08051',disc(32,33,16,shade)+disc(37,25,14,shade)+disc(52,26,14,shade)+disc(29,50,12,shade),
   cut('M29 45Q23 17 47 19L66 27Q61 35 52 30L34 51Z')+
    etch('M29 52c-6-3-3-13 4-9m-1-10c-10 2-11-11-2-10m7 6c-9-9 3-15 7-8m2 2c1-9 13-7 14 2M25 40Q45 29 65 30')+
    eye+pearl+etch('M27 81q17 5 32-5m-22 7v8m5-9v10m5-11v12m5-14v12m4-14v11')],
  // Kit, costumer. Tailor's cap and crossed shears on the lapel.
  ['#85b8a3',cut('M20 36Q10 23 27 19L44 13Q65 12 70 28L81 34 37 39Z'),
   cut('M26 34Q35 9 63 23L70 30 81 32 77 36 31 38Z')+
    etch('M24 32l40-5M29 26q5-7 14-8M25 41q2 10 8 13')+eye+jacket+
    etch('M25 76a3 3 0 1 0 3 4l10 7m-16-4a3 3 0 1 0 5-1l10-4',1.45)],
  // Basil, archivist. Bald crown, side whiskers, round reading glasses.
  ['#c0a06a',cut('M21 34q-2-14 18-17l-9 12q-6 8 6 16l1 15-11-7z'),
   cut('M37 44 52 49 49 63 37 55M55 55q8-6 17 0l-2 4z')+
    etch('M23 33q0-8 9-11M27 40l4 12m15-5 7 7m-9-3 6 6M43 44l10 2m0 0a6 6 0 1 0 12 0 6 6 0 1 0-12 0m12 0h3')+
    eye+jacket+bow],
  // Noor, fly operator. Wrapped turban and fly-rope.
  ['#88aaa9',cut('M25 34Q9 26 30 15 52 1 65 17L72 30Q64 39 52 36L31 47 28 72 20 78 23 52Z'),
   cut('M20 29Q39 2 59 16L69 33 46 34 34 55 23 46Z')+
    etch('M24 29q16-12 42 2M27 41Q35 25 62 23M25 38Q39 16 57 16M25 54l1 13')+
    diamond(56,29,5,lit)+eye+pearl+etch('M31 74q10 15 23 13M30 78q9 14 26 13m-26-9 11 10')],
  // Fenn, locksmith. Wild hair, loupe and key pendant.
  ['#bb7e75',cut('M24 40 14 31 29 30 19 16 39 23 37 10 48 19 61 12 62 23 73 27 60 34 41 42 32 54Z'),
   cut('M25 38Q25 23 42 22L70 26 58 35 52 30 39 50 34 41Z')+
    etch('M27 29l10 3m5-12 3 6 10-6M43 42l11 2m0 1a5 5 0 1 0 10 0 5 5 0 1 0-10 0m5 5q-2 8 5 10')+
    eye+etch('M32 74 45 83 59 73M42 85a3 3 0 1 0 6 0 3 3 0 1 0-6 0m3 3v7h4m-4-4h2')],
  // Vesper, understudy. The ivory half-mask and the red scarf.
  ['#d18352',disc(27,28,10,shade)+cut('M14 71 42 66 38 76Q30 82 3 76L23 75Z','#ae2134'),
   eye+hair+etch('M20 29q0-9 13-5M29 40q9 2 15-8')+
    cut('M52 36Q65 28 67 36l5 10-4 5-2 16-9-6-7-13Z',lit)+
    cut('M54 43l11-3-4 5-6 1M68 52l-7 6 3 4z')+
    cut('M28 61Q44 74 62 65L61 79Q50 85 27 70Z','#bc1933')+etch('M30 64q16 11 27 6M28 80l19 13')]
];

export function cameo(index,extra='') {
  const [patina,back,front]=profiles[index];
  const face=index===8?'M37 66Q38 62 31 51C20 32 36 17 51 21Q66 22 65 41L72 52H67L66 60Q66 68 54 64L56 70L29 79Z':
    'M36 65Q38 59 33 53C21 35 36 16 52 23Q65 26 65 41L71 50 67 51 67 55 65 56 67 58 65 61Q64 67 55 64L56 71 34 78Z';
  return '<svg viewBox="0 0 100 108" class="cameo '+extra+'" aria-hidden="true">'+
    cut('M49 3 83 14 96 50 82 89 50 105 18 89 4 50 17 14Z',shade)+
    '<ellipse cx="50" cy="53" rx="41" ry="47" fill="'+patina+'" stroke="'+gold+'" stroke-width="1.8"/>'+
    '<ellipse cx="50" cy="53" rx="37.5" ry="43.5" fill="none" stroke="'+lit+'" opacity=".7"/>'+
    cut('M14 54 81 26 19 65 86 43 14 73 79 63 18 83Z','#fff1c132')+
    back+cut(face)+cut('M19 84Q20 77 36 69L51 64 74 78 80 85Q50 111 19 84Z')+front+
    diamond(8,53,4,gold)+diamond(92,53,4,gold)+diamond(50,5,4,gold)+diamond(50,101,4,gold)+'</svg>';
}

export const memberFace=i=>i===6?7:i===7?6:i;
export const portrait=i=>cameo(memberFace(i));
