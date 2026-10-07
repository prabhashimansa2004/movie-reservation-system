// Executes real components with hook/router/API doubles. No browser or live SQL Server.
const fs=require('fs'),path=require('path'),vm=require('vm'),ts=require('typescript'),assert=require('assert/strict');
const urlExports={};vm.runInNewContext(ts.transpileModule(fs.readFileSync(path.join(__dirname,'../src/lib/media-url.ts'),'utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS}}).outputText,{exports:urlExports,URL});
let passed=0;const check=(x,m)=>{assert.ok(x,m);console.log('PASS',m);passed++};
function harness(file,app={},api={},movie={id:'10',title:'Movie',durationMins:90}){
 let state=[],cursor=0,effects=[],loader=()=>({movie});
 const react={useState(initial){const i=cursor++;if(!(i in state))state[i]=typeof initial==='function'?initial():initial;return[state[i],v=>state[i]=typeof v==='function'?v(state[i]):v]},useMemo:f=>f(),useEffect(f,deps){const i=cursor++;if(!state[i]||JSON.stringify(state[i])!==JSON.stringify(deps)){state[i]=deps;effects.push(f);}}};
 const jsx=(type,props)=>({type,props:props||{}});
 const componentStubs=new Proxy({},{get:(_,key)=>key});
 const exported={};
 const code=ts.transpileModule(fs.readFileSync(path.join(__dirname,'../src',file),'utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS,jsx:ts.JsxEmit.ReactJSX,target:ts.ScriptTarget.ES2022}}).outputText;
 vm.runInNewContext(code,{exports:exported,require:n=>n==='react'?react:n==='react/jsx-runtime'?{jsx,jsxs:jsx}:n==='@tanstack/react-router'?{createFileRoute:()=>config=>({...config,useLoaderData:loader}),Link:'Link'}:n==='@/context/AppContext'?{useApp:()=>app}:n==='@/services/api'?api:n==='sonner'?{toast:{error:()=>{},success:()=>{}}}:n==='@/lib/media-url'?urlExports:n==='@/lib/mock-data'?{formatLKR:String,faqs:[],GENRES:['Drama'],LANGUAGES:['English']}:n==='@/lib/utils'?{cn:()=>''}:componentStubs,Date,URL,window:{scrollTo(){},confirm:()=>true},setInterval:()=>1,clearInterval(){},console});
 return {render:()=>{cursor=0;return exported.Route ? exported.Route.component() : exported.MoviePoster({movie})},effects:async()=>{const todo=effects;effects=[];for(const f of todo)f();await new Promise(r=>setImmediate(r));}};
}
const nodes=t=>!t||typeof t!=='object'?[]:[t,...(Array.isArray(t)?t:Object.values(t.props||{})).flatMap(nodes)];
const find=(t,p)=>nodes(t).find(p);const label=t=>nodes(t).flatMap(n=>typeof n.props?.children==='string'?[n.props.children]:[]).join(' ');
(async()=>{
 check(urlExports.mediaUrl(null)==='' && urlExports.mediaUrl('javascript:alert(1)')==='', 'Media URL helper rejects empty and executable links');
 check(urlExports.mediaUrl('https://www.youtube.com/watch?v=abc').startsWith('https:'),'Trailer URLs accept external HTTPS video pages');
 const poster=harness('components/MoviePoster.tsx',{}, {},{id:'10',title:'Movie',posterUrl:'https://example.com/poster.jpg'});
 let imageTree=poster.render();let img=find(imageTree,n=>n.type==='img');check(!!img,'Saved poster URL renders an image');img.props.onError();imageTree=poster.render();check(!find(imageTree,n=>n.type==='img'),'Broken poster falls back to existing artwork');
 const oldPoster=harness('components/MoviePoster.tsx',{}, {},{id:'11',title:'Old movie',posterUrl:null});check(!find(oldPoster.render(),n=>n.type==='img'),'Legacy movie with no poster renders safely');
 let saved;const show={id:'8',movieId:'10',hallId:'2',date:'2030-01-02',startTime:'18:00',endTime:'20:00',price:950,theatre:'Cinema'};
 const app={movies:[{id:'10',title:'Movie',durationMins:105}],halls:[{id:'2',name:'Hall',theatre:'Cinema'}],showtimes:[show],saveShowtime:async s=>(saved=s,{ok:true}),deleteShowtime:async()=>true};
 const sh=harness('routes/staff.showtimes.tsx',app);let tree=sh.render();find(tree,n=>n.props?.['aria-label']==='Edit showtime').props.onClick();tree=sh.render();
 check(find(tree,n=>n.props?.id==='start').props.value==='18:00','Show edit loads existing time');
 check(find(tree,n=>n.props?.id==='end').props.value==='20:00','Show edit preserves stored end time');
 check(!label(tree).includes('Schedule Clash Detected!'),'Show overlap check excludes the edited show');
 find(tree,n=>n.props?.id==='price').props.onChange({target:{value:'1200'}});tree=sh.render();await find(tree,n=>n.type==='Button'&&n.props.children?.some?.(x=>x==='Save changes')).props.onClick();
 check(saved.id==='8'&&saved.price===1200,'Show save retains database ID and edited price');
 const ha=harness('routes/staff.halls.tsx',{halls:[{id:'2',name:'Main',theatre:'Cinema',theatreId:1,rows:4,cols:5,screenType:'2D'}],theatres:[{id:1,name:'Cinema'}],saveHall:async h=>(saved=h,true),deleteHall:async()=>true});
 tree=ha.render();find(tree,n=>n.props?.['aria-label']==='Edit Main').props.onClick();tree=ha.render();check(find(tree,n=>n.props?.id==='hall-name').props.value==='Main','Hall edit preloads existing values');find(tree,n=>n.props?.id==='hall-name').props.onChange({target:{value:'Renamed'}});tree=ha.render();await find(tree,n=>n.type==='Button'&&n.props.children?.some?.(x=>x==='Save changes')).props.onClick();check(saved.id==='2'&&saved.name==='Renamed','Hall save retains database ID');
 const ticket={id:'1',userId:42,subject:'Original',message:'Message',category:'Other',priority:'low',status:'open',createdAt:'2030-01-01',editUntil:Date.now()+60000};
 const sup=harness('routes/support.tsx',{tickets:[ticket],user:{id:42},promotions:[],editTicket:async(id,t)=>(saved={id,...t},true),deleteTicket:async()=>true});
 tree=sup.render();let btn=find(tree,n=>n.type==='Button'&&n.props.children==='Edit');check(!btn.props.disabled,'Ticket Edit enabled during server-provided window');btn.props.onClick();tree=sup.render();find(tree,n=>n.props?.id==='subject').props.onChange({target:{value:'Updated'}});tree=sup.render();await find(tree,n=>n.type==='form').props.onSubmit({preventDefault(){}});check(saved.id==='1'&&saved.subject==='Updated','Ticket edits call update with original ID');
 ticket.editUntil=0;tree=sup.render();check(find(tree,n=>n.type==='Button'&&n.props.children==='Edit').props.disabled,'Expired ticket Edit disabled');check(!!find(tree,n=>n.type==='Button'&&n.props.children==='Delete'),'Expired ticket still offers Delete');
 const watchApp={user:{id:42},continueWatching:[],playlists:[],movies:[],toggleInPlaylist(){}};
 let approved=false,purchases=0;
 const api={streamingService:{access:async()=>({data:{purchased:approved,status:approved?'APPROVED':'NOT_PURCHASED',price:500,available:true,streamable:true}}),purchase:async()=>{purchases++;approved=true;return {data:{message:'Demo purchase recorded'}}}}};
 const wa=harness('routes/watch.$movieId.tsx',watchApp,api);tree=wa.render();check(!find(tree,n=>n.type==='VideoPlayer'),'Direct watch URL does not initially mount player');await wa.effects();tree=wa.render();check(!!find(tree,n=>n.type==='CheckoutPayment')&&!find(tree,n=>n.type==='VideoPlayer'),'Unpurchased movie displays shared checkout, not player');await find(tree,n=>n.type==='CheckoutPayment').props.onPaymentSuccess({method:'card'});tree=wa.render();check(purchases===1&&!!find(tree,n=>n.type==='VideoPlayer'),'Player mounts only after refreshed backend entitlement');
 const reopened=harness('routes/watch.$movieId.tsx',watchApp,api);reopened.render();await reopened.effects();tree=reopened.render();check(!!find(tree,n=>n.type==='VideoPlayer')&&purchases===1,'Reopening purchased movie checks API without repurchasing');
 const pending=harness('routes/watch.$movieId.tsx',watchApp,{streamingService:{access:async()=>({data:{purchased:false,status:'PENDING'}})}});pending.render();await pending.effects();tree=pending.render();check(!find(tree,n=>n.type==='VideoPlayer')&&!find(tree,n=>n.type==='CheckoutPayment'),'Pending receipt offers no playback or duplicate checkout');
 const guest=harness('routes/watch.$movieId.tsx',{...watchApp,user:{id:null}},api);tree=guest.render();check(!find(tree,n=>n.type==='VideoPlayer'),'Guest cannot mount player');
 console.log(`${passed} targeted component checks passed (doubles, not browser/SQL tests).`);
})().catch(e=>{console.error(e);process.exitCode=1});
