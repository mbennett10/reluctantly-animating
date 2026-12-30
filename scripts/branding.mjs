import { chromium } from 'playwright-core';
import { readFile } from 'node:fs/promises';
import sharp from 'sharp';

const browser = await chromium.launch({ channel: 'chrome' });
try {
  const page = await browser.newPage({viewport:{width:1200,height:630}});
  const data = async (path, type) => 'data:' + type + ';base64,' + (await readFile(path)).toString('base64');
  const moon = await data('public/signature-moon.svg','image/svg+xml');
  const candle = await data('src/art/figure-in-candlelight.webp','image/webp');
  const font = async (family, style='wght') => data(
    `node_modules/@fontsource-variable/${family}/files/${family}-latin-${style}-normal.woff2`, 'font/woff2');
  await page.setContent(`<!doctype html><meta charset="utf-8"><style>
    @font-face{font-family:Display;src:url(${await font('bricolage-grotesque','standard')});font-weight:200 800}
    @font-face{font-family:Hand;src:url(${await font('caveat')});font-weight:400 700}
    @font-face{font-family:Sans;src:url(${await font('dm-sans')});font-weight:100 900}
    body{height:100vh;margin:0;background:radial-gradient(ellipse at 65% 65%,#102340,#080e1d 70%);color:#fff4df}
    .art{position:absolute;right:0;bottom:-14px;width:585px;mask-image:linear-gradient(90deg,transparent,#000 38%)}
    main{position:relative;padding:96px 0 0 80px}
    header{display:flex;align-items:center;gap:14px;font:600 52px Hand;letter-spacing:-1px}
    h1{font:700 109px/.96 Display;letter-spacing:-2px;margin:42px 0 60px}
    span{display:inline-block;transform:rotate(-4deg);font:600 139px/.84 Hand;color:#ffce8e;letter-spacing:-3px}
    footer{font:650 20px Sans;letter-spacing:4px;color:#ffce8e}
    i{position:absolute;color:#ffce8e;font-style:normal}
  </style><img class="art" src="${candle}">
  ${Array.from({length:110},(_,i)=>{
    const x=(i*433+23)%1200, y=(i*i*139+30)%630;
    if((x>53&&x<641&&y>70&&y<555)||(x>940&&y>150&&y<402))return '';
    return `<i style="top:${y}px;left:${x}px;opacity:${.25+i%6*.12};font-size:${i%9?9:21}px">${i%9?'•':'✦'}</i>`;
  }).join('')}
  <main><header><img width="62" src="${moon}">Katie Bennett</header>
  <h1>Reluctantly<br><span>Animating</span></h1>
  <footer>2D ANIMATION ✦ ILLUSTRATION</footer></main>`);
  await page.evaluate(()=>document.fonts.ready);
  await page.screenshot({path:'public/reluctantly-animating.jpg',quality:94});
  await sharp('public/signature-moon.svg',{density:300}).resize(142,142)
    .extend({top:19,bottom:19,left:19,right:19,background:'#080e1d'})
    .flatten({background:'#080e1d'}).png().toFile('public/apple-touch-icon.png');
} finally { await browser.close(); }
