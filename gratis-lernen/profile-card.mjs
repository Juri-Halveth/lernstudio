import { avatars, colors, drawPortrait, maxEncryptedBackupBytes } from "./profile-data.mjs";

const words = {
  de: ["Mein Aussehen","Anzeigename","Avatar","Profilfarbe","Speichern","Eigenes Bild auswählen","PNG, JPEG oder WebP bis 2 MiB. Das Gerät speichert einen quadratischen Ausschnitt mit 96 × 96 Pixeln.","Bild entfernen","Private Profil-ID","Verschlüsselte Sicherung","Passphrase (mindestens 10 Zeichen)","Datei verschlüsselt herunterladen","Verschlüsselte Datei wiederherstellen","Zum Wiederherstellen brauchst du die Datei und die Passphrase. Beim Import übernimmt das geöffnete Profil Name, Bild und Kennung aus der Datei. Lernfortschritte werden zusammengeführt.","Gespeichert.","Änderung für diese Sitzung übernommen. Der Browserspeicher ist nicht verfügbar.","Datei, Passphrase oder Eingabe prüfen.","Sicherung heruntergeladen.","Zusatzdaten aus dem früheren Lernstudio","Lokale Zusatzdaten übernehmen","Archivdatei herunterladen","Notiz","Elternkurs","Expedition","Frühere Lernschritte","Fuchs,Eule,Wal,Stern,Blatt,Mond,Roboter","Violett,Mint,Gold,Blau,Rosa,Petrol","Umlaufbahn"],
  en: ["My appearance","Display name","Avatar","Profile color","Save","Choose your own picture","PNG, JPEG or WebP up to 2 MiB. This device saves a square 96 × 96 pixel crop.","Remove picture","Private profile ID","Encrypted backup","Passphrase (at least 10 characters)","Download encrypted file","Restore encrypted file","You need both the file and passphrase to restore. Import replaces the open profile’s name, picture and ID with the saved ones and combines learning progress.","Saved.","Available for this session. Browser storage is unavailable.","Check the file, passphrase or input.","Backup downloaded.","Previous learning records","Import local records","Download archived file","Note","Parent course","Expedition","Previous learning steps","Fox,Owl,Whale,Star,Leaf,Moon,Robot","Violet,Mint,Gold,Blue,Rose,Teal","Orbit"],
  ar: ["مظهر ملفي","الاسم المعروض","الرمز الشخصي","لون الملف","حفظ","اختيار صورة من جهازي","صورة PNG أو JPEG أو WebP حتى 2 ميبيبايت. يحفظ الجهاز جزءًا مربعًا من الصورة بحجم 96 × 96 بكسل.","حذف الصورة","معرّف الملف الخاص","نسخة احتياطية مشفّرة","عبارة المرور (10 محارف على الأقل)","تنزيل ملف مشفّر","استعادة ملف مشفّر","تحتاج إلى الملف وعبارة المرور لاستعادته. يستبدل الاستيراد اسم الملف الشخصي المفتوح وصورته ومعرّفه بالقيم المحفوظة، ويدمج تقدّمك في التعلّم.","تم الحفظ.","حُفظ لهذا الاستخدام فقط. التخزين في المتصفح غير متاح.","تحقّق من الملف أو عبارة المرور أو البيانات المدخلة.","تم تنزيل النسخة الاحتياطية.","سجلّات التعلّم السابقة","استيراد السجلّات المحلية","تنزيل ملف من الأرشيف","ملاحظة","دورة الوالدين","رحلة استكشافية","خطوات تعلّم سابقة","ثعلب,بومة,حوت,نجمة,ورقة,قمر,روبوت","بنفسجي,نعناعي,ذهبي,أزرق,وردي,أخضر مزرق","مدار"],
  ru: ["Мой облик","Имя в профиле","Аватар","Цвет профиля","Сохранить","Выбрать своё изображение","PNG, JPEG или WebP до 2 МиБ. На устройстве сохраняется квадратный фрагмент 96 × 96 пикселей.","Убрать изображение","Личный идентификатор профиля","Зашифрованная резервная копия","Парольная фраза (от 10 символов)","Скачать зашифрованный файл","Восстановить из зашифрованного файла","Для восстановления нужны файл и парольная фраза. Имя, изображение и идентификатор открытого профиля заменяются данными из файла. Прогресс обучения объединяется.","Сохранено.","Доступно только в этом сеансе. Хранилище браузера недоступно.","Проверьте файл, парольную фразу или введённые данные.","Резервная копия скачана.","Записи из прежней платформы","Импортировать локальные записи","Скачать файл из архива","Заметка","Курс для родителей","Экспедиция","Прежние учебные шаги","Лиса,Сова,Кит,Звезда,Лист,Луна,Робот","Фиолетовый,Мятный,Золотой,Синий,Розовый,Бирюзовый","Орбита"]
};
const archiveNames={
  de:["Codeentwürfe","Marketingprojekt","Frühere Profilgestaltung"],en:["Code drafts","Marketing project","Previous appearance"],
  ar:["مسودات الشيفرة","مشروع التسويق","مظهر الملف السابق"],ru:["Черновики кода","Маркетинговый проект","Прежнее оформление"]
};
const characterWords={
  de:{choose:"Wähle deine Figur",done:"Fertig",needName:"Gib deiner Figur einen Namen.",more:"Bild und Sicherung"},
  en:{choose:"Choose your character",done:"Done",needName:"Give your character a name.",more:"Picture and backup"},
  ar:{choose:"اختر شخصيتك",done:"تم",needName:"اختر اسمًا لشخصيتك.",more:"الصورة والنسخة الاحتياطية"},
  ru:{choose:"Выбери персонажа",done:"Готово",needName:"Дай персонажу имя.",more:"Изображение и копия"}
};
const symbols = ["🪐","🦊","🦉","🐋","⭐","🍃","🌙","🤖"];
export function avatarSymbol(key) {
  return symbols[avatars.indexOf(key)] ?? symbols[0];
}
export function paintPortrait(picture, {avatar, color, image}) {
  picture.dataset.profileColor=color;
  if(image){
    const canvas=element("canvas");
    try{drawPortrait(canvas,image);picture.replaceChildren(canvas);return;}catch{}
  }
  picture.textContent=avatarSymbol(avatar);
}
function element(tag, text) {
  const node=document.createElement(tag);
  if(text!==undefined) node.textContent=text;
  return node;
}
function control(label, input) {
  const field=element("label",label+" ");
  input.setAttribute("aria-label",label);
  field.append(input);
  return field;
}
function action(text, onclick) {
  const b=element("button",text);
  b.type="button";b.className="button simple";b.addEventListener("click",onclick);return b;
}
function download(text,name) {
  const a=element("a");
  const url=URL.createObjectURL(new Blob([text],{type:"application/json"}));
  a.href=url;a.download=name;document.body.append(a);a.click();a.remove();
  setTimeout(()=>URL.revokeObjectURL(url),2000);
}

export function mountProfileCard(host,profile,language,options={}) {
  const [appearance, nameLabel, avatarLabel, colorLabel, save, choosePhoto, photoHint, removePhoto, localId,
    encryptedBackup, passLabel, downloadLocked, restoreLocked, backupHelp, saved, temporary, invalid, downloaded,
    previousRecords, importRecords, downloadRecord, note, parentCourse, expedition, previousSteps,
    avatarList, colorList, orbit] = words[language] ?? words.de;
  const section=element("section");
  section.className="profile-card";
  const prompt=characterWords[language] ?? characterWords.de;
  const picture=element("span");
  picture.className="profile-portrait";
  picture.setAttribute("aria-hidden","true");
  const name=element("input");
  name.type="text";name.autocomplete="nickname";name.maxLength=40;name.required=true;
  const avatarNames=[orbit,...avatarList.split(",")];
  const avatar={value:"orbit"}, color={value:"violet"};
  const avatarGrid=element("div");avatarGrid.className="character-grid";avatarGrid.setAttribute("role","group");avatarGrid.setAttribute("aria-label",avatarLabel);
  const avatarButtons=avatars.map((key,i)=>{
    const choice=action(avatarNames[i],()=>{avatar.value=key;useCustomImage=false;draftDirty=true;paintAvatar(profile.snapshot().identity);});
    choice.className="character-option";choice.replaceChildren(element("span",symbols[i]),element("small",avatarNames[i]));
    choice.setAttribute("aria-label",avatarNames[i]);avatarGrid.append(choice);return choice;
  });
  const colorGrid=element("div");colorGrid.className="color-grid";colorGrid.setAttribute("role","group");colorGrid.setAttribute("aria-label",colorLabel);
  const colorNames=colorList.split(",");
  const colorButtons=colors.map((key,i)=>{
    const choice=action(colorNames[i],()=>{color.value=key;draftDirty=true;paintAvatar(profile.snapshot().identity);});
    choice.className="color-option";choice.dataset.profileColor=key;choice.setAttribute("aria-label",colorNames[i]);choice.textContent="";
    colorGrid.append(choice);return choice;
  });
  const id=element("bdi");
  const photo=element("input");photo.type="file";photo.accept="image/png,image/jpeg,image/webp";photo.hidden=true;
  const cipher=element("input");cipher.type="file";cipher.accept=".json,application/json";cipher.hidden=true;
  const pass=element("input");pass.type="password";pass.autocomplete="off";pass.maxLength=512;
  const status=element("p");status.setAttribute("role","status");
  const folder=element("div");
  let living=true, busy=false, revision=0, owner="", draftDirty=false, useCustomImage=false;
  function paintAvatar(identity) {
    paintPortrait(picture,{avatar:avatar.value,color:color.value,image:useCustomImage?identity.image:null});
    avatarButtons.forEach((choice,i)=>choice.setAttribute("aria-pressed",String(avatars[i]===avatar.value)));
    colorButtons.forEach((choice,i)=>choice.setAttribute("aria-pressed",String(colors[i]===color.value)));
  }
  function show(state) {
    const identity=state.identity;
    if(!identity?.id)return;
    const key=state.kind+"|"+identity.id;
    const ownerChanged=key!==owner;
    if(ownerChanged){revision++;pass.value="";status.textContent="";owner=key;draftDirty=false;}
    if(ownerChanged || !draftDirty){name.value=identity.alias;avatar.value=identity.avatar;color.value=identity.color;useCustomImage=Boolean(identity.image);}
    id.textContent=identity.id;paintAvatar(identity);
    folder.replaceChildren();
    for(const text of profile.legacyArchive()){
      const data=JSON.parse(text);
      const extras=["lernstudio.code-drafts.v1","lernstudio.marketing.v1","lernstudio.appearance.v1"];
      const extra=extras.indexOf(data.format);
      const n=extra>=0?(archiveNames[language] ?? archiveNames.de)[extra]:data.schema?note:data.format==="lernstudio.eltern.progress"?parentCourse:data.solved?expedition:previousSteps;
      const row=element("p");
      row.append(document.createTextNode((data.title||n)+" "),action(downloadRecord,()=>download(text,"lernarchiv.json")));
      folder.append(row);
    }
    remove.hidden=!identity.image;
  }
  function result(state) {status.textContent=state.persistent?saved:temporary;}
  function failure(){status.textContent=invalid;}
  name.addEventListener("input",()=>{draftDirty=true;});
  const remove=action(removePhoto,async()=>{try{const state=await profile.setImage(null);useCustomImage=false;show(state);result(state);}catch{failure();}});
  const preferences=action(prompt.done,async()=>{
    if(busy)return;
    const alias=name.value.trim();
    if(!alias){status.textContent=prompt.needName;name.focus();return;}
    const epoch=revision, old=profile.snapshot().identity;
    busy=true;
    try{
      let state=profile.setIdentity({alias,avatar:avatar.value,color:color.value});
      if(old.image && !useCustomImage)state=await profile.setImage(null);
      if(!living || epoch!==revision)return;
      draftDirty=false;show(state);result(state);options.onComplete?.(state);
    }catch{if(living)failure();}finally{busy=false;}
  });
  photo.addEventListener("change",async()=>{
    const file=photo.files[0];photo.value="";if(!file)return;
    try{const state=await profile.setImage(file);if(living){useCustomImage=true;show(state);result(state);}}catch{if(living)failure();}
  });
  const protect=action(downloadLocked,async()=>{
    if(busy)return;
    const epoch=revision, phrase=pass.value;
    pass.value="";busy=true;
    try{const encrypted=await profile.exportEncrypted(phrase);
      if(!living || epoch!==revision)return;
      download(encrypted,"gratis-lernen-privat.json");status.textContent=downloaded;
    }catch{if(living)failure();}finally{busy=false;}
  });
  cipher.addEventListener("change",async()=>{
    const file=cipher.files[0];cipher.value="";if(!file||busy)return;
    const epoch=revision, phrase=pass.value;
    pass.value="";busy=true;
    try{
      if(file.size>maxEncryptedBackupBytes)throw Error();
      const text=await file.text();if(!living || epoch!==revision)return;
      const state=await profile.importEncrypted(text,phrase,options);
      if(living){result(state);options.onImported?.(state);}
    }catch{if(living)failure();}finally{busy=false;}
  });
  const identity=element("div");identity.className="profile-identity";
  identity.append(picture,element("h2",prompt.choose));
  const nameField=control(nameLabel,name);nameField.className="profile-name";
  const rows=element("div");rows.className="cta-row";
  preferences.className="button violet";rows.append(nameField,preferences);
  const imageActions=element("div");imageActions.className="cta-row";
  imageActions.append(action(choosePhoto,()=>photo.click()),remove,photo);
  const security=element("details");security.append(element("summary",encryptedBackup),element("p",backupHelp));
  const locks=element("div");locks.className="cta-row";
  locks.append(control(passLabel,pass),protect,action(restoreLocked,()=>cipher.click()),cipher);
  security.append(locks);
  const old=element("details");old.append(element("summary",previousRecords),folder);
  const known=profile.legacyFiles();
  if(known.length)old.append(action(importRecords,()=>{
    try{for(const text of known)profile.importProgress(text,options);result(profile.snapshot());}catch{failure();}
  }));
  const ident=element("p",localId+" ");ident.append(id);
  const more=element("details");more.className="profile-secondary";
  const moreContent=element("div");moreContent.className="profile-settings";
  moreContent.append(ident,element("p",photoHint),imageActions,security,old);
  more.append(element("summary",prompt.more),moreContent);
  section.append(identity,avatarGrid,element("p",colorLabel),colorGrid,rows,status,more);
  host.append(section);
  show(profile.snapshot());
  const unsubscribe=profile.subscribe(show);
  return ()=>{living=false;revision++;pass.value="";unsubscribe();section.remove();};
}

