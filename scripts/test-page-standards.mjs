import {existsSync,readFileSync} from 'node:fs';
import assert from 'node:assert/strict';
import {comparePage} from './compare-page.mjs';
import {checkThirdPane} from './check-third-pane.mjs';
import {createRequire} from 'node:module';
const {chromium}=createRequire(process.cwd()+'/package.json')('playwright');
const macChrome='/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const executablePath=process.env.CHROME_PATH || (existsSync(macChrome)?macChrome:undefined);
const browser=await chromium.launch({executablePath});
const url=new URL('../assets/third-pane/index.html',import.meta.url).href;
const baseline=JSON.parse(readFileSync(new URL('../assets/third-pane/baseline.json',import.meta.url),'utf8'));
try {
  for (const width of [1360,390,340]) {
    const context=await browser.newContext({viewport:{width,height:860},colorScheme:width===390?'dark':'light'});
    async function open(){
      const page=await context.newPage();
      await page.goto(url);
      const pane=page.locator('.gt-pane:not([hidden])');
      const header=pane.locator('[data-gt-header]');
      await header.evaluate(checkThirdPane,'date');
      await pane.getByRole('button',{name:'筛选',exact:true}).click();
      await pane.locator('dialog[open]').waitFor();
      await header.evaluate(checkThirdPane,'date');
      return {page,pane,header};
    }
    const roles=baseline.cases[width];
    const test=await open();
    await comparePage(null,test.pane,roles);
    const limits=JSON.parse(readFileSync(new URL('../assets/third-pane/limits.json',import.meta.url),'utf8'));
    assert.equal(new Set(limits.map(x=>x.property)).size,6);
    for(const {role,property,wrong} of limits){
      const selector=roles.find(r=>r.name===role).from;
      const css=property.replace(/[A-Z]/g,c=>'-'+c.toLowerCase())+':'+wrong;
      const patch=await test.page.addStyleTag({content:selector+'{'+css+'!important}'});
      await assert.rejects(test.header.evaluate(checkThirdPane,'date'),new RegExp(property));
      await assert.rejects(comparePage(null,test.pane,roles),new RegExp(property));
      await patch.evaluate(el=>el.remove());
    }
    await test.pane.getByRole('button',{name:'自定义',exact:true}).click();
    await test.header.evaluate(checkThirdPane,'date');
    await context.close();
    console.log(width,'px · 默认、筛选、自定义通过，6 种偏差均检出');
  }
} finally { await browser.close(); }
