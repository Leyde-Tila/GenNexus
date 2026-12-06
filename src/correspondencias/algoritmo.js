// Algoritmo educativo: as origens são rótulos artificiais de alelos herdados,
// NÃO inferidos de SNPs reais. Cada locus sintético tem peso igual.
function chave(m){return `${m.cromossomo}:${m.posicao}:${m.rsid}`;}
function compartilhados(a,b){const restante=[b.origemA,b.origemB];let n=0;for(const x of [a.origemA,a.origemB]){const i=restante.indexOf(x);if(i>=0){n++;restante.splice(i,1);}}return n;}
function classificar(p){if(p>=75)return 'Perfil muito semelhante (simulado)';if(p>=37.5)return 'Possível pai, mãe, filho ou irmão';if(p>=18.75)return 'Possível avô, neto, tio, sobrinho ou meio-irmão';if(p>=6.25)return 'Possível primo de 1º grau';if(p>=1.5625)return 'Possível primo de 2º grau';if(p>0)return 'Possível parente distante';return 'Sem origem comum observada';}
function comparar(a,b){const mapa=new Map(b.map(m=>[chave(m),m]));let comparaveis=0,coincidentes=0,origens=0,alelos=0;const cromossomos=Array.from({length:22},(_,i)=>({numero:i+1,loci:0,alelos:0}));
    for(const m of a){const outro=mapa.get(chave(m));if(!outro)continue;comparaveis++;if([...m.genotipo].sort().join('')===[...outro.genotipo].sort().join(''))coincidentes++;
        if(m.origemA&&m.origemB&&outro.origemA&&outro.origemB){const n=compartilhados(m,outro);origens++;alelos+=n;cromossomos[m.cromossomo-1].loci++;cromossomos[m.cromossomo-1].alelos+=n;}}
    const cobertura=origens/Math.max(a.length,b.length,1);const suficiente=origens>=22&&cobertura>=0.8&&cromossomos.filter(c=>c.loci>0).length===22;
    const percentagem=suficiente?Math.round(alelos/(2*origens)*10000)/100:null;
    return {comparaveis,coincidentes,origens,cobertura:Math.round(cobertura*100),similaridade:comparaveis?Math.round(coincidentes/comparaveis*10000)/100:null,percentagem,parentesco:percentagem===null?'Dados sintéticos insuficientes':classificar(percentagem),cromossomos:cromossomos.map(c=>({numero:c.numero,loci:c.loci,percentagem:c.loci?Math.round(c.alelos/(2*c.loci)*10000)/100:null}))};}
module.exports={comparar,classificar,compartilhados};
