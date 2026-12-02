/* Configurações do site. Edite aqui, sem mexer no resto do código. */
window.SYSPE_CONFIG = {
  // WhatsApp que recebe os contatos: só números, com DDI 55 e DDD.
  // Exemplo: "5581912345678". Enquanto estiver vazio, os botões abrem o e-mail.
  whatsappNumero: "5581992951336",

  // Mensagem padrão que já vem escrita quando a pessoa abre o WhatsApp
  whatsappMensagem: "Olá, SysPE! Vim pelo site e gostaria de conversar sobre um desafio.",

  // Relatos de clientes. A seção só aparece no site quando houver pelo menos um.
  // O primeiro da lista ganha destaque. Campos:
  //   texto   (obrigatório) o relato, sem aspas
  //   nome    (obrigatório) nome de quem falou
  //   cargo   (opcional)    ex.: "Diretor de TI"
  //   empresa (opcional)    nome da empresa
  //   foto    (opcional)    caminho da foto, ex.: "assets/img/relatos/maria.jpg" (quadrada, 160x160 px ou maior)
  // Exemplo (apague as barras // das linhas abaixo e troque pelos dados reais):
  // relatos: [
  //   {
  //     texto: "Escreva aqui o relato do cliente.",
  //     nome: "Nome Sobrenome",
  //     cargo: "Cargo",
  //     empresa: "Empresa",
  //     foto: "assets/img/relatos/nome.jpg"
  //   },
  // ],
  relatos: [],

  // E-mail alternativo de contato
  emailContato: "contato@syspe.solutions",

  // Organização no GitHub usada na lista de projetos open source
  githubOrg: "syspe-solutions",

  // Projeto em destaque (aparece sozinho quando a API do GitHub falhar)
  destaque: {
    name: "monium",
    html_url: "https://github.com/syspe-solutions/monium",
    description: "Observabilidade simples: monitoramento e alertas para encontrar problemas antes dos usuários.",
    language: null,
    stargazers_count: 0
  },

  // Quantidade máxima de repositórios na página /open-source/ e tempo de cache no navegador
  maxRepos: 30,
  cacheMinutos: 60
};
