# DevTrilha · Visualizador de perfil do GitHub

[Abrir a trilha](https://kalebreus.github.io/Dev-Trilha/) · [Busca de perfis](https://kalebreus.github.io/Dev-Trilha/busca.html) · [Laboratório](https://kalebreus.github.io/Dev-Trilha/lab.html) · [Referências](https://kalebreus.github.io/Dev-Trilha/referencias.html)

Aprenda a usar JavaScript para consultar uma API pública, exibir um perfil e listar repositórios. As seis aulas podem ser abertas em qualquer ordem. Marque suas favoritas ou retome a última etapa pela página inicial.

## Aula 03 · Busca de perfis

Explore [Login](https://kalebreus.github.io/Dev-Trilha/busca.html#login), [Requisição](https://kalebreus.github.io/Dev-Trilha/busca.html#requisicao), [JSON](https://kalebreus.github.io/Dev-Trilha/busca.html#json), [Perfil](https://kalebreus.github.io/Dev-Trilha/busca.html#perfil) e [Desafio](https://kalebreus.github.io/Dev-Trilha/busca.html#desafio).

Use a prévia para comparar o cartão com os dados recebidos. O botão Buscar consulta a API pública do GitHub. Os três exemplos fictícios funcionam sem consumir a cota. A área Material da aula inclui um [exemplo completo](https://kalebreus.github.io/Dev-Trilha/busca-perfil.zip) criado para a trilha e orientações de integração com o ZIP original do curso.

## Aula 04 · Seguidores, seguindo e refatoração

[Abra a aula](https://kalebreus.github.io/Dev-Trilha/seguidores.html), compare uma contagem zero com um dado ausente e explore [os módulos](https://kalebreus.github.io/Dev-Trilha/seguidores.html#modulos). Os totais de seguidores e de contas seguidas vêm da mesma consulta ao perfil.

O [exemplo modular](https://kalebreus.github.io/Dev-Trilha/exemplo-modular/index.html) acompanha o [ZIP da aula](https://kalebreus.github.io/Dev-Trilha/perfil-modular.zip). O módulo githubApi.js consulta a API, profileView.js cria o cartão e index.js coordena o fluxo. A prévia da aula e o laboratório usam a mesma função de formatação do exemplo. Se editar os arquivos, gere o ZIP na pasta exemplo-modular com `zip -X ../perfil-modular.zip index.html index.js githubApi.js profileView.js styles.css`.

## Execução local

Na raiz do repositório, execute `python -m http.server 8000` e abra http://localhost:8000/. Também é possível usar Live Server. A trilha usa módulos ES e requer um servidor HTTP. O exemplo em `exemplo/` é independente. Se modificar seus arquivos, gere novamente o ZIP com `cd exemplo && zip -X ../busca-perfil.zip index.html index.js styles.css`.

## Privacidade e cota

O tema, o progresso, os favoritos, as notas e a avaliação ficam no armazenamento local do navegador. Não há conta nem sincronização entre dispositivos. A busca pública envia o login ao GitHub e carrega a imagem de perfil. O laboratório completo pode consumir até 12 chamadas por busca. Não inclua tokens nos arquivos publicados.

## GitHub Pages

O GitHub Actions publica o site a cada push na branch `main`. Acompanhe as execuções em [Publicar curso](https://github.com/Kalebreus/Dev-Trilha/actions/workflows/pages.yml). Para usar em outro repositório, selecione **Settings → Pages → Build and deployment → Source → GitHub Actions**.

Os ícones Lucide e a fonte Inter são distribuídos com suas licenças em [LICENSE-lucide.txt](LICENSE-lucide.txt) e [assets/OFL.txt](assets/OFL.txt).
