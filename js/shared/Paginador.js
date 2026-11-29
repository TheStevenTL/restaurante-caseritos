export class Paginador {
  constructor(rootId, porPagina = 5) {
    this.root = document.getElementById(rootId);
    this.paginaActual = 1;
    this.porPagina = porPagina;
  }

  reset() {
    this.paginaActual = 1;
  }

  paginar(datos) {
    const totalPaginas = Math.max(1, Math.ceil(datos.length / this.porPagina));
    if (this.paginaActual > totalPaginas) this.paginaActual = totalPaginas;
    const inicio = (this.paginaActual - 1) * this.porPagina;
    return datos.slice(inicio, inicio + this.porPagina);
  }

  render(totalRegistros, onChange) {
    if (!this.root) return;

    const totalPaginas = Math.max(1, Math.ceil(totalRegistros / this.porPagina));
    if (this.paginaActual > totalPaginas) this.paginaActual = totalPaginas;

    const inicio = totalRegistros === 0 ? 0 : (this.paginaActual - 1) * this.porPagina + 1;
    const fin = Math.min(this.paginaActual * this.porPagina, totalRegistros);

    const paginas = [];
    const desde = Math.max(1, this.paginaActual - 2);
    const hasta = Math.min(totalPaginas, this.paginaActual + 2);
    for (let i = desde; i <= hasta; i++) paginas.push(i);

    this.root.innerHTML = `
      <div class="pagination-info">Mostrando ${inicio}-${fin} de ${totalRegistros} registros</div>
      <div class="pagination-controls">
        <select class="pagination-size" aria-label="Registros por página">
          ${[5,10,20].map(n => `<option value="${n}" ${n === this.porPagina ? "selected" : ""}>${n} / página</option>`).join("")}
        </select>
        <button type="button" data-page="prev" ${this.paginaActual <= 1 ? "disabled" : ""}><i class="bi bi-chevron-left"></i></button>
        ${paginas.map(n => `<button type="button" data-page="${n}" class="${n === this.paginaActual ? "active" : ""}">${n}</button>`).join("")}
        <button type="button" data-page="next" ${this.paginaActual >= totalPaginas ? "disabled" : ""}><i class="bi bi-chevron-right"></i></button>
      </div>
    `;

    this.root.querySelector(".pagination-size")?.addEventListener("change", e => {
      this.porPagina = Number(e.target.value);
      this.paginaActual = 1;
      onChange();
    });

    this.root.querySelectorAll("button[data-page]").forEach(boton => {
      boton.addEventListener("click", () => {
        const valor = boton.dataset.page;
        if (valor === "prev" && this.paginaActual > 1) this.paginaActual--;
        else if (valor === "next" && this.paginaActual < totalPaginas) this.paginaActual++;
        else if (!Number.isNaN(Number(valor))) this.paginaActual = Number(valor);
        onChange();
      });
    });
  }
}
