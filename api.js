export async function obter(path,signal){
 const res=await fetch('https://api.github.com'+path,{signal})
 if(res.status===404) throw Error('Usuário não encontrado. Confira o login.')
 if(res.status===429||(!res.ok&&res.headers.get('x-ratelimit-remaining')==='0')) throw Error('Limite da API atingido. Tente mais tarde.')
 if(!res.ok) throw Error('Falha HTTP '+res.status+'. Tente novamente.')
 return res.json()
}
