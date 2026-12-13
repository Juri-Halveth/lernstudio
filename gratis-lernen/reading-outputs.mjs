import { restoreQuizText, reviewScenario } from "./quiz-literals.mjs";
// Explanations can be translated. The exact output of the unchanged program cannot.
// Use source text, not translated strings, to identify reviewed literal choices.
const outputs = new Map([
  ["py-0-2",["Jarvis","name"]], ["py-0-4",["Hallo Jarvis","HalloJarvis"]],
  ["py-1-1",["3.5",'"3.5"',"&lt;class 'int'&gt;","int"]],
  ["py-1-3",["Hallo Jarvis!","Hallo {name}!","Ich bin 25","Ich bin {alter}","name ist alter Jahre alt","Jarvis ist 25 Jahre alt","{name} ist {alter} Jahre alt"]],
  ["py-1-4",["Das kostet 6 Euro","Das kostet {gesamt} Euro","Das kostet preis * anzahl Euro"]],
  ["py-1-quiz",["<class 'str'>","<class 'int'>","Hallo","<class 'text'>"]],
  ["py-2-1",["True","False"]], ["py-2-2",["Es ist warm"]],
  ["py-2-3",["Bestanden","Durchgefallen"]], ["py-2-4",["Jugendlicher","Kind"]],
  ["py-2-quiz",["jung","erwachsen"]], ["py-4-quiz",["rot","grün","blau"]],
  ["py-5-2",["Hallo, name!","Hallo, Jarvis!"]], ["py-5-4",["Hallo, Anna!"]],
  ["py-7-3",["notiz.txt","Hallo Datei"]], ["py-8-2",["Bella ist 5 Jahre alt","Rex ist 3 Jahre alt"]],
  ["py-8-4",["&lt;__main__.Hund object at 0x7f...&gt;","Hund Rex (3)","Hund {self.name} ({self.alter})"]],
  ["py-master-1",["Kueche","Eine dunkle Halle.","norden"]],
  ["js-0-3",["Hallo Jarvis","Hallo name","Hallo + Jarvis"]],
  ["js-1-1",["number","string","true","boolean"]], ["js-1-quiz",["number","string","boolean"]],
  ["js-1-3",["Ich wohne in ${ort}.","Ich wohne in ort.","Ich wohne in Berlin."]],
  ["js-2-1",["true","false"]], ["js-2-2",["Du darfst rein","Zu jung"]],
  ["js-2-3",["Sehr gut","Bestanden","Durchgefallen"]], ["js-2-quiz",["groß","mittel","klein"]],
  ["js-4-2",["Hallo name","Hallo Anna","Hallo","Anna Klein","Klein Anna","vorname nachname"]],
  ["js-4-quiz",["undefined","Hallo"]], ["js-5-quiz",["rot","grün","blau"]],
  ["js-5-4",["Jarvis zahlt 10 Euro.","${kunde.name} zahlt ${kunde.summe} Euro.","kunde.name zahlt kunde.summe Euro."]],
  ["js-7-1",["t","geklickt"]], ["js-7-3",["click auf knopf1","event.type auf event.target","click auf click"]]
]);

const question = {
  de:"Was gibt dieser Code aus? Achte auf das Leerzeichen.",
  en:"What does this code print? Look closely at the space.",
  ar:"ماذا يطبع هذا البرنامج؟ انتبه إلى المسافة.",
  ru:"Что выведет этот код? Обрати внимание на пробел."
};
const reason = {
  de:"Das Plus verbindet die beiden Texte direkt. Hinter Hallo steht im Programm kein Leerzeichen.",
  en:"The plus joins both strings directly. There is no space after Hallo in the program.",
  ar:"تصل علامة الجمع النصين مباشرة. لا توجد مسافة بعد Hallo في البرنامج.",
  ru:"Плюс соединяет строки вплотную. В программе после Hallo нет пробела."
};

export function literalOutputs(id,blocks,words,lang){
  blocks=reviewScenario(id,restoreQuizText(id,blocks,lang),lang);
  const values=outputs.get(id);
  if(!values)return blocks;
  return blocks.map(block=>{
    if(!block.choices)return block;
    const choices=block.choices.map(parts=>{
      const original=parts.length===1 && words[parts[0]]?.[0];
      return values.includes(original)?[{code:original.replaceAll("&lt;","<").replaceAll("&gt;",">")}]:parts;
    });
    if(id==="py-0-4" && choices[block.correct]?.[0].code==="HalloJarvis"){
      return {...block,choices,question:[{code:'name = "Jarvis"'},"\n",{code:'print("Hallo" + name)'},"\n",{literal:question[lang]}],
        explanation:[{code:"HalloJarvis"},{literal:reason[lang]}]};
    }
    return {...block,choices};
  });
}
