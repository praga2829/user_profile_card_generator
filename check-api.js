const base="http://localhost:3000";
async function run(){
 const h=await fetch(base+"/api/health");const hd=await h.json();
 console.log("1. Server health:",h.status===200&&hd.status==="ok"?"PASS":"FAIL");
 const payload={name:"Test User "+Date.now(),bio:"I build web applications.",skills:"Node.js, Express, HTML",github:"https://github.com/example",linkedin:"",website:""};
 const r=await fetch(base+"/api/profiles",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(payload)});const d=await r.json();
 console.log("2. Create profile:",r.status===201?"PASS":"FAIL");
 const list=await (await fetch(base+"/api/profiles")).json();
 console.log("3. Saved profile appears in list:",list.profiles.some(p=>p.id===d.profile?.id)?"PASS":"FAIL");
 const bad=await fetch(base+"/api/profiles",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({name:"A",bio:"",skills:""})});
 console.log("4. Invalid input rejected:",bad.status===400?"PASS":"FAIL");
}
run().catch(e=>{console.error("Start server first with npm start.",e.message);process.exit(1);});
