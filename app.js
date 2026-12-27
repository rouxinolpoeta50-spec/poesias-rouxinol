/* Frontend do Poesias do Rouxinol do Nordeste.
   Use somente a chave publishable do Supabase neste arquivo.
   Nunca coloque aqui uma chave service_role ou secret. */
const SUPABASE_URL = "https://snuctmcnovicmwvkoihz.supabase.co";
const SUPABASE_PUBLISHABLE_KEY = "sb_publishable_zdU-KXy5kbiJ263c8DxP2w_kVgmqN09";
const ADMIN_USERNAME = "LuizCosta1950";
const ADMIN_EMAIL = "luissousa0108@gmail.com";
const ADMIN_UID = "be76856a-e0d7-4d15-9abf-040355fc7826";

const $ = (id) => document.getElementById(id);
$("year").textContent = new Date().getFullYear();

const loginDialog = $("login-dialog");
const adminDialog = $("admin-dialog");
const supabase = window.supabase.createClient(
  SUPABASE_URL,
  SUPABASE_PUBLISHABLE_KEY
);

$("open-login").addEventListener("click", async () => {
  const { data, error } = await supabase.auth.getSession();
  if (!error && data.session && data.session.user.id === ADMIN_UID) {
    await openAdmin();
  } else {
    loginDialog.showModal();
  }
});

$("close-login").addEventListener("click", () => loginDialog.close());
$("close-admin").addEventListener("click", () => adminDialog.close());

async function isAdmin() {
  const { data, error } = await supabase.auth.getSession();
  return !error && !!data.session && data.session.user.id === ADMIN_UID;
}

async function loadPublicPoems() {
  const list = $("poem-list");
  const { data, error } = await supabase
    .from("poems")
    .select("id,title,body,created_at")
    .eq("published", true)
    .order("created_at", { ascending: false });

  if (error) {
    list.textContent = "Não foi possível carregar os poemas agora.";
    return;
  }

  if (!data.length) {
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
    excerpt.textContent = poem.body.length > 170
      ? poem.body.slice(0, 170) + "…"
      : poem.body;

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
  close.addEventListener("click", () => {
    dialog.close();
    dialog.remove();
  });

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
  if (!(await isAdmin())) {
    $("admin-message").textContent = "Acesso não autorizado.";
    return;
  }
  resetForm();
  await loadAdminPoems();
  adminDialog.showModal();
}

$("login-form").addEventListener("submit", async (event) => {
  event.preventDefault();

  const username = $("username").value.trim();
  const password = $("password").value;
  const message = $("login-message");
  message.textContent = "Verificando acesso...";

  if (username.toLowerCase() !== ADMIN_USERNAME.toLowerCase()) {
    message.textContent = "Usuário ou senha inválidos.";
    return;
  }

  const { data, error } = await supabase.auth.signInWithPassword({
    email: ADMIN_EMAIL,
    password
  });

  if (error || !data.user || data.user.id !== ADMIN_UID) {
    if (data.user) await supabase.auth.signOut();
    message.textContent = "Não foi possível entrar. Confira o usuário e a senha.";
    return;
  }

  message.textContent = "";
  $("password").value = "";
  loginDialog.close();
  await openAdmin();
});

function resetForm() {
  $("poem-form").reset();
  $("poem-id").value = "";
  $("poem-published").checked = true;
  $("save-poem-button").textContent = "Publicar poema";
  $("cancel-edit").hidden = true;
}

$("cancel-edit").addEventListener("click", resetForm);

$("poem-form").addEventListener("submit", async (event) => {
  event.preventDefault();
  $("admin-message").textContent = "Salvando...";

  if (!(await isAdmin())) {
    $("admin-message").textContent = "Sua sessão expirou. Entre novamente.";
    return;
  }

  const id = $("poem-id").value;
  const record = {
    title: $("poem-title").value.trim(),
    body: $("poem-body").value.trim(),
    published: $("poem-published").checked,
    updated_at: new Date().toISOString()
  };

  const result = id
    ? await supabase.from("poems").update(record).eq("id", id)
    : await supabase.from("poems").insert(record);

  if (result.error) {
    $("admin-message").textContent = "Erro ao salvar. Verifique as permissões do banco.";
    return;
  }

  $("admin-message").textContent = id ? "Poema atualizado." : "Poema publicado.";
  resetForm();
  await loadAdminPoems();
  await loadPublicPoems();
});

async function loadAdminPoems() {
  const box = $("admin-poems");
  box.replaceChildren();

  const { data, error } = await supabase
    .from("poems")
    .select("id,title,body,published,created_at")
    .order("created_at", { ascending: false });

  if (error) {
    box.textContent = "Não foi possível carregar seus poemas.";
    return;
  }

  if (!data.length) {
    box.textContent = "Você ainda não cadastrou poemas.";
    return;
  }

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
      $("poem-id").value = poem.id;
      $("poem-title").value = poem.title;
      $("poem-body").value = poem.body;
      $("poem-published").checked = poem.published;
      $("save-poem-button").textContent = "Salvar alterações";
      $("cancel-edit").hidden = false;
      $("poem-title").focus();
    });

    const remove = document.createElement("button");
    remove.className = "text-button delete-button";
    remove.textContent = "Excluir";
    remove.addEventListener("click", async () => {
      if (!confirm(`Excluir o poema “${poem.title}”?`)) return;

      const { error: deleteError } = await supabase
        .from("poems")
        .delete()
        .eq("id", poem.id);

      if (deleteError) {
        $("admin-message").textContent = "Não foi possível excluir.";
        return;
      }

      $("admin-message").textContent = "Poema excluído.";
      if ($("poem-id").value === poem.id) resetForm();
      await loadAdminPoems();
      await loadPublicPoems();
    });

    actions.append(edit, remove);
    row.append(title, status, actions);
    box.append(row);
  });
}

$("logout").addEventListener("click", async () => {
  await supabase.auth.signOut();
  adminDialog.close();
  resetForm();
});

loadPublicPoems();
