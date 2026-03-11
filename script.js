import { initializeApp } from "https://www.gstatic.com/firebasejs/10.7.1/firebase-app.js";
import { getFirestore, doc, setDoc, getDoc, addDoc, collection, query, where, onSnapshot } 
from "https://www.gstatic.com/firebasejs/10.7.1/firebase-firestore.js";

// SUBSTITUA PELAS SUAS CONFIGURAÇÕES DO FIREBASE
const firebaseConfig = {
    apiKey: "AIzaSyBSCGwRzGkfyYREBk9R9etbNWgghd2NRmU",
  authDomain: "uber-entrega-bc28f.firebaseapp.com",
  projectId: "uber-entrega-bc28f",
  storageBucket: "uber-entrega-bc28f.firebasestorage.app",
  messagingSenderId: "59703521556",
  appId: "1:59703521556:web:703a1a3534c494957c5201",
};

const app = initializeApp(firebaseConfig);
const db = getFirestore(app);

// Estado Global
let currentUser = JSON.parse(localStorage.getItem('user_cliente'));

// Troca de Telas
window.showScreen = (screenId) => {
    document.querySelectorAll('.screen').forEach(s => s.classList.add('hidden'));
    document.getElementById(screenId).classList.remove('hidden');
};

// Cadastro
window.register = async () => {
    const nome = document.getElementById('reg-nome').value;
    const email = document.getElementById('reg-email').value;
    const senha = document.getElementById('reg-senha').value;
    const tel = document.getElementById('reg-tel').value;
    const cidade = document.getElementById('reg-cidade').value;

    if(!nome || !email) return alert("Preencha tudo!");

    const user = { nome, email, senha, tel, cidade, tipo: 'cliente' };
    await setDoc(doc(db, "usuarios", email), user);
    localStorage.setItem('user_cliente', JSON.stringify(user));
    location.reload();
};

// Login
window.login = async () => {
    const email = document.getElementById('login-email').value;
    const senha = document.getElementById('login-senha').value;

    const docRef = doc(db, "usuarios", email);
    const docSnap = await getDoc(docRef);

    if (docSnap.exists() && docSnap.data().senha === senha) {
        localStorage.setItem('user_cliente', JSON.stringify(docSnap.data()));
        location.reload();
    } else {
        alert("Dados incorretos!");
    }
};

// Logout
window.logout = () => {
    localStorage.removeItem('user_cliente');
    location.reload();
};

// Criar Pedido
window.createOrder = async () => {
    const coleta = document.getElementById('order-coleta').value;
    const entrega = document.getElementById('order-entrega').value;
    const desc = document.getElementById('order-desc').value;

    if(!coleta || !entrega) return alert("Preencha os endereços!");

    const novoPedido = {
        clienteEmail: currentUser.email,
        clienteNome: currentUser.nome,
        clienteTel: currentUser.tel,
        coleta,
        entrega,
        descricao: desc,
        valor: "R$ 15,00",
        status: "procurando",
        motoboyEmail: "",
        data: new Date()
    };

    await addDoc(collection(db, "pedidos"), novoPedido);
    alert("Pedido solicitado! Aguarde um motoboy.");
};

// Monitorar Pedidos em Tempo Real
if(currentUser) {
    showScreen('screen-home');
    document.getElementById('user-name').innerText = currentUser.nome;

    const q = query(collection(db, "pedidos"), where("clienteEmail", "==", currentUser.email));
    onSnapshot(q, (snapshot) => {
        snapshot.docChanges().forEach((change) => {
            const pedido = change.doc.data();
            if(pedido.status !== 'finalizado') {
                updateUIStatus(pedido);
            }
        });
    });
} else {
    showScreen('screen-login');
}

function updateUIStatus(pedido) {
    document.getElementById('active-order').classList.remove('hidden');
    document.getElementById('view-coleta').innerText = pedido.coleta;
    document.getElementById('view-entrega').innerText = pedido.entrega;
    
    const badge = document.getElementById('status-badge');
    badge.innerText = pedido.status.toUpperCase();

    if(pedido.status !== 'procurando') {
        document.getElementById('motoboy-info').classList.remove('hidden');
        document.getElementById('moto-nome').innerText = pedido.motoboyNome;
        document.getElementById('btn-whatsapp').href = `https://wa.me/55${pedido.motoboyTel}`;
    }
}