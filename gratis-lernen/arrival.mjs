import * as originalModule from "../expedition.js";

const model = globalThis.LernExpedition ?? originalModule.default;
const names = (de,en,ar,ru) => ({de,en,ar,ru});
const translations = {
  "signal-order": {
    prompt: ["A lamp receives a signal through a connected cable. Which sequence lights it?", "يصل إلى المصباح إِرسال عبر كابل موصول. أي ترتيب يضيئه؟", "Лампа получает сигнал по подключённому кабелю. В каком порядке её зажечь?"],
    choices: {
      "connect-send":["Connect the cable, then send", "صِل الكابل ثم أرسل الإشارة", "Подключить кабель, затем послать сигнал"],
      "send-connect":["Send, then connect the cable", "أرسل الإشارة ثم صِل الكابل", "Послать сигнал, затем подключить кабель"],
      "connect-only":["Just connect the cable", "صِل الكابل فقط", "Только подключить кабель"]
    },
    why:["The signal reaches the lamp once the cable is connected.", "تصل الإشارة إلى المصباح عند إرسالها بعد توصيل الكابل.", "Сигнал достигнет лампы, если отправить его после подключения кабеля."]
  },
  "repeat-steps": {
    prompt:["Each step marks one new square. Which instruction marks exactly three?", "تضع كل خطوة علامة في خانة جديدة. أي تعليمة تعلّم ثلاث خانات بالضبط؟", "Каждый шаг отмечает новую клетку. Какая инструкция отметит ровно три?"],
    choices:{
      "three-steps":["Repeat one step three times","كرّر الخطوة ثلاث مرات","Повторить один шаг три раза"],
      "one-step":["Take one step once","نفّذ الخطوة مرةً واحدة","Сделать один шаг"],
      "four-steps":["Repeat one step four times","كرّر الخطوة أربع مرات","Повторить один шаг четыре раза"]
    },
    why:["Three repetitions mark three squares, one per step.", "ثلاثة تكرارات تعلّم ثلاث خانات، خانة واحدة لكل خطوة.", "Три повторения отметят три клетки, по одной за шаг."]
  },
  "permission-check":{
    prompt:["In this game your card opens compartment A only. Which action is allowed?", "تسمح بطاقتك في اللعبة بفتح الخانة A فقط. أي إجراء تسمح به؟", "В этой игре пропуск даёт доступ только к ячейке A. Какое действие разрешено?"],
    choices:{
      "open-b":["Open compartment B","افتح الخانة B","Открыть ячейку B"],
      "open-all":["Open all compartments","افتح كل الخانات","Открыть все ячейки"],
      "open-a":["Open compartment A","افتح الخانة A","Открыть ячейку A"]
    },
    why:["The letter on the card matches compartment A.", "يتطابق الحرف على البطاقة مع حرف الخانة A.", "Буква на пропуске совпадает с буквой на ячейке A."]
  }
};

export const arrival = {
  id:"arrival",level:"beginner",topic:"arrival",
  title:names("Eine Lampe schalten, eine Figur steuern und einen Pass lesen","Switch on a lamp, guide a figure and read an access pass","تشغيل مصباح وتوجيه شخصية وقراءة بطاقة دخول","Включить лампу, провести фигурку и прочитать пропуск"),
  intro:names("Schalte eine Lampe ein, steuere eine Figur und lies ihren Zugangspass.","Light a lamp, guide a figure and read its access card.","أضئ مصباحًا ووجّه شخصية واقرأ بطاقة دخولها.","Зажги лампу, проведи фигурку и прочитай её пропуск."),
  questions:model.stations.map(station=>{
    const translation=translations[station.id];
    const correct=station.choices.findIndex(choice=>model.evaluate(station.id,choice.id).correct);
    return {
      id:"arrival-"+station.id,correct,
      prompt:names(station.prompt,...translation.prompt),
      choices:station.choices.map(choice=>names(choice.label,...translation.choices[choice.id])),
      explanation:names(station.success,...translation.why)
    };
  })
};
