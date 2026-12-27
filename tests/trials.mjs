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
