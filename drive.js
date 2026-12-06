/* Archivio GPX su Google Drive — by Lollo ®2026.
   Solo scope drive.file: vede i file creati/autorizzati da questa app. */
'use strict';
const GD={
  token:'',until:0,folder:null,busy:false,afterAuth:'load',client:null,clientId:'',
  scope:'https://www.googleapis.com/auth/drive.file',
  api:'https://www.googleapis.com/drive/v3/files',
  upload:'https://www.googleapis.com/upload/drive/v3/files',
  native:!!(window.AndroidApp&&window.AndroidApp.driveAutorizza)
};
function gdStatus(s){
  document.querySelector('#driveStat').textContent=s;
  document.querySelector('#driveLibStat').textContent=s;
}
function gdUi(){
  document.querySelector('#driveDisconnect').hidden=!GD.token;
  const link=document.querySelector('#driveOpenFolder');
  link.hidden=!GD.folder;
  if(GD.folder)link.href='https://drive.google.com/drive/u/0/folders/'+encodeURIComponent(GD.folder.id);
}
function gdTokenValido(){return !!GD.token&&Date.now()+60000<GD.until}
function gdSetToken(tok,expires){
  GD.token=tok;GD.until=Date.now()+Math.max(60,Number(expires)||3300)*1000;GD.folder=null;
  if(!GD.native)try{sessionStorage.setItem('lg_drive_session',JSON.stringify({token:tok,until:GD.until,client:GD.clientId}))}catch(e){}
  gdUi();
}
function gdClearToken(){
  GD.token='';GD.until=0;GD.folder=null;
  try{sessionStorage.removeItem('lg_drive_session')}catch(e){}
  gdUi();
}
function gdError(e){gdStatus('Drive: '+e.message)}
async function gdCall(url,init={}){
  if(!gdTokenValido())throw new Error('sessione scaduta: premi «Collega Google Drive»');
  const h=new Headers(init.headers||{});h.set('Authorization','Bearer '+GD.token);
  const r=await fetch(url,{...init,headers:h,cache:'no-store'});
  if(!r.ok){
    let msg='HTTP '+r.status;
    try{const j=await r.json();msg=j.error?.message||msg}catch(e){}
    if(r.status===401){gdClearToken();throw new Error('sessione scaduta: premi «Collega Google Drive»')}
    throw new Error(msg);
  }
  return r;
}
async function gdJson(url,init){return (await gdCall(url,init)).json()}
function gdQuery(q,fields,pageToken){
  const p=new URLSearchParams({q,fields,pageSize:'1000',spaces:'drive'});
  if(pageToken)p.set('pageToken',pageToken);
  return GD.api+'?'+p;
}
async function gdList(q,fields){
  const out=[];let page='';
  do{
    const j=await gdJson(gdQuery(q,'nextPageToken,files('+fields+')',page));
    out.push(...(j.files||[]));page=j.nextPageToken||'';
  }while(page);
  return out;
}
async function gdFolder(crea){
  if(GD.folder)return GD.folder;
  const folders=await gdList("name = 'LolloGpx' and mimeType = 'application/vnd.google-apps.folder' and 'root' in parents and trashed = false",'id,name,appProperties');
  if(folders.length){
    GD.folder=folders.find(f=>f.appProperties?.lolloGpxHome==='1')||folders[0];
  }else if(crea){
    GD.folder=await gdJson(GD.api+'?fields=id,name,appProperties',{
      method:'POST',headers:{'Content-Type':'application/json'},
      body:JSON.stringify({name:'LolloGpx',mimeType:'application/vnd.google-apps.folder',parents:['root'],appProperties:{lolloGpxHome:'1'}})
    });
  }
  gdUi();
  return GD.folder;
}
async function gdFiles(folder){
  return (await gdList("'"+folder.id+"' in parents and trashed = false",
    'id,name,mimeType,appProperties,modifiedTime,size')).filter(f=>/\.gpx$/i.test(f.name||''));
}
async function gdMedia(f){return (await gdCall(GD.api+'/'+encodeURIComponent(f.id)+'?alt=media')).text()}
async function gdHash(s){
  const bytes=new TextEncoder().encode(s);
  return [...new Uint8Array(await crypto.subtle.digest('SHA-256',bytes))].map(x=>x.toString(16).padStart(2,'0')).join('');
}
function gdMark(rec,file,hash,folder){
  rec.drive={id:file.id,hash,folder:folder.id,modifiedTime:file.modifiedTime||''};
}
async function gdImportaNuovo(file,folder,locali){
  const txt=await gdMedia(file),hash=await gdHash(txt);
  const incoming=parseGPX(txt,file.name);
  const id=file.appProperties?.lolloGpxId;
  const sameId=id&&locali.find(r=>r.id===id);
  const sameGeom=locali.find(r=>fingerprintRec(r)===fingerprintRec(incoming));
  if(sameId||sameGeom){
    const r=sameId||sameGeom,localHash=await gdHash(toGPX(r));
    if(localHash===hash){
      gdMark(r,file,hash,folder);await DB.put(r);return 'uguale';
    }
    if(sameId&&r.drive?.folder===folder.id&&r.drive.hash===localHash){
      r.nome=incoming.nome;r.descr=incoming.descr;r.tags=incoming.tags;
      r.tracks=incoming.tracks;r.wpts=incoming.wpts;
      gdMark(r,file,hash,folder);await salva(r);return 'aggiornato';
    }
    return 'conflitto';
  }
  if(id&&/^[a-z0-9_-]{5,100}$/i.test(id))incoming.id=id;
  incoming.fonte='Google Drive · LolloGpx';
  gdMark(incoming,file,hash,folder);
  await salva(incoming);locali.push(incoming);
  return 'nuovo';
}
async function gdCarica(){
  if(GD.busy)return;
  GD.busy=true;document.querySelector('#driveLoad').disabled=true;
  try{
    gdStatus('Drive: cerco la cartella LolloGpx…');
    const folder=await gdFolder(true);
    const files=await gdFiles(folder),locali=S.recs.slice();
    let nuovi=0,aggiornati=0,conflitti=0,uguali=0,falliti=0;
    for(let i=0;i<files.length;i++){
      const f=files[i];gdStatus('Drive: carico '+(i+1)+'/'+files.length+' GPX…');
      try{
        if(S.deleted.some(x=>x.id===f.appProperties?.lolloGpxId||x.rec.drive?.id===f.id)){uguali++;continue}
        const r=locali.find(x=>x.drive?.folder===folder.id&&x.drive.id===f.id);
        const remoteHash=f.appProperties?.lolloGpxHash;
        if(r&&remoteHash&&r.drive?.hash===remoteHash&&r.drive?.modifiedTime===f.modifiedTime){
          uguali++;continue;
        }
        const result=await gdImportaNuovo(f,folder,locali);
        if(result==='nuovo')nuovi++;else if(result==='aggiornato')aggiornati++;
        else if(result==='conflitto')conflitti++;else uguali++;
      }catch(e){
        if(!gdTokenValido())throw e;
        falliti++;
      }
    }
    renderLib();
    if(typeof aggiornaPercorsiMappa==='function'&&typeof gm!=='undefined'&&gm){
      aggiornaPercorsiMappa();gm.draw();
    }
    gdStatus(`Drive: ${files.length} GPX · ${nuovi} nuovi · ${aggiornati} aggiornati · ${uguali} già presenti`+
      (conflitti?` · ${conflitti} conflitti non sovrascritti`:'')+(falliti?` · ${falliti} non letti`:''));
  }catch(e){gdError(e)}
  finally{GD.busy=false;document.querySelector('#driveLoad').disabled=false}
}
function gdMultipart(meta,gpx){
  const boundary='lollogpx_'+crypto.randomUUID();
  const body=new Blob([
    '--'+boundary+'\r\nContent-Type: application/json; charset=UTF-8\r\n\r\n',
    JSON.stringify(meta),
    '\r\n--'+boundary+'\r\nContent-Type: application/gpx+xml\r\n\r\n',
    gpx,
    '\r\n--'+boundary+'--\r\n'
  ],{type:'multipart/related; boundary='+boundary});
  return{body,boundary};
}
async function gdUpload(rec,folder,existing,gpx,hash){
  const meta={
    appProperties:{lolloGpxId:rec.id,lolloGpxHash:hash},
    name:slug(rec.nome).slice(0,120)+'-'+rec.id+'.gpx'
  };
  if(!existing)meta.parents=[folder.id];
  const {body,boundary}=gdMultipart(meta,gpx);
  return gdJson(GD.upload+(existing?'/'+encodeURIComponent(existing.id):'')+
    '?uploadType=multipart&fields=id,name,appProperties,modifiedTime',{
    method:existing?'PATCH':'POST',
    headers:{'Content-Type':'multipart/related; boundary='+boundary},
    body
  });
}
async function gdSalvaTutti(){
  if(GD.busy)return;
  GD.busy=true;document.querySelector('#driveSaveAll').disabled=true;
  try{
    gdStatus('Drive: verifico la cartella…');
    const folder=await gdFolder(true);
    const files=await gdFiles(folder);
    const ids=new Map();
    for(const f of files){
      const id=f.appProperties?.lolloGpxId;
      if(id){if(!ids.has(id))ids.set(id,[]);ids.get(id).push(f)}
    }
    let nuovi=0,aggiornati=0,uguali=0,conflitti=0,falliti=0;
    for(let i=0;i<S.recs.length;i++){
      const rec=S.recs[i];gdStatus('Drive: salvo '+(i+1)+'/'+S.recs.length+' GPX…');
      try{
        const gpx=toGPX(rec),hash=await gdHash(gpx),matched=ids.get(rec.id)||[];
        if(matched.length>1){conflitti++;continue}
        const existing=matched[0]||files.find(f=>f.id===rec.drive?.id&&rec.drive?.folder===folder.id);
        if(existing){
          let remoteHash=existing.appProperties?.lolloGpxHash;
          if(!remoteHash||rec.drive?.modifiedTime&&rec.drive.modifiedTime!==existing.modifiedTime)
            remoteHash=await gdHash(await gdMedia(existing));
          if(remoteHash===hash){
            gdMark(rec,existing,hash,folder);await DB.put(rec);uguali++;continue;
          }
          if(rec.drive?.folder!==folder.id||rec.drive.hash!==remoteHash){conflitti++;continue}
        }
        const saved=await gdUpload(rec,folder,existing,gpx,hash);
        gdMark(rec,saved,hash,folder);await DB.put(rec);
        if(!existing){files.push(saved);ids.set(rec.id,[saved]);nuovi++}else aggiornati++;
      }catch(e){
        if(!gdTokenValido())throw e;
        falliti++;
      }
    }
    gdStatus(`Drive: ${nuovi} GPX salvati · ${aggiornati} aggiornati · ${uguali} già presenti`+
      (conflitti?` · ${conflitti} conflitti non sovrascritti`:'')+(falliti?` · ${falliti} errori`:''));
  }catch(e){gdError(e)}
  finally{GD.busy=false;document.querySelector('#driveSaveAll').disabled=false}
}
function gdRun(action){
  GD.afterAuth=action;
  if(gdTokenValido()){if(action==='save')gdSalvaTutti();else gdCarica();return}
  gdConnect();
}
function gdConnect(){
  if(GD.native){gdStatus('Drive: autorizzazione Android…');window.AndroidApp.driveAutorizza(true);return}
  const id=document.querySelector('#driveClientId').value.trim();
  if(!/^\d+-[a-zA-Z0-9_-]+\.apps\.googleusercontent\.com$/.test(id)){
    gdStatus('Inserisci il Client ID OAuth web in Config → Archivio GPX su Google Drive.');return;
  }
  if(!window.google?.accounts?.oauth2){
    gdStatus('Google non è ancora disponibile: controlla la connessione e riprova.');return;
  }
  if(GD.clientId!==id){gdClearToken();GD.client=null}
  GD.clientId=id;LSs('lg_drive_client',id);
  if(!GD.client)GD.client=google.accounts.oauth2.initTokenClient({
    client_id:id,scope:GD.scope,
    callback:r=>{
      if(r.error){gdStatus('Autorizzazione Google: '+r.error);return}
      if(!r.access_token||!String(r.scope||'').split(' ').includes(GD.scope)){
        gdStatus('Google Drive non autorizzato per questa app.');return;
      }
      gdSetToken(r.access_token,r.expires_in);
      gdRun(GD.afterAuth);
    },
    error_callback:e=>gdStatus('Finestra Google chiusa o bloccata: '+(e.type||'riprova'))
  });
  gdStatus('Drive: scegli il tuo account Google…');
  try{GD.client.requestAccessToken({prompt:''})}
  catch(e){gdStatus('Impossibile aprire Google: '+e.message)}
}
window.lolloDriveAuth=(token,stato)=>{
  if(!token){
    if(stato==='needsInteraction')gdStatus('Per caricare Drive, tocca «Collega Google Drive» una volta.');
    else if(stato==='cancel')gdStatus('Collegamento a Drive annullato.');
    else gdStatus('Drive: '+(stato||'autorizzazione non disponibile'));
    return;
  }
  gdSetToken(token,3300);gdRun(GD.afterAuth);
};
window.lolloDriveStart=()=>{
  if(GD.native){
    document.querySelector('#driveWebSetup').hidden=true;
    GD.afterAuth='load';
    window.AndroidApp.driveAutorizza(false);
  }else{
    const id=LSg('lg_drive_client')||'';
    GD.clientId=id;document.querySelector('#driveClientId').value=id;
    try{
      const old=JSON.parse(sessionStorage.getItem('lg_drive_session')||'null');
      if(old?.client===id&&old.until>Date.now()+60000){
        GD.token=old.token;GD.until=old.until;gdUi();gdCarica();return;
      }
    }catch(e){}
    gdStatus(id?'Per caricare Drive, tocca «Collega Google Drive».':'Configura Drive una volta, poi collega l’account.');
  }
};
document.querySelector('#driveOrigin').textContent=location.origin;
document.querySelector('#driveConnect').onclick=()=>{GD.afterAuth='load';gdConnect()};
document.querySelector('#driveLoad').onclick=()=>gdRun('load');
document.querySelector('#driveSaveAll').onclick=()=>gdRun('save');
document.querySelector('#gmDrive').onclick=()=>{
  document.querySelector('#gmBack').click();
  tab('cfg');document.querySelector('#driveCard').scrollIntoView({behavior:'smooth'});
};
document.querySelector('#driveDisconnect').onclick=()=>{
  if(GD.native)window.AndroidApp.driveScollega();
  else if(GD.token&&window.google?.accounts?.oauth2)google.accounts.oauth2.revoke(GD.token,()=>{});
  gdClearToken();gdStatus('Drive scollegato. Le tracce locali restano disponibili.');
};
if(!GD.native){
  const script=document.createElement('script');
  script.src='https://accounts.google.com/gsi/client';
  script.async=true;
  document.head.appendChild(script);
}
