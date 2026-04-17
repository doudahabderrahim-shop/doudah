function renderOptions(containerId, dataString) {
    const container = document.getElementById(containerId);
    if (!container) return;
    container.innerHTML = ""; 
    if (!dataString) return;

    const options = dataString.split(',').map(s => s.trim());
    options.forEach(opt => {
        const btn = document.createElement('div');
        btn.className = 'option-item';
        btn.innerText = opt;
        btn.onclick = function() {
            container.querySelectorAll('.option-item').forEach(el => el.classList.remove('selected'));
            btn.classList.add('selected');
            // On peut stocker la valeur sélectionnée dans une variable globale pour WhatsApp
            if(containerId === 'colors-container') window.selectedColor = opt;
            if(containerId === 'sizes-container') window.selectedSize = opt;
        };
        container.appendChild(btn);
    });
}
import { initializeApp } from "https://www.gstatic.com/firebasejs/10.7.1/firebase-app.js";
import { getDatabase, ref, onValue } from "https://www.gstatic.com/firebasejs/10.7.1/firebase-database.js";

const firebaseConfig = {
        apiKey: "AIzaSyB5XDE1zgNddjEI-kY91NsW-UPyk2fjvc8",
        authDomain: "ma-boutique3.firebaseapp.com",
        // LIGNE CORRIGÉE CI-DESSOUS :
        databaseURL: "https://ma-boutique3-default-rtdb.europe-west1.firebasedatabase.app", 
        projectId: "ma-boutique3",
        storageBucket: "ma-boutique3.firebasestorage.app",
        messagingSenderId: "1084077912608",
        appId: "1:1084077912608:web:061ebf971a085e60f78245"
    };

const app = initializeApp(firebaseConfig);
const db = getDatabase(app);

// ON DÉCLARE LES VARIABLES UNE SEULE FOIS ICI
let PRIX_UNITAIRE = 0;
let CONFIG = {};

// --- FONCTION DE CALCUL ---
window.calculerLaCommande = function() {
    const qteInput = document.getElementById('qte');
    const qte = parseInt(qteInput.value) || 1;
    
    const sel = document.getElementById('wilaya-select');
    let frais = 0;
    
    if (sel && sel.selectedIndex > 0) {
        const texteSelectionne = sel.options[sel.selectedIndex].text;
        const match = texteSelectionne.match(/\((\d+)/); 
        if (match && match[1]) {
            frais = parseInt(match[1]);
        }
    }

    const totalProduit = PRIX_UNITAIRE * qte;
    const totalGlobal = totalProduit + frais;

    const prodPriceEl = document.getElementById('product-price');
    const delPriceEl = document.getElementById('delivery-price');
    const totalPriceEl = document.getElementById('total-price');

    if(prodPriceEl) prodPriceEl.innerText = totalProduit;
    if(delPriceEl) delPriceEl.innerText = frais;
    if(totalPriceEl) totalPriceEl.innerText = totalGlobal;
};

// --- RÉCUPÉRATION FIREBASE ---

onValue(ref(db, 'settings'), (snapshot) => {
    const data = snapshot.val();
    if (data) {
        CONFIG = data;
        PRIX_UNITAIRE = parseInt(data.prix) || 0;

        // --- MISE À JOUR DES TEXTES ---
        if(document.querySelector('.logo')) document.querySelector('.logo').innerText = data.logo || "RAHIM";
        if(document.querySelector('.product-details h1')) document.querySelector('.product-details h1').innerText = data.titre || "Produit";
        if(document.querySelector('.price')) document.querySelector('.price').innerText = PRIX_UNITAIRE + " دج";
        if(document.querySelector('.description')) document.querySelector('.description').innerText = data.desc || "";
        if(document.querySelector('.easy-use-tag')) document.querySelector('.easy-use-tag').innerText = data.tag || "";
        if(document.querySelector('.profit')) document.querySelector('.profit').innerText = data.profit || "";

        // --- GESTION DE LA LISTE DES CARACTÉRISTIQUES ---
        const listeEl = document.querySelector('.liste');
        if(listeEl && data.liste) {
            const items = data.liste.split('*');
            listeEl.innerHTML = items.map(item => item.trim() ? `<li>${item.trim()}</li>` : '').join('');
        }

        // --- MISE À JOUR DES IMAGES ---
        const imgs = document.querySelectorAll('.product-gallery img');
        if(data.img1 && imgs[0]) imgs[0].src = data.img1;
        if(data.img2 && imgs[1]) imgs[1].src = data.img2;
        if(data.img3 && imgs[2]) imgs[2].src = data.img3;

        // --- LIEN WHATSAPP ---
        const waLink = document.querySelector('.info-whatsapp');
        if(waLink && data.wa) waLink.href = `https://wa.me/${data.wa}`;

        // --- GESTION COULEURS & TAILLES ---
       // --- GESTION COULEURS & TAILLES (CORRIGÉ) ---
        renderOptions('colors-container', data.colors);
        renderOptions('sizes-container', data.sizes);

        window.calculerLaCommande();
    }
});

// --- GESTION DES MODALES ET ENVOI ---
window.ouvrirConfirmation = function() {
    const nom = document.getElementById('nom').value.trim();
    const tel = document.getElementById('telephone').value.trim();
    const wilaya = document.getElementById('wilaya-select').value;
    const commune = document.getElementById('commune').value.trim();

    if (nom === "" || wilaya === "" || commune === "") { 
        alert("يرجى ملأ جميع المعلومات"); 
        return; 
    }

    const regexTel = /^(05|06|07)[0-9]{8}$/;
    if (!regexTel.test(tel)) {
        alert("رقم الهاتف غير صحيح!");
        return;
    }

    document.getElementById('display-tel-confirm').innerText = tel;
    document.getElementById('confirm-modal').style.display = 'flex';
};

window.fermerConfirmation = function() {
    document.getElementById('confirm-modal').style.display = 'none';
};

window.envoyerFormulaire = function() {
    const sel = document.getElementById('wilaya-select');
    const wilayaText = sel.options[sel.selectedIndex].text;
    const nom = document.getElementById('nom').value;
    const tel = document.getElementById('telephone').value;
    const adresse = document.getElementById('commune').value;
    const quantite = document.getElementById('qte').value;
    const total = document.getElementById('total-price').innerText;

   // Récupération des choix Couleur et Taille via les boutons sélectionnés
    const couleur = window.selectedColor || "غير محدد";
    const taille = window.selectedSize || "غير محدد";

    const msg = `🚀 NOUVELLE COMMANDE !\n\n` +
                `👤 Client : ${nom}\n` +
                `📞 Tél : ${tel}\n` +
                `🎨 Couleur : ${couleur}\n` +
                `📏 Taille : ${taille}\n` +
                `📍 Wilaya : ${wilayaText}\n` +
                `🏠 Commune : ${adresse}\n` +
                `📦 Quantité : ${quantite}\n` +
                `💰 Total : ${total} دج`;
    
    const confirmBtn = document.querySelector('#confirm-modal button');
    confirmBtn.innerText = "جاري الإرسال...";
    confirmBtn.disabled = true;

    fetch(`https://api.telegram.org/bot${CONFIG.token}/sendMessage`, {
        method: "POST",
        headers: {"Content-Type": "application/json"},
        body: JSON.stringify({ chat_id: CONFIG.chatid, text: msg })
    })
    .then(response => {
        if(response.ok) {
            document.getElementById('confirm-modal').style.display = 'none';
            document.getElementById('success-modal').style.display = 'flex';
        } else {
            alert("Erreur Telegram.");
            confirmBtn.disabled = false;
        }
    })
    .catch(() => {
        alert("Erreur de connexion.");
        confirmBtn.disabled = false;
    });
};

document.addEventListener('DOMContentLoaded', () => {
    const selectWilaya = document.getElementById('wilaya-select');
    const inputQte = document.getElementById('qte');
    if (selectWilaya) selectWilaya.addEventListener('change', () => window.calculerLaCommande());
    if (inputQte) inputQte.addEventListener('input', () => window.calculerLaCommande());
});