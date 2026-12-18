/* ============================================================
   LISTA DE SONS — é aqui que você adiciona os seus.

   Campos:
     nome   → texto do botão
     tecla  → uma letra ou número, única
     loop   → true: repete até você parar (aperte de novo para parar)
     tipo   → som sintetizado pelo navegador (trovao, sino, porta,
              tensao, chuva, vento)  — usado nesta demonstração
     arquivo→ OU um áudio seu, ex.: arquivo: "sons/nome.mp3"
              (coloque o arquivo na pasta "sons")
   ============================================================ */
const SONS = [
  { nome: "Trovão",  tecla: "1", tipo: "trovao" },
  { nome: "Sino",    tecla: "2", tipo: "sino" },
  { nome: "Porta",   tecla: "3", tipo: "porta" },
  { nome: "Tensão",  tecla: "4", tipo: "tensao", loop: true },
  { nome: "Chuva",   tecla: "5", tipo: "chuva",  loop: true },
  { nome: "Vento",   tecla: "6", tipo: "vento",  loop: true },
];