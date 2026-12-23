# Optional integration test: start python -m http.server 8799 in the repo root.
# Install Playwright + Chromium; this uses an isolated synthetic browser context.
import os
from playwright.sync_api import sync_playwright
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=os.environ.get('DU_CHROMIUM'),args=['--no-sandbox'])
 page=b.new_page(viewport={'width':390,'height':844},is_mobile=True,has_touch=True)
 errors=[]
 page.on('pageerror',lambda e: errors.append(str(e)))
 page.goto(os.environ.get('DU_TEST_URL','http://127.0.0.1:8799/'),wait_until='domcontentloaded')
 page.wait_for_function("typeof duCalendarHydrated!=='undefined' && duCalendarHydrated && complexes.some(x=>x.id==='fuji_cindy')",timeout=30000)
 print('version',page.locator('#logoVersion').inner_text(), 'errors',errors)
 print(page.evaluate("()=>({c:complexes.find(x=>x.id==='fuji_cindy').name, plan:complexes.find(x=>x.id==='fuji_cindy').exercises.map(x=>[x.exId,x.reps]), boot:duCalendarHydrated})"))
 # Launch real library preview and press its actual start button
 page.evaluate("()=>{fujiDismissSplash();store.set('execTimerOptions',{sound:false,prep:5},true);fujiDetail('fuji_cindy')}")
 print(page.locator('#m-fuji-detail button').all_text_contents())
 page.locator('#m-fuji-detail button').filter(has_text='Старт').first.evaluate('(e)=>e.click()')
 page.wait_for_function("!!amrapRun",timeout=5000)
 print('active',page.evaluate("()=>({id:amrapRun.calendarEntry?.id,ready:amrapRun.ready})"))
 # Accelerate clock during synthetic workout, no real records.
 page.evaluate("()=>{amrapRun.start=Date.now()-1150000;amrapRun.lapStart=amrapRun.start;workoutClock.startedAt=amrapRun.start-10000;updateAmrap()}")
 for i in range(45):
  page.evaluate("()=>addAmrapReps()")
 page.evaluate("()=>finishAmrap(amrapRun.start+amrapRun.limit*1000)")
 print('summary',page.locator('#execBody').inner_text()[:1000],page.locator('#execFooter').inner_text())
 page.locator('#execFooter button').first.evaluate('(e)=>e.click()')
 page.wait_for_function("duPendingSave===null",timeout=10000)
 print('saved',page.evaluate("()=>({h:duCalendarState.fujiHistory.map(x=>({reps:x.reps,rounds:x.rounds,calendarId:x.calendarId,seconds:x.seconds})),day:duWorkoutDay(isoDate(TODAY))})"))
 print('errors',errors)
 assert page.evaluate("()=>duCalendarState.fujiHistory.length===1 && duCalendarState.fujiHistory[0].reps===450 && duCalendarState.fujiHistory[0].rounds===15")
 # manual calendar entry, including previously completed rounds
 result=page.evaluate("""async()=>{const day=isoDate(TODAY),id='synthetic-manual',plan=complexes.find(x=>x.id==='fuji_cindy'),block={type:'rounds',name:'Сидни',time:1200,blockEx:plan.exercises};await duUpdateTrainings(ts=>[...ts,{id,name:'Сидни',time:'16:00',startDate:day,endDate:day,days:[TODAY.getDay()],exercises:[block]}]);const answers=['15','20'];askPrompt=async()=>answers.shift();await toggleTrain(id);const c=completions[day][id],tr=trainings.find(t=>t.id===id);return {c,result:du24Result(tr,c,day),exercise:du229Rows('cindy_0'),day:duWorkoutDay(day)}}""")
 print('manual',result['c']['xpAwarded'],result['result']['total'])
 assert result['c']['xpAwarded']==20 and result['result']['total']==450
 assert any(x['reps']==75 for x in result['exercise'])
 # create byte-identical old retry duplicates + another distinct real session; only copies omitted from calculations.
 print('dedup',page.evaluate("""async()=>{const day=isoDate(TODAY),r={id:'legacy',name:'Legacy',date:new Date().toISOString(),mode:'amrap',rounds:2,reps:60,seconds:1200};await duMutateCalendar(s=>({...s,fujiHistory:[r,r,r,{...r,date:new Date(Date.now()+1).toISOString()},...s.fujiHistory]}));return {raw:duCalendarState.fujiHistory.length,unique:duUniqueWorkoutHistory().length,day:duWorkoutDay(day)}}"""))
 assert page.evaluate("()=>duCalendarState.fujiHistory.length===5&&duUniqueWorkoutHistory().length===3")
 page.reload(wait_until='domcontentloaded');page.wait_for_function("duCalendarHydrated")
 assert page.evaluate("()=>duCalendarState.fujiHistory.length===5&&duUniqueWorkoutHistory().length===3")
 print('reload passed; errors',errors)
 assert page.evaluate("()=>Object.values(completions[isoDate(TODAY)]).some(c=>c.elapsedSeconds===1210&&c.xpAwarded>20)")
 page.evaluate("""async()=>{const source=duCalendarState.fujiHistory.find(r=>r.id==='fuji_cindy'),r={...source,date:new Date(Date.now()+3000).toISOString(),calendarId:undefined,calendarDate:undefined,elapsedSeconds:1210};r.exerciseStats=r.exerciseStats.map(({exId,...row})=>row);await duMutateCalendar(s=>({...s,fujiHistory:[...Array(13).fill(r),...s.fujiHistory]}));selectDate(TODAY);renderTrainings()}""")
 page.on('dialog',lambda d:d.accept())
 restore=page.get_by_role('button',name='Восстановить результат из истории',include_hidden=True)
 assert restore.count()==1,restore.count()
 restore.evaluate('(e)=>e.click()')
 page.wait_for_function("completions[isoDate(TODAY)]['synthetic-manual'].actualEndedAt")
 restored=page.evaluate("()=>({raw:duCalendarState.fujiHistory.length,unique:duUniqueWorkoutHistory().length,manual:completions[isoDate(TODAY)]['synthetic-manual'],day:duWorkoutDay(isoDate(TODAY)),linked:duUniqueWorkoutHistory().filter(r=>r.calendarId==='synthetic-manual').length})")
 assert restored['raw']==18 and restored['unique']==4 and restored['linked']==1,restored
 assert restored['manual']['xpAwarded']==20.17 and restored['manual']['elapsedSeconds']==1210
 assert restored['manual']['exercises'][0]['reps']==75
 print('recovery passed; raw history preserved; distinct count',restored['day']['count'])
 x=page.evaluate("""async()=>{const r={id:'retry-test',name:'Test',mode:'reps',date:new Date().toISOString(),seconds:45,reps:5};const first=await fujiSaveResult(r),second=await fujiSaveResult(r);return [first,second,duCalendarState.fujiHistory.filter(x=>x.id==='retry-test').length]}""")
 assert x==[True,True,1],x
 print('legacy async save and retry passed',x,'errors',errors)
 assert not errors,errors
 b.close()
