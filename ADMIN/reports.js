function generateReport() {
  alert("Report generated successfully for selected period.");
}

/* EXPORT CSV */
function exportCSV() {
  let table = document.getElementById("reportTable");
  let rows = table.querySelectorAll("tr");
  let csv = [];

  rows.forEach(row => {
    let cols = row.querySelectorAll("td, th");
    let rowData = [];
    cols.forEach(col => rowData.push(col.innerText));
    csv.push(rowData.join(","));
  });

  let blob = new Blob([csv.join("\n")], { type: "text/csv" });
  let url = window.URL.createObjectURL(blob);
  let a = document.createElement("a");
  a.href = url;
  a.download = "LIMCOMA_Report.csv";
  a.click();
}

/* EXPORT EXCEL */
function exportExcel() {
  alert("Excel export triggered (Connect backend for real Excel file).");
}

/* EXPORT PDF */
function exportPDF() {
  window.print();
}