// A deliberately small model of one Python statement for the first lesson.
// It never evaluates learner code or sends it to a process or network service.
const targetOutput = "Hallo Welt\n";
const maxSourceLength = 120;
export const recordablePythonSource = source => typeof source === "string" && source.length <= maxSourceLength &&
  !/[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f-\u009f\p{Cs}\u202a-\u202e\u2066-\u2069]/u.test(source);
const languages = ["de", "en", "ar", "ru"];
const words = {
  title: ["Python ausprobieren", "Try Python", "جرّب بايثون", "Попробуй Python"],
  task: ["Schreibe eine Zeile, die Hallo Welt ausgibt.", "Write one line that prints Hallo Welt.", "اكتب سطرًا يطبع Hallo Welt.", "Напиши одну строку, которая выводит Hallo Welt."],
  scope: ["Diese lokale Übung versteht einen einzigen Aufruf print(\"Text\") oder print('Text'). Sie führt kein vollständiges Python aus.", "This local exercise understands one call to print(\"Text\") or print('Text'). It does not run full Python.", "يفهم هذا التمرين المحلي استدعاءً واحدًا فقط: print(\"Text\") أو print('Text'). وهو لا يشغّل لغة بايثون كاملة.", "Это локальное упражнение понимает один вызов print(\"Text\") или print('Text'). Полный Python здесь не запускается."],
  editor: ["Deine Python-Zeile", "Your Python line", "سطر بايثون", "Твоя строка Python"],
  run: ["Ausführen", "Run", "تشغيل", "Выполнить"],
  output: ["Modellierte Ausgabe", "Modeled output", "الناتج المحاكى", "Смоделированный вывод"],
  EMPTY: ["Schreibe zuerst eine Zeile mit print(...).", "First write a line with print(...).", "اكتب أولًا سطرًا يحتوي على print(...).", "Сначала напиши строку с print(...)."],
  TOO_LONG: ["Diese Übung nimmt höchstens 120 Zeichen an.", "This exercise accepts at most 120 characters.", "يقبل هذا التمرين 120 محرفًا كحد أقصى.", "Это упражнение принимает не более 120 символов."],
  MULTILINE: ["Hier passt genau eine Codezeile hinein. Entferne den Zeilenumbruch.", "This exercise accepts one line. Remove the line break.", "يقبل هذا التمرين سطرًا واحدًا. احذف فاصل السطر.", "Здесь допустима одна строка. Убери перенос строки."],
  COMMAND: ["In dieser Übung beginnt die Zeile mit print.", "In this exercise the line starts with print.", "يبدأ السطر في هذا التمرين بالكلمة print.", "В этом упражнении строка начинается с print."],
  OPEN_PAREN: ["Nach print fehlt die öffnende Klammer (.", "Add the opening parenthesis ( after print.", "أضف القوس المفتوح ( بعد print.", "После print нужна открывающая скобка (."],
  QUOTE: ["Setze den Text in einfache oder doppelte Anführungszeichen.", "Put the text inside single or double quotes.", "ضع النص بين علامتي اقتباس مفردتين أو مزدوجتين.", "Заключи текст в одинарные или двойные кавычки."],
  UNCLOSED_STRING: ["Schließe den Text mit demselben Anführungszeichen.", "Close the text with the same quote mark.", "أغلق النص بعلامة الاقتباس نفسها.", "Закрой текст такой же кавычкой."],
  ESCAPE_UNSUPPORTED: ["Schrägstrich-Escapes werden in dieser ersten Übung noch nicht ausgewertet.", "Backslash escapes are not modeled in this first exercise.", "لا يحاكي هذا التمرين الأول تسلسلات الشرطة المائلة العكسية.", "В этом первом упражнении управляющие последовательности с обратной косой чертой не моделируются."],
  CLOSE_PAREN: ["Nach dem Text fehlt die schließende Klammer ).", "Add the closing parenthesis ) after the text.", "أضف القوس المغلق ) بعد النص.", "После текста нужна закрывающая скобка )."],
  ONE_STRING: ["Diese erste Übung nimmt genau einen Text in print(...).", "This first exercise accepts exactly one string in print(...).", "يقبل هذا التمرين الأول نصًا واحدًا فقط داخل print(...).", "В этом первом упражнении print(...) принимает ровно одну строку."],
  EXTRA_CODE: ["Nach der schließenden Klammer darf hier kein weiterer Code stehen.", "There can be no more code after the closing parenthesis here.", "لا تضع أي كود آخر بعد القوس المغلق هنا.", "После закрывающей скобки здесь не должно быть другого кода."],
  WRONG_OUTPUT: ["Die Zeile läuft im Modell. Für diese Aufgabe muss die Ausgabe genau Hallo Welt sein.", "The line ran in the model. For this task the output must be exactly Hallo Welt.", "اشتغل السطر في النموذج. يجب أن يكون الناتج في هذه المهمة Hallo Welt تمامًا.", "Строка выполнена в модели. Для этого задания вывод должен быть ровно Hallo Welt."],
  PASSED: ["Genau: Die Ausgabe ist Hallo Welt.", "Exactly: the output is Hallo Welt.", "صحيح: الناتج هو Hallo Welt.", "Верно: вывод — Hallo Welt."],
  EDITED: ["Führe deine geänderte Zeile erneut aus.", "Run your edited line again.", "شغّل السطر بعد تعديله مرة أخرى.", "Запусти изменённую строку снова."]
};

export function pythonDeskCopy(lang = "de") {
  const index = Math.max(0, languages.indexOf(lang));
  return Object.freeze(Object.fromEntries(Object.entries(words).map(([key, value]) => [key, value[index]])));
}

export function evaluatePythonExercise(source) {
  if (typeof source !== "string") return Object.freeze({passed:false, code:"COMMAND", output:""});
  if (source.length > maxSourceLength) return Object.freeze({passed:false, code:"TOO_LONG", output:""});
  if (!source.trim()) return Object.freeze({passed:false, code:"EMPTY", output:""});
  if (/[\r\n\u2028\u2029]/u.test(source)) return Object.freeze({passed:false, code:"MULTILINE", output:""});
  let position = 0;
  const space = () => { while (source[position] === " " || source[position] === "\t") position++; };
  space();
  if (!source.startsWith("print", position) || /[\p{L}\p{N}_]/u.test(source[position+5] ?? ""))
    return Object.freeze({passed:false, code:"COMMAND", output:""});
  position += 5;
  space();
  if (source[position++] !== "(") return Object.freeze({passed:false, code:"OPEN_PAREN", output:""});
  space();
  const quote = source[position++];
  if (quote !== "'" && quote !== '"') return Object.freeze({passed:false, code:"QUOTE", output:""});
  const start = position;
  while (position < source.length && source[position] !== quote) {
    if (source[position] === "\\") return Object.freeze({passed:false, code:"ESCAPE_UNSUPPORTED", output:""});
    position++;
  }
  if (position === source.length) return Object.freeze({passed:false, code:"UNCLOSED_STRING", output:""});
  const text = source.slice(start, position++);
  space();
  if (source[position] === ",") return Object.freeze({passed:false, code:"ONE_STRING", output:""});
  if (source[position++] !== ")") return Object.freeze({passed:false, code:"CLOSE_PAREN", output:""});
  space();
  if (position !== source.length) return Object.freeze({passed:false, code:"EXTRA_CODE", output:""});
  const output = text + "\n";
  return Object.freeze({passed:output === targetOutput, code:output === targetOutput ? "PASSED" : "WRONG_OUTPUT", output});
}

export function mountPythonDesk(host,{lang="de",initialSource='print("Start")',initialPassed=false,onStatus=()=>{}}={}) {
  if (!host?.ownerDocument || typeof onStatus !== "function" || typeof initialSource !== "string" || initialSource.length > maxSourceLength || typeof initialPassed !== "boolean")
    throw new TypeError("Python desk needs a host, source and status callback.");
  const copy = pythonDeskCopy(lang), doc = host.ownerDocument;
  let disposed = false;
  const make = (tag, className, value="") => {
    const node=doc.createElement(tag);node.className=className;node.textContent=value;return node;
  };
  const section=make("section","python-desk");
  const title=make("h2","python-desk-title",copy.title);
  const task=make("p","python-desk-task",copy.task);
  const scope=make("p","python-desk-scope",copy.scope);
  const label=make("label","python-desk-label",copy.editor);
  const editor=make("textarea","python-desk-editor");
  editor.dir="ltr";editor.rows=2;editor.maxLength=maxSourceLength;
  editor.spellcheck=false;editor.autocapitalize="off";editor.autocomplete="off";
  editor.placeholder='print("...")';editor.value=initialSource;
  label.append(editor);
  const run=make("button","button violet python-desk-run",copy.run);run.type="button";
  const feedback=make("p","python-desk-feedback");feedback.setAttribute("role","status");
  const outputTitle=make("h3","python-desk-output-title",copy.output);
  const output=make("pre","python-desk-output");output.dir="ltr";output.setAttribute("aria-live","polite");
  output.hidden=true;outputTitle.hidden=true;
  const boundedSource=()=>recordablePythonSource(editor.value)?editor.value:"";
  const onEdit=()=>{
    if(disposed)return;
    const code=editor.value.length>maxSourceLength?"TOO_LONG":"EDITED";
    feedback.textContent=copy[code];output.hidden=true;outputTitle.hidden=true;output.textContent="";
    onStatus({passed:false,output:"",message:copy[code],source:boundedSource(),code});
  };
  const onRun=()=>{
    if(disposed)return;
    const result=evaluatePythonExercise(editor.value);
    const message=copy[result.code];
    feedback.textContent=message;
    output.textContent=result.output;
    output.hidden=!result.output;outputTitle.hidden=!result.output;
    onStatus({...result,message,source:boundedSource()});
  };
  editor.addEventListener("input",onEdit);
  run.addEventListener("click",onRun);
  section.append(title,task,scope,label,run,feedback,outputTitle,output);
  if(initialPassed){
    const restored=evaluatePythonExercise(initialSource);
    if(restored.passed){
      feedback.textContent=copy.PASSED;output.textContent=restored.output;
      output.hidden=false;outputTitle.hidden=false;
    }
  }
  host.append(section);
  return Object.freeze({dispose(){
    if(disposed)return;disposed=true;
    editor.removeEventListener("input",onEdit);run.removeEventListener("click",onRun);
  }});
}
