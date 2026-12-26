// Fictional semester fixture. Stable foreign keys let the UI and server use one source.
export const m5Actors={student:{id:'s1',role:'student'},instructor:{id:'teacher1',role:'instructor'},affairs:{id:'office1',role:'affairs'}};
export const m5Pilot='cs201-a';
export const m5Term={id:'demo-term',title:['فصل تدريبي','Practice semester'],planId:'cs-demo'};
export const m5Sections=[
 {id:m5Pilot,termId:m5Term.id,courseId:'cs201',code:'CS 201',name:['هياكل البيانات، شعبة أ','Data Structures, section A'],instructorId:'teacher1',slot:[1,'09:00','10:00'],room:'204',needs:'CS 101'},
 {id:'ux210-a',termId:m5Term.id,courseId:'ux210',code:'UX 210',name:['أساسيات تجربة المستخدم','UX Fundamentals'],instructorId:'teacher2',slot:[1,'09:30','10:30'],room:'106',needs:null},
 {id:'db220-a',termId:m5Term.id,courseId:'db220',code:'DB 220',name:['قواعد البيانات','Databases'],instructorId:'teacher2',slot:[2,'11:00','12:00'],room:'106',needs:'CS 101'},
 {id:'cs340-a',termId:m5Term.id,courseId:'cs340',code:'CS 340',name:['مشروع برمجي متقدم','Advanced Software Project'],instructorId:'teacher2',slot:[3,'11:00','12:00'],room:'106',needs:'CS 201'}
];
export const m5Modules=[{id:'unit1',sectionId:m5Pilot,name:['هياكل خطية','Linear structures']}];
export const m5PlanItems=[
 {code:'CS 101',title:['أساسيات البرمجة','Programming Fundamentals'],credits:3,needs:null},
 {code:'CS 201',title:['هياكل البيانات','Data Structures'],credits:4,needs:'CS 101'},
 {code:'CS 310',title:['تصميم الخوارزميات','Algorithm Design'],credits:3,needs:'CS 201'},
 {code:'CS 490',title:['مشروع التخرج','Capstone'],credits:3,needs:'CS 310'},
];
export const m5AssignmentText={title:['واجب تتبّع المكدّس','Stack trace assignment'],instructions:['ابدأ بمكدّس فارغ. نفّذ push(A)، ثم push(B)، ثم pop(). اكتب الحالة بعد كل خطوة واذكر ما أعادته pop(). استخدم نصاً تدريبياً فقط.','Start with an empty stack. Run push(A), push(B), then pop(). Write the state after each step and what pop() returned. Use sample text only.'],rubric:[['صحة تتبّع العمليات: ٦ نقاط','Correct trace: 6 points'],['تفسير النتيجة: ٤ نقاط','Explanation: 4 points']]};
export const m5Bank=[
 {id:'stack',prompt:['أي عنصر يخرج أولاً من المكدّس؟','Which item leaves a stack first?'],options:[['الأقدم','Oldest'],['الأحدث','Newest'],['الأصغر','Smallest']],correct:1},
 {id:'queue',prompt:['ماذا يحدث أولاً في طابور FIFO؟','What happens first in a FIFO queue?'],options:[['يخرج أول عنصر دخل','The first item added leaves first'],['يخرج آخر عنصر دخل','The last item added leaves first'],['تُفرز العناصر','Items are sorted']],correct:0},
];
export const m5Sources=[
 {id:'m5',title:['ورقة تمارين: التعقيد والأشجار، السؤال ٣','Worksheet: complexity and trees, question 3'],terms:['stack','lifo','مكدس','مكدسات','pop','push'],excerpt:['بعد إدخال A ثم B ثم C في مكدّس، احذف عنصرًا ثم أضف D. ترتيب حذف الباقي: D ثم B ثم A.','Push A, B and C onto a stack. Pop once, then push D. The remaining items come out in this order: D, B, A.'],href:'#/courses/cs201/materials'},
 {id:'m6',title:['شرائح التعقيد والأشجار، الشريحة ١','Complexity & tree slides, slide 1'],terms:['complexity','linear','o(n)','تعقيد','خطي','خطيه'],excerpt:['المرور الواحد يزور n عناصر. مضاعفة عدد العناصر تضاعف عدد الزيارات: O(n).','A single pass visits n items. Double the inputs and the visits double: O(n).'],href:'#/courses/cs201/materials'},
];
export const m5Support=[
 {id:'aid',title:['الإرشاد الأكاديمي','Academic advising'],desc:['حجز موعد تدريبي لمراجعة خطتك.','Try booking a practice appointment to review your study plan.'],slots:[['الأحد ١٠:٠٠','Sunday 10:00'],['الثلاثاء ١٢:٠٠','Tuesday 12:00']]},
 {id:'desk',title:['مركز المساعدة','Help center'],desc:['أرسل تذكرة تدريبية لعرض سير الدعم، بلا بيانات شخصية.','Create a practice ticket without personal data to try the support flow.']},
 {id:'rooms',title:['دليل الحرم والقاعات','Campus and room guide'],desc:['مبنى ٧: قاعة ٢٠٤. مبنى ٢: قاعة ١٠٦. مواقع توضيحية فقط.','Building 7: Room 204. Building 2: Room 106. Illustrative locations only.']},
 {id:'office',title:['ساعات المكتب','Office hours'],desc:['شعبة CS 201: الاثنين ١١:٠٠ إلى ١٢:٠٠، قاعة ٢٠٤ في هذه العينة.','CS 201 section A: Monday 11:00 to 12:00, Room 204 in this sample.']},
 {id:'library',title:['رابط المكتبة','Library link'],desc:['لا يوجد رابط لمكتبة جامعة معتمدة في العرض. يمكنك تصفّح المراجع التجريبية للمقرر.','No institutional library link is configured. Browse sample course materials instead.']},
];
