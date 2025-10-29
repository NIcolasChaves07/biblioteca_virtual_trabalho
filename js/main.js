document.addEventListener("DOMContentLoaded", () => {

  // ================== SELETORES ==================
  const mainLogin = document.querySelector("#modalLog");
  const app = document.querySelector("#app");
  const loginBtnApp = document.querySelector("#btnEntrarApp");
  const formRegister = document.querySelector("#formRegister");
  const logoutBtn = document.querySelector("#logout");
  const navLinks = document.querySelectorAll(".sidebar .nav-link");
  const screens = document.querySelectorAll(".screen");

  // Modais
  const modalEmprestimo = document.getElementById("modalEmprestimo") ? new bootstrap.Modal(document.getElementById("modalEmprestimo")) : null;
  const modalDevolucao = document.getElementById("modalDevolucao") ? new bootstrap.Modal(document.getElementById("modalDevolucao")) : null;
  const modalReserva = document.getElementById("modalReserva") ? new bootstrap.Modal(document.getElementById("modalReserva")) : null;

  let usuarioLogado = localStorage.getItem("usuarioLogado") === "true";

  // ================== FUNÇÕES ==================
  function mostrarApp() {
    mainLogin?.classList.add("d-none");
    app?.classList.remove("d-none");
    usuarioLogado = true;
    localStorage.setItem("usuarioLogado", "true");
    mostrarTela("catalog");
    atualizarHistorico();
  }

  function voltarLogin() {
    app?.classList.add("d-none");
    mainLogin?.classList.remove("d-none");
    usuarioLogado = false;
    localStorage.setItem("usuarioLogado", "false");
  }

  function mostrarTela(id) {
    screens.forEach(screen => screen.classList.add("d-none"));
    const tela = document.querySelector(`#screen-${id}`);
    if (tela) tela.classList.remove("d-none");
    if (id === "history") atualizarHistorico();
  }

  function aviso(msg) {
    alert(msg + " (modo protótipo)");
  }

  function salvarAcao(tipo, dados) {
    const historico = JSON.parse(localStorage.getItem("historico")) || [];
    historico.push({ tipo, dados, data: new Date().toLocaleString() });
    localStorage.setItem("historico", JSON.stringify(historico));
  }

  function atualizarHistorico() {
    const historico = JSON.parse(localStorage.getItem("historico")) || [];
    const historyTable = document.querySelector("#screen-history table tbody");
    if (historyTable) {
      historyTable.innerHTML = historico.map(item => `
        <tr>
          <td>${item.data}</td>
          <td>${item.tipo}</td>
          <td>${JSON.stringify(item.dados)}</td>
        </tr>
      `).join("");
    }
  }

  function salvarConfiguracoes(dados) {
    localStorage.setItem("configuracoes", JSON.stringify(dados));
  }

  function carregarConfiguracoes() {
    return JSON.parse(localStorage.getItem("configuracoes")) || {};
  }

  // ================== EVENTOS ==================

  // LOGIN
  loginBtnApp?.addEventListener("click", () => mostrarApp());

  // CADASTRO
  formRegister?.addEventListener("submit", (e) => {
    e.preventDefault();
    aviso("Cadastro realizado com sucesso!");
    mostrarApp();
  });

  // LOGOUT
  logoutBtn?.addEventListener("click", () => voltarLogin());

  // NAVEGAÇÃO
  navLinks.forEach(link => {
    link.addEventListener("click", (e) => {
      e.preventDefault();
      navLinks.forEach(l => l.classList.remove("active"));
      link.classList.add("active");
      mostrarTela(link.dataset.screen);
    });
  });

  // ================== MODAIS (DELEGATION) ==================

  function setupModal(formSelector, tipo, modalInstance) {
    const form = document.querySelector(formSelector);
    if (form) {
      form.addEventListener("submit", (e) => {
        e.preventDefault();
        const dados = Object.fromEntries(new FormData(form));
        salvarAcao(tipo, dados);
        aviso(`${tipo} registrado!`);
        modalInstance?.hide();
        form.reset();
        atualizarHistorico();
      });
    }
  }

  setupModal("#modalEmprestimo form", "Empréstimo", modalEmprestimo);
  setupModal("#modalDevolucao form", "Devolução", modalDevolucao);
  setupModal("#modalReserva form", "Reserva", modalReserva);

  // ====== TELAS LATERAIS ======
  const reportsBtn = document.querySelector("#screen-reports button.btn-primary");
  reportsBtn?.addEventListener("click", () => {
    const historico = JSON.parse(localStorage.getItem("historico")) || [];
    aviso(`Relatório gerado! Total de ações: ${historico.length}`);
  });

  const settingsBtn = document.querySelector("#screen-settings button.btn-outline-light");
  settingsBtn?.addEventListener("click", () => {
    const inputs = document.querySelectorAll("#screen-settings input, #screen-settings select");
    const config = {};
    inputs.forEach(i => config[i.name] = i.value);
    salvarConfiguracoes(config);
    aviso("Configurações salvas!");
  });

  const auditTable = document.querySelector("#screen-audit table");
  auditTable?.addEventListener("click", () => {
    const historico = JSON.parse(localStorage.getItem("historico")) || [];
    aviso(`Visualização de log (modo demo). Total de entradas: ${historico.length}`);
  });

  // ================== INICIALIZAÇÃO ==================
  if (usuarioLogado) mostrarApp();
  else voltarLogin();

  console.log("%cBiblioteca NextCode carregada com sucesso!", "color:#0d6efd; font-weight:bold;");
});
