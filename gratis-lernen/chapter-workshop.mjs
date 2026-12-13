// A chapter opens on a concrete change the learner can make. These small
// models never evaluate lesson strings, write progress or replace a source quiz.
import { graphStudies } from "./chapter-graphs.mjs";
import { finding } from "./chapter-findings.mjs";
const probes=new Map();
const index={de:0,en:1,ar:2,ru:3};
function add(id,lines,range,draw){
  if(probes.has(id)||lines.length!==4)throw new Error("Ambiguous opening "+id);
  probes.set(id,{lines,range,draw});
}
export function openingPrompt(id,lang){
  return probes.get(id)?.lines[index[lang]];
}
export function openingScene(el,id,lang){
  const item=probes.get(id);
  if(!item)return;
  const [min,max,start,step=1]=item.range;
  const prompt=openingPrompt(id,lang);
  const scene=el("div",{class:"chapter-scene",dir:"ltr"});
  const result=el("output",{class:"chapter-readout",dir:"ltr"});
  const root=el("div",{class:"chapter-study","data-study":id},scene,result);
  const local=(...labels)=>labels[index[lang]];
  function piece(text,cls="",styles={}){
    const node=el("span",{class:cls},text);
    Object.assign(node.style,styles);
    return node;
  }
  function cells(items,active,columns=items.length){
    const grid=piece(null,"chapter-cells");
    grid.style.gridTemplateColumns="repeat("+columns+", minmax(0,1fr))";
    items.forEach((v,i)=>grid.append(piece(String(v),active(i)?"is-hot":"")));
    return grid;
  }
  const lines=(...rows)=>el("code",{},rows.join("\n"));
  const row=(...children)=>el("div",{class:"chapter-row"},children);
  const strip=(value,max=100,colour="#74ebcd")=>{
    const bar=piece(null,"chapter-strip");
    bar.append(piece(null,"",{width:100*Math.min(1,Math.max(0,value/max))+"%",background:colour}));
    return bar;
  };
  const ctx={el,piece,cells,lines,row,strip,local,doc:root.ownerDocument};
  function show(n){
    const [picture,readout]=item.draw(n,ctx);
    scene.replaceChildren(picture);
    result.textContent=String(readout);
    const insight=finding(id,lang,n,start);
    if(insight)result.append(el("span",{class:"chapter-finding",dir:"auto"},insight));
    root.dataset.value=String(n);
  }
  if(min===0&&max===1&&step===1){
    const flip=el("button",{type:"button",class:"chapter-flip","aria-label":prompt,"aria-pressed":String(!!start)});
    flip.append(scene);
    root.prepend(flip);
    flip.addEventListener("click",()=>{
      const next=flip.getAttribute("aria-pressed")!=="true";
      flip.setAttribute("aria-pressed",String(next));
      show(Number(next));
    });
  }else{
    const slider=el("input",{type:"range","aria-label":prompt,min,max,step,value:start,dir:"ltr"});
    slider.addEventListener("input",()=>show(Number(slider.value)));
    root.append(slider);
  }
  show(start);
  return root;
}

graphStudies(add);
const digits=(n,size)=>n.toString(2).padStart(size,"0").split("");
const sequence=n=>Array.from({length:n},(_,i)=>i);
const round=v=>Math.round(v*100)/100;


// Digital states and memory. A bit, an address and its stored value have different roles.
add("machine-1-1",["Schalte die Lampe um.","Toggle the lamp.","بدّل حالة المصباح.","Переключи лампу."],[0,1,0],
  (x,{piece})=>[piece("●","bulb",{color:x?"#ffdb68":"#6c8390",textShadow:x?"0 0 24px #ffcd52":"none"}),"bit = "+x]);
add("machine-1-2",["Zähle über die 3 hinaus. Welche Bits springen um?","Count past 3. Which bits flip?","تجاوز 3 في العدّ. أي بتات تتبدّل؟","Пройди число 3. Какие биты переключатся?"],[0,7,3],
  (n,{cells})=>[cells(digits(n,3),i=>n&(4>>i)),digits(n,3).join("")+"₂ = "+n]);
add("machine-1-3",["Schiebe das Signal über die Schwelle bei 5.","Slide the signal past the threshold at 5.","حرّك الإشارة عبر العتبة 5.","Переведи сигнал через порог 5."],[0,10,3],
  (n,{piece,strip})=>[piece([strip(n,10),piece("5","chapter-mid")],"chapter-scale"),n+(n<5?" < 5   ⇒   0":" ≥ 5   ⇒   1")]);
add("machine-1-quiz",["Erweitere den Speicher um ein Bit. Wie viele Muster passen hinein?","Add a bit. How many patterns fit?","أضف بتًا. كم نمطًا يتّسع له؟","Добавь бит. Сколько теперь комбинаций?"],[1,4,2],
  (n,{cells})=>[cells(sequence(2**n).map(v=>digits(v,n).join("")),i=>i>=2**(n-1),Math.min(4,2**n)),"2^"+n+" = "+2**n]);
add("machine-2-1",["Schreibe in Zelle 1. Was bleibt stehen?","Write to cell 1. What stays put?","اكتب في الخلية 1. ما الذي يبقى؟","Запиши в ячейку 1. Что не меняется?"],[0,9,3],
  (x,{cells})=>[cells([5,x,8,2],i=>i===1),"M[1] = "+x]);
add("machine-2-2",["Suche die Adresse der 7.","Find the address of 7.","ابحث عن عنوان 7.","Найди адрес числа 7."],[0,4,0],
  (x,{cells})=>{const ram=[3,9,0,7,4];return [cells(ram,i=>i===x),"M["+x+"] = "+ram[x]];});
add("machine-2-quiz",["Vertausche die Inhalte von zwei Adressen.","Swap the contents at two addresses.","بدّل محتوى عنوانين.","Поменяй значения по двум адресам."],[0,1,0],
  (x,{cells})=>[cells(x?["0 · B","1 · A"]:["0 · A","1 · B"],i=>i===x),"A @ "+x]);
add("machine-master-1",["Führe das Programm bis zum Ende aus.","Run the program to the end.","نفّذ البرنامج حتى النهاية.","Выполни программу до конца."],[0,3,0],
  (i,{cells})=>[cells(["x = 2","+ 3","× 4"],j=>j<i),"x = "+["?",2,5,20][i]]);
add("machine-master-quiz",["Folge dem Sprung des Programmzählers.","Follow the jump in the program counter.","تتبّع قفزة عدّاد البرنامج.","Проследи за скачком счётчика команд."],[0,5,0],
  (n,{cells})=>{const pc=[0,1,2,1,2,1][n];return [cells(["0 · x=0","1 · x++","2 · JMP 1"],i=>i===pc),"PC = "+pc+"   x = "+Math.floor(n/2)];});

// Arithmetic, probability and logic
add("math-4-1",["Geh von 2 aus vor und zurück.","Step forward and back from 2.","تقدّم وتراجع من 2.","Шагай от 2 вперёд и назад."],[-4,4,0],
  (x,{cells})=>[cells(sequence(9).map(i=>i-2),i=>i===4+x),"2 + ("+x+") = "+(2+x)]);
add("math-4-4",["Mach den Sprung von 3 auf 8 rückgängig.","Undo the jump from 3 to 8.","اعكس القفزة من 3 إلى 8.","Отмени прыжок с 3 до 8."],[0,8,0],
  (n,{strip})=>[strip(8-n,8),"8 − "+n+" = "+(8-n)+(8-n===3?" ✓":"")]);
add("math-4-2",["Bilde gleich große Dreiergruppen.","Build equal groups of three.","كوّن مجموعات من ثلاثة.","Собери группы по три."],[1,5,2],
  (n,{cells})=>[cells(Array(n).fill("●●●"),i=>i%2===0,1),Array(n).fill(3).join(" + ")+" = "+3*n]);
add("math-4-quiz",["Verteile zwölf auf gleich große Gruppen. Wann bleibt ein Rest?","Group twelve equally. When is there a remainder?","قسّم 12 بالتساوي. متى يبقى باقي؟","Раздели 12 поровну. Когда есть остаток?"],[2,6,3],
  (n,{cells})=>[cells(Array(12).fill("●"),i=>i<12-12%n,n),"12 = "+Math.floor(12/n)+" × "+n+" + "+12%n]);
add("math-8-1",["Welche Würfe zählen zu „höchstens“? Verschiebe die Grenze.","Move the upper bound. Which rolls qualify?","غيّر الحد الأعلى. أي رميات تدخل؟","Сдвинь верхнюю границу. Какие броски подходят?"],[1,6,2],
  (n,{cells})=>[cells([1,2,3,4,5,6],i=>i<n),"P(X ≤ "+n+") = "+n+"/6"]);
add("math-8-2",["Verändere die Regenchance. Was bleibt für trockenes Wetter?","Change the chance of rain. What remains for dry weather?","غيّر احتمال المطر. ماذا يبقى للجفاف؟","Измени вероятность дождя. Сколько останется для сухой погоды?"],[0,100,30,5],
  (n,{strip,piece})=>[piece([strip(n,100,"#77befa"),strip(100-n,100,"#ffd786")],"chapter-scale"),"☂ "+n+" %  +  ☀ "+(100-n)+" % = 100 %"]);
add("math-8-quiz",["Vergleiche bei zwei Würfeln die Summen 2 und 7.","Compare sums 2 and 7 for two dice.","قارن المجموعين 2 و7 عند رمي نردين.","Сравни суммы 2 и 7 у двух кубиков."],[2,12,2],
  (n,{cells})=>[cells(sequence(36).map(i=>Math.floor(i/6)+i%6+2),i=>Math.floor(i/6)+i%6+2===n,6),"P(Σ = "+n+") = "+(6-Math.abs(7-n))+"/36"]);
add("math-9-1",["Wann wird die Aussage über x wahr?","When is the statement about x true?","متى تصحّ العبارة عن x؟","Когда утверждение об x истинно?"],[0,7,1],
  (x,{cells})=>[cells([x,">",3],()=>x>3),String(x>3)]);
add("math-9-2",["Vergleiche UND und ODER für dasselbe Paar.","Compare AND and OR for the same pair.","قارن «و» و«أو» لنفس الزوج.","Сравни И и ИЛИ для одной пары."],[0,3,0],
  (n,{cells})=>[cells(["A="+(n>>1),"B="+n%2],i=>n&(2>>i)),"A ∧ B = "+Number(n===3)+"   A ∨ B = "+Number(n>0)]);
add("math-9-quiz",["Kippe die Aussage. Was macht ihr Gegenteil?","Flip a statement. What does its negation do?","اعكس العبارة. ماذا يفعل نفيها؟","Измени утверждение. Что станет с отрицанием?"],[0,1,1],
  (n,{cells})=>[cells(["A","¬A"],i=>i!==n),n+"   /   "+(1-n)]);


// Small, explicitly bounded examples. The values describe invented visits.
add("mktg-5-1",["Folge 100 Besuchen bis zur Bestellung.","Follow 100 visits through to orders.","تتبّع 100 زيارة حتى الطلب.","Проследи путь от 100 визитов до заказа."],[0,2,0],
  (n,{piece,strip,local})=>[piece([100,40,8].slice(0,n+1).map(v=>strip(v)),"chapter-scale"),
    [local("Besuche","Visits","زيارات","Визиты"),local("Warenkörbe","Carts","سلّات","Корзины"),local("Bestellungen","Orders","طلبات","Заказы")][n]+" · "+[100,40,8][n]]);
add("mktg-5-2",["Wo gehen mehr Menschen verloren? Variiere die Warenkörbe.","Where do more visitors leave? Vary the carts.","أين يغادر عدد أكبر؟ غيّر عدد السلّات.","Где уходит больше людей? Измени число корзин."],[20,100,30,5],
  (n,{cells})=>[cells([100,n,20],i=>i===1),"−"+(100-n)+"   |   −"+(n-20)]);
add("mktg-5-4",["Entferne das überflüssige Pflichtfeld.","Remove the unnecessary required field.","أزل الخانة الإلزامية الزائدة.","Убери лишнее обязательное поле."],[0,1,0],
  (n,{cells,local})=>[cells(n?["@ ✓"]:["@ ✓","☎ ✱"],i=>i===0),n?local("Formular vollständig","Form complete","النموذج مكتمل","Форма заполнена"):local("Telefon fehlt","Phone missing","الهاتف مفقود","Нет телефона")]);
add("mktg-5-quiz",["Wechsle die Bezugsgruppe für zehn Bestellungen.","Change the denominator for ten orders.","غيّر المجموعة المرجعية لعشرة طلبات.","Смени базу для десяти заказов."],[0,1,0],
  (n,{strip,local})=>[strip(n?50:10),n?local("20 Warenkörbe","20 carts","20 سلّة","20 корзин")+" · 10/20 = 50 %":local("100 Besuche","100 visits","100 زيارة","100 визитов")+" · 10/100 = 10 %"]);
add("mktg-10-4",["Verdopple eine der beiden Stufen. Wo liegt die Grenze?","Double one of the two rates. Where is the limit?","ضاعف إحدى النسبتين. أين الحدّ؟","Удвой один из коэффициентов. Где предел?"],[0,2,0],
  (n,{cells})=>{const a=n===1?100:50,b=n===2?40:20;return [cells(["100",a+" %",b+" %"],i=>n===i),"100 × "+a/100+" × "+b/100+" = "+a*b/100];});
add("mktg-9-1",["Von 40 € bleiben nach dem Einkauf 15 €. Zieh die Werbung ab.","€15 of €40 remains after costs. Deduct advertising.","تبقى 15 من 40 يورو بعد الشراء. اطرح الإعلان.","Из 40 € после закупки осталось 15 €. Вычти рекламу."],[0,25,5],
  (n,{strip})=>[strip(n,25,n<=15?"#74e7d2":"#ffad88"),"15 € − "+n+" € = "+(15-n)+" €"]);
add("mktg-9-quiz",["Wann decken Wiederkäufe die einmaligen 18 €?","When do additional purchases cover the initial €18?","متى تغطي المشتريات 18 يورو؟","Когда повторные покупки покроют 18 €?"],[1,6,1],
  (n,{cells})=>[cells(Array(n).fill("+6"),i=>i>=3),n+" × 6 € − 18 € = "+(6*n-18)+" €"]);
add("seo-1-3",["Von 200 Einblendungen zum Klick. Verändere die Klickzahl.","Vary clicks across 200 impressions.","غيّر النقرات من 200 ظهور.","Измени клики при 200 показах."],[0,100,10],
  (n,{strip})=>[strip(n,200),n+" / 200 = "+n/2+" %"]);
add("seo-1-4",["Halte 40 Klicks fest. Ändere die Einblendungen.","Keep 40 clicks fixed. Change impressions.","ثبّت 40 نقرة وغيّر عدد مرات الظهور.","Оставь 40 кликов и измени число показов."],[100,2000,500,100],
  (n,{cells})=>[cells(["40",n],i=>i===1),"CTR = "+round(4000/n)+" %"]);
add("seo-1-quiz",["Welche Seite hat mehr Klicks, welche die höhere Quote?","Which page leads in clicks and which in click rate?","أي صفحة تتفوّق في النقرات وأيها في النسبة؟","Где больше кликов, а где выше доля?"],[1,30,12],
  (n,{cells})=>[cells(["A · 20/200","B · "+n+"/100"],i=>i===0?20>n:n>20),"A · 10 %    B · "+n+" %"]);
add("seo-6-4",["Behalte 300 € Umsatz bei und ändere die Werbekosten.","Keep €300 revenue fixed. Change ad spend.","ثبّت الإيراد 300 يورو وغيّر تكلفة الإعلان.","Измени расходы на рекламу при выручке 300 €."],[25,400,100,25],
  (n,{strip})=>[strip(n,400,"#ffca82"),"ROAS = 300 / "+n+" = "+round(300/n)]);
add("seo-6-quiz",["Entferne den zweiten Eintrag derselben Bestellung.","Remove the duplicate order event.","احذف التسجيل المكرر للطلب نفسه.","Удали повторную запись заказа."],[0,1,0],
  (n,{cells})=>[cells(n?["#6","#8"]:["#6","#6","#8"],i=>!n&&i<2),"Σ = "+(n?2:3)+"   ·   ID ∈ {6, 8}"]);
add("seo-10-2",["Gleiche die abweichende Hausnummer ab.","Match the conflicting street numbers.","طابق رقم المنزل المختلف.","Согласуй разные номера дома."],[0,1,0],
  (n,{cells})=>[cells(["⌂ 14","⌖ "+(n?14:41)],i=>i===1),n?"14 = 14":"14 ≠ 41"]);
add("seo-10-quiz",["Setze den Standort zwischen zwei Läden. Vergleiche die Entfernungen.","Move between two shops and compare distances.","تحرّك بين متجرين وقارن المسافتين.","Переместись между магазинами и сравни расстояния."],[0,10,3],
  (n,{cells})=>[cells(sequence(11).map(i=>i===n?"●":i===0?"A":i===10?"B":"·"),i=>i===n),"A · "+n+" km    B · "+(10-n)+" km"]);

add("proj-4-1",["Welcher Index gehört zur Mitte des Spielfelds?","Find the index of the centre square.","جد فهرس الخانة الوسطى.","Найди индекс центрального поля."],[0,8,0],
  (n,{cells})=>[cells(sequence(9),i=>i===n,3),"["+Math.floor(n/3)+"]["+n%3+"] = "+n]);
add("proj-4-4",["Setze X. Was passiert auf einem besetzten Feld?","Place X. What if the square is taken?","ضع X. ماذا لو كانت الخانة مشغولة؟","Поставь X. Что будет на занятой клетке?"],[0,8,4],
  (n,{cells})=>[cells(sequence(9).map(i=>i===4||i===1?"O":i===n?"X":"·"),i=>i===n,3),"move("+n+") = "+(n!==1&&n!==4)]);
add("proj-5-1",["Hänge der Liste eine neue Aufgabe an.","Append a new task.","أضف مهمة إلى القائمة.","Добавь задачу в список."],[0,1,0],
  (n,{cells})=>[cells(n?["A","B","C"]:["A","B"],i=>i===2),"tasks.length = "+(n+2)]);
add("proj-5-2",["Erledige Aufgaben. Wie viele bleiben offen?","Finish tasks. How many are open?","أكمل بعض المهام. كم تبقى؟","Заверши задачи. Сколько осталось?"],[0,5,0],
  (n,{cells})=>[cells(sequence(5).map(i=>i<n?"✓":"□"),i=>i<n),"open = 5 − "+n+" = "+(5-n)]);
add("proj-5-3",["Öffne die erledigte Aufgabe wieder.","Reopen the completed task.","أعد فتح المهمة المكتملة.","Верни выполненную задачу в работу."],[0,1,1],
  (n,{cells})=>[cells(["#12",n?"✓":"□"],i=>!!n&&i===1),"task.done = "+Boolean(n)]);
add("matheanfassen-3-1",["Färbe ein Viertel der hundert Felder.","Colour a quarter of the hundred squares.","لوّن ربع المئة مربع.","Закрась четверть сотни клеток."],[0,100,10],
  (n,{piece})=>[piece(sequence(100).map(i=>piece("",i<n?"on":"")),"chapter-hundred"),n+" / 100 = "+n+" %"]);
add("matheanfassen-3-4",["Zieh einen Rabatt von 80 € ab.","Take a discount off €80.","اطرح خصمًا من 80 يورو.","Вычти скидку из 80 €."],[0,100,10,5],
  (n,{strip})=>[strip(100-n),"80 € − "+n+" % · 80 € = "+round(80*(1-n/100))+" €"]);
add("matheanfassen-3-quiz",["Erhöhe 100 um 20 %. Wie weit führt der Rückweg mit demselben Prozentsatz?","Raise 100 by 20%. What does the same percentage take away?","زِد 100 بنسبة 20٪ ثم اخفضها بالنسبة نفسها.","Прибавь к 100 двадцать процентов. Что даст обратный ход?"],[0,1,0],
  (n,{strip})=>[strip(n?96:120,120),n?"120 × 0.8 = 96":"100 × 1.2 = 120"]);


// Markup is represented by authored DOM nodes and literal code. No source
// string is interpreted as HTML. CSS changes are scoped to the example.
function web(id,lines,draw,range=[0,1,0]){ add("html-"+id,lines,range,draw); }
web("0-1",["Umschließe den Text mit einem Absatz.","Wrap the text in a paragraph.","ضع النص في فقرة.","Оберни текст в абзац."],
  (x,{piece})=>[piece("Hallo","",{border:x?"2px dashed #85f1d4":"2px solid transparent",padding:".65rem"}),x?"<p>Hallo</p>":"Hallo"]);
web("0-2",["Mach aus der ersten Zeile eine Überschrift.","Turn the first line into a heading.","اجعل السطر الأول عنوانًا.","Преврати первую строку в заголовок."],
  (x,{piece})=>[piece([piece("Atlas","",{fontSize:x?"1.8rem":"1rem",fontWeight:x?"800":"400"}),piece("A · B · C")],"chapter-stack"),x?"<h1>Atlas</h1>":"<p>Atlas</p>"]);
web("0-3",["Hebe nur ein Wort hervor.","Emphasise one word.","أبرز كلمة واحدة.","Выдели одно слово."],
  (x,{piece})=>[piece(["HTML + ",piece("CSS","",{fontWeight:x?"900":"400",color:x?"#ffdb98":"inherit"})],"",{fontWeight:"400"}),x?"<strong>CSS</strong>":"CSS"]);
web("0-5",["Gib der Liste eine Reihenfolge.","Number the list.","رقّم القائمة.","Пронумеруй список."],
  (x,{piece})=>[piece(["HTML","CSS","JS"].map((v,i)=>piece((x?i+1+". ":"• ")+v)),"chapter-stack"),x?"<ol>…</ol>":"<ul>…</ul>"]);
web("1-2",["Ändere den Titel im Browser-Tab.","Rename the browser tab.","غيّر عنوان تبويب المتصفح.","Измени название вкладки."],
  (x,{piece})=>[piece([piece((x?"Luna":"Solis")+"   ×","chapter-chip"),piece("☀")],"chapter-stack"),"<title>"+(x?"Luna":"Solis")+"</title>"]);
web("1-3",["Verschiebe die Markierung durch die Seitenbereiche.","Move the highlight across page regions.","حرّك التمييز بين مناطق الصفحة.","Выдели разные области страницы."],
  (x,{cells})=>[cells(["header","main","footer"],i=>i===x,1),"<body> … <"+["header","main","footer"][x]+"> … </body>"],[0,2,1]);
web("1-4",["Verwandle die zweite Zeile in einen Kommentar.","Turn the second line into a comment.","حوّل السطر الثاني إلى تعليق.","Закомментируй вторую строку."],
  (x,{lines})=>[lines("Atlas",x?"":"TODO"),x?"<!-- TODO -->":"TODO"]);
web("2-1",["Gib dem Bereich einen eigenen Namen.","Give the region its own name.","سمّ المنطقة.","Дай области своё имя."],
  (x,{piece})=>[piece([piece(x?"Sonne":"…"),piece("☀")],"chapter-frame"),x?'<section aria-label="Sonne">':'<div>']);
web("2-2",["Löse den Artikel aus der Seite. Was bleibt zusammen?","Detach the article. What travels with it?","افصل المقال. ماذا يبقى معه؟","Отдели статью. Что останется вместе?" ],
  (x,{row,piece})=>[row(x?null:"☰",piece([piece("Luna"),piece("☽")],"chapter-frame"),x?null:"©"),x?"<article>…</article>":"<main>…</main>"]);
web("2-4",["Ergänze die Bildunterschrift.","Add a caption to the figure.","أضف وصفًا للشكل.","Добавь подпись к рисунку."],
  (x,{piece})=>[piece([piece("◐","chapter-symbol"),piece(x?"Fig. 1 · ½":"")],"chapter-stack"),x?"<figcaption>Fig. 1 · ½</figcaption>":"<figure>…</figure>"]);
web("6-1",["Ändere die Textfarbe am Element.","Change the element’s text colour.","غيّر لون نص العنصر.","Измени цвет текста элемента."],
  (x,{piece})=>[piece("Ca","chapter-symbol",{color:x?"coral":"white"}),'<p style="color: '+(x?"coral":"white")+'">']);
web("6-2",["Färbe mit einer Regel beide Absätze.","Colour both paragraphs with one rule.","لوّن الفقرتين بقاعدة واحدة.","Перекрась оба абзаца одним правилом."],
  (x,{row,piece})=>[row(...["p","h2","p"].map(tag=>piece(tag,"chapter-chip",{color:x&&tag==="p"?"gold":"white"}))),"p { color: "+(x?"gold":"white")+" }"]);
web("6-3",["Richte dieselbe Zeile anders aus.","Realign the same line.","غيّر محاذاة السطر.","Смени выравнивание строки."],
  (x,{piece})=>{const align=["left","center","right"][x];return [piece("Aa","chapter-frame",{width:"95%",textAlign:align,display:"block"}),"text-align: "+align];},[0,2,0]);
web("6-4",["Gib nur dem zweiten Element die Klasse .stern.","Give only the second item the .stern class.","أضف الفئة ‎.stern للعنصر الثاني فقط.","Присвой класс .stern только второму элементу."],
  (x,{cells})=>[cells(["A","B","C"],i=>!!x&&i===1),x?'<p class="stern">B</p>':"<p>B</p>"]);
web("8-1",["Vergleiche auf 360 px zwei virtuelle Seitenbreiten.","Compare two virtual page widths on a 360 px device.","قارن عرضين افتراضيين على شاشة 360 بكسل.","Сравни две виртуальные ширины на экране 360 px."],
  (x,{piece})=>[piece("ABC","chapter-frame",{width:"9rem",fontSize:x?"1.6rem":".6rem"}),x?"360 / 360 = 1":"360 / 960 = 0.375"]);
web("9-1",["Zentriere die schmale Seite.","Centre the narrow page.","وسّط الصفحة الضيّقة.","Расположи узкую страницу по центру."],
  (x,{piece})=>[piece(piece("▤","chapter-frame",{width:"45%",marginInline:x?"auto":"0"}),"chapter-scale"),"margin-inline: "+(x?"auto":"0")]);
web("9-2",["Schiebe das Menü an das andere Ende der Kopfzeile.","Push the menu to the far end of the header.","ادفع القائمة إلى طرف الترويسة.","Передвинь меню на другой край шапки."],
  (x,{piece})=>[piece([piece("✳"),piece("☰")],"chapter-row",{width:"90%",justifyContent:x?"space-between":"flex-start"}),"justify-content: "+(x?"space-between":"flex-start")]);
web("9-3",["Ordne Titel und Knopf untereinander an.","Stack the title and button.","ضع الزر أسفل العنوان.","Поставь кнопку под заголовком."],
  (x,{piece})=>[piece([piece("Luna"),piece("▶","chapter-chip")],"chapter-row",{flexDirection:x?"column":"row"}),"flex-direction: "+(x?"column":"row")]);
web("9-4",["Vergrößere den Abstand zwischen den Projekten.","Separate the projects with a gap.","زِد المسافة بين المشاريع.","Увеличь отступ между проектами."],
  (n,{piece})=>[piece(["A","B","C"].map(s=>piece(s,"chapter-chip")),"chapter-row",{gap:n+"px"}),"gap: "+n+"px"],[0,28,2,2]);
web("9-5",["Verkleinere das Fenster, bis die Fußzeile umbricht.","Narrow the window until the footer stacks.","ضيّق النافذة حتى يلتف التذييل.","Сузь окно до переноса подвала."],
  (n,{piece})=>[piece([piece("©"),piece("Mail"),piece("FAQ")],"chapter-frame",{width:n+"%",display:"flex",flexDirection:n<=60?"column":"row",gap:".4rem",justifyContent:"center"}),"width "+n+" %  ·  "+(n<=60?"≤ 60 %":"> 60 %")],[35,100,100,5]);
web("master-1",["Wechsle die gemeinsame Akzentfarbe.","Change one shared accent colour.","بدّل اللون المشترك.","Смени общий цвет акцента."],
  (x,{piece,row})=>{const c=x?"#ffd782":"#8df1ec";return [row(piece("Aa","",{color:c}),piece("✳","chapter-chip",{background:c,color:"#102137"})),"--primary: "+c];});
web("master-2",["Simuliere den Zustand beim Überfahren.","Simulate the hover state.","حاكِ مرور المؤشر.","Смоделируй наведение указателя."],
  (x,{piece})=>[piece("▶","chapter-chip",{boxShadow:x?"0 8px 8px #0009":"none",transform:x?"translateY(-5px)":"none"}),x?"button:hover { transform: translateY(-5px) }":"button { transform: none }"]);
web("master-3",["Blende das Bild aus. Welche Beschreibung bleibt?","Hide the image. What description remains?","أخفِ الصورة. أي وصف يبقى؟","Скрой картинку. Какое описание осталось?" ],
  (x,{piece,local})=>{const alt=local("Halbmond","Crescent moon","هلال","Серп луны");return [piece(x?alt:"☽",x?"chapter-frame":"chapter-symbol"),'alt="'+alt+'"'];});
web("master-4",["Setze die Seitenbereiche zu einer Homepage zusammen.","Assemble a home page from its regions.","كوّن الصفحة من مناطقها.","Собери страницу из отдельных областей."],
  (n,{piece})=>[piece(["✳    ☰","Atlas    ▶","©    Mail"].slice(0,n).map(s=>piece(s,"chapter-chip")),"chapter-stack"),["<header>","<main>","<footer>"].slice(0,n).join(" ")],[1,3,1]);


// Comparing a program and its trace, with all possible inputs bounded here.
function program(id, prompts, trace, range=[0,1,0]){
  add(id,prompts,range,(n,{lines})=>{
    const [code,value]=trace(n);
    return [lines(code),"› "+value];
  });
}
program("py-0-1",["Gib das zweite Wort in einer eigenen Zeile aus.","Print the second word on its own line.","اطبع الكلمة الثانية في سطر مستقل.","Выведи второе слово на отдельной строке."],
  n=>n?['print("Hallo")\nprint("Luna")',"Hallo\nLuna"]:['print("Hallo", "Luna")',"Hallo Luna"]);
program("py-0-3",["Setze Klammern. Welche Rechnung kommt zuerst?","Add parentheses. Which operation comes first?","أضف قوسين. ما العملية الأولى؟","Поставь скобки. Что вычисляется первым?"],
  n=>n?["print((3 + 2) * 4)",20]:["print(3 + 2 * 4)",11]);
program("py-2-2",["Kühle das Wasser ab. Wann erscheint der Stern?","Cool the water. When does the star appear?","برّد الماء. متى تظهر النجمة؟","Остуди воду. Когда появится звезда?"],
  n=>['t = '+n+'\nif t <= 0:\n    print("✳")',n<=0?"✳":"∅"],[-4,4,3]);
program("py-2-3",["Verändere die Punktzahl genau an der Grenze.","Change the score at the cutoff.","غيّر النقاط عند الحدّ الفاصل.","Измени балл на границе."],
  n=>['score = '+n+'\nif score >= 5:\n    print("✓")\nelse:\n    print("…")',n>=5?"✓":"…"],[0,8,4]);
program("py-2-4",["Finde das ganze Intervall, in dem B erscheint.","Find the full interval that prints B.","حدّد المجال الذي يطبع B.","Найди весь интервал, дающий B."],
  n=>['x = '+n+'\nif x < 2: print("A")\nelif x >= 2 and x < 5: print("B")\nelse: print("C")',n<2?"A":n<5?"B":"C"],[0,7,0]);
program("py-5-1",["Ruf die Definition mit einem Argument auf.","Call the function with an argument.","استدعِ الدالة مع قيمة.","Вызови функцию с аргументом."],
  n=>["def double(x):\n    return 2 * x"+(n?"\nprint(double(4))":""),n?8:"∅"]);
program("py-6-2",["Schiebe den Teiler durch null.","Move the divisor through zero.","مرّر المقسوم عليه بالصفر.","Проведи делитель через ноль."],
  n=>['try:\n    print(6 / '+n+')\nexcept ZeroDivisionError:\n    print("!")',n?(6/n).toFixed(1):"!"],[-3,3,2]);
program("py-master-5",["Verschiebe die Figur auf das Ziel.","Move the figure onto the target.","انقل الرمز إلى الهدف.","Передвинь фигуру на цель."],
  n=>['x = '+n+'\nif x == 4: print("★")\n# '+sequence(7).map(i=>i===n?(i===4?"★":"●"):i===4?"☆":"·").join(" "),n===4?"★":"∅"],[0,6,1]);
program("js-0-1",["Sende die Nachricht an die Konsole.","Send the message to the console.","أرسل الرسالة إلى وحدة التحكّم.","Выведи сообщение в консоль."],
  n=>['const msg = "Atlas";'+(n?'\nconsole.log(msg);':''),n?"Atlas":"∅"]);
program("js-0-3",["Setze die 2 in Anführungszeichen. Was macht das Plus?","Quote the 2. What does plus do?","ضع 2 بين علامتي اقتباس. ماذا تفعل علامة الجمع؟","Добавь кавычки вокруг 2. Как сработает плюс?"],
  n=>n?['console.log("2" + 3);','23']:["console.log(2 + 3);",5]);
program("js-2-2",["Schalte das Licht mit einem Wahrheitswert.","Control the light with a boolean.","تحكّم في الضوء بقيمة منطقية.","Включи свет логическим значением."],
  n=>['const on = '+Boolean(n)+';\nif (on) console.log("☀");\nelse console.log("☽");',n?"☀":"☽"]);
program("js-2-3",["Finde den Wert, der beide Vergleiche verfehlt.","Find the value that fails both tests.","جد القيمة التي لا تحقق أي مقارنة.","Найди значение, при котором обе проверки ложны."],
  n=>['const x = '+n+';\nif (x > 0) console.log("+");\nelse if (x < 0) console.log("−");\nelse console.log("0");',n===0?"0":n>0?"+":"−"],[-2,2,-1]);
program("js-4-1",["Ändere das Argument. Was liefert die Funktion zurück?","Change the argument. What is returned?","غيّر الوسيط. ماذا تعيد الدالة؟","Измени аргумент. Что вернёт функция?"],
  n=>["function square(x) { return x * x; }\nconsole.log(square("+n+"));",n*n],[-3,4,2]);
program("js-7-4",["Unterbinde den Sprung zum Linkziel.","Prevent the link from jumping to its target.","امنع الانتقال إلى وجهة الرابط.","Отмени переход по ссылке."],
  n=>['link.onclick = e => {\n  '+(n?"e.preventDefault();":"")+'\n};',n?"#A → #A":"#A → #B"]);
program("js-7-5",["Wechsle die angeklickte Taste. Wo sitzt der Listener?","Change the clicked key. Where is the listener?","غيّر الزر المضغوط. أين يوجد المستمع؟","Смени нажатую кнопку. Где слушатель?"],
  n=>["panel.onclick = e => {\n  console.log(e.target.id);\n};\n"+["A","B","C"].map((s,i)=>i===n?"["+s+"]":s).join("  "),"ABC"[n]],[0,2,0]);
program("js-8-1",["Verschiebe B in einen Timer. Was erscheint zuerst?","Put B in a timer. What appears first?","أجّل B بمؤقّت. ماذا يظهر أولًا؟","Отложи B таймером. Что появится раньше?"],
  n=>['const log = console.log;\n'+(n?'setTimeout(() => log("B"), 0);':'log("B");')+'\nlog("A");',n?"A B":"B A"]);
program("js-8-2",["Tausche die Funktion aus, die den Wert erhält.","Swap the callback that receives the value.","بدّل الدالة التي تتلقى القيمة.","Замени функцию, получающую значение."],
  n=>['function run(f) { return f(4); }\nconsole.log(run(x => x '+(n?'*':' +')+' 2));',n?8:6]);
program("js-8-3",["Lass das Promise scheitern. Welcher Zweig reagiert?","Reject the promise. Which handler runs?","ارفض الوعد. أي فرع يعمل؟","Отклони промис. Какой обработчик сработает?"],
  n=>['Promise.'+(n?'reject':'resolve')+'()\n  .then(() => console.log("✓"))\n  .catch(() => console.log("!"));',n?"!":"✓"]);
program("js-master-1",["Dreh die Anmeldereihenfolge um. Ändert sich die Ausgabe?","Reverse registration order. Does output change?","اعكس ترتيب التسجيل. هل يتغيّر الناتج؟","Поменяй порядок регистрации. Изменится ли вывод?"],
  n=>{const a='setTimeout(() => log("T"), 0);',b='queueMicrotask(() => log("M"));';return ['const log = console.log;\n'+(n?[b,a]:[a,b]).join('\n')+'\nlog("S");','S M T'];});
