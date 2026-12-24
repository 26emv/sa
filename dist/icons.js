const paths={
 cup:'M6 3h12v5c0 5-3 8-6 8S6 13 6 8zM6 5H2q0 7 6 7m10-7h4q0 7-6 7m-4 4v5m-5 0h10',
 pad:'M8 6h8c3 0 4 2 5 6l1 5q-1 5-5 1l-2-2H9l-2 2q-4 4-5-1l1-5q1-6 5-6ZM6 11h4m-2-2v4m7-1h.2m2.5-2h.2',
 stats:'M4 20V10h4v10zm6 0V4h4v16zm6 0V8h4v12z',
 keys:'M4 5h16q2 0 2 2v10q0 2-2 2H4q-2 0-2-2V7q0-2 2-2ZM6 9h.2m3.8 0h.2m3.8 0h.2m3.8 0h.2M6 12h.2m3.8 0h.2m3.8 0h.2m3.8 0h.2M8 15.5h8',
 gear:'M10 2h4l.6 2.5 2 .9L19 4l2 3-1.7 2 .5 2 2.2 1v3l-2.6.5-1 2 1 2-3 2-2-1.6-2 .4L11 22H8l-.3-2.7-2-1-2.2.6L2 16l2-2-.3-2L2 10l1.5-3L6 7l1.5-1L10 2ZM15.5 12a3.5 3.5 0 1 1-7 0 3.5 3.5 0 1 1 7 0',
 sound:'M3 9h4l5-5v16l-5-5H3zM16 8q4 4 0 8M19 5q7 7 0 14',mute:'M3 9h4l5-5v16l-5-5H3zM16 9l6 6m-6 0 6-6',
 down:'M6 9l6 6 6-6',left:'M15 6l-6 6 6 6',right:'M9 6l6 6-6 6',
 bolt:'M13 2 4 14h7l-1 8 10-13h-8z',play:'M6 4q0-1 1-.5l13 8q1 .5 0 1l-13 8q-1 .5-1-.5z',group:'M15 21v-2q0-5-6-5H7q-5 0-5 5v2M12 7a4 4 0 1 1-8 0 4 4 0 0 1 8 0Zm4-3q6 3 0 7m2 4q4 1 4 6',
 clock:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0ZM12 6v6l4 2',bars:'M4 20v-4m5 4v-8m5 8V8m5 12V4',check:'M5 12l5 5L20 7',close:'M6 6l12 12M6 18 18 6',pause:'M8 5v14m8-14v14',full:'M3 9V3h6m6 0h6v6m0 6v6h-6m-6 0H3v-6',
 Soccer:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0ZM12 7l5 4-2 5H9l-2-5zM12 7V4l-3-1m3 1 3-1M7 11 4 10 3 14m14-3 3-1 1 4M9 16l-2 3 3 2m5-5 2 3-3 2',
 Basketball:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0ZM5 5l14 14M5 19 19 5M2 11q10 0 11 11M11 2q1 10 11 11',
 Gridiron:'M3 21Q0 2 21 3q3 19-18 18ZM8 16l8-8M10 11l3 3m-1-5 3 3m-7 1 3 3M4 12l8 8m0-16 8 8'}
export const icon=(k,w=20)=>'<svg aria-hidden="true" width="'+w+'" height="'+w+'" viewBox="0 0 24 24" fill="'+(['play','bolt'].includes(k)?'currentColor':'none')+'" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="'+(['pause','bars','check'].includes(k)?2.7:1.75)+'"><path d="'+paths[k]+'"/></svg>'
document.querySelectorAll('[data-i]').forEach(el=>el.innerHTML=icon(el.dataset.i))
