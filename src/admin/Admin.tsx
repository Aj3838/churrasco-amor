import {useEffect,useState} from 'react';
import {onAuthStateChanged,signInWithEmailAndPassword,sendPasswordResetEmail,signOut} from 'firebase/auth';
import {doc,getDoc,setDoc,addDoc,updateDoc,deleteDoc,collection,writeBatch,serverTimestamp} from 'firebase/firestore';
import {auth,db,upload,useLista,useConfig,brl} from '../services/firebase';
import {carregarInicial,slug} from '../data/inicial';
export default function Admin(){
  const [user,setUser]=useState<any>(undefined);
  useEffect(()=>onAuthStateChanged(auth,async u=>{
    if(!u) return setUser(null);
    const ok=await getDoc(doc(db,'admins',u.uid)).then(d=>d.exists(),()=>false);
    setUser(ok?u:false);
  }),[]);
  if(user===undefined) return <p className="painel">Carregando…</p>;
  if(user===false) return <div className="painel"><p>Esta conta não é administradora.</p><button onClick={()=>signOut(auth)}>Sair</button></div>;
  return user?<Painel/>:<Login/>;
}
function Login(){
  const [email,setEmail]=useState(''),[senha,setSenha]=useState(''),[msg,setMsg]=useState('');
  return <form className="painel" onSubmit={e=>{e.preventDefault();signInWithEmailAndPassword(auth,email,senha).catch(()=>setMsg('E-mail ou senha inválidos, ou falha de conexão.'))}}>
    <h1>Entrar no painel</h1>
    <label>E-mail<input type="email" required value={email} onChange={e=>setEmail(e.target.value)}/></label>
    <label>Senha<input type="password" required value={senha} onChange={e=>setSenha(e.target.value)}/></label>
    <button className="btn">Entrar</button>
    <button type="button" onClick={()=>email?sendPasswordResetEmail(auth,email).then(()=>setMsg('Se a conta existir, você receberá um e-mail.'),()=>setMsg('Não foi possível enviar. Confira o e-mail.')):setMsg('Digite seu e-mail primeiro.')}>Esqueci a senha</button>
    <p role="status">{msg}</p></form>;
}
function Painel(){
  const P=useLista('produtos'), C=useLista('categorias'), cfg=useConfig();
  const [aba,setAba]=useState('produtos'),[form,setForm]=useState<any>(null),[msg,setMsg]=useState('');
  const [busca,setBusca]=useState(''),[fc,setFc]=useState(''),[fd,setFd]=useState('');
  const run=async(f:()=>Promise<any>)=>{setMsg('Salvando…');try{await f();setMsg('Alteração salva.');return true}catch{setMsg('Não foi possível salvar. Verifique os dados e a conexão.')}};
  const mudar=(col:string,id:string,d:any)=>run(()=>updateDoc(doc(db,col,id),{...d,atualizadoEm:serverTimestamp()}));
  async function salvar(e:any){
    e.preventDefault();
    const f=new FormData(e.target), file=f.get('foto') as File;
    const preco=Number(String(f.get('preco')).replace(/\./g,'').replace(',','.'));
    const nome=String(f.get('nome')).trim();
    if(!nome||!(preco>0)) return setMsg('Informe o nome e um preço válido, como 37,99.');
    const ok=await run(async()=>{
      const d={nome,preco,descricao:f.get('descricao'),categoriaId:f.get('categoriaId'),ordem:Number(f.get('ordem')),destaque:f.has('destaque'),disponivel:f.has('disponivel'),precoPendente:!f.has('confirmado'),
        imagemUrl:file.size?await upload(file):form.imagemUrl||'',atualizadoEm:serverTimestamp()};
      form.id?await updateDoc(doc(db,'produtos',form.id),d):await addDoc(collection(db,'produtos'),{...d,criadoEm:serverTimestamp()});
    });
    if(ok) setForm(null);
  }
  async function excluirCat(c:any){
    const itens=P.dados.filter(p=>p.categoriaId===c.id);
    const outras=C.dados.filter(x=>x.id!==c.id);
    let destino:any;
    if(itens.length){
      const n=prompt(`Mover ${itens.length} produto(s) para qual categoria?\n`+outras.map((x,i)=>`${i+1}. ${x.nome}`).join('\n'));
      destino=outras[Number(n)-1]; if(!destino) return;
    }
    if(!confirm(`Excluir a categoria ${c.nome}?`)) return;
    run(()=>{const b=writeBatch(db);itens.forEach(p=>b.update(doc(db,'produtos',p.id),{categoriaId:destino.id}));b.delete(doc(db,'categorias',c.id));return b.commit()});
  }
  function editarCat(c?:any){
    const nome=prompt('Nome da categoria',c?.nome||'')?.trim(); if(!nome) return;
    c?mudar('categorias',c.id,{nome,slug:slug(nome)}):run(()=>addDoc(collection(db,'categorias'),{nome,slug:slug(nome),ordem:C.dados.length,ativa:true,criadoEm:serverTimestamp(),atualizadoEm:serverTimestamp()}));
  }
  const lista=P.dados.filter(p=>p.nome.toLowerCase().includes(busca.toLowerCase())&&(!fc||p.categoriaId===fc)&&(!fd||String(p.disponivel)===fd));
  const opcoes=C.dados.map(c=><option key={c.id} value={c.id}>{c.nome}</option>);
  return <div className="painel largo">
    <h1>Painel Churras no Ponto</h1>
    <p>{P.dados.length} produtos, {C.dados.length} categorias, {P.dados.filter(p=>p.disponivel).length} disponíveis, {P.dados.filter(p=>!p.disponivel).length} indisponíveis, {P.dados.filter(p=>p.destaque).length} em destaque</p>
    <div className="abas">{['produtos','categorias','configurações'].map(a=><button key={a} aria-pressed={a===aba} onClick={()=>{setAba(a);setForm(null)}}>{a}</button>)}
      <a href="/">Ver site</a><button onClick={()=>signOut(auth)}>Sair</button></div>
    <p role="status">{msg||P.erro||C.erro}</p>
    {aba==='produtos'&&(form?<form key={form.id||'novo'} onSubmit={salvar}>
      <label>Nome<input name="nome" required defaultValue={form.nome}/></label>
      <label>Descrição<textarea name="descricao" defaultValue={form.descricao}/></label>
      <label>Preço (R$)<input name="preco" inputMode="decimal" required defaultValue={form.preco?.toFixed(2).replace('.',',')}/></label>
      <label>Categoria<select name="categoriaId" required defaultValue={form.categoriaId}><option value="">Escolha</option>{opcoes}</select></label>
      <label>Foto<input name="foto" type="file" accept="image/*" onChange={e=>{const f=e.target.files?.[0];if(f)setForm({...form,previa:URL.createObjectURL(f)})}}/></label>
      {(form.previa||form.imagemUrl)&&<img className="previa" src={form.previa||form.imagemUrl} alt="Pré-visualização"/>}
      <label>Ordem<input name="ordem" type="number" defaultValue={form.ordem??0}/></label>
      {[['destaque','Em destaque',form.destaque],['disponivel','Disponível',form.disponivel??true],['confirmado','Preço confirmado (mostrar no site)',form.precoPendente===false]].map(([n,t,v]:any)=><label key={n} className="check"><input type="checkbox" name={n} defaultChecked={v}/>{t}</label>)}
      <button className="btn" disabled={msg==='Salvando…'}>Salvar produto</button><button type="button" onClick={()=>setForm(null)}>Cancelar</button></form>:<>
      <button className="btn" onClick={()=>setForm({})}>Novo produto</button>
      {!P.carregando&&!P.dados.length&&<button onClick={()=>run(carregarInicial)}>Carregar cardápio inicial</button>}
      <input placeholder="Pesquisar por nome" value={busca} onChange={e=>setBusca(e.target.value)}/>
      <select aria-label="Categoria" value={fc} onChange={e=>setFc(e.target.value)}><option value="">Todas as categorias</option>{opcoes}</select>
      <select aria-label="Disponibilidade" value={fd} onChange={e=>setFd(e.target.value)}><option value="">Todos</option><option value="true">Disponíveis</option><option value="false">Indisponíveis</option></select>
      {lista.map(p=><div className="linha" key={p.id}><span>{p.nome} <b>{brl(p.preco)}</b>{p.precoPendente&&' (preço a confirmar)'}</span>
        <button onClick={()=>mudar('produtos',p.id,{disponivel:!p.disponivel})}>{p.disponivel?'Disponível':'Indisponível'}</button>
        <button onClick={()=>setForm(p)}>Editar</button>
        <button onClick={()=>confirm(`Excluir ${p.nome}?`)&&run(()=>deleteDoc(doc(db,'produtos',p.id)))}>Excluir</button></div>)}</>)}
    {aba==='categorias'&&<><button className="btn" onClick={()=>editarCat()}>Nova categoria</button>
      {C.dados.map(c=><div className="linha" key={c.id}><span>{c.nome}</span>
        <label>Ordem<input type="number" key={c.ordem} defaultValue={c.ordem} onBlur={e=>Number(e.target.value)!==c.ordem&&mudar('categorias',c.id,{ordem:Number(e.target.value)})}/></label>
        <button onClick={()=>mudar('categorias',c.id,{ativa:!c.ativa})}>{c.ativa?'Ativa':'Inativa'}</button>
        <button onClick={()=>editarCat(c)}>Editar</button><button onClick={()=>excluirCat(c)}>Excluir</button></div>)}</>}
    {aba==='configurações'&&<form key={JSON.stringify(cfg)} onSubmit={e=>{e.preventDefault();const f=new FormData(e.target as HTMLFormElement);run(async()=>{
        const d:any={...cfg};
        for(const [k,v] of f.entries()){if(typeof v==='string')d[k]=v;else if(v.size)d[k]=await upload(v)}
        await setDoc(doc(db,'configuracoes','restaurante'),d)})}}>
      {['nome','subtitulo','descricao','endereco','telefone','instagram','horarioFuncionamento'].map(k=><label key={k}>{k}<textarea name={k} rows={k==='horarioFuncionamento'?3:1} defaultValue={cfg[k]}/></label>)}
      {['imagemPrincipal','logotipo'].map(k=><label key={k}>{k}<input type="file" accept="image/*" name={k}/></label>)}
      <button className="btn">Salvar configurações</button></form>}
  </div>;
}
