import {useState} from 'react';
import {useLista,useConfig,brl} from '../services/firebase';
const Card=({p,cat}:any)=><article className={p.disponivel?'card':'card off'}>
  {p.imagemUrl?<img src={p.imagemUrl} alt={p.nome} loading="lazy"/>:<div className="semfoto">Foto em breve</div>}
  <div><small>{cat}</small><h3>{p.nome}</h3>{p.descricao&&<p>{p.descricao}</p>}
  <b>{p.precoPendente?'Consulte o preço':brl(p.preco)}</b>{!p.disponivel&&<em>Indisponível</em>}</div></article>;
export default function Cardapio(){
  const cats=useLista('categorias',true), prods=useLista('produtos'), c=useConfig();
  const [cat,setCat]=useState(''), [busca,setBusca]=useState(''), [aberto,setAberto]=useState(false);
  const nomes=Object.fromEntries(cats.dados.map(x=>[x.id,x.nome]));
  const visiveis=prods.dados.filter(p=>nomes[p.categoriaId]);
  const atual=cat||cats.dados[0]?.id;
  const lista=visiveis.filter(p=>busca?p.nome.toLowerCase().includes(busca.toLowerCase()):p.categoriaId===atual);
  const destaques=visiveis.filter(p=>p.destaque);
  const card=(p:any)=><Card key={p.id} p={p} cat={nomes[p.categoriaId]}/>;
  return <>
    <header><a href="#topo" className="marca">{c.logotipo?<img src={c.logotipo} alt={c.nome}/>:c.nome}<small>{c.subtitulo}</small></a>
      <button className="menu" aria-expanded={aberto} onClick={()=>setAberto(!aberto)}>Menu</button>
      <nav className={aberto?'aberto':''} onClick={()=>setAberto(false)}><a href="#sobre">Sobre</a><a href="#contato">Contato</a><a href="#cardapio" className="btn">Ver cardápio</a></nav></header>
    <main id="topo">
      <section className="hero" style={c.imagemPrincipal?{backgroundImage:`linear-gradient(90deg,#101010ee,#10101044),url("${c.imagemPrincipal}")`}:{}}>
        <h1>{c.nome}</h1><h2>O verdadeiro sabor do churrasco está aqui.</h2>
        <p>Carnes selecionadas, espetinhos, acompanhamentos e aquele sabor especial preparado para você.</p>
        <a href="#cardapio" className="btn">Conheça nosso cardápio</a></section>
      <div className="faixa">{['Sabor na brasa.','Qualidade em cada corte.','Tradição no churrasco.','Feito para quem ama churrasco.'].map(t=><span key={t}>{t}</span>)}</div>
      {destaques.length>0&&<section><h2>Destaques da casa</h2><div className="grade">{destaques.map(card)}</div></section>}
      <section id="cardapio"><h2>Cardápio</h2>
        <input type="search" aria-label="Buscar produto" placeholder="Buscar produto" value={busca} onChange={e=>setBusca(e.target.value)}/>
        <div className="abas">{cats.dados.map(x=><button key={x.id} aria-pressed={x.id===atual} onClick={()=>{setCat(x.id);setBusca('')}}>{x.nome}</button>)}</div>
        {prods.carregando||cats.carregando?<p>Carregando o cardápio…</p>:prods.erro||cats.erro?<p role="alert">{prods.erro||cats.erro}</p>:
         lista.length?<div className="grade">{lista.map(card)}</div>:<p>{busca?'Nenhum produto encontrado.':'Ainda não há produtos nesta categoria.'}</p>}</section>
      <section id="sobre"><h2>Sobre o restaurante</h2><p>{c.descricao||'Uma experiência para quem aprecia o verdadeiro sabor do churrasco. Conheça nossas opções de carnes, espetinhos, porções e acompanhamentos.'}</p></section>
      <section id="contato"><h2>Localização e contato</h2><p>{c.nome} – {c.subtitulo}</p>
        {c.endereco&&<p>{c.endereco}<br/><a target="_blank" rel="noreferrer" href={'https://www.google.com/maps/search/?api=1&query='+encodeURIComponent(c.endereco)}>Abrir no mapa</a></p>}
        {c.telefone&&<p><a href={'tel:'+c.telefone.replace(/[^\d+]/g,'')}>{c.telefone}</a></p>}
        {c.instagram&&<p><a target="_blank" rel="noreferrer" href={'https://instagram.com/'+c.instagram.replace('@','')}>{c.instagram}</a></p>}
        {c.horarioFuncionamento&&<p className="pre">{c.horarioFuncionamento}</p>}</section>
    </main>
    <footer>© {new Date().getFullYear()} {c.nome} – {c.subtitulo}. Todos os direitos reservados. <a href="#cardapio">Cardápio</a> <a href="#contato">Contato</a></footer>
  </>;
}
