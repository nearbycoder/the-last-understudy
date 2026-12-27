const glyphs={
  play:'<path d="M6 3l15 9-15 9z" fill="currentColor" stroke="none"/>',
  film:'<rect x="2" y="4" width="20" height="16" rx="1"/><path d="M6 4v16M18 4v16M2 9h4m12 0h4M2 15h4m12 0h4M10 9l4 3-4 3z"/>',
  left:'<path d="M20 12H4m7-7-7 7 7 7"/>',
  right:'<path d="M4 12h16m-7-7 7 7-7 7"/>',
  pause:'<path d="M7 4v16M17 4v16" stroke-width="4"/>',
  sound:'<path d="M3 9h4l5-5v16l-5-5H3zm13-1q4 4 0 8m3-11q7 7 0 14"/>',
  mute:'<path d="M3 9h4l5-5v16l-5-5H3zm13-1 6 8m-6 0 6-8"/>',
  settings:'<path d="M4 6h16M4 12h16M4 18h16"/><path fill="#1a1018" d="M8 3l3 3-3 3-3-3zM16 9l3 3-3 3-3-3zM10 15l3 3-3 3-3-3z"/>',
  watch:'<circle cx="12" cy="14" r="8"/><path d="M12 9v5l4 2M9 2h6m-3 0v4m7 0 2 2"/>',
  mask:'<path d="M2 5l8 2 2 2 2-2 8-2-2 10-5 1-3 4-3-4-5-1zM6 10l3 2m9-2-3 2"/>',
  stealth:'<path d="M2 12Q12 1 22 12 12 23 2 12zm3 8L19 4"/><circle cx="12" cy="12" r="3"/>',
  dash:'<path d="M6 5l6 7-6 7m8-14 6 7-6 7M2 12h4" stroke-width="2.4"/>',
  use:'<path d="M7 12V6a1.5 1.5 0 013 0v5-8a1.5 1.5 0 013 0v8-6a1.5 1.5 0 013 0v6-3a1.5 1.5 0 013 0v8l-3 5H9l-6-8q0-3 4-1z"/>',
  record:'<circle cx="12" cy="12" r="9"/><circle fill="currentColor" stroke="none" cx="12" cy="12" r="5"/>',
  edit:'<circle cx="6" cy="5" r="3"/><circle cx="6" cy="19" r="3"/><path d="M8 7l13 12M8 17 21 5"/>',
  retry:'<path d="M4 12a8 8 0 1 1 2 6M4 5v7h7"/>',
  close:'<path d="M5 5l14 14M5 19 19 5"/>',
  diamond:'<path d="M2 9l5-6h10l5 6-10 12zM2 9h20M12 21 8 9l4-6 4 6z"/>',
  page:'<path d="M4 3h12l3 3v15H4zM7 8h6m-6 4h8m-8 4h4"/><circle cx="16" cy="17" r="2"/>',
  more:'<path d="M6 9l6 6 6-6"/>',
  check:'<path d="M4 12l6 6L21 6" stroke-width="2.7"/>',
  help:'<circle cx="12" cy="12" r="9"/><path d="M9 9a3 3 0 1 1 5 2l-2 2v1m0 3v.2"/>',
  full:'<path d="M3 9V3h6m6 0h6v6m0 6v6h-6m-6 0H3v-6"/>',
  crew:'<circle cx="10" cy="8" r="4"/><path d="M2 21c0-10 16-10 16 0m-2-17q8 3 2 8m1 3q4 2 3 6"/>',
  loop:'<path d="M12 12C5-2 -3 15 6 17c7 2 9-16 15-8 4 6-4 13-9 3z"/>',
  moon:'<path d="M17 3C1-1 0 23 16 20q4-1 6-5Q8 16 17 3Z"/>',
  plus:'<path d="M4 12h16M12 4v16"/>',
  minus:'<path d="M4 12h16"/>',
  back:'<path d="M11 5l-7 7 7 7M4 12h11q6 0 6 7"/>',
  coffee:'<path d="M3 8h14v5a7 6 0 0 1-14 0zM17 9h2a3 3 0 1 1-2 6M2 21h18M7 5V3m5 2V3"/>',
  lock:'<rect x="5" y="10" width="14" height="11" rx="1"/><path d="M8 10V7a4 4 0 0 1 8 0v3m-4 4v3"/>',
  arrow:'<path d="M5 19 19 5M6 5h13v13"/>',
  code:'<path d="M8 6l-6 6 6 6m8-12 6 6-6 6M14 3l-4 18"/>',
  ticket:'<path d="M2 5h20v5a2 2 0 0 0 0 4v5H2v-5a2 2 0 0 0 0-4zM15 5v3m0 3v2m0 3v3"/>'
};
export function icon(name,extra=''){
  return '<svg aria-hidden="true" class="symbol '+extra+'" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round">'+(glyphs[name]||'')+'</svg>';
}
export function icons(root=document){
  root.querySelectorAll('[data-icon]').forEach(el=>{el.innerHTML=icon(el.dataset.icon)});
}
export function ornament() {
  return '<span class="ornament" aria-hidden="true"><i></i><b>✦</b><i></i></span>';
}
export const mark='<svg viewBox="0 0 72 60" class="mark" fill="none" stroke="currentColor" aria-hidden="true"><g stroke-width="1.25"><path d="M36 3l22 26-22 27-22-27z"/><path d="M36 8l16 21-16 21-16-21zM36 3v15m-5 2-4-11m14 11 4-11M8 19l16 3m40-3-16 3"/><path stroke-width="2" d="M4 21l23 4 9 6 9-6 23-4-9 16-13 1-10 7-10-7-13-1z" fill="#130e15"/></g><path d="M15 28l14 3 2 5-11-3zM57 28l-14 3-2 5 11-3zM36 21l3 5-3 4-3-4z" stroke="none" fill="currentColor"/></svg>';
export const coffee='https://buymeacoffee.com/nearbycoder';
export const source='https://github.com/nearbycoder/the-last-understudy';
