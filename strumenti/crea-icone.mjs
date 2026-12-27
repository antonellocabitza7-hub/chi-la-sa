import puppeteer from 'puppeteer-core';import {pedina} from '../docs/js/disegni.js';
const b=await puppeteer.launch({executablePath:'C:/Program Files/Google/Chrome/Application/chrome.exe'}),p=await b.newPage();
for(const[n,s]of[['icona-192',192],['icona-512',512],['icona-apple',180]]){await p.setViewport({width:s,height:s});await p.setContent(`<body style="margin:0"><svg viewBox="0 0 200 200" width="${s}" height="${s}" style="display:block"><rect width="200" height="200" fill="#1660d6"/><circle cx="150" cy="50" r="80" fill="#2a74ea"/><rect x="20" y="140" width="160" height="28" rx="10" fill="#fff"/>${pedina(0,72,154,.82)}${pedina(1,130,154,.82)}</svg>`);await p.screenshot({path:`docs/icone/${n}.png`})}
await b.close();
