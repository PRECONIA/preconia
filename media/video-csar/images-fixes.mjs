import puppeteer from "puppeteer-core";
const [, , html, out, ...temps] = process.argv;
const browser = await puppeteer.launch({ executablePath: "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome", headless: true, args: ["--hide-scrollbars", "--force-color-profile=srgb"] });
const page = await browser.newPage();
await page.setViewport({ width: 1920, height: 1080, deviceScaleFactor: 1 });
await page.goto("file://" + html + "?capture", { waitUntil: "load" });
await page.evaluate(() => document.fonts.ready);
for (const t of temps) {
  await page.evaluate((x) => window.render(x), parseFloat(t));
  await page.screenshot({ path: `${out}/t${t}.jpg`, type: "jpeg", quality: 85 });
}
await browser.close();
console.log("ok", temps.length);
