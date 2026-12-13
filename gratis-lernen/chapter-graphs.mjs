// The same axes and scales stay in place while one quantity changes.
const fmt=v=>Math.round(v*100)/100;
const sq=x=>x*x;
const signed=x=>x<0?" − "+Math.abs(x):" + "+x;
function plot(doc,{f,g,points=[],domain=[-5,5,-4,4],text}){
  const [a,b,c,d]=domain, X=x=>10+(x-a)*320/(b-a),Y=y=>155-(y-c)*146/(d-c);
  function shape(tag,attrs){
    const e=doc.createElementNS("http://www.w3.org/2000/svg",tag);
    for(const [k,v] of Object.entries(attrs))e.setAttribute(k,v);
    return e;
  }
  const svg=shape("svg",{viewBox:"0 0 340 164",role:"img","aria-label":text});
  function line(x1,y1,x2,y2,stroke,width=1){
    svg.append(shape("line",{x1,y1,x2,y2,stroke,"stroke-width":width}));
  }
  for(let i=Math.ceil(a);i<=b;i++)line(X(i),Y(c),X(i),Y(d),i?"#274653":"#86a7b3");
  for(let i=Math.ceil(c);i<=d;i++)line(X(a),Y(i),X(b),Y(i),i?"#274653":"#86a7b3");
  function curve(fn,colour){
    const coords=Array.from({length:321},(_,i)=>{
      const x=a+(b-a)*i/320;
      return (i+10)+","+fmt(Y(fn(x)));
    });
    svg.append(shape("polyline",{points:coords.join(" "),stroke:colour,"stroke-width":2.5,fill:"none"}));
  }
  if(g)curve(g,"#ffbf7e");
  curve(f,"#74ebcd");
  for(const [x,y=f(x)] of points)svg.append(shape("circle",{cx:X(x),cy:Y(y),r:4.7,fill:"#fff",stroke:"#16313f","stroke-width":1.5}));
  return svg;
}

export function graphStudies(add){
  function graph(id,prompts,range,study){
    add("matheanfassen-"+id,prompts,range,(n,{doc})=>{
      const state=study(n);
      return [plot(doc,state),state.text];
    });
  }
  graph("0-2",["Kippe die Gerade. Welcher Punkt bleibt fest?","Tilt the line. Which point stays fixed?","أمِل المستقيم. أي نقطة تبقى ثابتة؟","Наклони прямую. Какая точка неподвижна?"],[-3,3,1,.5],
    m=>({f:x=>m*x+1,points:[[0]],text:"y = "+m+"x + 1"}));
  graph("0-3",["Geh ein Stück nach rechts. Wie weit geht es nach oben?","Step right. How far up do you move?","تحرّك يمينًا. كم ترتفع؟","Сделай шаг вправо. На сколько поднимешься?"],[1,4,1],
    h=>({f:x=>2*x,domain:[-1,5,-1,9],points:[[0],[h]],text:"Δx = "+h+"    Δy = "+2*h}));
  graph("0-4",["Verschiebe die Linie parallel. Lies die Höhe bei x = 0 ab.","Slide the line parallel to itself. Read its height at x = 0.","انقل المستقيم موازيًا لنفسه. اقرأ الارتفاع عند x = 0.","Сдвинь прямую параллельно. Найди высоту при x = 0."],[-3,3,2],
    b=>({f:x=>x+b,points:[[0]],text:"f(0) = "+b}));
  graph("0-5",["Setze den Exponenten 2 ein. Welche Hälfte klappt um?","Add the exponent 2. Which side turns up?","أضف الأس 2. أي جهة ترتفع؟","Добавь степень 2. Какая сторона повернётся вверх?"],[0,1,0],
    n=>({f:n?sq:x=>x,points:[[-1],[1]],text:n?"f(x) = x²":"f(x) = x"}));
  graph("1-2",["Kippe die Parabel nach unten und mach sie breiter.","Turn the parabola downwards and widen it.","اقلب القطع المكافئ للأسفل ووسّعه.","Переверни параболу и сделай её шире."],[-2,2,1,.25],
    a=>({f:x=>a*sq(x),points:[[-1],[1]],text:"y = "+a+"x²"}));
  graph("1-3",["Ändere den linearen Term. Wo wandert der Scheitel hin?","Change the linear term. Where does the vertex move?","غيّر الحدّ الخطي. أين ينتقل الرأس؟","Измени линейный член. Куда сместится вершина?"],[-4,4,0],
    b=>({f:x=>sq(x)+b*x+1,points:[[-b/2],[0]],text:"y = x²"+signed(b)+"x + 1"}));
  graph("1-4",["Bring die beiden Nullstellen zusammen.","Bring the two roots together.","اجمع الجذرين.","Сведи корни в одну точку."],[0,3,2,.5],
    a=>({f:x=>sq(x)-sq(a),domain:[-4,4,-10,5],points:[[-a],[a]],text:"x² − "+sq(a)+" = 0    x ∈ {"+(a?-a+", "+a:"0")+"}"}));
  graph("1-5",["Setze den Scheitel genau auf (2, −1).","Place the vertex at (2, −1).","ضع الرأس عند (2، −1).","Поставь вершину в (2, −1)."],[-3,3,-2],
    a=>({f:x=>sq(x-a)-1,points:[[a],[2,-1]],text:"f(x) = (x"+signed(-a)+")² − 1"+(a===2?" ✓":"")}));
  graph("2-1",["Finde die Stelle mit waagerechter Tangente.","Find the horizontal tangent.","جد المماس الأفقي.","Найди горизонтальную касательную."],[-2,2,-1,.25],
    a=>({f:sq,g:x=>2*a*x-a*a,domain:[-3,3,-2,5],points:[[a]],text:"x = "+a+"    m = "+2*a}));
  graph("2-2",["Verbinde zwei Punkte gleicher Höhe.","Join two points at the same height.","صِل نقطتين على الارتفاع نفسه.","Соедини точки на одной высоте."],[0,2,0,.25],
    a=>({f:sq,g:x=>(a-1)*(x+1)+1,points:[[-1],[a]],domain:[-3,3,-2,5],text:"x₁ = −1   x₂ = "+a+"   m = "+(a-1)}));
  graph("2-3",["Lass den Abstand h schrumpfen. Wohin strebt die Steigung?","Shrink h. What slope does the secant approach?","قلّل h. إلى أين يقترب الميل؟","Уменьшай h. К чему стремится наклон?"],[.01,1,1,.01],
    h=>({f:sq,g:x=>(2+h)*(x-1)+1,points:[[1],[1+h]],domain:[-2,3,-1,5],text:"h = "+h+"    m = "+fmt(2+h)}));
  graph("2-4",["Vergleiche die Höhe mit der Steigung am selben x.","Compare height and slope at the same x.","قارن الارتفاع والميل عند x نفسها.","Сравни высоту и наклон при одном x."],[-2,2,-1,.25],
    a=>({f:sq,g:x=>2*x,points:[[a],[a,2*a]],domain:[-3,3,-5,5],text:"f = "+fmt(a*a)+"    f′ = "+2*a}));
  graph("2-5",["Erhöhe die Potenz. Wo erscheint der alte Exponent?","Raise the power. Where does the old exponent go?","زد الأسّ. أين يظهر الأسّ السابق؟","Увеличь степень. Куда переходит прежний показатель?"],[2,5,2],
    n=>({f:x=>x**n,g:x=>n*x**(n-1),domain:[-2,2,-6,6],points:[[1,n]],text:"f(x) = x^"+n+"    f′(x) = "+n+"x^"+(n-1)}));
  graph("3-2",["Lege die Zinsen zehn Jahre lang wieder an.","Reinvest interest for ten years.","أعد استثمار الفوائد عشر سنوات.","Реинвестируй проценты десять лет."],[0,10,1],
    t=>({f:x=>1.1**x,domain:[0,10,0,3],points:[[t]],text:"100 € × 1.10^"+t+" = "+fmt(100*1.1**t)+" €"}));
  graph("3-3",["Vergleiche jedes Jahr +1 mit einer Verdopplung.","Compare adding one each year with doubling.","قارن إضافة واحد سنويًا بالمضاعفة.","Сравни прибавление единицы за год с удвоением."],[0,4,1],
    t=>({f:x=>2**x,g:x=>1+x,domain:[0,4,0,17],points:[[t],[t,t+1]],text:"2^"+t+" = "+2**t+"     1 + "+t+" = "+(1+t)}));
  graph("4-1",["Folge der Welle bis zur nächsten Wiederholung.","Follow the wave to the next repetition.","تتبّع الموجة حتى تكرارها.","Пройди волну до следующего повторения."],[0,720,45,15],
    a=>({f:Math.sin,domain:[0,4*Math.PI,-2,2],points:[[a*Math.PI/180]],text:"sin("+a+"°) ≈ "+fmt(Math.sin(a*Math.PI/180))}));
  graph("4-2",["Verdichte die Welle bei unveränderter Höhe.","Pack in more cycles without changing height.","زِد عدد الموجات دون تغيير الارتفاع.","Умести больше волн, сохранив высоту."],[1,5,1],
    n=>({f:x=>2*Math.sin(n*x),domain:[0,2*Math.PI,-3,3],points:[[Math.PI/2/n]],text:"y = 2 sin("+n+"x)"}));
  graph("4-3",["Schiebe den Sinus auf den Cosinus.","Shift the sine to match the cosine.","أزِح الجيب ليطابق جيب التمام.","Сдвинь синус до совпадения с косинусом."],[0,180,0,15],
    a=>({f:x=>Math.sin(x+a*Math.PI/180),g:Math.cos,domain:[-Math.PI,Math.PI,-2,2],points:[[0]],text:"sin(x + "+a+"°) "+(a===90?"≡":"≢")+" cos(x)"}));
  graph("5-1",["Setze den Punkt auf die x-Achse.","Move the point onto the x-axis.","انقل النقطة إلى محور x.","Поставь точку на ось x."],[0,4,1,.5],
    x=>({f:a=>2*a-4,domain:[-1,5,-5,5],points:[[x]],text:"2 × "+x+" − 4 = "+(2*x-4)}));
  graph("5-2",["Lass die Nullstellen verschwinden.","Make the roots disappear.","اجعل الجذور تختفي.","Сдвинь график так, чтобы корни исчезли."],[-3,3,-2],
    c=>({f:x=>sq(x)+c,points:c<0?[[-Math.sqrt(-c)],[Math.sqrt(-c)]]:c===0?[[0]]:[],text:"y = x²"+signed(c)+"    ·    "+(c>0?"∅":c===0?"x = 0":"x = ±√"+(-c))}));
  graph("5-3",["Finde den Punkt, an dem die Differenz null wird.","Find where the difference is zero.","جد أين يصبح الفرق صفرًا.","Найди точку с нулевой разностью."],[-1,3,0,.25],
    x=>({f:a=>a,g:a=>2-a,points:[[x],[x,2-x]],text:"x = "+x+"    Δy = "+(2*x-2)}));
  graph("master-1",["Welche Kurven gehen durch den Ursprung?","Which curves pass through the origin?","أي المنحنيات تمرّ بنقطة الأصل؟","Какие кривые проходят через начало координат?"],[0,3,0],
    i=>({f:[x=>x,sq,Math.sin,x=>2**x][i],points:[[0]],text:"y = "+["x","x²","sin(x)","2^x"][i]}));
  graph("master-2",["Verschiebe die Klammer. Wie wandert das Minimum?","Move the bracket. How does the minimum shift?","حرّك القوس. أين تنتقل القيمة الصغرى؟","Перенеси скобку. Куда сместится минимум?"],[0,1,0],
    n=>({f:n?x=>sq(x+1):x=>sq(x)+1,points:[[n?-1:0]],text:n?"y = (x + 1)²":"y = x² + 1"}));
  graph("master-3",["Triff beide weißen Punkte mit einer Geraden.","Pass a line through both white points.","مرّر مستقيمًا بالنقطتين البيضاوين.","Проведи прямую через обе белые точки."],[-3,3,-1,.5],
    m=>({f:x=>m*x-1,points:[[0,-1],[2,3]],text:"y = "+m+"x − 1"+(m===2?" ✓":"")}));
}
