// The studio quiz bank uses plain text, including examples such as <h1>.
// Restore missing operands in the retained reading pack without moving any
// question, answer or credit. The portal edition never passes through here.
// Keys are lesson and zero-based quiz position in studio revision 2fd1bab9.
const questions={
  "0/0":["Welche Aufgabe hat <h1>?","What does <h1> mark?","ما وظيفة <h1>؟","Что обозначает <h1>?"],
  "0/1":["Wie schließt du ein Element wie <p>?","How do you close an element such as <p>?","كيف تغلق عنصرًا مثل <p>؟","Как закрыть элемент <p>?"],
  "0/4":["Was ist ein <li>?","What is <li>?","ما هو <li>؟","Что такое <li>?"],
  "1/1":["Wo steht das <title> für den Browser-Tab?","Where does the browser tab’s <title> go?","أين تضع <title> لعلامة التبويب؟","Где разместить <title> вкладки?"],
  "1/2":['Was legt <meta charset="utf-8"> fest?','What does <meta charset="utf-8"> specify?','ماذا يحدّد <meta charset="utf-8">؟','Что задаёт <meta charset="utf-8">?'],
  "1/4":["Was zeigt die Seite von <!-- Hallo --> an?","What does the page display for <!-- Hallo -->?","ماذا يظهر في الصفحة من <!-- Hallo -->؟","Что отобразится на странице из <!-- Hallo -->?"],
  "2/0":["Was unterscheidet <div> und <section>?","How do <div> and <section> differ?","ما الفرق بين <div> و<section>؟","Чем различаются <div> и <section>?"],
  "2/1":["Wann passt <article>?","When would you use <article>?","متى تستخدم <article>؟","Когда подходит <article>?"],
  "2/2":["Wofür ist <nav> gedacht?","What is <nav> for?","ما وظيفة <nav>؟","Для чего нужен <nav>?"],
  "2/3":["Was gehört typischerweise in ein <aside>?","What typically goes in <aside>?","ماذا تضع عادةً في <aside>؟","Что обычно помещают в <aside>?"],
  "2/4":["Wie arbeiten <figure> und <figcaption> zusammen?","How do <figure> and <figcaption> work together?","كيف يعمل <figure> مع <figcaption>؟","Как связаны <figure> и <figcaption>?"],
  "3/0":["Welche Attribute geben einem einfachen <img> eine Bildquelle und eine Textalternative?","Which attributes give a simple <img> its source and text alternative?","ما السمتان اللتان تحدّدان مصدر <img> ونصّه البديل؟","Какие атрибуты <img> задают источник и альтернативный текст?"],
  "3/1":["Wie endet ein <img>-Element?","How does an <img> element end?","كيف ينتهي عنصر <img>؟","Как заканчивается элемент <img>?"],
  "3/3":["Ersetzt <figcaption> das alt-Attribut am Bild?","Does <figcaption> replace the image’s alt attribute?","هل يحلّ <figcaption> محلّ سمة alt للصورة؟","Заменяет ли <figcaption> атрибут alt у изображения?"],
  "3/4":["Was bewirkt controls bei <video> und <audio>?","What does controls do on <video> and <audio>?","ما وظيفة controls في <video> و<audio>؟","Что даёт controls у <video> и <audio>?"],
  "4/0":["Was ist ein <tr> in einer Tabelle?","What does <tr> mark in a table?","إلى ماذا يشير <tr> في الجدول؟","Что обозначает <tr> в таблице?"],
  "4/1":["Wann setzt du <th> anstelle von <td> ein?","When would you use <th> instead of <td>?","متى تستخدم <th> بدلًا من <td>؟","Когда нужен <th> вместо <td>?"],
  "4/2":["In welches Element gehören <td> und <th>?","Which element contains <td> and <th>?","أيّ عنصر يضمّ <td> و<th>؟","Какой элемент содержит <td> и <th>?"],
  "4/3":["Was ist <caption> und wo steht es?","What is <caption> and where does it go?","ما وظيفة <caption> وأين تضعه؟","Что такое <caption> и где его разместить?"],
  "5/0":["Was gilt für das Element <input>?","What is true about <input>?","ما الصحيح بشأن <input>؟","Что верно для <input>?"],
  "5/1":["Wie verknüpfst du ein <label> über die ID mit einem Eingabefeld?","How can an ID link a <label> to an input?","كيف تربط <label> بحقل عبر المعرّف؟","Как связать <label> с полем по его идентификатору?"],
  "5/3":["Was gilt für <textarea>?","What is true about <textarea>?","ما الصحيح بشأن <textarea>؟","Что верно для <textarea>?"],
  "6/3":["Was bewirkt p { color: blue; } in einem <style>-Block?","What does p { color: blue; } do inside <style>?","ما أثر p { color: blue; } داخل <style>؟","Что делает p { color: blue; } внутри <style>?"],
  "6/4":['Wie wählst du class="box" im <style>-Block aus?','How do you select class="box" in <style>?','كيف تختار class="box" داخل <style>؟','Как выбрать class="box" в <style>?'],
  "7/1":["Warum ändert width: 200px die Breite eines normalen <span> nicht?","Why does width: 200px have no effect on a default <span>?","لماذا لا يغيّر width: 200px عرض <span> العادي؟","Почему width: 200px не влияет на обычный <span>?"],
  "8/0":["Was kann auf dem Handy passieren, wenn die Viewport-Angabe im <head> fehlt?","What can happen on a phone if <head> lacks the viewport setting?","ما الذي قد يحدث على الهاتف دون إعداد العرض في <head>؟","Что может произойти на телефоне без настройки области просмотра в <head>?"],
  "master/2":["Wozu braucht ein informatives <img> einen passenden alt-Text?","Why does an informative <img> need useful alt text?","لماذا تحتاج الصورة التوضيحية <img> إلى نص alt مناسب؟","Зачем содержательному <img> нужен понятный текст alt?"],
  "py-8/3":["Warum kann print(objekt) ohne eigene Textdarstellung etwas wie <Hund object at 0x7f..> ausgeben?","Why might print(objekt) display <Hund object at 0x7f..> without a custom representation?","لماذا قد يعرض print(objekt) عبارة مثل <Hund object at 0x7f..> دون تمثيل مخصّص؟","Почему без своего представления print(objekt) может вывести <Hund object at 0x7f..>?"]
};
const explanations={
  "0/0":["<h1> steht für die oberste Überschriftenebene. Die Schriftgröße lässt sich ändern.","<h1> is the top heading level. Its font size can change.","يمثّل <h1> أعلى مستوى للعناوين ويمكن تغيير حجم خطّه.","<h1> задаёт заголовок первого уровня. Размер шрифта можно менять."],
  "0/1":["Zu <p> gehört </p>.","Close <p> with </p>.","يُغلق <p> بالوسم </p>.","Для <p> нужен </p>."],
  "0/2":["<p> umschließt einen Absatz.","<p> wraps a paragraph.","يحتوي <p> على فقرة.","<p> обозначает абзац."],
  "0/4":["<li> ist ein Eintrag in <ul> oder <ol>.","<li> marks one item in <ul> or <ol>.","يشير <li> إلى عنصر في <ul> أو <ol>.","<li> обозначает пункт в <ul> или <ol>."],
  "1/0":["<!doctype html> am Anfang aktiviert den Standardmodus.","Start with <!doctype html> for standards mode.","ابدأ بـ <!doctype html> لتفعيل الوضع القياسي.","<!doctype html> в начале включает стандартный режим."],
  "1/3":["<main> enthält den Hauptinhalt der Seite.","<main> contains the main content.","يضمّ <main> المحتوى الرئيسي.","<main> содержит основной материал страницы."],
  "1/4":["<!-- Hallo --> bleibt im Quelltext als Kommentar erhalten.","<!-- Hallo --> stays in the source as a comment.","يبقى <!-- Hallo --> في المصدر كتعليق.","<!-- Hallo --> остаётся в исходнике как комментарий."],
  "3/1":["<img> ist ein leeres Element ohne End-Tag.","<img> is a void element with no end tag.","<img> عنصر فارغ بلا وسم إغلاق.","<img> — пустой элемент без закрывающего тега."],
  "5/0":["<input> hat kein End-Tag.","<input> has no end tag.","ليس لـ <input> وسم إغلاق.","У <input> нет закрывающего тега."],
  "5/3":["<textarea>Text</textarea> hat einen Anfang und ein Ende.","<textarea>Text</textarea> has opening and closing tags.","يحتوي <textarea>Text</textarea> على وسم فتح وآخر للإغلاق.","У <textarea>Text</textarea> есть оба тега."],
  "5/4":["Ein Platzhalter verschwindet beim Tippen. Das <label> bleibt sichtbar.","A placeholder disappears as you type. The <label> remains visible.","يختفي التلميح عند الكتابة ويبقى <label> ظاهرًا.","При вводе подсказка исчезает, а <label> остаётся."],
  "6/3":["Der Selektor p erfasst alle <p>-Elemente.","The p selector matches all <p> elements.","المحدّد p يطابق جميع عناصر <p>.","Селектор p выбирает все элементы <p>."],
  "6/4":[".box wählt die Klasse aus.","Use .box to select the class.","تحدّد ‎.box الفئة.","Селектор .box выбирает класс."],
  "py-1/1":['"Hallo" ist Text. Python zeigt <class \'str\'> an.','"Hallo" is text. Python prints <class \'str\'>.','"Hallo" نصّ. تعرض بايثون <class \'str\'>.','"Hallo" — строка. Python выводит <class \'str\'>.']
};

export function restoreQuizText(id,blocks,lang){
  if(!/^(?:html-(?:[0-8]|master)|py-[18])-quiz$/.test(id))return blocks;
  const ix={de:0,en:1,ar:2,ru:3}[lang];
  const literal=values=>[{literal:values[ix]}];
  return blocks.map((block,i)=>{
    const key=id.replace(/^html-/,"").replace(/-quiz$/,"")+"/"+i;
    if(!block.question || !(questions[key] || explanations[key]))return block;
    const revised={...block};
    if(questions[key])revised.question=literal(questions[key]);
    if(explanations[key])revised.explanation=literal(explanations[key]);
    if(key==="0/0" || key==="0/1"){
      revised.choices=block.choices.slice();
      revised.choices[block.correct]=literal(key==="0/0"?
        ["Überschrift der ersten Ebene","First-level heading","عنوان من المستوى الأول","Заголовок первого уровня"]:
        ["Mit </p>","With </p>","باستخدام </p>","С помощью </p>"]);
    }
    return revised;
  });
}
