/* Name Atlas icon registry — custom SVG icons, zero emoji UI (UMD). */
(function(root,factory){if(typeof module!=="undefined"&&module.exports)module.exports=factory();else root.AtlasIcons=factory();})(typeof self!=="undefined"?self:this,function(){
"use strict";var F=' fill="currentColor" stroke="none"';
var ICONS={
bookA:'<path d="M5 3.5h13.5A1.5 1.5 0 0 1 20 5v14.5a1.5 1.5 0 0 1-1.5 1.5H5Z"/><path d="M5 3.5v17"/><path d="m9.2 16.5 2.6-7 2.6 7M10.1 14h3.4"/>',
bookOpen:'<path d="M12 6.5C10 4.9 7.4 4.3 4 4.6v13.8c3.4-.3 6 .3 8 1.9 2-1.6 4.6-2.2 8-1.9V4.6c-3.4-.3-6 .3-8 1.9Z"/><path d="M12 6.5v13.8"/>',
globe:'<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c2.5 2.6 3.8 5.7 3.8 9S14.5 18.4 12 21c-2.5-2.6-3.8-5.7-3.8-9S9.5 5.6 12 3Z"/>',
compass:'<circle cx="12" cy="12" r="9"/><path d="m15.8 8.2-2 5.6-5.6 2 2-5.6Z"/><circle cx="12" cy="12" r="0.9"'+F+'/>',
search:'<circle cx="11" cy="11" r="6.8"/><path d="m20.6 20.6-4.7-4.7"/>',
dice:'<rect x="3.5" y="3.5" width="17" height="17" rx="4"/><circle cx="8.2" cy="8.2" r="1.5"'+F+'/><circle cx="15.8" cy="8.2" r="1.5"'+F+'/><circle cx="12" cy="12" r="1.5"'+F+'/><circle cx="8.2" cy="15.8" r="1.5"'+F+'/><circle cx="15.8" cy="15.8" r="1.5"'+F+'/>',
shuffle:'<path d="M3.5 6.5h3.2c4.6 0 5.4 11 10.1 11h3.7"/><path d="m17.4 14.4 3.1 3.1-3.1 3.1"/><path d="M3.5 17.5h3.2c1.9 0 3.1-1.8 4.3-4.1M13.4 9.9c1-1.9 2-3.4 3.4-3.4h3.7"/><path d="m17.4 3.4 3.1 3.1-3.1 3.1"/>',
sparkles:'<path d="M11 3.5l1.7 5 5 1.7-5 1.7L11 17l-1.7-5.1-5-1.7 5-1.7Z"/><path d="M18.5 15.5l.8 2.2 2.2.8-2.2.8-.8 2.2-.8-2.2-2.2-.8 2.2-.8Z"/>',
star:'<path d="m12 3.5 2.6 5.4 5.9.8-4.3 4.1 1 5.9-5.2-2.8-5.2 2.8 1-5.9L3.5 9.7l5.9-.8Z"/>',
pin:'<path d="M12 21s-6.8-5.4-6.8-10.6a6.8 6.8 0 0 1 13.6 0C18.8 15.6 12 21 12 21Z"/><circle cx="12" cy="10.2" r="2.5"/>',
user:'<circle cx="12" cy="8.2" r="3.8"/><path d="M4.8 20.2c1.4-3.4 4-5.1 7.2-5.1s5.8 1.7 7.2 5.1"/>',
users:'<circle cx="9" cy="8.6" r="3.4"/><path d="M2.8 19.8c1.2-3 3.4-4.5 6.2-4.5s5 1.5 6.2 4.5"/><path d="M15.8 5.6a3.4 3.4 0 0 1 0 6M17.6 15.5c1.7.6 3 2 3.7 4.3"/>',
wave:'<path d="M4 10v4M8 7.5v9M12 4.5v15M16 7.5v9M20 10v4" stroke-width="2.2"/>',
languages:'<path d="M4.5 5.5h9M9 3.5v2c0 4.3-2.3 8.3-5.5 10.6M6.2 9.2c1.5 2.9 4.1 5.4 7 6.8"/><path d="m13.5 20.5 3.7-9 3.8 9M15 17.2h4.5"/>',
copy:'<rect x="8.5" y="8.5" width="11" height="12" rx="2"/><path d="M15.5 8.5v-3A1.5 1.5 0 0 0 14 4H6A1.5 1.5 0 0 0 4.5 5.5v10A1.5 1.5 0 0 0 6 17h2.5"/>',
check:'<path d="m4.5 12.5 5 5L19.5 6.5"/>',
link:'<path d="M10.5 13.5a4 4 0 0 0 5.7 0l3-3a4.24 4.24 0 1 0-6-6l-1.5 1.5"/><path d="M13.5 10.5a4 4 0 0 0-5.7 0l-3 3a4.24 4.24 0 1 0 6 6l1.5-1.5"/>',
image:'<rect x="3" y="4.5" width="18" height="15" rx="2.4"/><circle cx="8.6" cy="9.6" r="1.7"/><path d="m4.5 17.5 4.8-4.8 3.4 3.4 2.5-2.5 4.3 3.9"/>',
download:'<path d="M12 3.5V15M7.5 10.5 12 15l4.5-4.5"/><path d="M4 17v2.5A1.5 1.5 0 0 0 5.5 21h13A1.5 1.5 0 0 0 20 19.5V17"/>',
arrow:'<path d="M4 12h15M14 6l6 6-6 6"/>',
x:'<path d="M6 6l12 12M18 6 6 18"/>',
info:'<circle cx="12" cy="12" r="9"/><path d="M12 11v5"/><path d="M12 7.8h.01" stroke-width="2.6"/>',
shield:'<path d="M12 3 5 5.4v5.4c0 4.6 2.9 8.2 7 10.2 4.1-2 7-5.6 7-10.2V5.4Z"/><path d="m8.8 11.8 2.3 2.3 4.2-4.6"/>',
layers:'<path d="m12 3 9 4.8-9 4.8-9-4.8Z"/><path d="m3.8 12.6 8.2 4.4 8.2-4.4M3.8 16.8l8.2 4.4 8.2-4.4"/>',
heart:'<path d="M12 20.3S4 15.2 4 9.6A4.4 4.4 0 0 1 12 6.7a4.4 4.4 0 0 1 8 2.9c0 5.6-8 10.7-8 10.7Z"/>',
heartFill:'<path d="M12 20.3S4 15.2 4 9.6A4.4 4.4 0 0 1 12 6.7a4.4 4.4 0 0 1 8 2.9c0 5.6-8 10.7-8 10.7Z"'+F+'/>',
sliders:'<path d="M5 7h9M18 7h1M5 12h3M12 12h7M5 17h11M20 17h-1"/><circle cx="16" cy="7" r="2.2"/><circle cx="10" cy="12" r="2.2"/><circle cx="18" cy="17" r="2.2"/>',
columns:'<rect x="3.5" y="4.5" width="7" height="15" rx="1.6"/><rect x="13.5" y="4.5" width="7" height="15" rx="1.6"/><path d="M6 8.5h2M16 8.5h2M6 12h2M16 12h2"/>',
ruler:'<rect x="3" y="8.5" width="18" height="7" rx="1.4"/><path d="M7 8.5v3M11 8.5v4M15 8.5v3M19 8.5v4"/>',
trash:'<path d="M4.5 6.5h15M9.5 6V4.8A.8.8 0 0 1 10.3 4h3.4a.8.8 0 0 1 .8.8V6M6.5 6.5l.9 12.2A1.6 1.6 0 0 0 9 20.2h6a1.6 1.6 0 0 0 1.6-1.5l.9-12.2M10 10.5v5.5M14 10.5v5.5"/>',
branch:'<circle cx="6" cy="5.5" r="2.4"/><circle cx="6" cy="18.5" r="2.4"/><circle cx="18" cy="7.5" r="2.4"/><path d="M6 7.9v8.2M18 9.9c0 4.4-5.4 3.9-8.6 5.4"/>',
type:'<path d="M5 6.5V4.8A.8.8 0 0 1 5.8 4h12.4a.8.8 0 0 1 .8.8v1.7M12 4v16M8.8 20h6.4"/>',
route:'<circle cx="6" cy="19" r="2.6"/><circle cx="18" cy="5" r="2.6"/><path d="M8.6 19H15a3.5 3.5 0 0 0 0-7H9a3.5 3.5 0 0 1 0-7h.4" stroke-dasharray="3.4 3"/>',
arrowLeft:'<path d="M20 12H5M10 6l-6 6 6 6"/>',
printer:'<path d="M7 8V4.5A1.5 1.5 0 0 1 8.5 3h7A1.5 1.5 0 0 1 17 4.5V8"/><rect x="3.5" y="8" width="17" height="8" rx="1.8"/><path d="M7 13.5h10V20a1 1 0 0 1-1 1H8a1 1 0 0 1-1-1Z"/><path d="M9.5 17.5h5"/>',
share:'<circle cx="6" cy="12" r="2.8"/><circle cx="17.5" cy="5.5" r="2.8"/><circle cx="17.5" cy="18.5" r="2.8"/><path d="m8.5 10.7 6.4-3.9M8.5 13.3l6.4 3.9"/>',
palette:'<path d="M12 3.5a8.5 8.5 0 1 0 0 17c1.2 0 1.9-.8 1.9-1.8 0-.9-.7-1.4-.7-2.3 0-1 .8-1.7 1.9-1.7H17a4.5 4.5 0 0 0 4.5-4.5C21.5 6.2 17.2 3.5 12 3.5Z"/><circle cx="7.8" cy="10.2" r="1.15"'+F+'/><circle cx="12" cy="7.4" r="1.15"'+F+'/><circle cx="16.2" cy="10.2" r="1.15"'+F+'/>'
};
function icon(name,size){return '<svg class="ic" width="'+(size||20)+'" height="'+(size||20)+'" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">'+(ICONS[name]||ICONS.info)+'</svg>';}
function hydrate(scope){(scope||document).querySelectorAll('[data-icon]').forEach(function(el){el.innerHTML=icon(el.getAttribute('data-icon'),Number(el.getAttribute('data-icon-size'))||20);});}
return{ICONS:ICONS,icon:icon,hydrate:hydrate};
});
