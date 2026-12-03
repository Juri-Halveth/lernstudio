import {checkpointTrail,setCheckpoint} from "./lesson-checkpoints.mjs";
import {word} from "./campus-tools.mjs";

const copy={
  parents:{
    start:["Schreibtisch öffnen","Open the desktop","افتح سطح المكتب","Открыть рабочий стол"],
    task:["Öffne den Ordner mit deinen Fotos.","Open the folder containing your photos.","افتح المجلد الذي يحتوي على صورك.","Открой папку с фотографиями."],
    labels:[["Fotos","Photos","الصور","Фото"],["Briefe","Letters","الرسائل","Письма"]],
    files:[["Sommer.jpg","Summer.jpg","الصيف.jpg","Лето.jpg"],["Brief.txt","Letter.txt","رسالة.txt","Письмо.txt"]],
    question:["Welcher Ordner enthält die Bilddatei?","Which folder contains the image file?","أي مجلد يحتوي على ملف الصورة؟","В какой папке лежит изображение?"],
    answer:0
  },
  recipes:{
    start:["Terminal öffnen","Open terminal","افتح الطرفية","Открыть терминал"],
    task:["Gib pwd ein, um den Pfad deines Übungsordners zu sehen.","Enter pwd to see the path of your practice folder.","أدخل pwd لرؤية مسار مجلد التمرين.","Введи pwd, чтобы увидеть путь к учебной папке."],
    question:["Wo würde eine neue Datei jetzt landen?","Where would a new file go now?","أين سيوضع ملف جديد الآن؟","В какую папку сейчас попал бы новый файл?"],
    answer:1
  },
  "wallet-lab":{
    start:["Modellkonto öffnen","Open the model account","افتح الحساب التجريبي","Открыть модельный счёт"],
    task:["Verschiebe eine Marke von A nach B.","Move one token from A to B.","انقل قطعة واحدة من A إلى B.","Перенеси одну фишку из A в B."],
    question:["Wie viele Marken liegen danach auf B?","How many tokens does B hold now?","كم قطعة أصبحت في B؟","Сколько фишек теперь у B?"],
    answer:1
  }
};
export function mountWorkshopEntry(host,entry,{el,button,lang,local}) {
  const d=copy[entry.id], w=rows=>word(rows,lang);
  const title=local(entry.title);
  const source=w(["Originalwerkstatt öffnen","Open original workshop","افتح الورشة الأصلية","Открыть исходную мастерскую"]);
  const retry=w(["Schau noch einmal auf das Ergebnis.","Take another look at the result.","راجع النتيجة مرة أخرى.","Ещё раз посмотри на результат."]);
  const heading=el("h1",{tabindex:"-1"},title);
  const trail=checkpointTrail(el,lang,0);
  const stage=el("div",{class:"workshop-checkpoint","data-checkpoint-surface":""});
  const shell=el("section",{class:"lab-checkpoints"},trail,heading,stage);
  host.append(shell);
  const action=(label,fn)=>button(label,fn,"button violet");
  const sourceButton=()=>button(source+" · "+entry.language.toUpperCase(),openSource,"text-link workshop-source");
  const output=el("output",{class:"workshop-readout",dir:"auto","aria-live":"polite"});
  const secondTasks={
    parents:["Finde den Brief und öffne seinen Ordner.","Find the letter and open its folder.","اعثر على الرسالة وافتح مجلدها.","Найди письмо и открой его папку."],
    recipes:["Das Terminal steht jetzt in einem anderen Ordner. Finde seinen Pfad.","Your terminal is in a different folder now. Find its path.","الطرفية الآن في مجلد آخر. اكتشف مساره.","Терминал теперь в другой папке. Узнай её путь."],
    "wallet-lab":["Auf B liegt eine Marke. Gib sie an A zurück.","B holds one token. Return it to A.","توجد قطعة واحدة في B. أعدها إلى A.","В B осталась одна фишка. Верни её в A."]
  };
  let choices=[],receipt,second=false;
  const secondAnswer={parents:1,recipes:0,"wallet-lab":0};
  const answerIndex=()=>second ? secondAnswer[entry.id] : d.answer;
  const task=()=>w(second ? secondTasks[entry.id] : d.task);
  const question=()=>second && entry.id==="parents"
    ? w(["Wo findest du Brief.txt wieder?","Where will you find Letter.txt again?","أين ستجد ملف رسالة.txt مرة أخرى؟","Где ты снова найдёшь Письмо.txt?"]) : w(d.question);
  function openSource(){
    host.replaceChildren(heading,el("iframe",{src:entry.url,title,class:"workshop-window",referrerpolicy:"no-referrer"}));
    heading.focus({preventScroll:true});
  }
  function visit(index,...children){
    stage.replaceChildren(...children);
    setCheckpoint(shell,index);
    heading.focus({preventScroll:true});
  }
  function inspect(){
    output.textContent="";
    const choicesBox=el("div",{class:"workshop-actions"});
    const report=(description)=>{
      receipt=description;
      output.textContent=description;
      if(!stage.querySelector(".workshop-predict")){
        const next=action(w(["Ergebnis prüfen","Check the result","افحص النتيجة","Проверить результат"]),resolve);
        next.classList.add("workshop-predict");stage.append(next);
      }
    };
    if(entry.id==="recipes"){
      const path=second?"/campus/projekt":"/campus";
      choices=second?[path,"/campus"]:["/",path];
      const field=el("input",{type:"text","aria-label":w(["Befehl","Command","الأمر","Команда"]),dir:"ltr",autocomplete:"off",spellcheck:"false"});
      const run=el("button",{type:"submit",class:"button violet"},w(["Ausführen","Run","تنفيذ","Выполнить"]));
      const form=el("form",{class:"workshop-command"},el("label",{},"$ ",field),run);
      form.addEventListener("submit",event=>{
        event.preventDefault();
        if(field.value.trim()==="pwd")report(path);
        else {stage.querySelector(".workshop-predict")?.remove();output.textContent=w(d.task);field.focus();}
      });
      choicesBox.append(form);
    }else if(entry.id==="parents"){
      choices=d.labels.map(w);
      // Both folders in this simulated desktop can be explored.
      choices.forEach((name,i)=>choicesBox.append(action("▰ "+name,()=>{
        const path=name+" / "+w(d.files[i]);
        if(i===answerIndex()) report(path);
        else {stage.querySelector(".workshop-predict")?.remove();output.textContent=path;}
      })));
    }else{
      choices=["0","1","2"];
      output.textContent=second?"A  ●     B  ●":"A  ● ●     B  —";
      const move=action(second?"B → A":"A → B",()=>{move.disabled=true;report(second?"A  ● ●     B  —":"A  ●     B  ●");});
      choicesBox.append(move);
    }
    visit(1,el("p",{},task()),choicesBox,output);
  }
  function resolve(){
    const answers=el("div",{class:"workshop-actions"}),status=el("p",{role:"status"});
    choices.forEach((choice,i)=>answers.append(action(choice,()=>{
      if(i!==answerIndex()){status.textContent=retry;return;}
      const practise=action(w(["Anderen Fall ausprobieren","Try another case","جرّب حالة أخرى","Попробовать другой случай"]),()=>{
        second=!second;inspect();
      });
      visit(3,el("p",{class:"workshop-answer"},question()),el("strong",{},choice),practise,sourceButton());
    })));
    visit(2,el("samp",{class:"workshop-readout",dir:"auto"},receipt),el("p",{},question()),answers,status);
  }
  stage.append(action(w(d.start),inspect),sourceButton());
  setCheckpoint(shell,0);
}
