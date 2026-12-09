/* Respuestas a reseñas · demo estática, sin servidor ni IA. Plantillas + reglas de palabras clave. */
(function () {
  "use strict";

  var I18N = {
    es: {
      brand: "Respuestas a reseñas",
      title: "Borradores de respuesta a tus reseñas de Google",
      lead: "Pega la reseña, elige las estrellas y el tono, y recibe 3 borradores para revisar y copiar. Todo se hace en tu navegador: nada se envía a ningún servidor.",
      formTitle: "1. La reseña",
      tryExample: "Probar ejemplo:",
      reviewLabel: "Texto de la reseña",
      reviewPlaceholder: "Pega aquí la reseña de Google…",
      reviewError: "Escribe o pega el texto de la reseña.",
      customerLabel: "Nombre del cliente",
      optional: "(opcional)",
      customerPlaceholder: "Ej.: Laura",
      businessLabel: "Nombre del negocio",
      businessPlaceholder: "Ej.: Bar La Plaza",
      starsLabel: "Estrellas",
      starsText: "{n} de 5",
      typeLabel: "Tipo de negocio",
      toneLabel: "Tono",
      toneFriendly: "Cercano",
      toneFormal: "Formal",
      generate: "Generar borradores",
      clear: "Limpiar",
      resultsTitle: "2. Borradores",
      empty: "Aquí aparecerán 3 borradores cuando pulses «Generar borradores».",
      warningTitle: "Revisa antes de publicar.",
      warningText: "Es una reseña de {n} estrella{s}. Lee el borrador con calma, ajústalo a lo que pasó y publícalo tú. Las respuestas invitan a seguir en privado y no admiten responsabilidad.",
      topicsFound: "Temas detectados:",
      topicsNone: "Sin temas concretos detectados: respuesta general.",
      draft: "Borrador {n}",
      copy: "Copiar",
      copied: "Copiado",
      copyFail: "No se pudo copiar. Selecciona el texto y cópialo a mano.",
      privacy: "La reseña no sale de tu navegador. La demo no publica nada en Google.",
      howTitle: "Cómo sacar partido a los borradores",
      how1: "Elige el que mejor suene y añade un detalle concreto de la reseña (un plato, la persona que atendió).",
      how2: "No uses el mismo texto en todas las respuestas: Google y tus clientes lo notan.",
      how3: "En reseñas negativas, responde con calma y lleva la conversación a privado. No discutas en público.",
      footer: "Demo by Manu · tofusito",
      docTitle: "Respuestas a reseñas de Google · Demo"
    },
    en: {
      brand: "Review replies",
      title: "Draft replies to your Google reviews",
      lead: "Paste the review, pick the stars and the tone, and get 3 drafts to review and copy. Everything runs in your browser: nothing is sent to any server.",
      formTitle: "1. The review",
      tryExample: "Try an example:",
      reviewLabel: "Review text",
      reviewPlaceholder: "Paste the Google review here…",
      reviewError: "Write or paste the review text.",
      customerLabel: "Customer name",
      optional: "(optional)",
      customerPlaceholder: "E.g. Laura",
      businessLabel: "Business name",
      businessPlaceholder: "E.g. Bar La Plaza",
      starsLabel: "Stars",
      starsText: "{n} of 5",
      typeLabel: "Type of business",
      toneLabel: "Tone",
      toneFriendly: "Friendly",
      toneFormal: "Formal",
      generate: "Generate drafts",
      clear: "Clear",
      resultsTitle: "2. Drafts",
      empty: "3 drafts will appear here when you click “Generate drafts”.",
      warningTitle: "Review before publishing.",
      warningText: "This is a {n}-star review. Read the draft calmly, adjust it to what happened and publish it yourself. The replies invite a private conversation and do not admit liability.",
      topicsFound: "Topics detected:",
      topicsNone: "No specific topics detected: general reply.",
      draft: "Draft {n}",
      copy: "Copy",
      copied: "Copied",
      copyFail: "Could not copy. Select the text and copy it manually.",
      privacy: "The review never leaves your browser. The demo does not post anything to Google.",
      howTitle: "Getting the most out of the drafts",
      how1: "Pick the one that sounds best and add one specific detail from the review (a dish, the person who helped).",
      how2: "Don't reuse the same text in every reply: Google and your customers notice.",
      how3: "With negative reviews, stay calm and move the conversation to a private channel. Don't argue in public.",
      footer: "Demo by Manu · tofusito",
      docTitle: "Google review replies · Demo"
    }
  };

  var TYPES = {
    restaurant:  { es: "Restaurante", en: "Restaurant" },
    clinic:      { es: "Clínica", en: "Clinic" },
    workshop:    { es: "Taller", en: "Workshop" },
    hairdresser: { es: "Peluquería", en: "Hair salon" },
    shop:        { es: "Tienda", en: "Shop" },
    lodging:     { es: "Alojamiento", en: "Accommodation" }
  };

  /* Palabras clave (raíces) por tema. Se buscan sin tildes y en minúsculas. */
  var TOPICS = [
    { id: "wait",        es: "espera",    en: "waiting time", kw: ["espera", "esperar", "esperando", "tardaron", "tardo", "tardamos", "tarde much", "retraso", "cola", "wait", "waiting", "waited", "slow", "delay", "queue", "days longer", "day longer", "took longer", "dias mas"] },
    { id: "price",       es: "precio",    en: "price",        kw: ["precio", "caro", "caros", "cara la", "carisimo", "cobran", "cobraron", "cobro", "price", "expensive", "overpriced", "pricey", "costly"] },
    { id: "service",     es: "trato",     en: "service",      kw: ["trato", "atencion", "amable", "amabilidad", "borde", "maleducad", "antipatic", "desagradab", "camarer", "recepcion", "personal", "staff", "rude", "friendly", "service", "unfriendly", "polite"] },
    { id: "cleanliness", es: "limpieza",  en: "cleanliness",  kw: ["limpieza", "limpio", "limpia", "sucio", "sucia", "suciedad", "higiene", "clean", "dirty", "hygiene", "filthy"] },
    { id: "food",        es: "comida",    en: "food",         kw: ["comida", "plato", "platos", "sabor", "racion", "raciones", "menu", "carta", "cocina", "food", "dish", "tasty", "delicious", "meal", "tapas"] },
    { id: "quality",     es: "resultado", en: "result",       kw: ["resultado", "reparacion", "arreglo", "corte de pelo", "corte", "trabajo", "averia", "result", "repair", "fixed", "haircut", "job"] },
    { id: "booking",     es: "cita o reserva", en: "booking", kw: ["cita", "reserva", "reservar", "appointment", "booking", "reservation"] }
  ];

  /* Frases por tema y sentimiento. "mix" = 3 estrellas. */
  var PHRASE = {
    es: {
      pos: {
        wait: "Nos alegra que la espera fuera corta.",
        price: "Nos alegra saber que te pareció un precio justo.",
        service: "Nos alegra mucho que el trato fuera bueno.",
        cleanliness: "Nos alegra que encontraras todo limpio y cuidado.",
        food: "Nos encanta que disfrutaras de la comida.",
        quality: "Nos alegra que el resultado fuera el que esperabas.",
        booking: "Nos alegra que la cita o reserva fuera sencilla."
      },
      mix: {
        wait: "Tomamos nota de lo que comentas sobre los tiempos de espera.",
        price: "Tomamos nota de lo que comentas sobre el precio.",
        service: "Tomamos nota de lo que comentas sobre el trato.",
        cleanliness: "Tomamos nota de lo que comentas sobre la limpieza.",
        food: "Tomamos nota de lo que comentas sobre la comida.",
        quality: "Tomamos nota de lo que comentas sobre el resultado.",
        booking: "Tomamos nota de lo que comentas sobre la cita o reserva."
      },
      neg: {
        wait: "Sentimos que la espera no fuera la que esperabas.",
        price: "Sentimos que el precio no te pareciera adecuado.",
        service: "Sentimos que el trato no fuera el que esperabas.",
        cleanliness: "Sentimos que la limpieza no estuviera a la altura.",
        food: "Sentimos que la comida no fuera lo que esperabas.",
        quality: "Sentimos que el resultado no fuera el que esperabas.",
        booking: "Sentimos que la cita o reserva no fuera como esperabas."
      },
      generic: {
        pos: "Nos alegra mucho que tu experiencia fuera buena.",
        mix: "Gracias por contarnos tu experiencia con sinceridad.",
        neg: "Sentimos que tu experiencia no fuera la que esperabas."
      }
    },
    en: {
      pos: {
        wait: "We're glad the wait was short.",
        price: "We're glad you found the price fair.",
        service: "We're really glad the service was good.",
        cleanliness: "We're glad you found everything clean and well kept.",
        food: "We love hearing that you enjoyed the food.",
        quality: "We're glad the result was what you hoped for.",
        booking: "We're glad booking was easy."
      },
      mix: {
        wait: "We've noted what you said about waiting times.",
        price: "We've noted what you said about the price.",
        service: "We've noted what you said about the service.",
        cleanliness: "We've noted what you said about cleanliness.",
        food: "We've noted what you said about the food.",
        quality: "We've noted what you said about the result.",
        booking: "We've noted what you said about your booking."
      },
      neg: {
        wait: "We're sorry the wait wasn't what you expected.",
        price: "We're sorry the price didn't feel right to you.",
        service: "We're sorry the service wasn't what you expected.",
        cleanliness: "We're sorry the cleanliness wasn't up to standard.",
        food: "We're sorry the food wasn't what you expected.",
        quality: "We're sorry the result wasn't what you expected.",
        booking: "We're sorry the booking wasn't as you expected."
      },
      generic: {
        pos: "We're really glad your experience was a good one.",
        mix: "Thank you for sharing your honest experience.",
        neg: "We're sorry your experience wasn't what you expected."
      }
    }
  };

  /* Invitación a volver según el tipo de negocio. */
  var RETURN = {
    es: {
      restaurant: "¡Te esperamos pronto para volver a disfrutar!",
      clinic: "Aquí estaremos cuando nos necesites.",
      workshop: "Aquí estaremos para lo que necesite tu vehículo.",
      hairdresser: "¡Te esperamos en tu próxima visita!",
      shop: "¡Te esperamos pronto en la tienda!",
      lodging: "¡Esperamos volver a recibirte pronto!"
    },
    en: {
      restaurant: "We hope to see you again soon!",
      clinic: "We'll be here whenever you need us.",
      workshop: "We'll be here for whatever your vehicle needs.",
      hairdresser: "We look forward to your next visit!",
      shop: "We hope to see you in the shop again soon!",
      lodging: "We hope to welcome you back soon!"
    }
  };

  var EXAMPLES = [
    { stars: 5, type: "restaurant", tone: "friendly", customer: "Laura", business: "Casa Marta",
      review: { es: "Comida riquísima y un trato muy amable. Las raciones son generosas y el sitio estaba impecable. ¡Volveremos seguro!",
                en: "Delicious food and very friendly service. Generous portions and the place was spotless. We'll be back for sure!" } },
    { stars: 1, type: "restaurant", tone: "formal", customer: "Carlos", business: "Casa Marta",
      review: { es: "Esperamos más de 40 minutos para que nos atendieran y el camarero fue bastante borde. Para lo que pagamos, muy caro. No volveré.",
                en: "We waited over 40 minutes to be served and the waiter was quite rude. Very expensive for what we got. I won't be back." } },
    { stars: 3, type: "workshop", tone: "friendly", customer: "", business: "Talleres Ruiz",
      review: { es: "La reparación quedó bien, pero tardaron dos días más de lo que me dijeron y no me avisaron. El precio correcto.",
                en: "The repair turned out well, but it took two days longer than they told me and nobody let me know. The price was fair." } }
  ];

  var EXAMPLE_LABELS = {
    es: ["★★★★★ Restaurante", "★ Restaurante", "★★★ Taller"],
    en: ["★★★★★ Restaurant", "★ Restaurant", "★★★ Workshop"]
  };

  var state = { lang: "es", stars: 5, drafts: null, topics: [] };

  function $(id) { return document.getElementById(id); }
  function t(key, vars) {
    var s = I18N[state.lang][key] || key;
    if (vars) Object.keys(vars).forEach(function (k) { s = s.split("{" + k + "}").join(vars[k]); });
    return s;
  }
  function norm(s) { return (s || "").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, ""); }

  function detectTopics(text) {
    var n = " " + norm(text).replace(/[^a-z0-9ñ]+/g, " ") + " ";
    var found = [];
    TOPICS.forEach(function (topic) {
      var hit = topic.kw.some(function (k) {
        var kk = norm(k);
        return kk.indexOf(" ") >= 0 ? n.indexOf(" " + kk) >= 0 : n.indexOf(" " + kk) >= 0;
      });
      if (hit) found.push(topic.id);
    });
    return found;
  }

  function sentiment(stars) { return stars >= 4 ? "pos" : stars === 3 ? "mix" : "neg"; }

  /* Sustantivos por tema para unir varios temas en una sola frase natural. */
  var NOUN = {
    es: { wait: "la espera", price: "el precio", service: "el trato", cleanliness: "la limpieza", food: "la comida", quality: "el resultado", booking: "la cita o reserva" },
    en: { wait: "the wait", price: "the price", service: "the service", cleanliness: "the cleanliness", food: "the food", quality: "the result", booking: "the booking" }
  };
  function joinList(items, lang) {
    if (items.length <= 1) return items.join("");
    return items.slice(0, -1).join(", ") + (lang === "es" ? " y " : " and ") + items[items.length - 1];
  }
  function topicSentence(topics, sent, lang) {
    var p = PHRASE[lang];
    if (!topics.length) return p.generic[sent];
    if (topics.length === 1) return p[sent][topics[0]];
    var list = joinList(topics.slice(0, 3).map(function (id) { return NOUN[lang][id]; }), lang);
    if (lang === "es") {
      if (sent === "pos") return "Nos alegra mucho lo que cuentas sobre " + list + ".";
      if (sent === "mix") return "Tomamos nota de lo que comentas sobre " + list + ".";
      return "Sentimos que " + list + " no estuvieran a la altura de lo que esperabas.";
    }
    if (sent === "pos") return "We're really glad you mentioned " + list + ".";
    if (sent === "mix") return "We've noted what you said about " + list + ".";
    return "We're sorry that " + list + " weren't what you expected.";
  }

  function deTeam(team) { return /^el /.test(team) ? "l " + team.slice(3) : " " + team; }

  function clean(s) {
    return s.replace(/\s+/g, " ").replace(/\s+([,.!?])/g, "$1").replace(/,\s*,/g, ",").replace(/\.\s*\./g, ".").trim();
  }

  function buildDrafts(input) {
    var lang = state.lang;
    var sent = sentiment(input.stars);
    var topics = detectTopics(input.review);
    var name = (input.customer || "").trim();
    var biz = (input.business || "").trim();
    var formal = input.tone === "formal";
    var ret = RETURN[lang][input.type] || "";
    var topic = topicSentence(topics, sent, lang);
    var team = biz ? (lang === "es" ? "el equipo de " + biz : "the team at " + biz) : (lang === "es" ? "todo el equipo" : "the whole team");
    var sign = biz || (lang === "es" ? "El equipo" : "The team");
    var d = [];

    if (lang === "es") {
      if (sent === "pos") {
        var hi = name ? "¡Hola, " + name + "!" : "¡Hola!";
        d.push(hi + " Muchas gracias por tu reseña y por tus " + input.stars + " estrellas. " + topic + " " + ret);
        d.push((name ? name + ", gracias" : "Muchas gracias") + " por dedicarnos unas palabras. " + topic + " Nos anima a seguir así. Un abrazo de parte de" + deTeam(team) + ".");
        d.push("Gracias por tu valoración" + (name ? ", " + name : "") + ". " + (topics.length ? topic + " " : "") + "Nos encantará verte de nuevo.");
        if (formal) {
          d = [
            (name ? "Hola, " + name + ":" : "Hola:") + " Muchas gracias por su reseña y por sus " + input.stars + " estrellas. " + formalize(topic) + " Será un placer recibirle de nuevo" + (biz ? " en " + biz : "") + ".",
            (name ? name + ", le agradecemos" : "Le agradecemos") + " que haya compartido su opinión. " + formalize(topic) + " Un cordial saludo, " + sign + ".",
            "Gracias por su valoración" + (name ? ", " + name : "") + ". " + (topics.length ? formalize(topic) + " " : "") + "Quedamos a su disposición."
          ];
        }
      } else if (sent === "mix") {
        d.push((name ? "Hola, " + name + ":" : "Hola:") + " Gracias por tu reseña y por contarnos lo bueno y lo mejorable. " + topic + " Lo revisaremos con el equipo para seguir mejorando.");
        d.push("Gracias por tu opinión" + (name ? ", " + name : "") + ". " + topic + " Si quieres contarnos más detalles, puedes escribirnos por privado y lo vemos contigo.");
        d.push((name ? name + ", agradecemos" : "Agradecemos") + " tu valoración de 3 estrellas. " + topic + " Tu opinión nos ayuda a mejorar. Un saludo, " + sign + ".");
        if (formal) d = d.map(formalize);
      } else {
        d.push((name ? "Hola, " + name + ":" : "Hola:") + " Gracias por tomarte el tiempo de contarnos tu experiencia. " + topic + " Nos gustaría conocer los detalles para revisarlo con calma; si te parece bien, escríbenos por privado" + (biz ? " a " + biz : "") + ".");
        d.push("Gracias por tu comentario" + (name ? ", " + name : "") + ". " + topic + " Cada opinión nos ayuda a mejorar, y nos gustaría hablarlo contigo directamente para entender mejor lo ocurrido.");
        d.push((name ? name + ", lamentamos" : "Lamentamos") + " que tu visita no fuera satisfactoria. Te invitamos a ponerte en contacto con nosotros por privado para que podamos revisarlo contigo. Un saludo, " + sign + ".");
        if (formal) d = d.map(formalize);
      }
    } else {
      if (sent === "pos") {
        var h = name ? "Hi " + name + "!" : "Hi!";
        d.push(h + " Thank you so much for your review and your " + input.stars + " stars. " + topic + " " + ret);
        d.push((name ? name + ", thank you" : "Thank you") + " for taking the time to write this. " + topic + " It really motivates us to keep it up. Warm regards from " + team + ".");
        d.push("Thanks for your rating" + (name ? ", " + name : "") + ". " + (topics.length ? topic + " " : "") + "We'd love to see you again.");
        if (formal) {
          d = [
            (name ? "Dear " + name + "," : "Hello,") + " Thank you very much for your review and your " + input.stars + " stars. " + topic + " It will be a pleasure to welcome you again" + (biz ? " at " + biz : "") + ".",
            (name ? name + ", we appreciate" : "We appreciate") + " you sharing your feedback. " + topic + " Kind regards, " + sign + ".",
            "Thank you for your rating" + (name ? ", " + name : "") + ". " + (topics.length ? topic + " " : "") + "We remain at your disposal."
          ];
        }
      } else if (sent === "mix") {
        d.push((name ? "Hi " + name + "," : "Hi,") + " Thank you for your review and for telling us what worked and what could be better. " + topic + " We'll go over it with the team to keep improving.");
        d.push("Thank you for your feedback" + (name ? ", " + name : "") + ". " + topic + " If you'd like to share more details, feel free to message us privately and we'll look into it with you.");
        d.push((name ? name + ", we appreciate" : "We appreciate") + " your 3-star rating. " + topic + " Your opinion helps us improve. Best regards, " + sign + ".");
      } else {
        d.push((name ? "Hi " + name + "," : "Hi,") + " Thank you for taking the time to share your experience. " + topic + " We'd like to learn the details so we can look into it calmly; if you're happy to, please contact us privately" + (biz ? " at " + biz : "") + ".");
        d.push("Thank you for your feedback" + (name ? ", " + name : "") + ". " + topic + " Every review helps us improve, and we'd like to talk with you directly to better understand what happened.");
        d.push((name ? name + ", we're sorry" : "We're sorry") + " your visit wasn't satisfactory. We invite you to contact us privately so we can review it with you. Best regards, " + sign + ".");
      }
      if (formal && sent !== "pos") d = d.map(function (s) { return s.replace(/^Hi ([^,]+),/, "Dear $1,").replace(/^Hi,/, "Hello,"); });
    }
    return { drafts: d.map(clean), topics: topics, sent: sent };
  }

  /* Cercano (tú) -> formal (usted), solo en español. */
  function formalize(s) {
    var rules = [
      [/\btu reseña\b/g, "su reseña"], [/\btus (\d) estrellas\b/g, "sus $1 estrellas"], [/\btu opinión\b/g, "su opinión"],
      [/\btu valoración\b/g, "su valoración"], [/\btu experiencia\b/g, "su experiencia"], [/\btu visita\b/g, "su visita"],
      [/\btu comentario\b/g, "su comentario"], [/\bcontarnos\b/g, "contarnos"], [/\bGracias por tomarte\b/g, "Gracias por tomarse"],
      [/\bSi quieres\b/g, "Si lo desea"], [/\bsi te parece bien\b/g, "si le parece bien"], [/\bcontigo\b/g, "con usted"], [/\bcomentas\b/g, "comenta"], [/\bpuedes\b/g, "puede"], [/\bSi lo desea contarnos\b/g, "Si desea contarnos"], [/\bTu opinión\b/g, "Su opinión"], [/\btu reseña\b/g, "su reseña"],
      [/\bescríbenos\b/g, "escríbanos"], [/\bte pareció\b/g, "le pareció"], [/\bte pareciera\b/g, "le pareciera"],
      [/\bdisfrutaras\b/g, "disfrutara"], [/\bencontraras\b/g, "encontrara"], [/\besperabas\b/g, "esperaba"],
      [/\bTe esperamos\b/g, "Le esperamos"], [/\bverte de nuevo\b/g, "verle de nuevo"], [/\bvolver a recibirte\b/g, "volver a recibirle"],
      [/\bUn abrazo\b/g, "Un cordial saludo"], [/\btu próxima visita\b/g, "su próxima visita"], [/\bAquí estaremos cuando nos necesites\b/g, "Aquí estaremos cuando nos necesite"],
      [/\bpara lo que necesite tu vehículo\b/g, "para lo que necesite su vehículo"], [/\bTe invitamos a ponerte\b/g, "Le invitamos a ponerse"], [/\bponerte en contacto\b/g, "ponerse en contacto"], [/\blo que cuentas\b/g, "lo que cuenta"], [/\bEstimado\/a /g, "Hola, "], [/\bHola:/g, "Hola:"]
    ];
    rules.forEach(function (r) { s = s.replace(r[0], r[1]); });
    return s;
  }

  /* ---------- UI ---------- */
  function applyLang() {
    var lang = state.lang;
    document.documentElement.lang = lang;
    document.title = t("docTitle");
    document.querySelectorAll("[data-i18n]").forEach(function (el) {
      el.textContent = t(el.getAttribute("data-i18n"));
    });
    document.querySelectorAll(".lang button").forEach(function (b) {
      b.setAttribute("aria-pressed", String(b.getAttribute("data-lang") === lang));
    });
    $("review").placeholder = t("reviewPlaceholder");
    $("customer").placeholder = t("customerPlaceholder");
    $("business").placeholder = t("businessPlaceholder");
    var sel = $("type");
    Array.prototype.forEach.call(sel.options, function (o) { o.textContent = TYPES[o.value][lang]; });
    document.querySelectorAll("[data-example]").forEach(function (b) {
      b.textContent = EXAMPLE_LABELS[lang][+b.getAttribute("data-example")];
    });
    renderStars();
    if (state.drafts) regenerate(true);
  }

  function renderStars() {
    var box = $("stars");
    box.innerHTML = "";
    for (var i = 1; i <= 5; i++) {
      var b = document.createElement("button");
      b.type = "button";
      b.setAttribute("role", "radio");
      b.setAttribute("aria-checked", String(i === state.stars));
      b.setAttribute("aria-label", i + (state.lang === "es" ? (i === 1 ? " estrella" : " estrellas") : (i === 1 ? " star" : " stars")));
      b.dataset.star = i;
      b.textContent = "★";
      if (i <= state.stars) b.classList.add("on");
      box.appendChild(b);
    }
    var txt = document.createElement("span");
    txt.className = "stars-text";
    txt.textContent = t("starsText", { n: state.stars });
    box.appendChild(txt);
  }

  function readInput() {
    var tone = (document.querySelector('input[name="tone"]:checked') || {}).value || "friendly";
    return {
      review: $("review").value.trim(),
      customer: $("customer").value,
      business: $("business").value,
      stars: state.stars,
      type: $("type").value,
      tone: tone
    };
  }

  function regenerate(silent) {
    var input = readInput();
    if (!input.review) {
      if (!silent) { $("reviewError").hidden = false; $("review").focus(); }
      return;
    }
    $("reviewError").hidden = true;
    var res = buildDrafts(input);
    state.drafts = res.drafts;
    state.topics = res.topics;
    renderResults(res, input.stars);
  }

  function renderResults(res, stars) {
    $("empty").hidden = true;
    var warn = $("warning");
    if (stars <= 2) {
      warn.hidden = false;
      warn.querySelector("[data-i18n='warningText']").textContent = t("warningText", { n: stars, s: stars === 1 ? "" : "s" });
    } else {
      warn.hidden = true;
    }
    var tp = $("topics");
    tp.hidden = false;
    tp.innerHTML = "";
    if (res.topics.length) {
      var lbl = document.createElement("span");
      lbl.textContent = t("topicsFound");
      tp.appendChild(lbl);
      res.topics.forEach(function (id) {
        var tag = document.createElement("span");
        tag.className = "tag";
        var topic = TOPICS.filter(function (x) { return x.id === id; })[0];
        tag.textContent = topic[state.lang];
        tp.appendChild(tag);
      });
    } else {
      tp.textContent = t("topicsNone");
    }
    var box = $("drafts");
    box.innerHTML = "";
    res.drafts.forEach(function (text, i) {
      var d = document.createElement("article");
      d.className = "draft" + (stars <= 2 ? " neg" : "");
      var head = document.createElement("div");
      head.className = "draft-head";
      var title = document.createElement("span");
      title.className = "draft-title";
      title.textContent = t("draft", { n: i + 1 });
      var copy = document.createElement("button");
      copy.type = "button";
      copy.className = "copy";
      copy.textContent = t("copy");
      copy.addEventListener("click", function () { copyText(text, copy); });
      head.appendChild(title);
      head.appendChild(copy);
      var p = document.createElement("p");
      p.className = "draft-text";
      p.textContent = text;
      d.appendChild(head);
      d.appendChild(p);
      box.appendChild(d);
    });
  }

  function copyText(text, btn) {
    function ok() {
      btn.textContent = t("copied");
      btn.classList.add("done");
      toast(t("copied"));
      setTimeout(function () { btn.textContent = t("copy"); btn.classList.remove("done"); }, 1800);
    }
    function fallback() {
      try {
        var ta = document.createElement("textarea");
        ta.value = text;
        ta.setAttribute("readonly", "");
        ta.style.position = "fixed";
        ta.style.opacity = "0";
        document.body.appendChild(ta);
        ta.select();
        var done = document.execCommand("copy");
        document.body.removeChild(ta);
        if (done) ok(); else toast(t("copyFail"));
      } catch (e) { toast(t("copyFail")); }
    }
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(ok, fallback);
    } else fallback();
  }

  var toastTimer;
  function toast(msg) {
    var el = $("toast");
    el.textContent = msg;
    el.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { el.classList.remove("show"); }, 1800);
  }

  function loadExample(i) {
    var ex = EXAMPLES[i];
    $("review").value = ex.review[state.lang];
    $("review").dataset.example = i;
    $("customer").value = ex.customer;
    $("business").value = ex.business;
    $("type").value = ex.type;
    state.stars = ex.stars;
    var r = document.querySelector('input[name="tone"][value="' + ex.tone + '"]');
    if (r) r.checked = true;
    renderStars();
    regenerate();
  }

  function clearAll() {
    $("form").reset();
    delete $("review").dataset.example;
    state.stars = 5;
    state.drafts = null;
    renderStars();
    $("reviewError").hidden = true;
    $("drafts").innerHTML = "";
    $("topics").hidden = true;
    $("warning").hidden = true;
    $("empty").hidden = false;
  }

  document.addEventListener("DOMContentLoaded", function () {
    var params = new URLSearchParams(location.search);
    if (params.get("lang") === "en") state.lang = "en";

    document.querySelectorAll(".lang button").forEach(function (b) {
      b.addEventListener("click", function () {
        var next = b.getAttribute("data-lang");
        if (next === state.lang) return;
        // Si la reseña es un ejemplo sin tocar, se cambia también al otro idioma.
        var exIdx = $("review").dataset.example;
        if (exIdx !== undefined && $("review").value === EXAMPLES[exIdx].review[state.lang]) {
          $("review").value = EXAMPLES[exIdx].review[next];
        }
        state.lang = next;
        var url = new URL(location.href);
        if (next === "en") url.searchParams.set("lang", "en"); else url.searchParams.delete("lang");
        history.replaceState(null, "", url);
        applyLang();
      });
    });

    $("stars").addEventListener("click", function (e) {
      var b = e.target.closest("button[data-star]");
      if (!b) return;
      state.stars = +b.dataset.star;
      renderStars();
    });

    document.querySelectorAll("[data-example]").forEach(function (b) {
      b.addEventListener("click", function () { loadExample(+b.getAttribute("data-example")); });
    });

    $("form").addEventListener("submit", function (e) { e.preventDefault(); regenerate(); });
    $("clear").addEventListener("click", clearAll);
    $("review").addEventListener("input", function () { delete $("review").dataset.example; });

    applyLang();
  });
})();
