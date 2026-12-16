import { chromium } from 'file:///C:/Users/PC/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright/index.mjs';
import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
const root=path.dirname(fileURLToPath(import.meta.url));
const manifest=JSON.parse(await fs.readFile(path.join(root,'manifest.json'),'utf8'));
await fs.mkdir(path.join(root,'screens'),{recursive:true});
await fs.mkdir(path.join(root,'validation'),{recursive:true});
const browser=await chromium.launch({executablePath:'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',headless:true});
const page=await browser.newPage({viewport:{width:393,height:852},deviceScaleFactor:2});
const checks=[];
for(const screen of manifest){
 await page.goto(pathToFileURL(path.join(root,screen.id+'.html')).href);
 await page.evaluate(()=>document.fonts.ready);
 await page.screenshot({path:path.join(root,'screens',screen.id+'.png'),fullPage:true});
 for(const width of [320,393,768,1440]){
  await page.setViewportSize({width,height:852});
  const issues=await page.evaluate(()=>{
   const all=[...document.querySelectorAll('main *')];
   const hidden=el=>el.closest('.sheet-context')||el.closest('.scrim');
   return {width:innerWidth,height:document.documentElement.scrollHeight,overflow:document.documentElement.scrollWidth>innerWidth,
    clipped:all.filter(el=>!hidden(el)&&el.clientWidth>0&&el.scrollWidth>el.clientWidth+2&&!['svg','path'].includes(el.tagName.toLowerCase())).map(el=>({tag:el.tagName,text:el.textContent.slice(0,65),w:el.clientWidth,sw:el.scrollWidth})),
    brokenImages:[...document.images].filter(im=>!im.complete||!im.naturalWidth).map(im=>im.src),
    unlabeled:[...document.querySelectorAll('button,input,select')].filter(el=>!el.textContent.trim()&&!el.getAttribute('aria-label')&&!document.querySelector(`label[for="${el.id}"]`)).map(el=>el.outerHTML.slice(0,150))};
  });
  checks.push({screen:screen.id,...issues});
  if(['home','search','reminder','tags'].includes(screen.id)&&width!==393) await page.screenshot({path:path.join(root,'validation',`${screen.id}-${width}.png`),fullPage:true});
 }
 await page.setViewportSize({width:393,height:852});
}
await fs.writeFile(path.join(root,'validation','layout.json'),JSON.stringify(checks,null,2));
await browser.close();
console.log(JSON.stringify({screens:manifest.length,widths:[320,393,768,1440],issues:checks.filter(c=>c.overflow||c.clipped.length||c.brokenImages.length||c.unlabeled.length)},null,2));
