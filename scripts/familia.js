// Dados 100% inventados. Cada locus representa um segmento artificial de peso igual.
// A origem é conhecida porque o simulador a atribui, não porque foi inferida do genótipo.
const {createHash}=require('node:crypto');
const pessoas=[
    {nome:'Ana (referência)',pais:'Moçambique',email:'ana@genelink.test',tipo:'ana'},
    {nome:'João (pai)',pais:'Moçambique',email:'joao@genelink.test',tipo:'pai'},
    {nome:'Rosa (mãe)',pais:'Moçambique',email:'rosa@genelink.test',tipo:'mae'},
    {nome:'Mariana (irmã)',pais:'Brasil',email:'mariana@genelink.test',tipo:'irma'},
    {nome:'Carlos (meio-irmão)',pais:'Portugal',email:'carlos@genelink.test',tipo:'meio'},
    {nome:'Paulo (primo)',pais:'África do Sul',email:'paulo@genelink.test',tipo:'primo'},
    {nome:'Isabel (sem parentesco simulado)',pais:'Brasil',email:'isabel@genelink.test',tipo:'outro'}
];
function alelo(origem,rsid){const hash=createHash('sha256').update(origem+':'+rsid).digest();return 'ACGT'[hash[0]%4];}
function gerar(tipo){return Array.from({length:88},(_,i)=>{
    const cromossomo=Math.floor(i/4)+1, posicao=100000+(i%4)*500000, rsid='rs'+(10001+i);
    const a=i%2===0?'P1':'P2',b=i%2===0?'M1':'M2';
    const oposto=x=>({P1:'P2',P2:'P1',M1:'M2',M2:'M1'})[x];
    const origens={ana:[a,b],pai:['P1','P2'],mae:['M1','M2'],irma:[i%4<2?a:oposto(a),i%4%2===0?b:oposto(b)],meio:[i%2===0?a:oposto(a),'X1'],primo:[i%4===0?a:'Y1','Y2'],outro:['Z1','Z2']}[tipo];
    const [origemA,origemB]=origens;
    return {cromossomo,rsid,posicao,genotipo:alelo(origemA,rsid)+alelo(origemB,rsid),origemA,origemB};
});}
module.exports={pessoas,gerar};
