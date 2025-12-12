import type { Application } from "@/types";
import { formatDate, formatCurrency } from "@/lib/utils";
import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";

/**
 * Export Service
 * Handles exporting application data to CSV and PDF formats
 */

/**
 * Export applications to CSV
 */
export function exportToCSV(
  applications: Application[],
  filename: string = "applications.csv"
): void {
  // Define CSV headers
  const headers = [
    "Company Name",
    "Job Title",
    "Location",
    "Job Link",
    "Salary",
    "Status",
    "Recruiter Email",
    "Deadline",
    "Notes",
    "Created At",
    "Updated At",
  ];

  // Convert applications to CSV rows
  const rows = applications.map((app) => [
    app.company_name,
    app.job_title,
    app.location || "",
    app.job_link || "",
    app.salary ? `$${app.salary}` : "",
    app.status,
    app.recruiter_email || "",
    app.deadline || "",
    app.notes ? app.notes.replace(/"/g, '""') : "", // Escape quotes in notes
    formatDate(app.created_at),
    formatDate(app.updated_at),
  ]);

  // Combine headers and rows
  const csvContent = [
    headers.join(","),
    ...rows.map((row) =>
      row
        .map((cell) =>
          typeof cell === "string" && cell.includes(",") ? `"${cell}"` : cell
        )
        .join(",")
    ),
  ].join("\n");

  // Create and download file
  downloadFile(csvContent, filename, "text/csv");
}

/**
 * Export applications to PDF
 */
export function exportToPDF(
  applications: Application[],
  filename: string = "applications.pdf"
): void {
  // Create new PDF document
  const doc = new jsPDF();

  // Add title
  doc.setFontSize(18);
  doc.text("Job Application Tracker", 14, 22);

  // Add metadata
  doc.setFontSize(10);
  doc.text(`Generated on: ${formatDate(new Date())}`, 14, 30);
  doc.text(`Total Applications: ${applications.length}`, 14, 36);

  // Prepare table data
  const tableData = applications.map((app) => [
    app.company_name,
    app.job_title,
    app.location || "N/A",
    app.status,
    app.salary ? formatCurrency(app.salary) : "N/A",
    app.deadline || "N/A",
    formatDate(app.created_at),
  ]);

  // Add table
  autoTable(doc, {
    head: [
      [
        "Company",
        "Job Title",
        "Location",
        "Status",
        "Salary",
        "Deadline",
        "Applied",
      ],
    ],
    body: tableData,
    startY: 42,
    styles: { fontSize: 8 },
    headStyles: { fillColor: [61, 153, 112] }, // Teal color
    alternateRowStyles: { fillColor: [249, 250, 251] },
  });

  // Add detailed pages for each application
  applications.forEach((app, index) => {
    doc.addPage();
    doc.setFontSize(14);
    doc.text(`Application #${index + 1}: ${app.company_name}`, 14, 22);

    doc.setFontSize(10);
    let y = 32;

    const addField = (label: string, value: string) => {
      doc.setFont("helvetica", "bold");
      doc.text(`${label}:`, 14, y);
      doc.setFont("helvetica", "normal");
      doc.text(value, 60, y);
      y += 8;
    };

    addField("Job Title", app.job_title);
    addField("Company", app.company_name);
    addField("Location", app.location || "Not specified");
    addField("Status", app.status);
    addField(
      "Salary",
      app.salary ? formatCurrency(app.salary) : "Not specified"
    );
    addField("Deadline", app.deadline || "Not specified");
    addField("Recruiter Email", app.recruiter_email || "Not specified");
    addField("Job Link", app.job_link || "Not specified");
    addField("Applied On", formatDate(app.created_at));
    addField("Last Updated", formatDate(app.updated_at));

    if (app.notes) {
      y += 4;
      doc.setFont("helvetica", "bold");
      doc.text("Notes:", 14, y);
      y += 6;
      doc.setFont("helvetica", "normal");
      const splitNotes = doc.splitTextToSize(app.notes, 180);
      doc.text(splitNotes, 14, y);
    }
  });

  // Save PDF
  doc.save(filename);
}

/**
 * Export applications by status to PDF
 */
export function exportStatusReportToPDF(
  applications: Application[],
  filename: string = "status-report.pdf"
): void {
  const doc = new jsPDF();

  // Add title
  doc.setFontSize(18);
  doc.text("Job Applications - Status Report", 14, 22);

  // Add metadata
  doc.setFontSize(10);
  doc.text(`Generated on: ${formatDate(new Date())}`, 14, 30);
  doc.text(`Total Applications: ${applications.length}`, 14, 36);

  // Group by status
  const byStatus = applications.reduce((acc, app) => {
    if (!acc[app.status]) acc[app.status] = [];
    acc[app.status].push(app);
    return acc;
  }, {} as Record<string, Application[]>);

  let y = 46;

  // Add statistics
  Object.entries(byStatus).forEach(([status, apps]) => {
    doc.setFontSize(12);
    doc.setFont("helvetica", "bold");
    doc.text(`${status}: ${apps.length}`, 14, y);
    y += 8;

    doc.setFontSize(10);
    doc.setFont("helvetica", "normal");
    apps.slice(0, 5).forEach((app) => {
      doc.text(`  • ${app.company_name} - ${app.job_title}`, 14, y);
      y += 6;
      if (y > 270) {
        doc.addPage();
        y = 20;
      }
    });

    y += 4;
  });

  doc.save(filename);
}

/**
 * Helper function to download a file
 */
function downloadFile(
  content: string,
  filename: string,
  contentType: string
): void {
  const blob = new Blob([content], { type: contentType });
  const url = window.URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  window.URL.revokeObjectURL(url);
}

/**
 * Export single application to PDF
 */
export function exportSingleApplicationToPDF(
  application: Application,
  filename?: string
): void {
  const fn =
    filename ||
    `${application.company_name}_${application.job_title}.pdf`.replace(
      /\s+/g,
      "_"
    );
  exportToPDF([application], fn);
}
