import React, { useState } from "react";
import {
  Search,
  FileText,
  Hash,
  Printer,
  Download,
  User,
  X,
  GraduationCap,
  Calendar,
  Award,
  BookOpen,
  MapPin,
  Phone,
  Mail,
  Shield,
} from "lucide-react";
import { googleserv } from "./googleserver/Googleserv.js";
import toast from "react-hot-toast";
import { IoLocationSharp } from "react-icons/io5";
import logo from "../assets/logonobg.png";
import ISO from "../assets/ISO.png";
import VRQR from "../assets/VRQR.png";
import Result from "../assets/resultStamp.png";
import msme from "../assets/msme.png";
import stamp from "../assets/stamp.png";
import gold from "../assets/goldenStamp.png";
import gov from "../assets/gov.png";
// Number to words converter
const convertToWords = (number) => {
  const units = [
    "ZERO",
    "ONE",
    "TWO",
    "THREE",
    "FOUR",
    "FIVE",
    "SIX",
    "SEVEN",
    "EIGHT",
    "NINE",
  ];
  const numStr = Math.round(number).toString();
  return numStr
    .split("")
    .map((digit) => units[parseInt(digit)])
    .join(" ");
};

// Date formatter
const formatDate = (dateString) => {
  if (!dateString) return "";
  try {
    const date = new Date(dateString);
    return date.toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "2-digit",
      year: "numeric",
    });
  } catch {
    return dateString;
  }
};

const AdminResult = () => {
  const [searchType, setSearchType] = useState("enrollment");
  const [searchValue, setSearchValue] = useState("");
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [isPrinting, setIsPrinting] = useState(false);

  // this is working
  const handleSearch = async (e) => {
    e.preventDefault();

    if (!searchValue.trim()) {
      setError("Please enter a search value");
      return;
    }

    setLoading(true);
    setError("");
    setResult(null);

    try {
      let response;

      // 🔥 Correct API calls (only what you asked for)
      if (searchType === "enrollment") {
        response = await googleserv.getResultByEnrollment(searchValue.trim());
      } else {
        response = await googleserv.getResultBySerial(searchValue.trim());
      }

      // 🔥 API returns success or failure?
      if (!response || !response.success || !response.data) {
        setError("No record found for the provided details");
        setLoading(false);
        return;
      }

      const data = response.data;
      const allSubjects = [];
      //  console.log(data);//new
      // subjects
      if (data.subjects && Array.isArray(data.subjects)) {
        data.subjects.forEach((subject, index) => {
          allSubjects.push({
            name: subject.name || `Subject ${index + 1}`,
            maxMarks: subject.maxMarks || 100,
            minMarks: 40,
            obtainedMarks: subject.obtainedMarks || subject.marks || 0,
            type: "theory",
          });
        });
      }

      // practicals
      if (data.practicals && Array.isArray(data.practicals)) {
        data.practicals.forEach((practical, index) => {
          allSubjects.push({
            name: practical.name || `Practical ${index + 1}`,
            maxMarks: practical.maxMarks || 100,
            minMarks: 40,
            obtainedMarks: practical.obtainedMarks || practical.marks || 0,
            type: "practical",
          });
        });
      }

      const subjectsWithWords = allSubjects.map((subject) => ({
        ...subject,
        inWords: convertToWords(subject.obtainedMarks),
      }));

      const totalMarks = allSubjects.reduce(
        (sum, sub) => sum + sub.maxMarks,
        0,
      );
      const obtainedMarks = allSubjects.reduce(
        (sum, sub) => sum + sub.obtainedMarks,
        0,
      );

      let percentage = data.Percentage || data.percentage;
      if (!percentage && totalMarks > 0) {
        percentage = ((obtainedMarks / totalMarks) * 100).toFixed(2);
      }

      let grade = data.Grade || data.grade || "";
      if (!grade) {
        const p = parseFloat(percentage);
        if (p >= 75) grade = "Distinction";
        else if (p >= 60) grade = "First Division";
        else if (p >= 50) grade = "Second Division";
        else grade = "Pass";
      }

      // Final mapped data
      const enhancedData = {
        // studentName: data["Student Name"] || data.studentName || "",
        // fatherName: data["Father Name"] || data.fatherName || "",
        // dateOfBirth: formatDate(data["Date of Birth"] || data.dateOfBirth),
        // photoUrl: data["Photo Url"] || data.photoUrl || "",
        // enrollmentNo: data["Enrollment No"] || data.enrollmentNo || "",
        // serialNo: data["Serial No"] || data.serialNo || "",
        // courseName: data["Course Name"] || data.courseName || "",
        // session: data.Session || data.session || "",
        // percentage,
        // grade,
        // subjects: subjectsWithWords,
        // totalMarks,
        // obtainedMarks,
        // totalInWords: convertToWords(obtainedMarks),
        // institutionName: "BHARAT TECHNICAL COLLEGE",
        // institutionAddress: "Pusauli, Robertsganj, Sonbhadra, Uttar Pradesh - 231216",
        // // centreCode: "UP/504",
        // certificateDate: formatDate(data["Issue Date"] || data.issueDate || new Date().toISOString()),
        // courseDuration: "ONE YEAR"
        studentName: data["Student Name"] || data.studentName || "",
        fatherName: data["Father Name"] || data.fatherName || "",
        dateOfBirth: formatDate(data["Date of Birth"] || data.dateOfBirth),
        photoUrl: data["Photo Url"] || data.photoUrl || "",
        enrollmentNo: data["Enrollment No"] || data.enrollmentNo || "",
        serialNo: data["Serial No"] || data.serialNo || "",
        rollNo: data["Roll No"] || data.rollNo || "", // ADD THIS
        registrationNo: data["Registration No"] || data.registrationNo, //registration no added
        courseName: data["Course Name"] || data.courseName || "",
        session: data.Session || data.session || "",
        examinationCenter:
          data["Examination Center"] || data.examinationCenter || "", // ADD THIS
        percentage: data["Percentage"] || data.percentage || "",
        grade: data["Grade"] || data.grade || "",
        subjects: subjectsWithWords.map((subject, index) => ({
          ...subject,
          // Add codes from original data if available
          code:
            data.subjects?.[index]?.subjectCode ||
            `SUB${String(index + 1).padStart(3, "0")}`,
          theory:
            subject.type === "theory"
              ? subject.obtainedMarks
              : subject.obtainedMarks,
          practical: subject.type === "practical" ? subject.obtainedMarks : "-",
        })),
        totalMarks,
        obtainedMarks,
        totalInWords: convertToWords(obtainedMarks),
        institutionName: "BHARAT TECHNICAL COLLEGE",
        institutionAddress:
          "Pusauli, Robertsganj, Sonbhadra, Uttar Pradesh - 231216",
        centreCode: data["Examination Center"] || "JH/NCVTE/N1047669", // ADD THIS
        // certificateDate: formatDate(
        //   data["Issue Date"] || data.issueDate || new Date().toISOString(),
        // ),
        courseDuration: data["Course Duration"] || "ONE YEAR",
      };

      setResult(enhancedData);
    } catch (err) {
      // console.error("Search error:", err);
      setError("Failed to fetch data. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const handlePrint = () => {
    setIsPrinting(true);

    const printWindow = window.open(
      "",
      "_blank",
      "width=960,height=800,scrollbars=yes",
    );
    if (!printWindow) {
      alert("Please allow popups to print the marksheet");
      setIsPrinting(false);
      return;
    }

    const escapeHtml = (val) =>
      String(val ?? "")
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;")
        .replace(/'/g, "&#39;");

    // ───────────────────────── LOGO SLOTS ─────────────────────────
    const LOGOS = {
      emblem: logo,
      watermark: logo,
      principalSign: "", // principal signature image
      chairmanSign: "", // chairman signature image
      principalStamp: stamp, // purple round stamp
      chairmanStamp: "", // purple round stamp "CHAIRMAN"
      goldSeal: gold, // gold embossed seal
      govt: gov, // govt emblem
      msme: msme,
      iso: ISO,
      qr: VRQR,
    };

    const pic = (key, cls) =>
      LOGOS[key]
        ? `<img class="${cls}" src="${escapeHtml(LOGOS[key])}" alt="${key}">`
        : "";

    const slot = (key, label, w, h, extraStyle = "") =>
      LOGOS[key]
        ? `<img src="${escapeHtml(LOGOS[key])}" style="width:${w}px;height:${h}px;object-fit:contain;${extraStyle}" alt="${escapeHtml(label)}">`
        : "";

    // ───────────────────── Size tiers (fit cleanly on 1 A4 page) ─────────────────────
    const subjects = Array.isArray(result?.subjects) ? result.subjects : [];
    const n = subjects.length;
    let rowPad = "6px 8px";
    let tableFont = "12.5px";
    let infoFont = "12.5px";
    let infoGap = "4px";
    let sectionGap = "12px";
    let signH = "100px";

    if (n > 9 && n <= 13) {
      rowPad = "4.5px 7px";
      tableFont = "11.5px";
      infoFont = "12px";
      infoGap = "3px";
      sectionGap = "9px";
    } else if (n > 13 && n <= 17) {
      rowPad = "3px 6px";
      tableFont = "10.5px";
      infoFont = "11.5px";
      infoGap = "2.5px";
      sectionGap = "7px";
      signH = "90px";
    } else if (n > 17) {
      rowPad = "2px 5px";
      tableFont = "9.5px";
      infoFont = "10.5px";
      infoGap = "2px";
      sectionGap = "5px";
      signH = "80px";
    }

    const rowsHtml = subjects
      .map(
        (s) => `
      <tr>
        <td class="c code-cell">${escapeHtml(s?.code || "-")}</td>
        <td class="l name-cell">${escapeHtml(s?.name || "")}</td>
        <td class="c num-cell">${escapeHtml(s?.maxMarks ?? "")}</td>
        <td class="c num-cell score-cell">${escapeHtml(s?.obtainedMarks ?? "")}</td>
      </tr>`,
      )
      .join("");

    const studentName = escapeHtml(result?.studentName || "N/A");
    const fatherName = escapeHtml(result?.fatherName || "N/A");
    const dateOfBirth = escapeHtml(result?.dateOfBirth || "N/A");
    const rollNo = escapeHtml(result?.rollNo);
    const enrollmentNo = escapeHtml(result?.enrollmentNo || "N/A");
    const courseName = escapeHtml((result?.courseName || "N/A").toUpperCase());
    const session = escapeHtml(result?.session || "N/A");
    const examinationCenter = escapeHtml(
      (result?.examinationCenter || "BHARAT TECHNICAL COLLEGE").toUpperCase(),
    );
    const totalMarks = escapeHtml(result?.totalMarks ?? 0);
    const obtainedMarks = escapeHtml(result?.obtainedMarks ?? 0);
    const grade = escapeHtml((result?.grade || "PASS").toUpperCase());
    const percentageRaw = result?.percentage ?? "";
    const percentageText =
      percentageRaw === ""
        ? "—"
        : String(percentageRaw).includes("%")
          ? escapeHtml(percentageRaw)
          : `${escapeHtml(percentageRaw)}%`;

    // Subtle woven guilloché-style SVG border pattern
    const borderPatternSvg = encodeURIComponent(
      `<svg xmlns='http://www.w3.org/2000/svg' width='24' height='24' viewBox='0 0 24 24'>
      <rect width='24' height='24' fill='#efe4c8'/>
      <path d='M0 12 L12 0 L24 12 L12 24 Z' fill='none' stroke='#c8ae74' stroke-width='0.9' opacity='0.65'/>
      <circle cx='12' cy='12' r='3.2' fill='none' stroke='#b39149' stroke-width='0.8' opacity='0.55'/>
      <circle cx='0' cy='0' r='2' fill='none' stroke='#c8ae74' stroke-width='0.7' opacity='0.45'/>
      <circle cx='24' cy='0' r='2' fill='none' stroke='#c8ae74' stroke-width='0.7' opacity='0.45'/>
      <circle cx='0' cy='24' r='2' fill='none' stroke='#c8ae74' stroke-width='0.7' opacity='0.45'/>
      <circle cx='24' cy='24' r='2' fill='none' stroke='#c8ae74' stroke-width='0.7' opacity='0.45'/>
    </svg>`,
    );

    const html = `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8">
<title>Statement of Marks - ${studentName}</title>
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Cinzel:wght@600;700;800&family=Cormorant+Garamond:wght@600;700&family=Inter:wght@400;500;600;700;800&display=swap" rel="stylesheet">
<style>
  :root {
    --paper: #fcf8ee;
    --paper-deep: #f2e8cf;
    --paper-tint: rgba(235, 222, 189, 0.36);
    --maroon: #5c1616;
    --navy: #162b4d;
    --ink: #1b2028;
    --muted: #4c5563;
    --gold: #b4862c;
    --gold-light: #d7be82;
    --border-navy: #1d3557;
    --border-grid: #8f7e58;
  }

  @page {
    size: A4 portrait;
    margin: 0;
  }

  *, *::before, *::after {
    margin: 0;
    padding: 0;
    box-sizing: border-box;
  }

  body {
    font-family: 'Inter', 'Segoe UI', Arial, sans-serif;
    background: #2b303a;
    color: var(--ink);
    display: flex;
    justify-content: center;
    padding: 16px 0;
    -webkit-print-color-adjust: exact;
    print-color-adjust: exact;
  }

  .page {
    width: 210mm;
    height: 297mm;
    background: #ffffff;
    padding: 7.5mm;
    box-shadow: 0 18px 45px rgba(0, 0, 0, 0.35);
  }

  .outer-mat {
    width: 100%;
    height: 100%;
    padding: 4.5mm;
    background-image: url("data:image/svg+xml,${borderPatternSvg}");
    background-repeat: repeat;
    border: 2px solid var(--gold);
    box-shadow: inset 0 0 0 1px rgba(92, 22, 22, 0.25);
  }

  .frame {
    width: 100%;
    height: 100%;
    background: radial-gradient(circle at 50% 42%, #fffdf7 0%, var(--paper) 78%, #f6eedb 100%);
    border: 2.2px solid var(--navy);
    outline: 1.5px solid var(--gold);
    outline-offset: -6px;
    padding: 7.5mm 9mm 6.5mm;
    position: relative;
    display: flex;
    flex-direction: column;
    overflow: hidden;
  }

  .frame::before {
    content: "";
    position: absolute;
    inset: 9px;
    border: 0.75px solid rgba(180, 134, 44, 0.45);
    pointer-events: none;
    z-index: 0;
  }

  .frame > *:not(.watermark):not(.corner) {
    position: relative;
    z-index: 1;
  }

  .corner {
    position: absolute;
    width: 16px;
    height: 16px;
    border-color: var(--maroon);
    border-style: solid;
    z-index: 2;
    pointer-events: none;
  }
  .corner.tl { top: 6px; left: 6px; border-width: 2.5px 0 0 2.5px; }
  .corner.tr { top: 6px; right: 6px; border-width: 2.5px 2.5px 0 0; }
  .corner.bl { bottom: 6px; left: 6px; border-width: 0 0 2.5px 2.5px; }
  .corner.br { bottom: 6px; right: 6px; border-width: 0 2.5px 2.5px 0; }

  .watermark {
    position: absolute;
    top: 54%;
    left: 50%;
    transform: translate(-50%, -50%);
    width: 340px;
    height: 340px;
    object-fit: contain;
    opacity: 0.055;
    filter: sepia(0.35) saturate(0.7);
    pointer-events: none;
    z-index: 0;
  }

  /* ───── HEADER ───── */
  .header {
    display: flex;
    align-items: center;
    gap: 12px;
    padding-bottom: 8px;
    border-bottom: 1.5px solid var(--gold);
    position: relative;
  }
  .header::after {
    content: "";
    position: absolute;
    left: 0;
    right: 0;
    bottom: -4px;
    height: 1px;
    background: rgba(22, 43, 77, 0.35);
  }

  .emblem-wrap {
    width: 82px;
    height: 82px;
    display: flex;
    align-items: center;
    justify-content: center;
    flex-shrink: 0;
  }

  .title {
    flex: 1;
    text-align: center;
    padding-right: 14px;
  }
  .title h1 {
    font-family: 'Cinzel', 'Cormorant Garamond', Georgia, serif;
    font-size: 20.5px;
    font-weight: 800;
    color: var(--maroon);
    line-height: 1.15;
    letter-spacing: 0.7px;
  }
  .title h2 {
    font-family: 'Cinzel', 'Cormorant Garamond', Georgia, serif;
    font-size: 18px;
    font-weight: 700;
    color: var(--navy);
    line-height: 1.2;
    letter-spacing: 0.5px;
    margin-top: 1px;
  }
    .title .accred {
    font-family: 'Inter', sans-serif;
    font-size: 11px;
    font-weight: 700;
    color: var(--muted);
    margin-top: 5px;
    line-height: 1.42;
    letter-spacing: 0.7px;
    text-transform: uppercase;
  }

  /* ───── STATEMENT HEADING ───── */
  .stmt-heading-wrap {
    text-align: center;
    margin-top: 10px;
    margin-bottom: 10px;
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 12px;
  }
  .stmt-rule {
    flex: 1;
    max-width: 110px;
    height: 1px;
    background: linear-gradient(to right, transparent, var(--gold));
  }
  .stmt-rule.right {
    background: linear-gradient(to left, transparent, var(--gold));
  }
  .stmt-title {
    font-family: 'Cinzel', Georgia, serif;
    font-size: 16.5px;
    font-weight: 800;
    color: var(--navy);
    letter-spacing: 1.8px;
    padding: 3px 16px;
    border-top: 1.5px solid var(--navy);
    border-bottom: 1.5px solid var(--navy);
    background: linear-gradient(90deg, rgba(242,232,207,0.15), rgba(242,232,207,0.75), rgba(242,232,207,0.15));
  }

  /* ───── CANDIDATE DETAILS + PHOTO ───── */
  .stmt-row {
    display: flex;
    justify-content: space-between;
    align-items: flex-start;
    gap: 16px;
    padding: 2px 2px 0;
  }

  .info {
    flex: 1;
    font-size: ${infoFont};
    color: var(--ink);
    display: flex;
    flex-direction: column;
    gap: ${infoGap};
  }
  .info-line {
    display: flex;
    align-items: baseline;
    line-height: 1.35;
  }
  .info-split {
    display: grid;
    grid-template-columns: 1fr 1.15fr;
    gap: 12px;
    line-height: 1.35;
  }
  .info-pair {
    display: flex;
    align-items: baseline;
  }
  .lbl {
    font-weight: 600;
    color: var(--muted);
    white-space: nowrap;
    margin-right: 6px;
  }
  .val {
    font-weight: 700;
    color: var(--navy);
    letter-spacing: 0.15px;
  }
  .val-strong {
    font-weight: 800;
    color: var(--maroon);
  }

  .photo-wrap {
    flex-shrink: 0;
    padding: 3px;
    border: 1.5px solid var(--navy);
    background: #fff;
    box-shadow: 0 2px 6px rgba(22, 43, 77, 0.12);
  }
  .photo {
    width: 94px;
    height: 112px;
    border: 1px solid var(--gold);
    background: #f9f6ee;
    display: flex;
    align-items: center;
    justify-content: center;
    text-align: center;
    font-size: 10px;
    font-weight: 700;
    color: var(--muted);
    letter-spacing: 0.5px;
    line-height: 1.3;
    overflow: hidden;
  }
  .photo img {
    width: 100%;
    height: 100%;
    object-fit: cover;
  }

  /* ───── MARKS TABLE ───── */
  .table-shell {
    margin-top: ${sectionGap};
    border: 1.75px solid var(--navy);
    background: rgba(255, 255, 255, 0.42);
  }

  table.marks {
    width: 100%;
    border-collapse: collapse;
    font-size: ${tableFont};
    font-variant-numeric: tabular-nums;
  }
  .marks th,
  .marks td {
    border: 1px solid var(--border-grid);
    padding: ${rowPad};
  }
  .marks thead th {
    background: linear-gradient(180deg, #efe2bf 0%, #e6d5a9 100%);
    color: var(--navy);
    font-weight: 800;
    font-size: calc(${tableFont} - 0.5px);
    text-transform: uppercase;
    letter-spacing: 0.45px;
    text-align: center;
    line-height: 1.2;
    border-top: none;
    border-bottom: 1.5px solid var(--navy);
  }
  .marks th:first-child,
  .marks td:first-child { border-left: none; }
  .marks th:last-child,
  .marks td:last-child { border-right: none; }

  .marks td.c { text-align: center; }
  .marks td.l { text-align: left; padding-left: 10px; }
  .marks td.code-cell { font-weight: 600; color: var(--muted); letter-spacing: 0.3px; }
  .marks td.name-cell { font-weight: 600; color: var(--ink); }
  .marks td.num-cell { font-weight: 600; color: var(--ink); }
  .marks td.score-cell { font-weight: 700; color: var(--navy); }
  .marks tbody tr:nth-child(even) td { background: var(--paper-tint); }

  .marks tr.total td {
    background: linear-gradient(180deg, #efe2bf 0%, #e7d7ad 100%) !important;
    font-weight: 800;
    color: var(--maroon);
    border-top: 1.5px solid var(--navy);
    border-bottom: 1.5px solid var(--navy);
    padding-top: 6px;
    padding-bottom: 6px;
  }
  .marks tr.total td.c {
    color: var(--navy);
    font-size: calc(${tableFont} + 0.5px);
  }

  /* ───── DIVISION & PERCENTAGE ───── */
  .result-row {
    display: grid;
    grid-template-columns: 1.45fr 0.85fr 0.45fr;
    align-items: center;
    background: var(--paper-deep);
    font-size: 12px;
    font-weight: 800;
    letter-spacing: 0.4px;
    border-top: none;
  }
  .result-row .cell-div {
    padding: 6px 10px;
    color: var(--maroon);
    border-right: 1px solid var(--border-grid);
  }
  .result-row .cell-div span { color: var(--navy); }
  .result-row .cell-pct-label {
    padding: 6px 10px;
    text-align: right;
    color: var(--muted);
    border-right: 1px solid var(--border-grid);
  }
  .result-row .cell-pct-val {
    padding: 6px 8px;
    text-align: center;
    color: var(--navy);
    font-size: 13px;
    font-variant-numeric: tabular-nums;
  }

  .spacer {
    flex: 1;
    min-height: 8px;
  }

  /* ───── FOOTER ───── */
  .footer { padding-top: 4px; }

  .footer-note {
    text-align: center;
    font-family: 'Inter', Arial, sans-serif;
    font-size: 9.5px;
    font-weight: 800;
    color: var(--ink);
    letter-spacing: 0.3px;
    text-transform: uppercase;
    line-height: 1.35;
    margin-bottom: 4px;
  }

  .sign-row {
  display: flex;
  justify-content: space-between;
  align-items: flex-end;
  padding: 0 4px;
  }

    .logos-row {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 22px;
  margin-top: 6px;
  padding-top: 6px;
  border-top: 1px solid rgba(180, 134, 44, 0.4);
  }
    .logos-row img { object-fit: contain; }
  .sign-block {
    position: relative;
    width: 215px;
    height: ${signH};
  }
  .sign-block.right { justify-self: end; }

  .sign-img {
    position: absolute;
    left: 18px;
    bottom: 24px;
    height: 40px;
    max-width: 150px;
    object-fit: contain;
    z-index: 2;
  }
  .sign-line {
    position: absolute;
    left: 0;
    right: 0;
    bottom: 22px;
    border-top: 1.25px solid var(--ink);
  }
  .sign-label {
    position: absolute;
    left: 0;
    right: 0;
    bottom: 2px;
    text-align: center;
    font-size: 13px;
    font-weight: 600;
    color: var(--ink);
  }

  .stamp-round {
    position: absolute;
    width: 90px;
    height: 90px;
    object-fit: contain;
    mix-blend-mode: multiply;
    opacity: 0.92;
    z-index: 1;
  }
  .sign-block.left  .stamp-round { right: -28px; bottom: 14px; }
  .sign-block.right .stamp-round { right: 38px;  bottom: 14px; }

  .gold-seal {
    position: absolute;
    width: 94px;
    height: 94px;
    object-fit: contain;
    right: -12px;
    bottom: 6px;
    z-index: 3;
    filter: drop-shadow(0 2px 3px rgba(0,0,0,0.25));
  }

  .recog {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 4px;
    padding-bottom: 20px;
  }
  .recog-badges {
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 12px;
  }
  .recog-badges img { object-fit: contain; }
  .qr-mini { width: 54px; height: 54px; object-fit: contain; }

  @media print {
    body {
      background: none;
      padding: 0;
    }
    .page {
      margin: 0;
      box-shadow: none;
    }
  }
</style>
</head>
<body>
<div class="page">
 <div class="outer-mat">
  <div class="frame">
    <span class="corner tl"></span>
    <span class="corner tr"></span>
    <span class="corner bl"></span>
    <span class="corner br"></span>

    ${LOGOS.watermark ? `<img class="watermark" src="${escapeHtml(LOGOS.watermark)}" alt="">` : ""}

    <!-- HEADER -->
    <div class="header">
      <div class="emblem-wrap">${slot("emblem", "Emblem", 78, 78)}</div>
      <div class="title">
        <h1>BHARAT TECHNICAL COLLEGE OF</h1>
        <h2>FIRE ENGG &amp; SAFETY MANAGEMENT</h2>
        <p class="accred">
          AN AUTONOMOUS BODY UNDER GOVT. ACT<br>
          ESTABLISHED UNDER ACT 21, 1980 UNDER GOVT. OF U.P.
        </p>
      </div>
     
    </div>

    <!-- STATEMENT HEADING -->
    <div class="stmt-heading-wrap">
      <div class="stmt-rule"></div>
      <div class="stmt-title">STATEMENT OF MARKS</div>
      <div class="stmt-rule right"></div>
    </div>

    <!-- CANDIDATE DETAILS + PHOTO -->
    <div class="stmt-row">
      <div class="info">
        <div class="info-line">
          <span class="lbl">Name of the Candidate:</span>
          <span class="val val-strong">${studentName}</span>
        </div>
        <div class="info-line">
          <span class="lbl">Father's Name:</span>
          <span class="val">${fatherName}</span>
        </div>
        <div class="info-line">
          <span class="lbl">Date of Birth:</span>
          <span class="val">${dateOfBirth}</span>
        </div>
        <div class="info-split">
          <div class="info-pair">
            <span class="lbl">Roll No:</span>
            <span class="val">${rollNo}</span>
          </div>
          <div class="info-pair">
            <span class="lbl">Enrollment No:</span>
            <span class="val">${enrollmentNo}</span>
          </div>
        </div>
        <div class="info-line">
          <span class="lbl">Course Name:</span>
          <span class="val">${courseName}</span>
        </div>
        <div class="info-line">
          <span class="lbl">Passing Year:</span>
          <span class="val">${session}</span>
        </div>
        <div class="info-line">
          <span class="lbl">Centre Name:</span>
          <span class="val">${examinationCenter}</span>
        </div>
      </div>

      <div class="photo-wrap">
        <div class="photo">
          ${
            result?.photoUrl
              ? `<img src="${escapeHtml(result.photoUrl)}" alt="Candidate" onerror="this.outerHTML='CANDIDATE<br>PHOTO'">`
              : "CANDIDATE<br>PHOTO"
          }
        </div>
      </div>
    </div>

    <!-- MARKS TABLE + RESULT SUMMARY -->
    <div class="table-shell">
      <table class="marks">
        <thead>
          <tr>
            <th style="width:13%">Subject<br>Code</th>
            <th>Subject Name</th>
            <th style="width:12%">Max<br>Marks</th>
            <th style="width:15%">Marks<br>Obtained</th>
          </tr>
        </thead>
        <tbody>
          ${rowsHtml}
          <tr class="total">
            <td colspan="2" style="text-align:right;padding-right:10px;">TOTAL MARKS (out of ${totalMarks})</td>
            <td class="c">${totalMarks}</td>
            <td class="c">${obtainedMarks}</td>
          </tr>
        </tbody>
      </table>

      <div class="result-row">
        <div class="cell-div"><span>DIVISION:</span> ${grade}</div>
        <div class="cell-pct-label">PERCENTAGE</div>
        <div class="cell-pct-val">${percentageText}</div>
      </div>
    </div>

    <div class="spacer"></div>

    <!-- FOOTER -->
    <!-- FOOTER -->
<div class="footer">
  <div>
    ${LOGOS.qr ? `<img class="qr-mini" src="${escapeHtml(LOGOS.qr)}" alt="QR">` : ""}
  </div>

  <!-- TOP: signatures + stamps -->
  <div class="sign-row">
    <div class="sign-block left">
      ${pic("principalSign", "sign-img")}
      <div class="sign-line"></div>
      <div class="sign-label">Principal</div>
      ${pic("principalStamp", "stamp-round")}
    </div>

    <div class="sign-block right">
      ${pic("chairmanSign", "sign-img")}
      <div class="sign-line"></div>
      <div class="sign-label">Chairman</div>
      ${pic("chairmanStamp", "stamp-round")}
      ${pic("goldSeal", "gold-seal")}
    </div>
  </div>

  <!-- BOTTOM: Govt + MSME + ISO -->
  <div class="logos-row">
    ${LOGOS.govt ? `<img src="${escapeHtml(LOGOS.govt)}" style="width:38px;height:38px;" alt="Govt">` : ""}
    ${LOGOS.msme ? `<img src="${escapeHtml(LOGOS.msme)}" style="width:80px;height:34px;" alt="MSME">` : ""}
    ${LOGOS.iso ? `<img src="${escapeHtml(LOGOS.iso)}" style="width:72px;height:36px;" alt="ISO">` : ""}
  </div>
</div>

  </div><!-- /frame -->
 </div><!-- /outer-mat -->
</div><!-- /page -->

<script>
  window.addEventListener("load", function () {
    const imgs = Array.from(document.images || []);
    const imgReady = Promise.all(
      imgs.map((img) =>
        img.complete
          ? Promise.resolve()
          : new Promise((res) => {
              img.onload = res;
              img.onerror = res;
            }),
      ),
    );
    const fontsReady = document.fonts
      ? Promise.race([document.fonts.ready, new Promise((res) => setTimeout(res, 1500))])
      : Promise.resolve();

    Promise.all([imgReady, fontsReady]).then(function () {
      setTimeout(function () { window.print(); }, 350);
    });
  });
</script>
</body>
</html>`;

    printWindow.document.open();
    printWindow.document.write(html);
    printWindow.document.close();
    setTimeout(() => setIsPrinting(false), 3000);
  };
  {
    /* <FollowUp label="Want the division text to append 'PASSED' automatically?" query="Append 'PASSED' to the division value when grade is provided, or keep it strictly from result.grade."/> */
  }
  const clearSearch = () => {
    setSearchValue("");
    setResult(null);
    setError("");
  };

  return (
    <>
      <div
        style={{
          minHeight: "100vh",
          background: "linear-gradient(135deg, #f8fafc 0%, #e2e8f0 100%)",
          padding: "2rem 1rem",
        }}
      >
        {/* College Header */}
        <div
          style={{
            maxWidth: "1200px",
            margin: "0 auto 2rem",
            background: "white",
            borderRadius: "16px",
            boxShadow: "0 10px 40px rgba(0,0,0,0.1)",
            padding: "2rem",
            border: "1px solid #e2e8f0",
          }}
        >
          <div style={{ textAlign: "center" }}>
            <div
              style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                gap: "1rem",
                marginBottom: "1rem",
              }}
            >
              <div
                style={{
                  padding: "1rem",
                  background: "linear-gradient(135deg, #1e40af, #3730a3)",
                  borderRadius: "12px",
                  boxShadow: "0 4px 15px rgba(30, 64, 175, 0.4)",
                }}
              >
                {/* <GraduationCap style={{ width: '40px', height: '40px', color: 'white' }} /> */}
                <img
                  src={logo}
                  alt="College Logo"
                  style={{ width: "80px", height: "80px" }}
                />
              </div>
              <div>
                <h1
                  style={{
                    fontSize: "1.875rem",
                    fontWeight: "700",
                    color: "#1e293b",
                    marginBottom: "0.25rem",
                  }}
                >
                  BHARAT TECHNICAL COLLEGE
                </h1>
                <p
                  style={{
                    fontSize: "1.125rem",
                    fontWeight: "600",
                    color: "#475569",
                  }}
                >
                  Of Fire Engineering & Safety Management
                </p>
              </div>
            </div>
            <p
              style={{
                color: "#64748b",
                marginBottom: "0.5rem",
                fontSize: "0.875rem",
              }}
            >
              An Autonomous Body, Under Govt. Act · Established Under Act 1882
            </p>
            <div
              style={{
                display: "flex",
                flexWrap: "wrap",
                justifyContent: "center",
                gap: "1.5rem",
                marginTop: "1rem",
              }}
            >
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: "0.5rem",
                  color: "#475569",
                }}
              >
                <MapPin
                  style={{ width: "16px", height: "16px", color: "#ef4444" }}
                />
                <span>Robertsganj, Sonbhadra, UP - 231216</span>
              </div>
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: "0.5rem",
                  color: "#1e40af",
                }}
              >
                <Phone style={{ width: "16px", height: "16px" }} />
                <span>+91-8840157051</span>
              </div>
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: "0.5rem",
                  color: "#1e40af",
                }}
              >
                <Mail style={{ width: "16px", height: "16px" }} />
                <span>bharattechnicalcollege@gmail.com</span>
              </div>
            </div>
          </div>
        </div>

        <div style={{ maxWidth: "1200px", margin: "0 auto" }}>
          {/* Search Section */}
          <div
            style={{
              background: "linear-gradient(135deg, #eff6ff, #e0e7ff)",
              borderRadius: "16px",
              boxShadow: "0 10px 40px rgba(0,0,0,0.1)",
              padding: "2rem",
              marginBottom: "2rem",
              border: "1px solid #bfdbfe",
            }}
          >
            <div style={{ marginBottom: "1.5rem" }}>
              <h2
                style={{
                  fontSize: "1.5rem",
                  fontWeight: "700",
                  color: "#1e293b",
                  display: "flex",
                  alignItems: "center",
                  marginBottom: "0.5rem",
                }}
              >
                <Search
                  style={{
                    width: "24px",
                    height: "24px",
                    marginRight: "0.75rem",
                    color: "#2563eb",
                  }}
                />
                Search Student Marksheet
              </h2>
              <p style={{ color: "#64748b" }}>
                Enter enrollment or serial number to view marksheet
              </p>
            </div>

            <form onSubmit={handleSearch}>
              <div
                style={{
                  display: "flex",
                  flexWrap: "wrap",
                  gap: "0.75rem",
                  marginBottom: "1.5rem",
                }}
              >
                <button
                  type="button"
                  onClick={() => setSearchType("enrollment")}
                  style={{
                    display: "flex",
                    alignItems: "center",
                    padding: "0.75rem 1.25rem",
                    borderRadius: "12px",
                    border:
                      searchType === "enrollment"
                        ? "none"
                        : "1px solid #d1d5db",
                    background:
                      searchType === "enrollment"
                        ? "linear-gradient(135deg, #2563eb, #4338ca)"
                        : "white",
                    color: searchType === "enrollment" ? "white" : "#374151",
                    cursor: "pointer",
                    fontWeight: "500",
                    transition: "all 0.2s",
                  }}
                >
                  <FileText
                    style={{
                      width: "20px",
                      height: "20px",
                      marginRight: "0.5rem",
                    }}
                  />
                  Enrollment No
                </button>
                <button
                  type="button"
                  onClick={() => setSearchType("serial")}
                  style={{
                    display: "flex",
                    alignItems: "center",
                    padding: "0.75rem 1.25rem",
                    borderRadius: "12px",
                    border:
                      searchType === "serial" ? "none" : "1px solid #d1d5db",
                    background:
                      searchType === "serial"
                        ? "linear-gradient(135deg, #2563eb, #4338ca)"
                        : "white",
                    color: searchType === "serial" ? "white" : "#374151",
                    cursor: "pointer",
                    fontWeight: "500",
                    transition: "all 0.2s",
                  }}
                >
                  <Hash
                    style={{
                      width: "20px",
                      height: "20px",
                      marginRight: "0.5rem",
                    }}
                  />
                  Serial No
                </button>
              </div>

              <div style={{ position: "relative", marginBottom: "1.5rem" }}>
                <div
                  style={{
                    position: "absolute",
                    top: "50%",
                    left: "1rem",
                    transform: "translateY(-50%)",
                    pointerEvents: "none",
                  }}
                >
                  <Search
                    style={{ width: "20px", height: "20px", color: "#9ca3af" }}
                  />
                </div>
                <input
                  type="text"
                  value={searchValue}
                  onChange={(e) => setSearchValue(e.target.value)}
                  placeholder={
                    searchType === "enrollment"
                      ? "Enter Enrollment Number (e.g., ADM0XXXXX8720)"
                      : "Enter Serial Number (e.g., BT0XXXXXXX61905)"
                  }
                  style={{
                    width: "100%",
                    padding: "1rem 1rem 1rem 3rem",
                    border: "2px solid #93c5fd",
                    borderRadius: "12px",
                    fontSize: "1rem",
                    outline: "none",
                    boxSizing: "border-box",
                  }}
                />
              </div>

              <div style={{ display: "flex", gap: "1rem", flexWrap: "wrap" }}>
                <button
                  type="submit"
                  disabled={loading || !searchValue.trim()}
                  style={{
                    flex: 1,
                    minWidth: "200px",
                    padding: "1rem 1.5rem",
                    background:
                      loading || !searchValue.trim()
                        ? "#9ca3af"
                        : "linear-gradient(135deg, #2563eb, #4338ca)",
                    color: "white",
                    border: "none",
                    borderRadius: "12px",
                    fontSize: "1rem",
                    fontWeight: "600",
                    cursor:
                      loading || !searchValue.trim()
                        ? "not-allowed"
                        : "pointer",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    boxShadow: "0 4px 15px rgba(37, 99, 235, 0.4)",
                  }}
                >
                  {loading ? (
                    <>
                      <div
                        style={{
                          width: "20px",
                          height: "20px",
                          border: "2px solid white",
                          borderTopColor: "transparent",
                          borderRadius: "50%",
                          animation: "spin 1s linear infinite",
                          marginRight: "0.75rem",
                        }}
                      />
                      Searching...
                    </>
                  ) : (
                    <>
                      <Search
                        style={{
                          width: "20px",
                          height: "20px",
                          marginRight: "0.75rem",
                        }}
                      />
                      Search Marksheet
                    </>
                  )}
                </button>

                {searchValue && (
                  <button
                    type="button"
                    onClick={clearSearch}
                    style={{
                      padding: "1rem 1.5rem",
                      border: "2px solid #d1d5db",
                      background: "white",
                      color: "#374151",
                      borderRadius: "12px",
                      fontSize: "1rem",
                      fontWeight: "500",
                      cursor: "pointer",
                    }}
                  >
                    Clear
                  </button>
                )}
              </div>

              {error && (
                <div
                  style={{
                    marginTop: "1rem",
                    background: "#fef2f2",
                    borderLeft: "4px solid #ef4444",
                    padding: "1rem",
                    borderRadius: "8px",
                    color: "#b91c1c",
                  }}
                >
                  {error}
                </div>
              )}
            </form>
          </div>

          {/* Certificate Display */}
          {result && (
            <>
              <div
                style={{
                  background:
                    "linear-gradient(135deg, #fffef5 0%, #fefcf3 50%, #fffef5 100%)",
                  borderRadius: "12px",
                  boxShadow: "0 10px 40px rgba(0,0,0,0.15)",
                  overflow: "hidden",
                  border: "4px double #b8860b",
                  marginBottom: "2rem",
                }}
              >
                {/* Certificate Header */}
                <div
                  style={{
                    textAlign: "center",
                    padding: "1.5rem 2rem",
                    borderBottom: "3px double #1a1a2e",
                    background: "linear-gradient(135deg, #fffef5, #fefcf3)",
                  }}
                >
                  <div
                    style={{
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      gap: "1.5rem",
                      marginBottom: "0.75rem",
                    }}
                  >
                    <div
                      style={{
                        background: "linear-gradient(135deg, #1a1a2e, #2d2d5a)",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        border: "2px solid #b8860b",
                      }}
                    >
                      {/* <GraduationCap style={{ width: '32px', height: '32px', color: '#d4af37' }} /> */}
                      <img
                        src={logo}
                        name="College log"
                        style={{ width: "80px", height: "80px" }}
                      />
                    </div>
                    <div>
                      <p
                        style={{
                          fontSize: "10px",
                          color: "#666",
                          letterSpacing: "2px",
                          marginBottom: "4px",
                        }}
                      >
                        AN AUTONOMOUS BODY UNDER GOVT. ACT • ESTABLISHED UNDER
                        ACT 1882
                      </p>
                      <h1
                        style={{
                          fontFamily: "Georgia, serif",
                          fontSize: "1.75rem",
                          fontWeight: "700",
                          color: "#1a1a2e",
                          marginBottom: "2px",
                        }}
                      >
                        BHARAT TECHNICAL COLLEGE
                      </h1>
                      <h2
                        style={{
                          fontFamily: "Georgia, serif",
                          fontSize: "1.125rem",
                          color: "#1a1a2e",
                        }}
                      >
                        Of Fire Engineering & Safety Management
                      </h2>
                      <p
                        style={{
                          fontSize: "10px",
                          color: "#666",
                          marginTop: "4px",
                        }}
                      >
                        Reg. No. SON/01794/2025-2026 • ISO Certified
                      </p>
                    </div>
                    <div
                      style={{
                        width: "120px",
                        height: "120px",
                        borderRadius: "90%",
                        // background: 'linear-gradient(135deg, #d4af37, #b8860b)',
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        //border: '2px solid '
                      }}
                    >
                      {/* <span style={{ fontFamily: 'Georgia, serif', fontSize: '1.25rem', fontWeight: '700', color: '#1a1a2e' }}>ISO</span> */}
                      <img
                        src={ISO}
                        alt="iso certificate"
                        width={150}
                        height={150}
                      />
                    </div>
                  </div>
                  <div
                    style={{
                      background: "linear-gradient(135deg, #1a1a2e, #2d2d5a)",
                      color: "#d4af37",
                      padding: "0.5rem 2rem",
                      display: "inline-block",
                      fontSize: "12px",
                      fontWeight: "600",
                      letterSpacing: "2px",
                      marginTop: "0.75rem",
                    }}
                  >
                    CENTRAL BOARD OF EXAMINATIONS
                  </div>
                  <h3
                    style={{
                      fontFamily: "Georgia, serif",
                      fontSize: "1.75rem",
                      fontWeight: "700",
                      color: "#1a1a2e",
                      marginTop: "0.75rem",
                      letterSpacing: "3px",
                    }}
                  >
                    STATEMENT OF MARKS
                  </h3>
                </div>

                <div style={{ padding: "2rem" }}>
                  {/* Student Info */}
                  <div
                    style={{
                      display: "flex",
                      gap: "2rem",
                      marginBottom: "2rem",
                    }}
                  >
                    <div style={{ flex: 1 }}>
                      <div
                        style={{
                          display: "grid",
                          gridTemplateColumns: "repeat(2, 1fr)",
                          gap: "1rem",
                        }}
                      >
                        <div
                          style={{
                            display: "flex",
                            alignItems: "flex-start",
                            gap: "0.75rem",
                          }}
                        >
                          <User
                            style={{
                              width: "20px",
                              height: "20px",
                              color: "#2563eb",
                              marginTop: "2px",
                            }}
                          />
                          <div>
                            <div style={{ fontSize: "12px", color: "#64748b" }}>
                              Student Name
                            </div>
                            <div
                              style={{
                                fontSize: "1.125rem",
                                fontWeight: "700",
                                textTransform: "uppercase",
                              }}
                            >
                              {result.studentName}
                            </div>
                          </div>
                        </div>
                        <div
                          style={{
                            display: "flex",
                            alignItems: "flex-start",
                            gap: "0.75rem",
                          }}
                        >
                          <User
                            style={{
                              width: "20px",
                              height: "20px",
                              color: "#2563eb",
                              marginTop: "2px",
                            }}
                          />
                          <div>
                            <div style={{ fontSize: "12px", color: "#64748b" }}>
                              Father's Name
                            </div>
                            <div
                              style={{ fontSize: "1rem", fontWeight: "600" }}
                            >
                              {result.fatherName}
                            </div>
                          </div>
                        </div>
                        <div
                          style={{
                            display: "flex",
                            alignItems: "flex-start",
                            gap: "0.75rem",
                          }}
                        >
                          <Calendar
                            style={{
                              width: "20px",
                              height: "20px",
                              color: "#2563eb",
                              marginTop: "2px",
                            }}
                          />
                          <div>
                            <div style={{ fontSize: "12px", color: "#64748b" }}>
                              Date of Birth
                            </div>
                            <div
                              style={{ fontSize: "1rem", fontWeight: "600" }}
                            >
                              {result.dateOfBirth}
                            </div>
                          </div>
                        </div>
                        <div
                          style={{
                            display: "flex",
                            alignItems: "flex-start",
                            gap: "0.75rem",
                          }}
                        >
                          <Hash
                            style={{
                              width: "20px",
                              height: "20px",
                              color: "#2563eb",
                              marginTop: "2px",
                            }}
                          />
                          <div>
                            <div style={{ fontSize: "12px", color: "#64748b" }}>
                              Enrollment No
                            </div>
                            <div
                              style={{ fontSize: "1rem", fontWeight: "700" }}
                            >
                              {result.enrollmentNo}
                            </div>
                          </div>
                        </div>
                        <div
                          style={{
                            display: "flex",
                            alignItems: "flex-start",
                            gap: "0.75rem",
                          }}
                        >
                          <Hash
                            style={{
                              width: "20px",
                              height: "20px",
                              color: "#2563eb",
                              marginTop: "2px",
                            }}
                          />
                          <div>
                            <div style={{ fontSize: "12px", color: "#64748b" }}>
                              Serial No
                            </div>
                            <div
                              style={{ fontSize: "1rem", fontWeight: "700" }}
                            >
                              {result.serialNo}
                            </div>
                          </div>
                        </div>
                        <div
                          style={{
                            display: "flex",
                            alignItems: "flex-start",
                            gap: "0.75rem",
                          }}
                        >
                          <GraduationCap
                            style={{
                              width: "20px",
                              height: "20px",
                              color: "#2563eb",
                              marginTop: "2px",
                            }}
                          />
                          <div>
                            <div style={{ fontSize: "12px", color: "#64748b" }}>
                              Course
                            </div>
                            <div
                              style={{ fontSize: "1rem", fontWeight: "600" }}
                            >
                              {result.courseName}
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* Photo */}
                    <div
                      style={{
                        width: "140px",
                        height: "170px",
                        border: "3px solid #1a1a2e",
                        padding: "4px",
                        background: "white",
                      }}
                    >
                      {result.photoUrl ? (
                        <img
                          src={result.photoUrl}
                          alt="Student"
                          style={{
                            width: "100%",
                            height: "100%",
                            objectFit: "cover",
                          }}
                          onError={(e) => {
                            e.target.style.display = "none";
                          }}
                        />
                      ) : (
                        <div
                          style={{
                            width: "100%",
                            height: "100%",
                            background: "#f1f5f9",
                            display: "flex",
                            flexDirection: "column",
                            alignItems: "center",
                            justifyContent: "center",
                          }}
                        >
                          <User
                            style={{
                              width: "48px",
                              height: "48px",
                              color: "#94a3b8",
                            }}
                          />
                          <span
                            style={{
                              fontSize: "11px",
                              color: "#64748b",
                              marginTop: "8px",
                              textAlign: "center",
                            }}
                          >
                            Photo Not Available
                          </span>
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Marks Table */}
                  <div style={{ marginBottom: "2rem" }}>
                    <h3
                      style={{
                        display: "flex",
                        alignItems: "center",
                        fontSize: "1.25rem",
                        fontWeight: "700",
                        color: "#1a1a2e",
                        marginBottom: "1rem",
                      }}
                    >
                      <BookOpen
                        style={{
                          width: "24px",
                          height: "24px",
                          marginRight: "0.75rem",
                          color: "#2563eb",
                        }}
                      />
                      Subject Wise Marks
                    </h3>
                    <div
                      style={{
                        overflowX: "auto",
                        border: "1px solid #1a1a2e",
                        borderRadius: "8px",
                      }}
                    >
                      <table
                        style={{
                          width: "100%",
                          borderCollapse: "collapse",
                          fontSize: "14px",
                        }}
                      >
                        <thead>
                          <tr
                            style={{
                              background:
                                "linear-gradient(135deg, #1a1a2e, #2d2d5a)",
                            }}
                          >
                            <th
                              style={{
                                padding: "12px",
                                color: "#d4af37",
                                fontWeight: "600",
                                border: "1px solid #1a1a2e",
                                width: "50px",
                              }}
                            >
                              S.NO
                            </th>
                            <th
                              style={{
                                padding: "12px",
                                color: "#d4af37",
                                fontWeight: "600",
                                border: "1px solid #1a1a2e",
                                textAlign: "left",
                              }}
                            >
                              SUBJECTS
                            </th>
                            <th
                              style={{
                                padding: "12px",
                                color: "#d4af37",
                                fontWeight: "600",
                                border: "1px solid #1a1a2e",
                                width: "80px",
                              }}
                            >
                              MAX
                            </th>
                            <th
                              style={{
                                padding: "12px",
                                color: "#d4af37",
                                fontWeight: "600",
                                border: "1px solid #1a1a2e",
                                width: "80px",
                              }}
                            >
                              MIN
                            </th>
                            <th
                              style={{
                                padding: "12px",
                                color: "#d4af37",
                                fontWeight: "600",
                                border: "1px solid #1a1a2e",
                                width: "100px",
                              }}
                            >
                              OBTAINED
                            </th>
                            <th
                              style={{
                                padding: "12px",
                                color: "#d4af37",
                                fontWeight: "600",
                                border: "1px solid #1a1a2e",
                              }}
                            >
                              IN WORDS
                            </th>
                          </tr>
                        </thead>
                        <tbody>
                          {result.subjects.map((subject, index) => (
                            <tr
                              key={index}
                              style={{
                                background:
                                  index % 2 === 0 ? "white" : "#fafaf8",
                              }}
                            >
                              <td
                                style={{
                                  padding: "10px",
                                  textAlign: "center",
                                  border: "1px solid #d1d5db",
                                  fontWeight: "500",
                                }}
                              >
                                {index + 1}
                              </td>
                              <td
                                style={{
                                  padding: "10px",
                                  border: "1px solid #d1d5db",
                                }}
                              >
                                {subject.name}
                              </td>
                              <td
                                style={{
                                  padding: "10px",
                                  textAlign: "center",
                                  border: "1px solid #d1d5db",
                                }}
                              >
                                {subject.maxMarks}
                              </td>
                              <td
                                style={{
                                  padding: "10px",
                                  textAlign: "center",
                                  border: "1px solid #d1d5db",
                                }}
                              >
                                {subject.minMarks}
                              </td>
                              <td
                                style={{
                                  padding: "10px",
                                  textAlign: "center",
                                  border: "1px solid #d1d5db",
                                  fontWeight: "700",
                                  fontSize: "16px",
                                }}
                              >
                                {subject.obtainedMarks}
                              </td>
                              <td
                                style={{
                                  padding: "10px",
                                  textAlign: "center",
                                  border: "1px solid #d1d5db",
                                  fontSize: "12px",
                                  textTransform: "uppercase",
                                }}
                              >
                                {subject.inWords}
                              </td>
                            </tr>
                          ))}
                          <tr
                            style={{
                              background:
                                "linear-gradient(135deg, #f8f4e8, #fffef5)",
                              fontWeight: "700",
                            }}
                          >
                            <td
                              colSpan="2"
                              style={{
                                padding: "12px",
                                border: "1px solid #1a1a2e",
                              }}
                            >
                              GRAND TOTAL
                            </td>
                            <td
                              style={{
                                padding: "12px",
                                textAlign: "center",
                                border: "1px solid #1a1a2e",
                              }}
                            >
                              {result.totalMarks}
                            </td>
                            <td
                              style={{
                                padding: "12px",
                                textAlign: "center",
                                border: "1px solid #1a1a2e",
                              }}
                            >
                              {result.subjects.length * 40}
                            </td>
                            <td
                              style={{
                                padding: "12px",
                                textAlign: "center",
                                border: "1px solid #1a1a2e",
                                fontSize: "18px",
                              }}
                            >
                              {result.obtainedMarks}
                            </td>
                            <td
                              style={{
                                padding: "12px",
                                textAlign: "center",
                                border: "1px solid #1a1a2e",
                                fontSize: "14px",
                              }}
                            >
                              {result.totalInWords}
                            </td>
                          </tr>
                        </tbody>
                      </table>
                    </div>
                  </div>

                  {/* Result Summary */}
                  <div
                    style={{
                      display: "grid",
                      gridTemplateColumns:
                        "repeat(auto-fit, minmax(250px, 1fr))",
                      gap: "1.5rem",
                      marginBottom: "1.5rem",
                    }}
                  >
                    <div
                      style={{
                        background: "linear-gradient(135deg, #eff6ff, #dbeafe)",
                        padding: "1.5rem",
                        borderRadius: "12px",
                        border: "1px solid #93c5fd",
                      }}
                    >
                      <div
                        style={{
                          display: "flex",
                          justifyContent: "space-between",
                          alignItems: "center",
                          marginBottom: "0.5rem",
                        }}
                      >
                        <h4 style={{ fontWeight: "700", color: "#1e293b" }}>
                          PERCENTAGE
                        </h4>
                        <Award
                          style={{
                            width: "24px",
                            height: "24px",
                            color: "#2563eb",
                          }}
                        />
                      </div>
                      <div
                        style={{
                          fontSize: "2.5rem",
                          fontWeight: "700",
                          color: "#1d4ed8",
                        }}
                      >
                        {result.percentage}%
                      </div>
                      <div
                        style={{
                          width: "100%",
                          height: "8px",
                          background: "#e2e8f0",
                          borderRadius: "4px",
                          marginTop: "0.5rem",
                        }}
                      >
                        <div
                          style={{
                            width: `${Math.min(parseFloat(result.percentage), 100)}%`,
                            height: "100%",
                            background:
                              "linear-gradient(90deg, #2563eb, #4338ca)",
                            borderRadius: "4px",
                          }}
                        />
                      </div>
                    </div>
                    <div
                      style={{
                        background: "linear-gradient(135deg, #f0fdf4, #dcfce7)",
                        padding: "1.5rem",
                        borderRadius: "12px",
                        border: "1px solid #86efac",
                      }}
                    >
                      <div
                        style={{
                          display: "flex",
                          justifyContent: "space-between",
                          alignItems: "center",
                          marginBottom: "0.5rem",
                        }}
                      >
                        <h4 style={{ fontWeight: "700", color: "#1e293b" }}>
                          GRADE
                        </h4>
                        <Award
                          style={{
                            width: "24px",
                            height: "24px",
                            color: "#16a34a",
                          }}
                        />
                      </div>
                      <div
                        style={{
                          fontSize: "2rem",
                          fontWeight: "700",
                          color: "#15803d",
                        }}
                      >
                        {result.grade}
                      </div>
                    </div>
                    <div
                      style={{
                        background: "linear-gradient(135deg, #faf5ff, #f3e8ff)",
                        padding: "1.5rem",
                        borderRadius: "12px",
                        border: "1px solid #d8b4fe",
                      }}
                    >
                      <h4
                        style={{
                          fontWeight: "700",
                          color: "#1e293b",
                          marginBottom: "0.75rem",
                        }}
                      >
                        INSTITUTION
                      </h4>
                      <div style={{ fontSize: "13px", color: "#374151" }}>
                        <div style={{ fontWeight: "600" }}>
                          {result.institutionName}
                        </div>
                        <div style={{ marginTop: "4px" }}>
                          Centre Code: {result.centreCode}
                        </div>
                        <div>Session: {result.session}</div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Action Buttons  this workin but not  require in this time  */}
              <div
                style={{
                  display: "flex",
                  flexWrap: "wrap",
                  gap: "1rem",
                  justifyContent: "center",
                  marginBottom: "2rem",
                }}
              >
                <button
                  onClick={handlePrint}
                  disabled={isPrinting}
                  style={{
                    padding: "0.875rem 2rem",
                    background: isPrinting
                      ? "#9ca3af"
                      : "linear-gradient(135deg, #2563eb, #4338ca)",
                    color: "white",
                    border: "none",
                    borderRadius: "12px",
                    fontSize: "1rem",
                    fontWeight: "600",
                    cursor: isPrinting ? "not-allowed" : "pointer",
                    display: "flex",
                    alignItems: "center",
                    boxShadow: "0 4px 15px rgba(37, 99, 235, 0.4)",
                  }}
                >
                  {isPrinting ? (
                    <>
                      <div
                        style={{
                          width: "20px",
                          height: "20px",
                          border: "2px solid white",
                          borderTopColor: "transparent",
                          borderRadius: "50%",
                          animation: "spin 1s linear infinite",
                          marginRight: "0.5rem",
                        }}
                      />
                      Preparing...
                    </>
                  ) : (
                    <>
                      <Printer
                        style={{
                          width: "20px",
                          height: "20px",
                          marginRight: "0.5rem",
                        }}
                      />
                      Print Marksheet
                    </>
                  )}
                </button>
                <button
                  onClick={clearSearch}
                  style={{
                    padding: "0.875rem 2rem",
                    background: "linear-gradient(135deg, #4b5563, #374151)",
                    color: "white",
                    border: "none",
                    borderRadius: "12px",
                    fontSize: "1rem",
                    fontWeight: "600",
                    cursor: "pointer",
                    display: "flex",
                    alignItems: "center",
                    boxShadow: "0 4px 15px rgba(75, 85, 99, 0.4)",
                  }}
                >
                  <X
                    style={{
                      width: "20px",
                      height: "20px",
                      marginRight: "0.5rem",
                    }}
                  />
                  New Search
                </button>
              </div>
            </>
          )}

          {/* Empty State */}
          {!result && !loading && (
            <div
              style={{
                background: "white",
                borderRadius: "16px",
                boxShadow: "0 10px 40px rgba(0,0,0,0.1)",
                padding: "3rem",
                textAlign: "center",
                border: "1px solid #e2e8f0",
              }}
            >
              <div
                style={{
                  width: "80px",
                  height: "80px",
                  margin: "0 auto 1.5rem",
                  background: "linear-gradient(135deg, #eff6ff, #e0e7ff)",
                  borderRadius: "50%",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                <Search
                  style={{ width: "40px", height: "40px", color: "#2563eb" }}
                />
              </div>
              <h3
                style={{
                  fontSize: "1.25rem",
                  fontWeight: "700",
                  color: "#1e293b",
                  marginBottom: "0.5rem",
                }}
              >
                Search Student Marksheet
              </h3>
              <p style={{ color: "#64748b", marginBottom: "1rem" }}>
                Enter enrollment number or serial number to view the official
                marksheet
              </p>
              <p style={{ fontSize: "14px", color: "#94a3b8" }}>
                Demo: Try <strong>ADM0XXXXXX8720</strong> or{" "}
                <strong>BT01XXXXXXX5</strong>
              </p>
            </div>
          )}
        </div>

        <style>{`
/* ---------------------------------------
   📱 GLOBAL RESPONSIVE OPTIMIZATION
----------------------------------------*/

/* Reduce padding for mobile */
@media (max-width: 768px) {
  body, html {
    overflow-x: hidden !important;
  }

  /* MAIN PAGE WRAPPER */
  div[style*="minHeight: '100vh'"] {
    padding: 1rem !important;
  }

  /* COLLEGE HEADER CARD */
  div[style*="maxWidth: '1200px'"][style*="margin: '0 auto 2rem'"] {
    padding: 1rem !important;
  }

  /* LOGO SIZE */
  img[alt="College Logo"] {
    width: 60px !important;
    height: 60px !important;
  }

  /* COLLEGE TITLE */
  h1 {
    font-size: 1.35rem !important;
  }

  /* SUBTITLE */
  h2, h3 {
    font-size: 1.15rem !important;
  }
  p {
    font-size: 0.85rem !important;
  }

  /* CONTACT ROW MOBILE STACK */
  div[style*="flexWrap: 'wrap'"][style*="justifyContent: 'center'"] {
    gap: 0.75rem !important;
  }

  /* SEARCH BOX INPUT */
  input[type="text"] {
    font-size: 0.9rem !important;
    padding: 0.85rem 1rem 0.85rem 3rem !important;
  }

  /* SEARCH BUTTONS */
  button {
    font-size: 0.9rem !important;
    padding: 0.75rem 1.2rem !important;
  }

  /* CERTIFICATE WRAPPER */
  div[style*="border: '4px double"] {
    padding: 1rem !important;
    overflow-x: auto !important;
  }

  /* CERTIFICATE HEADER (logo + ISO) stack vertically */
  div[style*="display: 'flex'"][style*="justifyContent: 'center'"][style*="gap: '1.5rem'"] {
    flex-direction: column !important;
  }

  /* STUDENT INFO GRID */
  div[style*="gridTemplateColumns: 'repeat(2, 1fr)'"] {
    grid-template-columns: 1fr !important;
  }

  /* STUDENT PHOTO */
  div[style*="width: '140px'][style*='height: '170px'"] {
    width: 120px !important;
    height: 150px !important;
  }

  /* MARKS TABLE WRAPPER */
  div[style*="overflowX: 'auto'"] {
    width: 100% !important;
    overflow-x: auto !important;
  }

  /* MARKS TABLE */
  table {
    font-size: 12px !important;
    min-width: 650px !important;
  }

  th, td {
    padding: 8px !important;
  }

  /* RESULT SUMMARY CARDS */
  div[style*="gridTemplateColumns: 'repeat(auto-fit"] {
    grid-template-columns: 1fr !important;
    gap: 1rem !important;
  }

  /* PRINT BUTTONS */
  div[style*="justifyContent: 'center'"][style*="flex-wrap"] button {
    width: 100% !important;
  }

  /* EMPTY STATE */
  div[style*="textAlign: 'center'"][style*="padding: '3rem'"] {
    padding: 1.5rem !important;
  }

  /* QR CODE in preview */
  img[src*="chart.googleapis.com"] {
    width: 90px !important;
    height: 90px !important;
  }
}

/* ---------------------------------------
   📱 EXTRA SMALL DEVICES  (≤ 480px)
----------------------------------------*/

@media (max-width: 480px) {

  /* HEADER LOGO BOX */
  div[style*="padding: '1rem'"][style*='background: linear-gradient'] {
    padding: 0.5rem !important;
  }

  img[alt="College Logo"] {
    width: 50px !important;
    height: 50px !important;
  }

  /* Reduce padding in certificate */
  div[style*="padding: '2rem'"] {
    padding: 1rem !important;
  }

  /* Reduce big percentage text */
  div[style*="fontSize: '2.5rem'"] {
    font-size: 1.8rem !important;
  }

  /* Subject table rows shrink */
  td, th {
    font-size: 10px !important;
  }

  /* Big headers shrink */
  h1 {
    font-size: 1.2rem !important;
  }
  h3 {
    font-size: 1.1rem !important;
  }

  /* Entire card centers tighter */
  div[style*="borderRadius: '16px'"] {
    padding: 1rem !important;
  }
}
`}</style>
      </div>
    </>
  );
};

export default AdminResult;
