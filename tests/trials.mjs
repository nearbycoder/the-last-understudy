import {routes} from './routes.mjs';

// Night Shift flips the map. Changing a lamp's pivot also changes its phase.
// Bare Hands forbids dashes and hires. Cross against a moving beam instead.
export function routeFor(id,mode=0) {
  const path=routes[id].slice();
  if (!mode) return path;
  if (id===7 && mode===2) path.splice(4,0,'w57');
  const changes = mode === 1
    ? {1:['w96',548,'dash'],2:[435,'dash'],5:['w42',745,'dash'],9:['w36',916,'dash'],11:['w6',831,'dash']}
    : {1:['w78'],2:[],5:['w174'],8:['w138'],9:['w54'],10:['w36'],11:['w102']};
  if (changes[id])
    for(let i=path.length-1;i>=1;i--) if(path[i]==='dash') path.splice(i-1,2,...changes[id]);
  return path;
}

// Story detours with all eleven recruits. At Slate & Rain the first
// recording collects the stone for Basil. In the archive, delay your
// crossing so the beam moves towards you when you dash through it.
const detours=[
  [2,1080,'use'],[6,1100,'use'],[6,1110,'use'],[2,116,'use'],
  [4,514,'use',260,'use',1070,'use',423,'use'],[6,'w140',1078,'use'],
  [12,110,'use'],[2,127,'use'],[12,112,'use'],
  [33,1096,'use'],[22,1100,'use'],[20,942,'use']
];
export function cleanGarnet(id) {
  const path=routes[id].slice();
  const [index,...detour]=detours[id];
  path.splice(index,0,...detour);
  if(id===7)path.splice(6,0,'w280');
  if(id===8)path.splice(path.lastIndexOf(968),0,'w168');
  return path;
}
