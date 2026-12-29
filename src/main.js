(function () {
  "use strict";

  var root = document.documentElement;
  var toggle = document.querySelector(".selector-tema");
  var metaTema = document.querySelector('meta[name="theme-color"]');

  function temaDelSistema() {
    return window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches
      ? "dark"
      : "light";
  }

  function aplicarTema(tema) {
    root.dataset.theme = tema;
    if (toggle) {
      var oscuro = tema === "dark";
      toggle.setAttribute(
        "aria-label",
        oscuro ? "Activar modo claro" : "Activar modo oscuro"
      );
      toggle.setAttribute("title", oscuro ? "Activar modo claro" : "Activar modo oscuro");
    }
    if (metaTema) {
      metaTema.setAttribute("content", tema === "dark" ? "#131C33" : "#F3EBDA");
    }
  }

  var guardado = null;
  try {
    guardado = window.localStorage.getItem("rutitas-tema");
  } catch (error) {
    guardado = null;
  }

  aplicarTema(guardado === "dark" || guardado === "light" ? guardado : temaDelSistema());

  if (toggle) {
    toggle.addEventListener("click", function () {
      var nuevo = root.dataset.theme === "dark" ? "light" : "dark";
      aplicarTema(nuevo);
      try {
        window.localStorage.setItem("rutitas-tema", nuevo);
      } catch (error) {
        /* almacenamiento no disponible: el cambio se aplica solo en esta página */
      }
    });
  }

  if (window.matchMedia) {
    var consulta = window.matchMedia("(prefers-color-scheme: dark)");
    var alCambiarSistema = function (evento) {
      var actual = null;
      try {
        actual = window.localStorage.getItem("rutitas-tema");
      } catch (error) {
        actual = null;
      }
      if (actual !== "dark" && actual !== "light") {
        aplicarTema(evento.matches ? "dark" : "light");
      }
    };
    if (consulta.addEventListener) {
      consulta.addEventListener("change", alCambiarSistema);
    } else if (consulta.addListener) {
      consulta.addListener(alCambiarSistema);
    }
  }

  function normalizar(texto) {
    return (texto || "")
      .toLowerCase()
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .replace(/\s+/g, " ")
      .trim();
  }

  function cumpleRasgoLocal(tarjeta, rasgo) {
    if (rasgo === "familia") {
      return (
        tarjeta.getAttribute("data-plaza") === "si" ||
        tarjeta.getAttribute("data-parque") === "si"
      );
    }
    return tarjeta.getAttribute("data-" + rasgo) === "si";
  }

  var botones = Array.prototype.slice.call(
    document.querySelectorAll(".filtro[data-filter]")
  );
  var tarjetas = Array.prototype.slice.call(document.querySelectorAll(".tarjeta-ruta"));
  var estado = document.getElementById("filtros-estado");

  if (botones.length && tarjetas.length) {
    botones.forEach(function (boton) {
      boton.addEventListener("click", function () {
        var filtro = boton.dataset.filter;
        var visibles = 0;

        botones.forEach(function (otro) {
          otro.setAttribute("aria-pressed", otro === boton ? "true" : "false");
        });

        tarjetas.forEach(function (tarjeta) {
          var categorias = (tarjeta.dataset.category || "").split(/\s+/);
          var mostrar = filtro === "todas" || categorias.indexOf(filtro) !== -1;
          tarjeta.hidden = !mostrar;
          if (mostrar) {
            visibles += 1;
          }
        });

        if (estado) {
          estado.textContent =
            "Mostrando " + visibles + (visibles === 1 ? " ruta" : " rutas") + ".";
        }
      });
    });
  }

  var listaPremios = document.getElementById("lista-premiados");
  if (listaPremios) {
    var tarjetasPremio = Array.prototype.slice.call(
      listaPremios.querySelectorAll(".tarjeta-premio")
    );
    var controlesPremio = {
      buscador: document.getElementById("buscador-premios"),
      premio: document.getElementById("filtro-premio"),
      ano: document.getElementById("filtro-ano"),
      distancia: document.getElementById("filtro-distancia"),
      ruta: document.getElementById("filtro-ruta"),
      provincia: document.getElementById("filtro-provincia")
    };
    var estadoPremios = document.getElementById("premios-estado");
    var vacioPremios = document.getElementById("premios-vacio");
    var limpiarPremios = document.getElementById("limpiar-premios");
    var totalPremios = tarjetasPremio.length;

    var aniosRelevantes = function (tarjeta, premio) {
      var tipos;
      if (premio === "todos") {
        tipos = ["cacau", "gran-cacau", "especial", "cremaet"];
      } else if (premio === "cacau") {
        tipos = ["cacau", "gran-cacau", "especial"];
      } else {
        tipos = [premio];
      }
      var anios = [];
      tipos.forEach(function (tipo) {
        var valor = tarjeta.getAttribute("data-anos-" + tipo) || "";
        valor.split(/\s+/).forEach(function (ano) {
          if (ano && anios.indexOf(ano) === -1) {
            anios.push(ano);
          }
        });
      });
      return anios;
    };

    var actualizarPremios = function () {
      var premio = controlesPremio.premio ? controlesPremio.premio.value : "todos";
      var ano = controlesPremio.ano ? controlesPremio.ano.value : "todos";
      var distancia = controlesPremio.distancia ? controlesPremio.distancia.value : "todas";
      var ruta = controlesPremio.ruta ? controlesPremio.ruta.value : "todas";
      var provincia = controlesPremio.provincia ? controlesPremio.provincia.value : "todas";
      var terminos = normalizar(
        controlesPremio.buscador ? controlesPremio.buscador.value : ""
      )
        .split(" ")
        .filter(Boolean);
      var visibles = 0;

      tarjetasPremio.forEach(function (tarjeta) {
        var mostrar = true;
        var premios = (tarjeta.getAttribute("data-premios") || "").split(/\s+/);

        if (premio !== "todos" && premios.indexOf(premio) === -1) {
          mostrar = false;
        }

        if (mostrar && ano !== "todos") {
          var anios = aniosRelevantes(tarjeta, premio);
          if (ano === "sin-ano") {
            mostrar = anios.length === 0;
          } else {
            mostrar = anios.indexOf(ano) !== -1;
          }
        }

        if (mostrar && distancia !== "todas") {
          var minutos = parseFloat(tarjeta.getAttribute("data-minutos")) || 0;
          if (distancia === "hasta-30" && minutos > 30) {
            mostrar = false;
          } else if (distancia === "31-60" && (minutos <= 30 || minutos > 60)) {
            mostrar = false;
          } else if (distancia === "61-90" && (minutos <= 60 || minutos > 90)) {
            mostrar = false;
          } else if (distancia === "mas-90" && minutos <= 90) {
            mostrar = false;
          }
        }

        if (mostrar && ruta !== "todas") {
          mostrar = (tarjeta.getAttribute("data-ruta") || "no") === ruta;
        }

        if (mostrar && provincia !== "todas") {
          mostrar = (tarjeta.getAttribute("data-provincia") || "") === provincia;
        }

        if (mostrar && terminos.length) {
          var busqueda = tarjeta.getAttribute("data-busqueda") || "";
          mostrar = terminos.every(function (termino) {
            return busqueda.indexOf(termino) !== -1;
          });
        }

        tarjeta.hidden = !mostrar;
        if (mostrar) {
          visibles += 1;
        }
      });

      if (estadoPremios) {
        estadoPremios.textContent =
          "Mostrando " +
          visibles +
          " de " +
          totalPremios +
          (totalPremios === 1 ? " bar premiado." : " bares premiados.");
      }
      if (vacioPremios) {
        vacioPremios.hidden = visibles !== 0;
      }
    };

    Object.keys(controlesPremio).forEach(function (clave) {
      var control = controlesPremio[clave];
      if (!control) {
        return;
      }
      var evento = control.tagName === "SELECT" ? "change" : "input";
      control.addEventListener(evento, actualizarPremios);
    });

    if (limpiarPremios) {
      limpiarPremios.addEventListener("click", function () {
        if (controlesPremio.buscador) {
          controlesPremio.buscador.value = "";
        }
        if (controlesPremio.premio) {
          controlesPremio.premio.value = "todos";
        }
        if (controlesPremio.ano) {
          controlesPremio.ano.value = "todos";
        }
        if (controlesPremio.distancia) {
          controlesPremio.distancia.value = "todas";
        }
        if (controlesPremio.ruta) {
          controlesPremio.ruta.value = "todas";
        }
        if (controlesPremio.provincia) {
          controlesPremio.provincia.value = "todas";
        }
        actualizarPremios();
        if (controlesPremio.buscador) {
          controlesPremio.buscador.focus();
        }
      });
    }

    actualizarPremios();
  }

  var listaBares = document.getElementById("lista-bares");
  if (listaBares) {
    var tarjetasBar = Array.prototype.slice.call(
      listaBares.querySelectorAll(".tarjeta-esmorzar")
    );
    var buscadorBares = document.getElementById("buscador-bares");
    var ambitoBares = document.getElementById("filtro-ambito");
    var botonesRasgo = Array.prototype.slice.call(
      document.querySelectorAll("[data-filtro-bar]")
    );
    var estadoBares = document.getElementById("bares-estado");
    var vacioBares = document.getElementById("bares-vacio");
    var limpiarBares = document.getElementById("limpiar-bares");
    var totalBares = tarjetasBar.length;

    var actualizarBares = function () {
      var terminos = normalizar(buscadorBares ? buscadorBares.value : "")
        .split(" ")
        .filter(Boolean);
      var ambito = ambitoBares ? ambitoBares.value : "todos";
      var rasgos = botonesRasgo
        .filter(function (boton) {
          return boton.getAttribute("aria-pressed") === "true";
        })
        .map(function (boton) {
          return boton.getAttribute("data-filtro-bar");
        });
      var visibles = 0;

      tarjetasBar.forEach(function (tarjeta) {
        var mostrar = true;
        if (ambito !== "todos" && tarjeta.getAttribute("data-ambito") !== ambito) {
          mostrar = false;
        }
        if (mostrar) {
          mostrar = rasgos.every(function (rasgo) {
            return cumpleRasgoLocal(tarjeta, rasgo);
          });
        }
        if (mostrar && terminos.length) {
          var busqueda = tarjeta.getAttribute("data-busqueda") || "";
          mostrar = terminos.every(function (termino) {
            return busqueda.indexOf(termino) !== -1;
          });
        }
        tarjeta.hidden = !mostrar;
        if (mostrar) {
          visibles += 1;
        }
      });

      if (estadoBares) {
        estadoBares.textContent =
          "Mostrando " +
          visibles +
          " de " +
          totalBares +
          (totalBares === 1 ? " bar." : " bares.");
      }
      if (vacioBares) {
        vacioBares.hidden = visibles !== 0;
      }
    };

    botonesRasgo.forEach(function (boton) {
      boton.addEventListener("click", function () {
        var activo = boton.getAttribute("aria-pressed") === "true";
        boton.setAttribute("aria-pressed", activo ? "false" : "true");
        actualizarBares();
      });
    });

    if (buscadorBares) {
      buscadorBares.addEventListener("input", actualizarBares);
    }
    if (ambitoBares) {
      ambitoBares.addEventListener("change", actualizarBares);
    }
    if (limpiarBares) {
      limpiarBares.addEventListener("click", function () {
        if (buscadorBares) {
          buscadorBares.value = "";
        }
        if (ambitoBares) {
          ambitoBares.value = "todos";
        }
        botonesRasgo.forEach(function (boton) {
          boton.setAttribute("aria-pressed", "false");
        });
        actualizarBares();
        if (buscadorBares) {
          buscadorBares.focus();
        }
      });
    }

    actualizarBares();
  }

  var listaRestaurantes = document.getElementById("lista-restaurantes");
  if (listaRestaurantes) {
    var tarjetasRestaurante = Array.prototype.slice.call(
      listaRestaurantes.querySelectorAll(".tarjeta-restaurante")
    );
    var buscadorRestaurantes = document.getElementById("buscador-restaurantes");
    var ambitoRestaurantes = document.getElementById("filtro-ambito-restaurantes");
    var botonesRasgoRestaurante = Array.prototype.slice.call(
      document.querySelectorAll("[data-filtro-restaurante]")
    );
    var estadoRestaurantes = document.getElementById("restaurantes-estado");
    var vacioRestaurantes = document.getElementById("restaurantes-filtro-vacio");
    var limpiarRestaurantes = document.getElementById("limpiar-restaurantes");
    var totalRestaurantes = tarjetasRestaurante.length;

    var actualizarRestaurantes = function () {
      var terminos = normalizar(buscadorRestaurantes ? buscadorRestaurantes.value : "")
        .split(" ")
        .filter(Boolean);
      var ambito = ambitoRestaurantes ? ambitoRestaurantes.value : "todos";
      var rasgos = botonesRasgoRestaurante
        .filter(function (boton) {
          return boton.getAttribute("aria-pressed") === "true";
        })
        .map(function (boton) {
          return boton.getAttribute("data-filtro-restaurante");
        });
      var visibles = 0;

      tarjetasRestaurante.forEach(function (tarjeta) {
        var mostrar = true;
        if (ambito !== "todos" && tarjeta.getAttribute("data-ambito") !== ambito) {
          mostrar = false;
        }
        if (mostrar) {
          mostrar = rasgos.every(function (rasgo) {
            return cumpleRasgoLocal(tarjeta, rasgo);
          });
        }
        if (mostrar && terminos.length) {
          var busqueda = tarjeta.getAttribute("data-busqueda") || "";
          mostrar = terminos.every(function (termino) {
            return busqueda.indexOf(termino) !== -1;
          });
        }
        tarjeta.hidden = !mostrar;
        if (mostrar) {
          visibles += 1;
        }
      });

      if (estadoRestaurantes) {
        estadoRestaurantes.textContent =
          "Mostrando " +
          visibles +
          " de " +
          totalRestaurantes +
          (totalRestaurantes === 1 ? " restaurante." : " restaurantes.");
      }
      if (vacioRestaurantes) {
        vacioRestaurantes.hidden = visibles !== 0;
      }
    };

    botonesRasgoRestaurante.forEach(function (boton) {
      boton.addEventListener("click", function () {
        var activo = boton.getAttribute("aria-pressed") === "true";
        boton.setAttribute("aria-pressed", activo ? "false" : "true");
        actualizarRestaurantes();
      });
    });

    if (buscadorRestaurantes) {
      buscadorRestaurantes.addEventListener("input", actualizarRestaurantes);
    }
    if (ambitoRestaurantes) {
      ambitoRestaurantes.addEventListener("change", actualizarRestaurantes);
    }
    if (limpiarRestaurantes) {
      limpiarRestaurantes.addEventListener("click", function () {
        if (buscadorRestaurantes) {
          buscadorRestaurantes.value = "";
        }
        if (ambitoRestaurantes) {
          ambitoRestaurantes.value = "todos";
        }
        botonesRasgoRestaurante.forEach(function (boton) {
          boton.setAttribute("aria-pressed", "false");
        });
        actualizarRestaurantes();
        if (buscadorRestaurantes) {
          buscadorRestaurantes.focus();
        }
      });
    }

    actualizarRestaurantes();
  }

  var listaCafeterias = document.getElementById("lista-cafeterias");
  if (listaCafeterias) {
    var tarjetasCafeteria = Array.prototype.slice.call(
      listaCafeterias.querySelectorAll(".tarjeta-cafeteria")
    );
    var buscadorCafeterias = document.getElementById("buscador-cafeterias");
    var ambitoCafeterias = document.getElementById("filtro-ambito-cafeterias");
    var botonesRasgoCafeteria = Array.prototype.slice.call(
      document.querySelectorAll("[data-filtro-cafeteria]")
    );
    var estadoCafeterias = document.getElementById("cafeterias-estado");
    var vacioCafeterias = document.getElementById("cafeterias-filtro-vacio");
    var limpiarCafeterias = document.getElementById("limpiar-cafeterias");
    var totalCafeterias = tarjetasCafeteria.length;

    var actualizarCafeterias = function () {
      var terminos = normalizar(buscadorCafeterias ? buscadorCafeterias.value : "")
        .split(" ")
        .filter(Boolean);
      var ambito = ambitoCafeterias ? ambitoCafeterias.value : "todos";
      var rasgos = botonesRasgoCafeteria
        .filter(function (boton) {
          return boton.getAttribute("aria-pressed") === "true";
        })
        .map(function (boton) {
          return boton.getAttribute("data-filtro-cafeteria");
        });
      var visibles = 0;

      tarjetasCafeteria.forEach(function (tarjeta) {
        var mostrar = true;
        if (ambito !== "todos" && tarjeta.getAttribute("data-ambito") !== ambito) {
          mostrar = false;
        }
        if (mostrar) {
          mostrar = rasgos.every(function (rasgo) {
            return cumpleRasgoLocal(tarjeta, rasgo);
          });
        }
        if (mostrar && terminos.length) {
          var busqueda = tarjeta.getAttribute("data-busqueda") || "";
          mostrar = terminos.every(function (termino) {
            return busqueda.indexOf(termino) !== -1;
          });
        }
        tarjeta.hidden = !mostrar;
        if (mostrar) {
          visibles += 1;
        }
      });

      if (estadoCafeterias) {
        estadoCafeterias.textContent =
          "Mostrando " +
          visibles +
          " de " +
          totalCafeterias +
          (totalCafeterias === 1 ? " cafetería." : " cafeterías.");
      }
      if (vacioCafeterias) {
        vacioCafeterias.hidden = visibles !== 0 || totalCafeterias === 0;
      }
    };

    botonesRasgoCafeteria.forEach(function (boton) {
      boton.addEventListener("click", function () {
        var activo = boton.getAttribute("aria-pressed") === "true";
        boton.setAttribute("aria-pressed", activo ? "false" : "true");
        actualizarCafeterias();
      });
    });

    if (buscadorCafeterias) {
      buscadorCafeterias.addEventListener("input", actualizarCafeterias);
    }
    if (ambitoCafeterias) {
      ambitoCafeterias.addEventListener("change", actualizarCafeterias);
    }
    if (limpiarCafeterias) {
      limpiarCafeterias.addEventListener("click", function () {
        if (buscadorCafeterias) {
          buscadorCafeterias.value = "";
        }
        if (ambitoCafeterias) {
          ambitoCafeterias.value = "todos";
        }
        botonesRasgoCafeteria.forEach(function (boton) {
          boton.setAttribute("aria-pressed", "false");
        });
        actualizarCafeterias();
        if (buscadorCafeterias) {
          buscadorCafeterias.focus();
        }
      });
    }

    actualizarCafeterias();
  }

  var barrasPestanas = Array.prototype.slice.call(
    document.querySelectorAll(".barra-pestanas")
  );
  barrasPestanas.forEach(function (barraPestanas) {
    var pestanas = Array.prototype.slice.call(
      barraPestanas.querySelectorAll('[role="tab"]')
    );
    var paneles = pestanas
      .map(function (pestana) {
        return document.getElementById(pestana.getAttribute("aria-controls"));
      })
      .filter(Boolean);
    if (!pestanas.length || !paneles.length) {
      return;
    }
    var panelInicial = paneles[0];

    var panelDePestana = function (pestana) {
      return document.getElementById(pestana.getAttribute("aria-controls"));
    };

    var activarPanel = function (panel) {
      if (!panel) {
        return;
      }
      pestanas.forEach(function (pestana) {
        var activa = panelDePestana(pestana) === panel;
        pestana.setAttribute("aria-selected", activa ? "true" : "false");
        pestana.setAttribute("tabindex", activa ? "0" : "-1");
      });
      paneles.forEach(function (otro) {
        otro.hidden = otro !== panel;
      });
    };

    var llevarAlPanel = function (panel) {
      if (!panel) {
        return;
      }
      var alto = barraPestanas.offsetHeight;
      var top = panel.getBoundingClientRect().top + window.pageYOffset;
      if (top < window.pageYOffset + alto) {
        window.scrollTo(0, Math.max(0, top - alto - 8));
      }
    };

    var resolverHash = function (hash) {
      var id = (hash || "").replace(/^#/, "");
      try {
        id = decodeURIComponent(id);
      } catch (error) {
        /* hash no válido: se ignora */
      }
      if (!id) {
        return null;
      }
      var el = document.getElementById(id);
      if (!el) {
        return null;
      }
      if (paneles.indexOf(el) !== -1) {
        return { panel: el, destino: null };
      }
      var panel = el.closest ? el.closest(".panel-explorador") : null;
      if (panel && paneles.indexOf(panel) !== -1) {
        return { panel: panel, destino: el };
      }
      return null;
    };

    var escribirHash = function (id) {
      try {
        window.history.pushState(null, "", "#" + id);
      } catch (error) {
        window.location.hash = id;
      }
    };

    var irAlHash = function (inicial) {
      var destino = resolverHash(window.location.hash);
      if (!destino) {
        if (inicial) {
          activarPanel(panelInicial);
        }
        return;
      }
      activarPanel(destino.panel);
      if (destino.destino) {
        window.requestAnimationFrame(function () {
          if (destino.destino.scrollIntoView) {
            destino.destino.scrollIntoView({ block: "start" });
          }
        });
      } else if (!inicial) {
        llevarAlPanel(destino.panel);
      }
    };

    pestanas.forEach(function (pestana, indice) {
      pestana.addEventListener("click", function (evento) {
        if (
          evento.metaKey ||
          evento.ctrlKey ||
          evento.shiftKey ||
          evento.altKey ||
          evento.button !== 0
        ) {
          return;
        }
        evento.preventDefault();
        var panel = panelDePestana(pestana);
        activarPanel(panel);
        llevarAlPanel(panel);
        if (window.location.hash !== "#" + panel.id) {
          escribirHash(panel.id);
        }
      });

      pestana.addEventListener("keydown", function (evento) {
        var siguiente = null;
        if (evento.key === "ArrowRight") {
          siguiente = pestanas[(indice + 1) % pestanas.length];
        } else if (evento.key === "ArrowLeft") {
          siguiente = pestanas[(indice - 1 + pestanas.length) % pestanas.length];
        } else if (evento.key === "Home") {
          siguiente = pestanas[0];
        } else if (evento.key === "End") {
          siguiente = pestanas[pestanas.length - 1];
        }
        if (!siguiente) {
          return;
        }
        evento.preventDefault();
        var panel = panelDePestana(siguiente);
        activarPanel(panel);
        siguiente.focus();
        if (window.location.hash !== "#" + panel.id) {
          escribirHash(panel.id);
        }
      });
    });

    window.addEventListener("hashchange", function () {
      irAlHash(false);
    });
    window.addEventListener("popstate", function () {
      irAlHash(false);
    });

    irAlHash(true);
  });

  var calendario = document.getElementById("calendario-ferias");
  if (calendario) {
    var mesesCalendario = [
      "enero", "febrero", "marzo", "abril", "mayo", "junio",
      "julio", "agosto", "septiembre", "octubre", "noviembre", "diciembre"
    ];
    var diasSemanaCalendario = [
      "lunes", "martes", "miércoles", "jueves", "viernes", "sábado", "domingo"
    ];
    var anioCalendario = 2027;
    var eventosCalendario = [
      {
        mes: 1,
        inicio: "2027-01-17",
        fin: "2027-01-17",
        fecha: "17 de enero",
        estado: "confirmada",
        estadoTexto: "Confirmada",
        titulo: "Sant Antoni del Porquet 2027: bendición y desfile de animales",
        municipio: "València",
        zona: "València",
        detalle: "Día grande el domingo 17 de enero en la calle Sagunt, junto a la parroquia de San Antonio Abad. La hoguera, el porrat y el mercado aún no tienen fechas publicadas para 2027; en 2026 la misa fue a las 10:00 y el desfile a las 11:15.",
        fuente: "https://www.laguiago.com/comunidad-valenciana/valencia/sant-antoni-2027-valencia-bendicion-animales-programa/",
        fuenteTexto: "La Guía Go!"
      },
      {
        mes: 1,
        fecha: "Por confirmar",
        estado: "por-confirmar",
        estadoTexto: "Por confirmar",
        titulo: "Porrat i Calderes de Sant Antoni i Fira Modernista",
        municipio: "Oliva",
        zona: "Safor",
        detalle: "Programa de 2027 pendiente; la edición de 2026 fue del 9 al 11 de enero.",
        fuente: "https://www.oliva.es/va/pagina/porrat-i-calderes-de-sant-antoni",
        fuenteTexto: "Ayuntamiento de Oliva"
      },
      {
        mes: 6,
        fecha: "Por confirmar",
        estado: "por-confirmar",
        estadoTexto: "Por confirmar",
        titulo: "Fira Modernista",
        municipio: "Carcaixent",
        zona: "Ribera Alta",
        detalle: "Fecha de 2027 pendiente; la XI edición de 2026 fue del 12 al 14 de junio.",
        fuente: "https://www.carcaixent.es/va/pagina/fira-modernista/xi-fira-modernista",
        fuenteTexto: "Ayuntamiento de Carcaixent"
      },
      {
        mes: 6,
        fecha: "Por confirmar",
        estado: "por-confirmar",
        estadoTexto: "Por confirmar",
        titulo: "Fira i Festes",
        municipio: "Oliva",
        zona: "Safor",
        detalle: "Fecha de 2027 pendiente; la edición de 2026 fue del 12 al 21 de junio.",
        fuente: "https://www.oliva.es/va/noticia/oliva-presenta-programacio-fira-i-festes-2026-del-12-al-21-juny",
        fuenteTexto: "Ayuntamiento de Oliva"
      },
      {
        mes: 7,
        fecha: "Por confirmar",
        estado: "por-confirmar",
        estadoTexto: "Por confirmar",
        titulo: "Fira de Sant Jaume",
        municipio: "Tavernes de la Valldigna",
        zona: "Safor",
        detalle: "Fecha de 2027 pendiente; la XXXII edición de 2026 se celebró del 24 al 26 de julio.",
        fuente: "https://www.tavernes.es/va/pagina/fira-sant-jaume",
        fuenteTexto: "Ayuntamiento de Tavernes de la Valldigna"
      },
      {
        mes: 8,
        inicio: "2027-08-18",
        fin: "2027-08-29",
        fecha: "18–29 de agosto",
        estado: "confirmada",
        estadoTexto: "Confirmada",
        titulo: "Feria y Fiesta de la Vendimia (LXXVIII edición)",
        municipio: "Requena",
        zona: "Requena-Utiel",
        detalle: "Fechas fijadas por la asociación organizadora.",
        fuente: "https://www.fiestavendimiarequena.com/fiestas/edicion-actual/",
        fuenteTexto: "Fiesta de la Vendimia de Requena"
      },
      {
        mes: 8,
        inicio: "2027-08-25",
        fin: "2027-08-25",
        fecha: "25 de agosto",
        estado: "confirmada",
        estadoTexto: "Confirmada",
        titulo: "La Tomatina (80 edición)",
        municipio: "Buñol",
        zona: "Hoya de Buñol",
        detalle: "Miércoles 25 de agosto, último miércoles del mes; figura como fiesta local en el BOP de Valencia de 20 de noviembre de 2026. El programa detallado aún no está publicado.",
        fuente: "https://tomatina.es/",
        fuenteTexto: "La Tomatina"
      },
      {
        mes: 9,
        inicio: "2027-09-07",
        fin: "2027-09-08",
        fecha: "7–8 de septiembre",
        estado: "fecha-fija",
        estadoTexto: "Fecha fija",
        titulo: "Festes de la Mare de Déu de la Salut",
        municipio: "Algemesí",
        zona: "Ribera Baixa",
        detalle: "Fechas fijas cada año; el Patronato de la Festa y el Ayuntamiento programan los actos. El programa de 2027 todavía no está en la web.",
        fuente: "https://www.festapatrimonialgemesi.com/7-i-8-de-setembre",
        fuenteTexto: "Patronato de la Festa de Algemesí"
      },
      {
        mes: 10,
        fecha: "Por confirmar",
        estado: "por-confirmar",
        estadoTexto: "Por confirmar",
        titulo: "Fira Alzira Oberta",
        municipio: "Alzira",
        zona: "Ribera Alta",
        detalle: "Fecha de 2027 pendiente; la XVI edición de 2026 fue del 16 al 18 de octubre.",
        fuente: "https://alzira.es/alzira-celebra-la-xvi-fira-alzira-oberta-del-16-al-18-octubre/",
        fuenteTexto: "Ayuntamiento de Alzira"
      },
      {
        mes: 10,
        fecha: "Por confirmar (octubre–noviembre)",
        estado: "por-confirmar",
        estadoTexto: "Por confirmar",
        titulo: "Fira de Tots Sants",
        municipio: "Cocentaina",
        zona: "El Comtat",
        detalle: "Fecha de 2027 pendiente; la edición de 2026 fue del 30 de octubre al 1 de noviembre.",
        fuente: "https://www.firadecocentaina.org/es/programacion-oficial-2026",
        fuenteTexto: "Fira de Cocentaina"
      },
      {
        mes: 11,
        inicio: "2027-11-19",
        fin: "2027-11-22",
        fecha: "19–22 de noviembre (previstas)",
        estado: "prevista",
        estadoTexto: "Previstas",
        titulo: "Fira d'Ontinyent",
        municipio: "Ontinyent",
        zona: "Vall d'Albaida",
        detalle: "El lunes 22 de noviembre es festivo local en el calendario oficial de 2027; el programa sigue la regla del tercer fin de semana de noviembre y está pendiente de publicación.",
        fuente: "https://turisme.ontinyent.es/ontinyent/Web_php/index.php?contenido=descripcion&id_boto=107&title=la-feria-de-ontinyent",
        fuenteTexto: "Turisme Ontinyent"
      },
      {
        mes: 11,
        fecha: "Por confirmar",
        estado: "por-confirmar",
        estadoTexto: "Por confirmar",
        titulo: "Fira de Fires",
        municipio: "Ondara",
        zona: "Marina Alta",
        detalle: "Fecha de 2027 pendiente; la edición de 2026 fue del 14 al 22 de noviembre.",
        fuente: "https://laveu.ondara.org/2026/11/02/ondara-presenta-la-fira-de-fires-2026-una-edicio-renovada-que-posa-en-valor-la-identitat-les-tradicions-i-els-sabors-de-la-marina-alta/",
        fuenteTexto: "La Veu d'Ondara"
      },
      {
        mes: 12,
        fecha: "Por confirmar",
        estado: "por-confirmar",
        estadoTexto: "Por confirmar",
        titulo: "Semana Cultural de la Naranja y Mostra de la Taronja",
        municipio: "Carcaixent",
        zona: "Ribera Alta",
        detalle: "Fecha de 2027 pendiente; la IV Semana Cultural de 2026 fue del 14 al 20 de diciembre y la Mostra, del 18 al 20.",
        fuente: "https://bressoldelataronja.carcaixent.es/",
        fuenteTexto: "Bressol de la Taronja"
      },
      {
        mes: 12,
        fecha: "Por confirmar",
        estado: "por-confirmar",
        estadoTexto: "Por confirmar",
        titulo: "Fira de Nadal",
        municipio: "Alzira",
        zona: "Ribera Alta",
        detalle: "Fecha de 2027 pendiente; la edición de 2026 se inauguró el 18 de diciembre.",
        fuente: "https://alzira.es/alzira-presenta-un-nadal-amb-un-betlem-monumental-a-la-placa-major-i-una-gran-festa-de-cap-dany-amb-orquestra/",
        fuenteTexto: "Ayuntamiento de Alzira"
      }
    ];

    var diasContenedor = document.getElementById("calendario-dias");
    var selectorMes = document.getElementById("calendario-selector");
    var botonAnterior = document.getElementById("calendario-anterior");
    var botonSiguiente = document.getElementById("calendario-siguiente");
    var refHoy = document.getElementById("calendario-hoy");
    var refMes = document.getElementById("calendario-mes");
    var refDia = document.getElementById("calendario-dia-referencia");
    var listaMes = document.getElementById("calendario-eventos");
    var listaDia = document.getElementById("calendario-dia-eventos");
    var tituloSeleccion = document.getElementById("calendario-seleccion-titulo");
    var tituloLista = document.getElementById("calendario-lista-titulo");
    var estadoLista = document.getElementById("calendario-lista-estado");
    var hoyCalendario = new Date();
    var mesVisible = hoyCalendario.getFullYear() === anioCalendario
      ? hoyCalendario.getMonth()
      : 0;
    var seleccionCalendario = null;

    var capitalizarCalendario = function (texto) {
      return texto.charAt(0).toUpperCase() + texto.slice(1);
    };

    var formatearFechaCalendario = function (fecha) {
      return diasSemanaCalendario[(fecha.getDay() + 6) % 7] +
        ", " + fecha.getDate() +
        " de " + mesesCalendario[fecha.getMonth()] +
        " de " + fecha.getFullYear();
    };

    var parsearFechaCalendario = function (iso) {
      var partes = iso.split("-");
      return new Date(
        parseInt(partes[0], 10),
        parseInt(partes[1], 10) - 1,
        parseInt(partes[2], 10)
      );
    };

    var mismoDiaCalendario = function (a, b) {
      return a.getFullYear() === b.getFullYear() &&
        a.getMonth() === b.getMonth() &&
        a.getDate() === b.getDate();
    };

    var eventosDelDiaCalendario = function (fecha) {
      return eventosCalendario.filter(function (evento) {
        if (!evento.inicio || !evento.fin) {
          return false;
        }
        var inicio = parsearFechaCalendario(evento.inicio);
        var fin = parsearFechaCalendario(evento.fin);
        return fecha >= inicio && fecha <= fin;
      });
    };

    var eventosDelMesCalendario = function (mes) {
      var primero = new Date(anioCalendario, mes, 1);
      var ultimo = new Date(anioCalendario, mes + 1, 0);
      return eventosCalendario.filter(function (evento) {
        if (evento.mes === mes + 1) {
          return true;
        }
        if (evento.inicio && evento.fin) {
          var inicio = parsearFechaCalendario(evento.inicio);
          var fin = parsearFechaCalendario(evento.fin);
          return inicio <= ultimo && fin >= primero;
        }
        return false;
      });
    };

    var primerDiaConEventoCalendario = function (mes) {
      var dias = [];
      eventosDelMesCalendario(mes).forEach(function (evento) {
        if (!evento.inicio) {
          return;
        }
        var inicio = parsearFechaCalendario(evento.inicio);
        if (inicio.getFullYear() === anioCalendario && inicio.getMonth() === mes) {
          dias.push(inicio.getDate());
        }
      });
      if (dias.length) {
        return Math.min.apply(null, dias);
      }
      if (hoyCalendario.getFullYear() === anioCalendario && hoyCalendario.getMonth() === mes) {
        return hoyCalendario.getDate();
      }
      return 1;
    };

    var crearEventoCalendario = function (evento) {
      var item = document.createElement("li");
      item.className = "calendario-evento";
      item.setAttribute("data-estado", evento.estado);

      var meta = document.createElement("div");
      meta.className = "calendario-evento-meta";

      var fecha = document.createElement("span");
      fecha.className = "calendario-fecha";
      fecha.textContent = evento.fecha;
      meta.appendChild(fecha);

      var estado = document.createElement("span");
      estado.className = "insignia calendario-estado calendario-estado-" + evento.estado;
      estado.textContent = evento.estadoTexto;
      meta.appendChild(estado);
      item.appendChild(meta);

      var titulo = document.createElement("h4");
      titulo.textContent = evento.titulo;
      item.appendChild(titulo);

      var lugar = document.createElement("p");
      lugar.className = "calendario-lugar";
      lugar.textContent = evento.municipio + " · " + evento.zona;
      item.appendChild(lugar);

      var detalle = document.createElement("p");
      detalle.className = "calendario-detalle";
      detalle.textContent = evento.detalle;
      item.appendChild(detalle);

      var fuente = document.createElement("p");
      fuente.className = "calendario-fuente";
      var enlace = document.createElement("a");
      enlace.href = evento.fuente;
      enlace.rel = "noopener noreferrer";
      enlace.textContent = evento.fuenteTexto || "Fuente oficial";
      fuente.appendChild(enlace);
      item.appendChild(fuente);

      return item;
    };

    var actualizarDetalleDiaCalendario = function () {
      if (!seleccionCalendario || !diasContenedor) {
        return;
      }
      var fechaSeleccionada = new Date(
        anioCalendario,
        seleccionCalendario.mes,
        seleccionCalendario.dia
      );
      if (refDia) {
        refDia.textContent = "Día seleccionado: " + formatearFechaCalendario(fechaSeleccionada);
      }
      if (tituloSeleccion) {
        tituloSeleccion.textContent = capitalizarCalendario(formatearFechaCalendario(fechaSeleccionada));
      }
      var botonesDia = diasContenedor.querySelectorAll(".calendario-dia");
      Array.prototype.forEach.call(botonesDia, function (boton) {
        var dia = parseInt(boton.getAttribute("data-dia"), 10);
        boton.setAttribute("aria-pressed", dia === seleccionCalendario.dia ? "true" : "false");
      });
      if (!listaDia) {
        return;
      }
      while (listaDia.firstChild) {
        listaDia.removeChild(listaDia.firstChild);
      }
      var eventosDia = eventosDelDiaCalendario(fechaSeleccionada);
      if (!eventosDia.length) {
        var vacio = document.createElement("li");
        vacio.className = "calendario-vacio";
        vacio.textContent = "Sin citas en este día. Consulta las citas del mes.";
        listaDia.appendChild(vacio);
        return;
      }
      eventosDia.forEach(function (evento) {
        listaDia.appendChild(crearEventoCalendario(evento));
      });
    };

    var renderizarMesCalendario = function () {
      if (refMes) {
        refMes.textContent = "Mostrando: " + mesesCalendario[mesVisible] + " de " + anioCalendario;
      }
      if (selectorMes) {
        selectorMes.value = String(mesVisible);
      }
      if (botonAnterior) {
        botonAnterior.disabled = mesVisible === 0;
      }
      if (botonSiguiente) {
        botonSiguiente.disabled = mesVisible === 11;
      }

      if (diasContenedor) {
        while (diasContenedor.firstChild) {
          diasContenedor.removeChild(diasContenedor.firstChild);
        }
        var primerDiaSemana = (new Date(anioCalendario, mesVisible, 1).getDay() + 6) % 7;
        var totalDias = new Date(anioCalendario, mesVisible + 1, 0).getDate();
        var celdasVacias = function () {
          var vacia = document.createElement("span");
          vacia.className = "calendario-celda-vacia";
          vacia.setAttribute("aria-hidden", "true");
          diasContenedor.appendChild(vacia);
        };
        var i;
        for (i = 0; i < primerDiaSemana; i += 1) {
          celdasVacias();
        }
        for (i = 1; i <= totalDias; i += 1) {
          var fecha = new Date(anioCalendario, mesVisible, i);
          var eventosDia = eventosDelDiaCalendario(fecha);
          var boton = document.createElement("button");
          boton.type = "button";
          boton.className = "calendario-dia";
          boton.setAttribute("data-dia", String(i));
          boton.setAttribute("aria-pressed", seleccionCalendario && seleccionCalendario.dia === i ? "true" : "false");
          if (mismoDiaCalendario(fecha, hoyCalendario)) {
            boton.classList.add("calendario-dia-hoy");
          }
          var etiqueta = capitalizarCalendario(formatearFechaCalendario(fecha));
          if (eventosDia.length) {
            etiqueta += ". " + eventosDia.length +
              (eventosDia.length === 1 ? " cita: " : " citas: ") +
              eventosDia.map(function (evento) {
                return evento.titulo;
              }).join("; ");
          } else {
            etiqueta += ". Sin citas.";
          }
          boton.setAttribute("aria-label", etiqueta);

          var numero = document.createElement("span");
          numero.className = "calendario-numero";
          numero.textContent = String(i);
          boton.appendChild(numero);

          if (eventosDia.length) {
            var puntos = document.createElement("span");
            puntos.className = "calendario-puntos";
            puntos.setAttribute("aria-hidden", "true");
            var tieneConfirmada = eventosDia.some(function (evento) {
              return evento.estado === "confirmada" || evento.estado === "fecha-fija";
            });
            var tienePrevista = eventosDia.some(function (evento) {
              return evento.estado === "prevista";
            });
            var tipoPunto = tieneConfirmada
              ? "confirmada"
              : (tienePrevista ? "prevista" : "por-confirmar");
            var punto = document.createElement("span");
            punto.className = "calendario-punto calendario-punto-" + tipoPunto;
            puntos.appendChild(punto);
            boton.appendChild(puntos);
          }
          diasContenedor.appendChild(boton);
        }
        var restantes = (7 - ((primerDiaSemana + totalDias) % 7)) % 7;
        for (i = 0; i < restantes; i += 1) {
          celdasVacias();
        }
      }

      if (tituloLista) {
        tituloLista.textContent = "Citas de " + mesesCalendario[mesVisible];
      }
      if (listaMes) {
        while (listaMes.firstChild) {
          listaMes.removeChild(listaMes.firstChild);
        }
        var eventosMes = eventosDelMesCalendario(mesVisible);
        if (estadoLista) {
          estadoLista.textContent = eventosMes.length === 0
            ? "Sin citas documentadas en este mes."
            : eventosMes.length + (eventosMes.length === 1 ? " cita documentada." : " citas documentadas.");
        }
        if (!eventosMes.length) {
          var vacioMes = document.createElement("li");
          vacioMes.className = "calendario-vacio";
          vacioMes.textContent = "No hay ferias ni mercados con fuente enlazada para este mes en el calendario de 2027.";
          listaMes.appendChild(vacioMes);
        } else {
          eventosMes.forEach(function (evento) {
            listaMes.appendChild(crearEventoCalendario(evento));
          });
        }
      }
    };

    var irAlMesCalendario = function (mes) {
      mesVisible = Math.max(0, Math.min(11, mes));
      seleccionCalendario = {
        mes: mesVisible,
        dia: primerDiaConEventoCalendario(mesVisible)
      };
      renderizarMesCalendario();
      actualizarDetalleDiaCalendario();
    };

    if (refHoy) {
      refHoy.textContent = "Hoy es " + formatearFechaCalendario(hoyCalendario) + ".";
    }
    if (diasContenedor) {
      diasContenedor.addEventListener("click", function (evento) {
        var boton = evento.target.closest ? evento.target.closest(".calendario-dia") : null;
        if (!boton || !diasContenedor.contains(boton)) {
          return;
        }
        var dia = parseInt(boton.getAttribute("data-dia"), 10);
        if (!dia) {
          return;
        }
        seleccionCalendario = { mes: mesVisible, dia: dia };
        actualizarDetalleDiaCalendario();
      });
    }
    if (selectorMes) {
      selectorMes.addEventListener("change", function () {
        irAlMesCalendario(parseInt(selectorMes.value, 10));
      });
    }
    if (botonAnterior) {
      botonAnterior.addEventListener("click", function () {
        if (mesVisible > 0) {
          irAlMesCalendario(mesVisible - 1);
        }
      });
    }
    if (botonSiguiente) {
      botonSiguiente.addEventListener("click", function () {
        if (mesVisible < 11) {
          irAlMesCalendario(mesVisible + 1);
        }
      });
    }

    irAlMesCalendario(mesVisible);
  }
})();

/* «Leer más» en las fichas de bares de «esmorzar» */
(function () {
  "use strict";
  var fichas = document.querySelectorAll(".tarjeta-esmorzar");
  var controles = [];

  Array.prototype.forEach.call(fichas, function (ficha, i) {
    if (ficha.hasAttribute("data-ficha-detalle")) return;
    var datos = ficha.querySelector(".comer-datos");
    if (!datos) return;
    datos.id = datos.id || "datos-bar-" + i;

    var boton = document.createElement("button");
    boton.type = "button";
    boton.className = "leer-mas";
    boton.setAttribute("aria-controls", datos.id);

    var abrir = function (abierta) {
      ficha.classList.toggle("ficha-plegada", !abierta);
      boton.setAttribute("aria-expanded", String(abierta));
      boton.textContent = abierta ? "Leer menos" : "Leer más";
    };
    boton.addEventListener("click", function () {
      abrir(boton.getAttribute("aria-expanded") !== "true");
    });

    datos.parentNode.insertBefore(boton, datos);
    abrir(false);
    controles.push({ ficha: ficha, abrir: abrir });
  });

  /* Un enlace directo a una ficha (#ficha-…) la muestra desplegada */
  function abrirEnlazada() {
    controles.forEach(function (c) {
      if (c.ficha.id && "#" + c.ficha.id === window.location.hash) c.abrir(true);
    });
  }
  window.addEventListener("hashchange", abrirEnlazada);
  abrirEnlazada();
})();

/* Galería de las fichas detalladas: las fotos se amplían en la misma página */
(function () {
  "use strict";
  var enlaces = Array.prototype.slice.call(document.querySelectorAll(".galeria-ficha a[data-lightbox]"));
  if (!enlaces.length) return;

  var visor = document.createElement("dialog");
  visor.className = "visor-fotos";
  visor.setAttribute("aria-label", "Fotografía ampliada");

  var barra = document.createElement("div");
  barra.className = "visor-fotos-barra";

  var contador = document.createElement("span");
  contador.className = "visor-fotos-contador";
  contador.setAttribute("aria-live", "polite");

  var cerrar = document.createElement("button");
  cerrar.type = "button";
  cerrar.className = "visor-fotos-cerrar";
  cerrar.setAttribute("aria-label", "Cerrar fotografía ampliada");
  cerrar.textContent = "Cerrar";
  cerrar.addEventListener("click", function () { visor.close(); });

  barra.appendChild(contador);
  barra.appendChild(cerrar);

  var imagen = document.createElement("img");
  imagen.className = "visor-fotos-imagen";
  imagen.alt = "";

  var pie = document.createElement("p");
  pie.className = "visor-fotos-pie";

  var navegacion = document.createElement("div");
  navegacion.className = "visor-fotos-navegacion";

  var anterior = document.createElement("button");
  anterior.type = "button";
  anterior.className = "boton boton-secundario";
  anterior.textContent = "Anterior";

  var siguiente = document.createElement("button");
  siguiente.type = "button";
  siguiente.className = "boton boton-secundario";
  siguiente.textContent = "Siguiente";

  navegacion.appendChild(anterior);
  navegacion.appendChild(siguiente);

  visor.appendChild(barra);
  visor.appendChild(imagen);
  visor.appendChild(pie);
  visor.appendChild(navegacion);
  document.body.appendChild(visor);

  var actual = 0;

  function mostrar(indice) {
    actual = (indice + enlaces.length) % enlaces.length;
    var enlace = enlaces[actual];
    var miniatura = enlace.querySelector("img");
    imagen.src = enlace.getAttribute("href");
    imagen.alt = miniatura ? miniatura.alt : "";
    pie.textContent = enlace.getAttribute("data-pie") || (miniatura ? miniatura.alt : "");
    contador.textContent = enlaces.length > 1 ? (actual + 1) + " / " + enlaces.length : "";
    navegacion.hidden = enlaces.length < 2;
  }

  enlaces.forEach(function (enlace, indice) {
    enlace.addEventListener("click", function (evento) {
      if (typeof visor.showModal !== "function") return;
      if (evento.button !== 0 || evento.metaKey || evento.ctrlKey || evento.shiftKey || evento.altKey) return;
      evento.preventDefault();
      mostrar(indice);
      visor.showModal();
      cerrar.focus();
    });
  });

  anterior.addEventListener("click", function () { mostrar(actual - 1); });
  siguiente.addEventListener("click", function () { mostrar(actual + 1); });

  visor.addEventListener("click", function (evento) {
    if (evento.target === visor) visor.close();
  });

  visor.addEventListener("keydown", function (evento) {
    if (evento.key === "ArrowLeft") {
      evento.preventDefault();
      mostrar(actual - 1);
    } else if (evento.key === "ArrowRight") {
      evento.preventDefault();
      mostrar(actual + 1);
    }
  });
})();
