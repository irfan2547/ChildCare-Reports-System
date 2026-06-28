import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";
import { THSarabunNewFont } from "./thaiFont";

const createThaiPDF = () => {
  const doc = new jsPDF();
  doc.addFileToVFS("Sarabun-Regular.ttf", THSarabunNewFont);
  doc.addFont("Sarabun-Regular.ttf", "Sarabun", "normal");
  doc.setFont("Sarabun");
  return doc;
};

export function exportChildrenPDF(children) {
  const doc = createThaiPDF();
  const date = new Date().toLocaleDateString("th-TH");

  doc.setFontSize(18);
  doc.text("รายงานข้อมูลเด็ก", 14, 15);
  doc.setFontSize(11);
  doc.text(`วันที่: ${date}`, 14, 23);
  doc.text(`จำนวนทั้งหมด: ${children.length} คน`, 14, 30);

  autoTable(doc, {
    startY: 35,
    head: [["ID", "ชื่อ", "นามสกุล", "เพศ", "วันเกิด", "น้ำหนัก(kg)", "ส่วนสูง(cm)"]],
    body: children.map((c) => [
      c.id,
      c.first_name,
      c.last_name,
      c.gender === "male" ? "ชาย" : "หญิง",
      c.birth_date || "-",
      c.weight || "-",
      c.height || "-",
    ]),
    styles: { font: "Sarabun", fontSize: 10 },
    headStyles: {
      fillColor: [59, 130, 246],
      font: "Sarabun",
      fontStyle: "normal",
      textColor: [255, 255, 255],
    },
    alternateRowStyles: { fillColor: [239, 246, 255] },
  });

  doc.save("report-children.pdf");
}

export function exportParentsPDF(parents) {
  const doc = createThaiPDF();
  const date = new Date().toLocaleDateString("th-TH");

  doc.setFontSize(18);
  doc.text("รายงานข้อมูลผู้ปกครอง", 14, 15);
  doc.setFontSize(11);
  doc.text(`วันที่: ${date}`, 14, 23);
  doc.text(`จำนวนทั้งหมด: ${parents.length} คน`, 14, 30);

  autoTable(doc, {
    startY: 35,
    head: [["ID", "ชื่อ", "นามสกุล", "โทรศัพท์", "อีเมล", "จำนวนบุตร"]],
    body: parents.map((p) => [
      p.id,
      p.first_name,
      p.last_name,
      p.phone || "-",
      p.email || "-",
      p.children?.length || 0,
    ]),
    styles: { font: "Sarabun", fontSize: 10 },
    headStyles: {
      fillColor: [34, 197, 94],
      font: "Sarabun",
      fontStyle: "normal",
      textColor: [255, 255, 255],
    },
    alternateRowStyles: { fillColor: [240, 253, 244] },
  });

  doc.save("report-parents.pdf");
}

export function exportVaccinesPDF(pendingVaccines) {
  const doc = createThaiPDF();
  const date = new Date().toLocaleDateString("th-TH");

  doc.setFontSize(18);
  doc.text("รายงานวัคซีน", 14, 15);
  doc.setFontSize(11);
  doc.text(`วันที่: ${date}`, 14, 23);
  doc.text(`จำนวนทั้งหมด: ${pendingVaccines.length} รายการ`, 14, 30);

  autoTable(doc, {
    startY: 35,
    head: [["เด็ก", "วัคซีน", "ครบกำหนด", "สถานะ", "หมายเหตุ"]],
    body: pendingVaccines.map((pv) => [
      `${pv.child?.first_name} ${pv.child?.last_name}`,
      pv.vaccine?.name,
      pv.next_due_date || "-",
      pv.status === "given" ? "ฉีดแล้ว" :
      pv.status === "pending" ? "รอฉีด" : "พลาด",
      pv.notes || "-",
    ]),
    styles: { font: "Sarabun", fontSize: 10 },
    headStyles: {
      fillColor: [234, 179, 8],
      font: "Sarabun",
      fontStyle: "normal",
      textColor: [255, 255, 255],
    },
    alternateRowStyles: { fillColor: [254, 252, 232] },
  });

  doc.save("report-vaccines.pdf");
}

export function exportSummaryPDF({
  totalChildren, totalMale, totalFemale,
  totalParents, totalVaccines, totalPending,
}) {
  const doc = createThaiPDF();
  const date = new Date().toLocaleDateString("th-TH");

  doc.setFontSize(20);
  doc.text("รายงานสรุปภาพรวม ChildCare", 14, 18);
  doc.setFontSize(11);
  doc.text(`วันที่: ${date}`, 14, 26);

  autoTable(doc, {
    startY: 32,
    head: [["หัวข้อ", "จำนวน"]],
    body: [
      ["เด็กทั้งหมด", totalChildren],
      ["เพศชาย", totalMale],
      ["เพศหญิง", totalFemale],
      ["ผู้ปกครองทั้งหมด", totalParents],
      ["วัคซีนทั้งหมด", totalVaccines],
      ["วัคซีนรอฉีด", totalPending],
    ],
    styles: { font: "Sarabun", fontSize: 12 },
    headStyles: {
      fillColor: [99, 102, 241],
      font: "Sarabun",
      fontStyle: "normal",
      textColor: [255, 255, 255],
    },
    alternateRowStyles: { fillColor: [245, 243, 255] },
    columnStyles: { 1: { halign: "center" } },
  });

  doc.save("report-summary.pdf");
}