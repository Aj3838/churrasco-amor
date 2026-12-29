import {doc,getDoc,setDoc,serverTimestamp} from 'firebase/firestore';
import {db} from '../services/firebase';
const menu:[string,string][]=[
['Novidades da casa','Barca de Churrasco:80|Barca de Picanha:130'],
['Comida caseira','Linguiça Toscana Marmitex:37.99|Churrasco à Moda da Casa:45.99|Contrafilé na Brasa:42.99|Cupim Individual:52.99|Sobrecoxa de Frango:37.99'],
['Pra família toda','Cupim Família:90|X-Tudo F&B:70|Combo FB:77|Pão Linguiça Coxa:49.99|Frango Família:77|Carne Família:90|Picanha Família:109.99|Coxa Família:80'],
['Frango assado','Frango Atropelado Maionese:66.99|Frango Atropelado:57.99'],
['Espetos','Queijo Coalho:15.9|Carne:15.9|Pão de Alho:15.9|Peito de Frango:15.9|Kafta:15.9|Linguiça:15.9|Coração:15.9'],
['Porções','Batatinha em Conserva:12.9|Fritas:28.99|Feijão Carioca:26.99|Fritas Cheddar e Bacon:37.99|Calabresa Acebolada:27.99|Maionese Caseira:14.9|Arroz Branco:27.99|Feijão Tropeiro:27.99'],
['Carnes assadas','Maminha:67.9|Alcatra:63.9|Picanha:99.9|Baby Beef:65.99'],
['Fenômenos da casa','Sobrecoxa de Frango:48.99|Cupim na Brasa:61.9|5 Gomos de Linguiça Toscana:33.9'],
['Bebidas','Coca-Cola Original 2L:20.99|Sukita Uva 2L:17.99|Guaraná Antarctica 2L:17.99|Pepsi 2L:17.99|Del Valle Uva 1L:15.5|Red Bull Original 250ml:16']];
export const slug=(s:string)=>s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9]+/g,'-');
const destaques=['Barca de Churrasco','Barca de Picanha','Picanha','Cupim na Brasa'];
async function criar(col:string,id:string,dados:object){
  const r=doc(db,col,id);
  if(!(await getDoc(r)).exists()) await setDoc(r,{...dados,criadoEm:serverTimestamp(),atualizadoEm:serverTimestamp()});
}
export async function carregarInicial(){
  for(const [i,[nome,itens]] of menu.entries()){
    const cat=slug(nome);
    await criar('categorias',cat,{nome,slug:cat,ordem:i,ativa:true});
    for(const [j,item] of itens.split('|').entries()){
      const [n,p]=item.split(':');
      await criar('produtos',`${cat}--${slug(n)}`,{nome:n,preco:Number(p),categoriaId:cat,imagemUrl:'',destaque:destaques.includes(n),disponivel:true,ordem:j,precoPendente:true,
        descricao:cat==='carnes-assadas'?'Acompanha farofa.':''});
    }
  }
}
