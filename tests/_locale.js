import fs from 'node:fs';
import vm from 'node:vm';
const context = { window: {} };
vm.runInNewContext(
  fs.readFileSync(new URL('../i18n/tr-phrases.js', import.meta.url), 'utf8'),
  context
);
const dictionary = context.window.VeridostuTranslations;
export function tr(value) {
  if (dictionary[value]) return dictionary[value];
  return value.replace(
    /[\u3400-\u9fff]+(?:[，。！？、：；（）《》【】“”‘’· \t]*[\u3400-\u9fff]+)*/g,
    (phrase) => dictionary[phrase] || phrase
  );
}
