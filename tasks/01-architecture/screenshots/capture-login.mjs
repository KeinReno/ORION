import { chromium } from '@playwright/test';
const browser = await chromium.launch({ headless: true });
const page = await browser.newPage({ viewport: { width: 1280, height: 800 } });
const errors=[]; const failed=[];
page.on('console',m=>{if(m.type()==='error')errors.push(m.text())}); page.on('pageerror',e=>errors.push(e.message)); page.on('requestfailed',r=>failed.push({url:r.url(),error:r.failure()?.errorText}));
await page.goto('http://127.0.0.1:3011/login',{waitUntil:'domcontentloaded',timeout:60000});
await page.getByText('Не удалось загрузить профили. Попробуйте ещё раз.').waitFor({state:'visible',timeout:60000});
await page.screenshot({path:'tasks/01-architecture/screenshots/01-login-web.png',fullPage:true});
console.log(JSON.stringify({url:page.url(),title:await page.title(),heading:await page.locator('h1').allTextContents(),body:(await page.locator('body').innerText()).slice(0,1200),errors,failed}));
await browser.close(); process.exit(0);

