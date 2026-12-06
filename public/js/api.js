export async function api(rota,metodo='GET',dados){
    let resposta;
    try{resposta=await fetch('/api'+rota,{method:metodo,credentials:'same-origin',headers:dados!==undefined?{'Content-Type':'application/json'}:{},body:dados===undefined?undefined:JSON.stringify(dados)});}catch{throw new Error('Não foi possível conectar à API. Confira se o servidor está em execução.');}
    if(resposta.status===204)return null;
    const resultado=await resposta.json().catch(()=>({erro:'Resposta inesperada do servidor.'}));
    if(!resposta.ok){const erro=new Error(resultado.erro||'Não foi possível concluir a operação.');erro.status=resposta.status;throw erro;}
    return resultado;
}
