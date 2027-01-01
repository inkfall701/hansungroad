// Restore the saved appearance before styles and page content are painted.
;(function(){
 'use strict'
 let mode='light'
 try{if(localStorage.getItem('hsu:theme:choice')==='dark')mode='dark'}catch{}
 document.documentElement.dataset.hxTheme=mode
 document.documentElement.style.colorScheme=mode
 const meta=document.querySelector('meta[name="theme-color"]')
 if(meta)meta.content=mode==='dark'?'#111214':'#ffffff'
})()
