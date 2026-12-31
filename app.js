/* Poesias do Rouxinol do Nordeste - app.js */
"use strict";
const SUPABASE_URL = "https://snuctmcnovicmwvkoihz.supabase.co";
const SUPABASE_PUBLISHABLE_KEY = "sb_publishable_zdU-KXy5kbiJ263c8DxP2w_kVgmqN09";
const ADMIN_USERNAME = "LuizCosta1950";
const ADMIN_EMAIL = "luissousa0108@gmail.com";
const ADMIN_UID = "be76856a-e0d7-4d15-9abf-040355fc7826";
const byId = (id) => document.getElementById(id);
const loginDialog = byId("login-dialog");
const adminDialog = byId("admin-dialog");
const supabaseClient = window.supabase.createClient(SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY);
byId("year").textContent = new Date().getFullYear();

byId("open-login").addEventListener("click", async () => {
  const { data, error } = await supabaseClient.auth.getSession();
  if (!error && data.session && data.session.user.id === ADMIN_UID) await openAdmin();
  else loginDialog.showModal();
});
byId("close-login").addEventListener("click", () => loginDialog.close());
byId("close-admin").addEventListener("click", () => adminDialog.close());

async function isAdmin() {
  const { data, error } = await supabaseClient.auth.getSession();
  return !error && !!data.session && data.session.user.id === ADMIN_UID;
}
async function endAdminSession(message) {
  await supabaseClient.auth.signOut();
  resetForm();
  if (adminDialog.open) adminDialog.close();
  if (message) window.alert(message);
}
async function loadPublicPoems() {
  const list = byId("poem-list");
  const { data, error } = await supabaseClient.from("poems").select("id,title,body,created_at")
    .eq("published", true).order("created_at", { ascending: false });
  if (error) { list.textContent = "Não foi possível carregar os poemas agora."; return; }
  if (!data || data.length === 0) {
    list.innerHTML = '<p class="empty-state">Os primeiros poemas serão publicados em breve.</p>';
    return;
  }
  list.replaceChildren(...data.map((poem) => {
    const article = document.createElement("article");
    article.className = "poem-card";
    const title = document.createElement("h3");
    title.textContent = poem.title;
    const date = document.createElement("p");
    date.className = "poem-date";
    date.textContent = new Date(poem.created_at).toLocaleDateString("pt-BR");
    const excerpt = document.createElement("p");
    excerpt.className = "poem-excerpt";
    excerpt.textContent = poem.body.length > 170 ? poem.body.slice(0, 170) + "…" : poem.body;
    const button = document.createElement("button");
    button.className = "read-button";
    button.textContent = "LER POEMA";
    button.addEventListener("click", () => showPoem(poem));
    article.append(title, date, excerpt, button);
    return article;
  }));
}
function showPoem(poem) {
  const dialog = document.createElement("dialog");
  dialog.className = "modal";
  const card = document.createElement("article");
  card.className = "modal-card";
  const close = document.createElement("button");
  close.className = "modal-close";
  close.textContent = "×";
  close.setAttribute("aria-label", "Fechar");
  close.addEventListener("click", () => { dialog.close(); dialog.remove(); });
  const title = document.createElement("h2");
  title.textContent = poem.title;
  const body = document.createElement("p");
  body.style.whiteSpace = "pre-line";
  body.style.font = '1.2rem/1.9 "Crimson Pro", serif';
  body.textContent = poem.body;
  card.append(close, title, body);
  dialog.append(card);
  document.body.append(dialog);
  dialog.showModal();
}
async function openAdmin() {
  if (!(await isAdmin())) { byId("admin-message").textContent = "Acesso não autorizado."; return; }
  resetForm();
  await loadAdminPoems();
  adminDialog.showModal();
}
byId("login-form").addEventListener("submit", async (event) => {
  event.preventDefault();
  const username = byId("username").value.trim();
  const password = byId("password").value;
  const message = byId("login-message");
  message.textContent = "Verificando acesso...";
  if (username.toLowerCase() !== ADMIN_USERNAME.toLowerCase()) {
    message.textContent = "Usuário ou senha inválidos.";
    return;
  }
  const { data, error } = await supabaseClient.auth.signInWithPassword({ email: ADMIN_EMAIL, password });
  if (error || !data.user || data.user.id !== ADMIN_UID) {
    if (data && data.user) await supabaseClient.auth.signOut();
    message.textContent = "Não foi possível entrar. Confira o usuário e a senha.";
    return;
  }
  message.textContent = "";
  byId("password").value = "";
  loginDialog.close();
  await openAdmin();
});
function resetForm() {
  byId("poem-form").reset();
  byId("poem-id").value = "";
  byId("poem-published").checked = true;
  byId("save-poem-button").textContent = "Publicar poema";
  byId("cancel-edit").hidden = true;
}
byId("cancel-edit").addEventListener("click", resetForm);
byId("poem-form").addEventListener("submit", async (event) => {
  event.preventDefault();
  byId("admin-message").textContent = "Salvando...";
  if (!(await isAdmin())) {
    byId("admin-message").textContent = "Sua sessão expirou. Entre novamente.";
    return;
  }
  const id = byId("poem-id").value;
  const record = {
    title: byId("poem-title").value.trim(),
    body: byId("poem-body").value.trim(),
    published: byId("poem-published").checked,
    updated_at: new Date().toISOString()
  };
  const result = id
    ? await supabaseClient.from("poems").update(record).eq("id", id)
    : await supabaseClient.from("poems").insert(record);
  if (result.error) {
    byId("admin-message").textContent = "Erro ao salvar. Verifique as permissões do banco.";
    return;
  }
  await loadPublicPoems();
  const successMessage = id
    ? "Poema atualizado com sucesso. A sessão administrativa foi encerrada. Entre novamente para continuar."
    : "Poema publicado com sucesso. A sessão administrativa foi encerrada. Entre novamente para publicar outro poema.";
  await endAdminSession(successMessage);
});
async function loadAdminPoems() {
  const box = byId("admin-poems");
  box.replaceChildren();
  const { data, error } = await supabaseClient.from("poems")
    .select("id,title,body,published,created_at").order("created_at", { ascending: false });
  if (error) { box.textContent = "Não foi possível carregar seus poemas."; return; }
  if (!data || data.length === 0) { box.textContent = "Você ainda não cadastrou poemas."; return; }
  data.forEach((poem) => {
    const row = document.createElement("div");
    row.className = "admin-poem-item";
    const title = document.createElement("strong");
    title.textContent = poem.title;
    const status = document.createElement("span");
    status.className = "admin-status";
    status.textContent = poem.published ? "Publicado" : "Rascunho";
    const actions = document.createElement("div");
    actions.className = "admin-actions";
    const edit = document.createElement("button");
    edit.className = "text-button";
    edit.textContent = "Editar";
    edit.addEventListener("click", () => {
      byId("poem-id").value = poem.id;
      byId("poem-title").value = poem.title;
      byId("poem-body").value = poem.body;
      byId("poem-published").checked = poem.published;
      byId("save-poem-button").textContent = "Salvar alterações";
      byId("cancel-edit").hidden = false;
      byId("poem-title").focus();
    });
    const remove = document.createElement("button");
    remove.className = "text-button delete-button";
    remove.textContent = "Excluir";
    remove.addEventListener("click", async () => {
      if (!confirm("Deseja excluir o poema “" + poem.title + "”?")) return;
      const { error: deleteError } = await supabaseClient.from("poems").delete().eq("id", poem.id);
      if (deleteError) { byId("admin-message").textContent = "Não foi possível excluir."; return; }
      await loadPublicPoems();
      await endAdminSession("Poema excluído. A sessão administrativa foi encerrada. Entre novamente para continuar.");
    });
    actions.append(edit, remove);
    row.append(title, status, actions);
    box.append(row);
  });
}
byId("logout").addEventListener("click", async () => endAdminSession(""));
loadPublicPoems();
