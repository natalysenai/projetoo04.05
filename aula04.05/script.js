import { initializeApp } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js";
import {
  getFirestore,
  collection,
  addDoc,
  getDocs,
  deleteDoc,
  doc,
  updateDoc,
} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js";

const firebaseConfig = {
  apiKey: "AIzaSyD5W_ontx9AV69eQNo9VOz3H3xvJDAdDhs",
  authDomain: "projeto0405.firebaseapp.com",
  projectId: "projeto0405",
  storageBucket: "projeto0405.firebasestorage.app",
  messagingSenderId: "766287902313",
  appId: "1:766287902313:web:b8045e388b82b09c3554f8",
  measurementId: "G-072P7TY7LZ",
};

const app = initializeApp(firebaseConfig);
const db = getFirestore(app);

const form = document.getElementById("form");
const lista = document.getElementById("lista");

let chart;

form.addEventListener("submit", async (e) => {
  e.preventDefault();

  const nome = document.getElementById("nome").value;
  const turma = document.getElementById("turma").value;
  const tempo = document.getElementById("tempo").value;
  const file = document.getElementById("foto").files[0];

  let fotoBase64 = "";

  if (file) {
    fotoBase64 = await new Promise((resolve) => {
      const reader = new FileReader();
      reader.onloadend = () => resolve(reader.result);
      reader.readAsDataURL(file);
    });
  }

  await addDoc(collection(db, "alunos"), {
    nome,
    turma,
    tempo: Number(tempo),
    foto: fotoBase64,
  });

  form.reset();
  carregarAlunos();
});

async function carregarAlunos() {
  lista.innerHTML = "";

  const querySnapshot = await getDocs(collection(db, "alunos"));

  if (querySnapshot.empty) {
    lista.innerHTML = "<p>Nenhum aluno cadastrado</p>";
    return;
  }

  querySnapshot.forEach((docItem) => {
    const aluno = docItem.data();

    const div = document.createElement("div");

    div.innerHTML = `
      <img src="${
        aluno.foto || ""
      }" style="width:40px;height:40px;object-fit:cover;">
      ${aluno.nome} - ${aluno.turma} - ${aluno.tempo} min
      <button onclick="window.editar('${docItem.id}')">Editar</button>
      <button onclick="window.deletar('${docItem.id}')">Excluir</button>
    `;

    lista.appendChild(div);
  });

  gerarGrafico();
}

window.deletar = async (id) => {
  await deleteDoc(doc(db, "alunos", id));
  carregarAlunos();
};

window.editar = async (id) => {
  const novoNome = prompt("Novo nome:");
  const novaTurma = prompt("Nova turma:");
  const novoTempo = prompt("Novo tempo (min):");

  if (novoNome && novaTurma && novoTempo) {
    await updateDoc(doc(db, "alunos", id), {
      nome: novoNome,
      turma: novaTurma,
      tempo: Number(novoTempo),
    });

    carregarAlunos();
  }
};

async function gerarGrafico() {
  const querySnapshot = await getDocs(collection(db, "alunos"));

  const nomes = [];
  const tempos = [];

  querySnapshot.forEach((doc) => {
    const aluno = doc.data();
    nomes.push(aluno.nome || "Sem nome");
    tempos.push(Number(aluno.tempo) || 0);
  });

  if (chart) chart.destroy();

  const ctx = document.getElementById("grafico").getContext("2d");

  chart = new Chart(ctx, {
    type: "bar",
    data: {
      labels: nomes,
      datasets: [
        {
          label: "Tempo (min)",
          data: tempos,
          backgroundColor: "#d6c4f0",
          borderColor: "#b39ddb",
          borderWidth: 1,
        },
      ],
    },
    options: {
      scales: {
        y: {
          beginAtZero: true,
          ticks: {
            color: "#4b3b6b",
          },
        },
        x: {
          ticks: {
            color: "#4b3b6b",
          },
        },
      },
      plugins: {
        legend: {
          labels: {
            color: "#4b3b6b",
          },
        },
      },
    },
  });
}

// INICIAR
carregarAlunos();
