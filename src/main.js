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
            return tarjeta.getAttribute("data-" + rasgo) === "si";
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

  var barraPestanas = document.getElementById("pestanas-esmorzar");
  if (barraPestanas) {
    var pestanas = Array.prototype.slice.call(
      barraPestanas.querySelectorAll('[role="tab"]')
    );
    var paneles = pestanas
      .map(function (pestana) {
        return document.getElementById(pestana.getAttribute("aria-controls"));
      })
      .filter(Boolean);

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
          activarPanel(document.getElementById("bares"));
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
  }
})();
