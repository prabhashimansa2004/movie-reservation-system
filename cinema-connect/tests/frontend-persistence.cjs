// Tests the real AppContext against an API double. This does NOT prove SQL Server persistence.
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const assert = require('node:assert/strict');
const ts = require('typescript');
const calls=[];const errors=[];const state=[];let cursor=0;
let fail=false;let failRead=false;
const db={movies:[],halls:[],shows:[],promotions:[],reviews:[],bookings:[],playlists:[],history:[],tickets:[]};
const user={id:42,name:'Test Customer',email:'test@example.test',role:'CUSTOMER',phone:'',city:'',preferredGenres:'Drama'};
const react={createContext:()=>({}),useContext:()=>null,useEffect:()=>{},useState:(initial)=>{const index=cursor++;if(!(index in state))state[index]=typeof initial==='function'?initial():initial;return [state[index],value=>{state[index]=typeof value==='function'?value(state[index]):value;}];}};
const get=(key)=>async()=>{if(failRead)throw {message:'Refresh unavailable'};return {data:structuredClone(db[key])};};
const write=(name,key)=>async(...args)=>{calls.push([name,...structuredClone(args)]);if(fail)throw {message:'Database unavailable'};if(name.endsWith('.remove'))db[key]=db[key].filter(x=>String(x.id)!==String(args[0]));else if(name.endsWith('.create'))db[key].push({...args[0],id:101});else if(name.endsWith('.update'))db[key]=db[key].map(x=>String(x.id)===String(args[0])?{...args[1],id:x.id}:x);return {data:{id:101}};};
const services={
 authService:{login:async p=>{calls.push(['login',p])},logout:async()=>{}},
 profileService:{me:async()=>({data:user})},
 movieService:{getAll:get('movies'),create:write('movie.create','movies'),update:write('movie.update','movies'),remove:write('movie.remove','movies')},
 theatreService:{getAllHalls:get('halls'),getTheatres:async()=>({data:[{id:7,name:'Existing theatre'}]}),getLayout:async()=>({data:[{id:700,price:850}]}),createHall:write('hall.create','halls'),updateHall:write('hall.update','halls')},
 showtimeService:{getAll:get('shows'),create:write('show.create','shows'),update:write('show.update','shows')},
 promotionService:{getAll:get('promotions'),create:write('promotion.create','promotions'),update:write('promotion.update','promotions')},
 reviewService:{getAll:get('reviews'),create:async(...a)=>{calls.push(['review.create',...a]);return {data:{id:11}};},update:write('review.update','reviews')},
 bookingService:{getAll:get('bookings'),reserve:async p=>{calls.push(['reserve',p]);if(fail)throw {message:'Seat unavailable'};return {data:{bookingId:100}};}},
 watchlistService:{getPlaylists:get('playlists')},streamingService:{history:get('history')},supportService:{myTickets:get('tickets')},paymentService:{}
};
const source=fs.readFileSync(path.join(__dirname,'../src/context/AppContext.tsx'),'utf8')+'\nexport { useAppState };';
const compiled=ts.transpileModule(source,{compilerOptions:{module:ts.ModuleKind.CommonJS,jsx:ts.JsxEmit.ReactJSX,target:ts.ScriptTarget.ES2022}}).outputText;
const exportsObject={};
vm.runInNewContext(compiled,{exports:exportsObject,require:n=>n==='react'?react:n==='react/jsx-runtime'?{jsx:()=>null,jsxs:()=>null}:n==='sonner'?{toast:{error:m=>errors.push(m)}}:n==='@/services/api'?services:{},console});
const render=()=>{cursor=0;return exportsObject.useAppState();};
let count=0;const check=(value,message)=>{assert.ok(value,message);console.log('PASS',message);count++;};
(async()=>{
 let app=render();check(app.movies.length===0 && app.bookings.length===0,'No seeded business records before API load');
 db.movies=[{id:9,title:'Persisted',rating:'PG',releaseDate:'2026-01-01',durationMins:100,castJson:'[]'}];
 db.halls=[{id:5,theatreId:7,theatre:'Existing theatre',name:'Hall',totalRows:3,totalCols:4}];
 db.promotions=[{id:6,code:'SAVE',type:'percentage',discount:10,active:true,banner:false,startsOn:'2026-01-01',endsOn:'2027-01-01'}];
 await app.login({email:user.email,password:'test'});app=render();check(app.user.id===42 && app.movies[0].id==='9','Session identity and server-generated IDs loaded');
 fail=true;const before=app.movies[0].title;check(await app.saveMovie({...app.movies[0],title:'Unsaved'})===false,'Failed PUT reported as failure');app=render();check(app.movies[0].title===before,'Failed PUT does not create phantom UI data');
 fail=false;await app.saveMovie({...app.movies[0],title:'Updated'});app=render();check(app.movies[0].title==='Updated','Successful PUT is followed by API read');
 check(calls.some(c=>c[0]==='movie.update'&&c[2].rating==='PG'),'Movie certificate sent as backend string, not numeric review score');
 await app.saveMovie({...app.movies[0],id:'draft',title:'New'});app=render();check(app.movies.some(m=>m.id==='101'),'POST replaces draft ID with database ID');
 await app.saveHall(app.halls[0]);check(calls.some(c=>c[0]==='hall.update'&&c[1]==='5'),'Hall edits use PUT rather than duplicate POST');
 await app.savePromotion({...app.promotions[0],active:false});check(calls.some(c=>c[0]==='promotion.update'&&c[2].active===false),'Promotion toggle persists false through PUT');
 await app.addBooking({showtimeId:'88',seats:['701','704'],paymentMethod:'bank_slip',slipUrl:'data:image/png;base64,AA==',promoCode:'SAVE'});
 const request=calls.find(c=>c[0]==='reserve')[1];check(request.userId===42&&request.showId===88&&request.seatIds.join(',')==='701,704','Reservation sends actual customer, show and seat IDs');
 check(request.paymentMethod==='BANK_SLIP','Bank-slip reservation uses the backend payment enum name');
 check(request.promoCode==='SAVE'&&request.slipImageUrl.startsWith('data:image/png'),'Promotion code and receipt included in atomic reservation');
 fail=true;check(await app.addBooking({showtimeId:'88',seats:['701'],paymentMethod:'card'})===false,'Reservation failure is not acknowledged as saved');fail=false;
 await app.deleteMovie('9');await render().deleteMovie('101');app=render();check(app.movies.length===0,'Empty GET after final DELETE stays empty without restoring seeds');
 check(errors.includes('Database unavailable'),'Backend error exposed to the user');
 failRead=true;check(await app.saveMovie({id:'new-draft',title:'Committed',year:2026,certificate:'PG'})===true,'Acknowledged write remains successful when subsequent GET fails');failRead=false;
 check(db.movies.some(m=>m.title==='Committed'),'Committed record is not lost on refresh failure');
 console.log(`${count} API-boundary checks passed (API double; no live database).`);
})().catch(e=>{console.error(e);process.exitCode=1;});
