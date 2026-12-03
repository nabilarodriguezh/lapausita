/* ==========================================================
   La Pausita Mail Club · lógica de la web
   ----------------------------------------------------------
   Todo lo que Nabila puede querer cambiar está en CONFIG.
   Las suscripciones solo están abiertas del día 1 al 15 de cada mes
   (hora de Canarias, zona "Atlantic/Canary"). Del 16 a fin de mes el
   botón de suscribirse se oculta y aparece un aviso.

   Para probar otro día sin esperar, añade a la dirección:
     ?fecha=2026-12-20            (simula ese día)
   ========================================================== */
const CONFIG = {
  zonaHoraria: "Atlantic/Canary",
  diaApertura: 1,   // primer día del mes en que se puede suscribir
  diaCierre: 15,    // último día del mes en que se puede suscribir

  // Mes cuyo contenido se enseña en "La Pausita de este mes" (actualizar cada mes)
  mesMostrado: "diciembre",

  // [PENDIENTE] enlaces de Shopify: producto de la suscripción mensual, pack de 3 meses (cuando se active),
  // cuenta de clienta e Instagram
  enlaces: {
    mensual: "https://csujba-mw.myshopify.com/products/suscripcion-mensual-la-pausita-mail-club",
    pack: "",   // [PENDIENTE] cuando se active el pack de 3 meses
    cuenta: "https://shopify.com/109908689237/account",
    instagram: "https://www.instagram.com/lapausita.mailclub/",
  },

  correo: "lapausitamailclub@gmail.com",
};

// Contenido de "La Pausita de este mes" (se actualiza cada mes).
// foto: imagen de esa cosita; punto: dónde va su botón sobre la foto del sobre abierto, en % [izquierda, arriba]
// (null = no sale en la foto); primerSobre: solo llega con el primer sobre de cada clienta.
const ESTE_MES = {
  carta: { chip: "Carta", titulo: "Carta", foto: "assets/diciembre/carta.png", punto: [68, 10],
    alt: "Carta personal de diciembre escrita por Nabila, junto a su sobre de rayas cereza y rosa con nubes",
    texto: "Una carta personal escrita por mí, relacionada con el tema del mes: la nostalgia." },
  postal: { chip: "Postal", titulo: "Postal", foto: "assets/diciembre/postal.png", punto: [33, 30],
    alt: "Postal ilustrada con un tiovivo de renos por delante y «Felices Fiestas» por detrás",
    texto: "Una postal ilustrada para que vuelvas a escribir a mano a las personas a las que quieres." },
  preguntas: { chip: "Tarjeta de preguntas", titulo: "Tarjeta de preguntas", foto: "assets/diciembre/tarjeta-preguntas.png", punto: [27, 56],
    alt: "Tarjeta «La nostalgia de mañana empieza hoy» con preguntas y huecos para pegar fotos",
    texto: "Una cápsula del tiempo para que puedas inmortalizar los pequeños detalles cotidianos, que son los que más se echan de menos." },
  receta: { chip: "Receta ilustrada", titulo: "Receta ilustrada", foto: "assets/diciembre/receta.png", punto: [66, 59],
    alt: "Receta ilustrada de la Torta de Milana con sus ingredientes",
    texto: "La receta gomera que siempre hace mi abuela por Navidad, ilustrada con mucho cariño." },
  dibujo: { chip: "Dibujo para pintar", titulo: "Dibujo para pintar", foto: "assets/diciembre/dibujo-pintar.png", punto: [83, 27],
    alt: "Lámina para colorear de un tiovivo navideño con renos",
    texto: "Una actividad sin pantallas para que uses acuarelas, rotuladores, purpurina… como cuando decorabas una postal de pequeña." },
  pegatinas: { chip: "Pegatinas", titulo: "Pegatinas", foto: "assets/diciembre/pegatinas.png", punto: [77, 43],
    alt: "Pegatinas de una estrella con gorro de Papá Noel y de la nube de La Pausita con gorro de elfo",
    texto: "Diseñadas por mí para que las pegues donde quieras." },
  miembro: { chip: "Tarjeta de miembro", titulo: "Tarjeta de miembro", foto: "assets/diciembre/tarjeta-miembro.png", punto: null, primerSobre: true,
    alt: "Tarjeta de miembro de La Pausita con los 12 huecos para los sellos",
    texto: "Al ser el primer mes de La Pausita, recibirás tu acreditación del club para que colecciones los 12 sellos." },
  bienvenida: { chip: "Carta de bienvenida", titulo: "Carta de bienvenida", foto: "assets/diciembre/carta-bienvenida.png", punto: null, primerSobre: true,
    alt: "Carta de bienvenida al club, de rayas rosas y amarillas con nubes",
    texto: "Al ser el primer mes de La Pausita, recibirás una carta de bienvenida para agradecerte que formes parte del club." },
};

// Archivo de sobres: añadir un objeto por mes, el más reciente primero.
// { mes: "Enero 2027", foto: "assets/enero/sobre-abierto.jpg", texto: "Una línea sobre lo que traía" }
const ARCHIVO = [
  { mes: "Diciembre 2026", foto: "assets/diciembre/sobre-abierto.jpg",
    texto: "El primer sobre del club: carta, postal, tarjeta de preguntas, receta ilustrada, dibujo para pintar y pegatinas." },
];

/* ---------------- Fechas (hora de Canarias) ---------------- */
const MESES = ["enero", "febrero", "marzo", "abril", "mayo", "junio", "julio", "agosto", "septiembre", "octubre", "noviembre", "diciembre"];
const params = new URLSearchParams(location.search);

function hoyCanarias() {
  const forzada = params.get("fecha");
  if (forzada && /^\d{4}-\d{2}-\d{2}$/.test(forzada)) {
    const [y, m, d] = forzada.split("-").map(Number);
    return { y, m, d };
  }
  const partes = new Intl.DateTimeFormat("en-CA", {
    timeZone: CONFIG.zonaHoraria, year: "numeric", month: "numeric", day: "numeric",
  }).formatToParts(new Date());
  const v = (t) => Number(partes.find((p) => p.type === t).value);
  return { y: v("year"), m: v("month"), d: v("day") };
}
const hoy = hoyCanarias();
const abierto = hoy.d >= CONFIG.diaApertura && hoy.d <= CONFIG.diaCierre;
document.querySelectorAll("[data-cuando]").forEach((el) => {
  el.classList.toggle("is-on", el.dataset.cuando === (abierto ? "abierto" : "cerrado"));
});

const rellenar = (sel, txt) => document.querySelectorAll(sel).forEach((el) => (el.textContent = txt));
rellenar("[data-mes-mostrado]", CONFIG.mesMostrado);

/* ---------------- Cinta superior ---------------- */
(function cinta() {
  const mensajes = [`♥ La pausita de ${CONFIG.mesMostrado} ya está aquí`, "✦ Hecho a mano, enviado por correo ♥",
    abierto ? `✦ Suscripciones abiertas hasta el día ${CONFIG.diaCierre} ✦` : "✦ Suscripciones abiertas del día 1 al 15 de cada mes ✦"];
  const pista = document.getElementById("cinta");
  const grupo = () => {
    const g = document.createElement("div");
    g.className = "cinta__grupo";
    // repetimos para que siempre llene pantallas anchas
    for (let i = 0; i < 3; i++) mensajes.forEach((m) => {
      const s = document.createElement("span"); s.textContent = m; g.appendChild(s);
    });
    return g;
  };
  pista.append(grupo(), grupo());
  pista.lastChild.setAttribute("aria-hidden", "true");
})();

/* ---------------- Avisos flotantes ---------------- */
const aviso = document.getElementById("aviso");
let avisoT;
function avisar(texto) {
  aviso.textContent = texto;
  aviso.hidden = false;
  clearTimeout(avisoT);
  avisoT = setTimeout(() => (aviso.hidden = true), 3800);
}

/* ---------------- Menú ---------------- */
const hamb = document.getElementById("hamburguesa");
const menu = document.getElementById("menu");
hamb.addEventListener("click", () => {
  const abierto = hamb.getAttribute("aria-expanded") === "true";
  hamb.setAttribute("aria-expanded", String(!abierto));
  hamb.setAttribute("aria-label", abierto ? "Abrir menú" : "Cerrar menú");
  menu.classList.toggle("is-abierto", !abierto);
});
menu.addEventListener("click", (e) => {
  if (e.target.closest("a")) { hamb.setAttribute("aria-expanded", "false"); menu.classList.remove("is-abierto"); }
});

/* ---------------- Enlaces externos pendientes ---------------- */
document.querySelectorAll("[data-enlace]").forEach((a) => {
  const url = CONFIG.enlaces[a.dataset.enlace];
  if (url) { a.href = url; a.target = "_blank"; a.rel = "noopener"; }
  else a.addEventListener("click", (e) => { e.preventDefault(); avisar("Disponible muy pronto ♥"); });
});
document.querySelectorAll("[data-pendiente]").forEach((a) =>
  a.addEventListener("click", (e) => { e.preventDefault(); avisar("Esta página está en preparación."); }));

/* ---------------- Este mes ---------------- */
const ficha = document.getElementById("ficha");
const COLORES_FICHA = ["#FFD5FB", "#D0E86E", "#F7E594", "#C0D6FF"];
const claves = Object.keys(ESTE_MES);
claves.forEach((clave, i) => {
  const it = ESTE_MES[clave];
  it.num = i + 1;
  it.color = COLORES_FICHA[i % COLORES_FICHA.length];
  const chip = document.createElement("button");
  chip.className = "chip"; chip.type = "button"; chip.setAttribute("role", "tab");
  chip.dataset.item = clave; chip.textContent = it.chip;
  document.getElementById("chips").appendChild(chip);
  if (it.punto) {
    const p = document.createElement("button");
    p.className = "punto"; p.type = "button"; p.dataset.item = clave; p.textContent = it.num;
    p.style.left = it.punto[0] + "%"; p.style.top = it.punto[1] + "%";
    p.setAttribute("aria-label", "Ver: " + it.titulo.toLowerCase());
    document.getElementById("escena-puntos").appendChild(p);
  }
});
function mostrarItem(clave) {
  const it = ESTE_MES[clave];
  ficha.style.setProperty("--bg", it.color);
  ficha.querySelector(".ficha__num").textContent = it.num;
  ficha.querySelector(".ficha__primera").hidden = !it.primerSobre;
  const img = ficha.querySelector(".ficha__foto img");
  img.src = it.foto; img.alt = it.alt;
  ficha.querySelector(".ficha__titulo").textContent = it.titulo;
  ficha.querySelector(".ficha__texto").textContent = it.texto;
  ficha.classList.remove("is-cambio"); void ficha.offsetWidth; ficha.classList.add("is-cambio");
  document.querySelectorAll(".chip").forEach((c) => c.setAttribute("aria-selected", String(c.dataset.item === clave)));
  document.querySelectorAll(".punto").forEach((p) => p.classList.toggle("is-activo", p.dataset.item === clave));
}
document.querySelectorAll(".chip").forEach((b) => b.addEventListener("click", () => mostrarItem(b.dataset.item)));
// los números del sobre abren la tarjeta flotante en 3D (y también actualizan la ficha de al lado)
document.querySelectorAll(".punto").forEach((b) => b.addEventListener("click", () => {
  mostrarItem(b.dataset.item);
  abrirFlotante(b.dataset.item, b);
}));

/* ---------------- Tarjeta flotante 3D ---------------- */
const flotante = document.getElementById("flotante");
const tarjeta3d = document.getElementById("flotante-tarjeta");
const reduceMov = () => matchMedia("(prefers-reduced-motion: reduce)").matches;
let claveFlotante = null, origenFlotante = null;

function pintarFlotante(clave) {
  const it = ESTE_MES[clave];
  claveFlotante = clave;
  tarjeta3d.style.setProperty("--bg", it.color);
  tarjeta3d.querySelector(".flotante__num").textContent = it.num;
  tarjeta3d.querySelector(".flotante__primera").hidden = !it.primerSobre;
  const img = tarjeta3d.querySelector(".flotante__foto img");
  img.src = it.foto; img.alt = it.alt;
  tarjeta3d.querySelector(".flotante__titulo").textContent = it.titulo;
  tarjeta3d.querySelector(".flotante__texto").textContent = it.texto;
}
function abrirFlotante(clave, desde) {
  origenFlotante = desde;
  pintarFlotante(clave);
  // la tarjeta sale desde el número que se ha tocado
  const r = desde.getBoundingClientRect();
  tarjeta3d.style.setProperty("--dx", `${r.left + r.width / 2 - innerWidth / 2}px`);
  tarjeta3d.style.setProperty("--dy", `${r.top + r.height / 2 - innerHeight / 2}px`);
  flotante.hidden = false;
  document.body.classList.add("sin-scroll");
  tarjeta3d.classList.remove("is-entrando"); void tarjeta3d.offsetWidth; tarjeta3d.classList.add("is-entrando");
  tarjeta3d.querySelector(".flotante__cerrar").focus({ preventScroll: true });
}
function cerrarFlotante() {
  if (flotante.hidden) return;
  const fin = () => {
    flotante.hidden = true; flotante.classList.remove("is-saliendo");
    document.body.classList.remove("sin-scroll");
    if (origenFlotante) origenFlotante.focus({ preventScroll: true });
  };
  if (reduceMov()) return fin();
  flotante.classList.add("is-saliendo");
  setTimeout(fin, 280);
}
function moverFlotante(dir) {
  const i = (claves.indexOf(claveFlotante) + dir + claves.length) % claves.length;
  pintarFlotante(claves[i]); mostrarItem(claves[i]);
  tarjeta3d.classList.remove("is-girando", "is-girando-atras"); void tarjeta3d.offsetWidth;
  tarjeta3d.classList.add(dir > 0 ? "is-girando" : "is-girando-atras");
}
flotante.addEventListener("click", (e) => { if (e.target === flotante || e.target.classList.contains("flotante__escena")) cerrarFlotante(); });
tarjeta3d.querySelector(".flotante__cerrar").addEventListener("click", cerrarFlotante);
tarjeta3d.querySelectorAll(".flotante__flecha").forEach((b) => b.addEventListener("click", () => moverFlotante(Number(b.dataset.dir))));
document.addEventListener("keydown", (e) => {
  if (flotante.hidden) return;
  if (e.key === "Escape") cerrarFlotante();
  if (e.key === "ArrowRight") moverFlotante(1);
  if (e.key === "ArrowLeft") moverFlotante(-1);
});
// inclinación 3D siguiendo el ratón (solo con ratón y si no se ha pedido reducir el movimiento)
flotante.addEventListener("pointermove", (e) => {
  if (e.pointerType !== "mouse" || reduceMov()) return;
  const r = tarjeta3d.getBoundingClientRect();
  const x = (e.clientX - (r.left + r.width / 2)) / r.width;
  const y = (e.clientY - (r.top + r.height / 2)) / r.height;
  tarjeta3d.style.setProperty("--ry", `${Math.max(-1, Math.min(1, x)) * 14}deg`);
  tarjeta3d.style.setProperty("--rx", `${Math.max(-1, Math.min(1, y)) * -10}deg`);
});
flotante.addEventListener("pointerleave", () => { tarjeta3d.style.setProperty("--ry", "0deg"); tarjeta3d.style.setProperty("--rx", "0deg"); });
mostrarItem(claves[0]);

// Sobre cerrado: al tocarlo se abre y aparece la foto con todo lo que trae
const sobreCerrado = document.getElementById("sobre-cerrado");
const lienzo = document.getElementById("escena-lienzo");
sobreCerrado.addEventListener("click", () => {
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  sobreCerrado.classList.add("is-abriendo");
  setTimeout(() => {
    sobreCerrado.hidden = true;
    lienzo.hidden = false;
    lienzo.classList.add("is-saliendo");
    document.querySelector(".escena").classList.add("is-abierta");
  }, reduce ? 0 : 450);
});

/* ---------------- Tarjeta de miembro ---------------- */
(function sellos() {
  const ol = document.getElementById("sellos");
  for (let i = 1; i <= 12; i++) {
    const li = document.createElement("li");
    li.className = "sello-hueco" + (i === 1 ? " is-pegado" : "");
    li.innerHTML = `<svg viewBox="0 0 100 100" aria-hidden="true"><use href="#i-burst"/></svg><b>${i}</b><img src="assets/nube-240.png" alt="">`;
    li.setAttribute("aria-label", `Mes ${i}`);
    const pegar = () => li.classList.add("is-pegado");
    li.addEventListener("mouseenter", pegar);
    li.addEventListener("click", () => li.classList.toggle("is-pegado"));
    ol.appendChild(li);
  }
})();

/* ---------------- Planes ---------------- */
const planes = [...document.querySelectorAll(".plan")];
let planElegido = "mensual";
function elegir(plan) {
  // el pack de 3 meses está desactivado de momento ("próximamente")
  if (plan.getAttribute("aria-disabled") === "true") { avisar("El pack de 3 meses llegará muy pronto ♥"); return; }
  planElegido = plan.dataset.plan;
  planes.forEach((p) => {
    const sel = p === plan;
    p.classList.toggle("is-elegido", sel);
    p.setAttribute("aria-checked", String(sel));
    p.tabIndex = sel ? 0 : -1;
  });
}
planes.forEach((p) => {
  p.addEventListener("click", () => elegir(p));
  p.addEventListener("keydown", (e) => {
    if (["ArrowRight", "ArrowDown", "ArrowLeft", "ArrowUp"].includes(e.key)) {
      e.preventDefault();
      const otro = planes[(planes.indexOf(p) + 1) % planes.length];
      if (otro.getAttribute("aria-disabled") !== "true") { elegir(otro); otro.focus(); }
    } else if (e.key === " " || e.key === "Enter") { e.preventDefault(); elegir(p); }
  });
});
document.getElementById("cta-plan").addEventListener("click", (e) => {
  const url = CONFIG.enlaces[planElegido];
  if (url) { e.currentTarget.href = url; return; }
  e.preventDefault();
  avisar("La suscripción se abre muy pronto ♥");
});

/* ---------------- Archivo de sobres ---------------- */
(function archivo() {
  const gal = document.getElementById("galeria");
  if (!ARCHIVO.length) {
    gal.innerHTML = `
      <article class="polaroid" style="--r:-2deg">
        <div class="polaroid__vacio"><img src="assets/nube-700.png" alt=""></div>
        <h3>${CONFIG.mesMostrado[0].toUpperCase() + CONFIG.mesMostrado.slice(1)}</h3>
        <p>El primer sobre del club. Aquí irán apareciendo todos los sobres, mes a mes.</p>
      </article>`;
    return;
  }
  ARCHIVO.forEach((s, i) => {
    const art = document.createElement("article");
    art.className = "polaroid";
    art.style.setProperty("--r", `${i % 2 ? 1.5 : -1.5}deg`);
    art.innerHTML = `<button type="button" aria-label="Ampliar foto de ${s.mes}"><img src="${s.foto}" alt="Sobre de ${s.mes} abierto" loading="lazy"></button><h3>${s.mes}</h3><p>${s.texto}</p>`;
    art.querySelector("button").addEventListener("click", () => abrirFoto(s));
    gal.appendChild(art);
  });
})();
function abrirFoto(s) {
  const lb = document.createElement("div");
  lb.className = "lightbox";
  lb.setAttribute("role", "dialog");
  lb.setAttribute("aria-label", `Sobre de ${s.mes}`);
  lb.innerHTML = `<img src="${s.foto}" alt="Sobre de ${s.mes} abierto"><button class="btn btn--linea btn--sm" type="button">Cerrar</button>`;
  const cerrar = () => { lb.remove(); document.removeEventListener("keydown", esc); };
  const esc = (e) => e.key === "Escape" && cerrar();
  lb.addEventListener("click", (e) => { if (e.target === lb || e.target.tagName === "BUTTON") cerrar(); });
  document.addEventListener("keydown", esc);
  document.body.appendChild(lb);
  lb.querySelector("button").focus();
}

/* ---------------- Carta ---------------- */
const formCarta = document.getElementById("form-carta");
const sobreCarta = document.getElementById("sobre-carta");
formCarta.addEventListener("submit", (e) => {
  e.preventDefault();
  const f = formCarta;
  const texto = f.carta.value.trim();
  if (!texto && !f.gusto.value.trim() && !f.cambio.value.trim()) { avisar("Escríbeme aunque sea una línea ♥"); f.carta.focus(); return; }
  const publica = f.publica.value === "publica";
  const lineas = [
    "Querida Nabila,", "", texto, "",
    f.gusto.value.trim() && `Lo que más me gustó: ${f.gusto.value.trim()}`,
    f.cambio.value.trim() && `Lo que cambiaría: ${f.cambio.value.trim()}`,
    "", `Con cariño, ${f.nombre.value.trim() || "(sin nombre)"}`, "",
    `— ${publica ? "Puedes publicar esta carta en la web (solo con mi nombre de pila)." : "Esta carta es solo para ti (privada)."}`,
  ].filter((l) => l !== false);
  const asunto = "Una carta para La Pausita" + (f.nombre.value.trim() ? ` de ${f.nombre.value.trim()}` : "");
  const mailto = `mailto:${CONFIG.correo}?subject=${encodeURIComponent(asunto)}&body=${encodeURIComponent(lineas.join("\n"))}`;

  // La carta llega directamente al correo de Nabila a través de FormSubmit (formsubmit.co).
  // La primera vez, FormSubmit manda un correo a lapausitamailclub@gmail.com para activarlo.
  // Si algo falla, se abre el correo de la persona con la carta preparada.
  const envio = fetch(`https://formsubmit.co/ajax/${CONFIG.correo}`, {
    method: "POST",
    headers: { "Content-Type": "application/json", Accept: "application/json" },
    body: JSON.stringify({
      _subject: asunto, _template: "box", _captcha: "false",
      Nombre: f.nombre.value.trim() || "(sin nombre)",
      Carta: texto || "(vacía)",
      "Lo que más me gustó": f.gusto.value.trim() || "-",
      "Lo que cambiaría": f.cambio.value.trim() || "-",
      "¿Se puede publicar?": publica ? "Sí, solo con el nombre de pila" : "No, es privada",
    }),
  }).then((r) => r.json()).then((d) => d.success === "true" || d.success === true).catch(() => false);

  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  sobreCarta.classList.add("is-cerrando");
  const espera = new Promise((ok) => setTimeout(ok, reduce ? 0 : 1150));
  Promise.all([envio, espera]).then(([bien]) => {
    const aviso = sobreCarta.querySelector(".carta-enviada");
    aviso.querySelector(".carta-enviada__ok").hidden = !bien;
    aviso.querySelector(".carta-enviada__fallo").hidden = bien;
    if (!bien) location.href = mailto;
    aviso.hidden = false;
    sobreCarta.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "start" });
  });
});
document.getElementById("otra-carta").addEventListener("click", () => {
  sobreCarta.classList.remove("is-cerrando");
  sobreCarta.querySelector(".carta-enviada").hidden = true;
  formCarta.reset();
});

/* ---------------- Llegar directo a una sección (p. ej. el QR de la carta: lapausita.es/#carta) ---------------- */
// Al terminar de cargar fuentes e imágenes la página cambia de alto, así que se vuelve a colocar la sección.
if (location.hash.length > 1) {
  addEventListener("load", () => {
    const destino = document.getElementById(location.hash.slice(1));
    if (destino) destino.scrollIntoView({ behavior: "instant", block: "start" });
  });
}

/* ---------------- Aparición suave al bajar ---------------- */
if ("IntersectionObserver" in window && !matchMedia("(prefers-reduced-motion: reduce)").matches) {
  const io = new IntersectionObserver((entradas) => entradas.forEach((en) => {
    if (en.isIntersecting) { en.target.classList.add("is-visto"); io.unobserve(en.target); }
  }), { rootMargin: "0px 0px -8% 0px" });
  document.querySelectorAll(".cabeza, .tsobre, .paso, .plan, .primer-sobre, .escena, .polaroid, .sobre-mi__in, .acordeon details, .sobre-carta")
    .forEach((el) => { el.classList.add("revelar"); io.observe(el); });
}
