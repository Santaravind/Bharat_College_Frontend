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
import msme from '../assets/msme.png'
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
        certificateDate: formatDate(
          data["Issue Date"] || data.issueDate || new Date().toISOString(),
        ),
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

  // this working but clint now want student can print result
  // const handlePrint = () => {
  //   setIsPrinting(true);

  //   const printWindow = window.open(
  //     "",
  //     "_blank",
  //     "width=900,height=700,scrollbars=yes",
  //   );

  //   if (!printWindow) {
  //     alert("Please allow popups to print the marksheet");
  //     setIsPrinting(false);
  //     return;
  //   }




//   const handlePrint = () => {
//     setIsPrinting(true);

//     const printWindow = window.open(
//       "",
//       "_blank",
//       "width=900,height=700,scrollbars=yes",
//     );

//     if (!printWindow) {
//       alert("Please allow popups to print the marksheet");
//       setIsPrinting(false);
//       return;
//     }

//     // 🔢 Calculate total rows to decide compact sizing
//     const subjectCount = result?.subjects?.length || 0;
//     const practicalCount = result?.practicals?.length || 0;
//     const totalRows = subjectCount + practicalCount;

//     // Tiered sizing — adjust thresholds as you add more subjects
//     let tableFontSize = "11px";
//     let cellPadding = "6px 4px";
//     let rowFont = "13.5px";       // student info text
//     let detailMinWidth = "150px";
//     let containerPadding = "30px";
//     let headerLogoWidth = "140px";
//     let statementFont = "20px";

//     if (totalRows > 8 && totalRows <= 12) {
//       tableFontSize = "10px";
//       cellPadding = "4px 3px";
//       rowFont = "12.5px";
//       containerPadding = "22px";
//       headerLogoWidth = "110px";
//       statementFont = "17px";
//     } else if (totalRows > 12 && totalRows <= 16) {
//       tableFontSize = "9px";
//       cellPadding = "3px 2px";
//       rowFont = "11.5px";
//       containerPadding = "16px";
//       headerLogoWidth = "90px";
//       statementFont = "15px";
//     } else if (totalRows > 16) {
//       tableFontSize = "8px";
//       cellPadding = "2px 2px";
//       rowFont = "10.5px";
//       containerPadding = "12px";
//       headerLogoWidth = "75px";
//       statementFont = "13px";
//     }
// const printContent = `
//     <!DOCTYPE html>
//     <html>
//     <head>
//         <title>Marksheet - ${result?.studentName || "Student"}</title>
//         <meta charset="UTF-8">
//         <link href="https://fonts.googleapis.com/css2?family=Roboto:wght@400;700&family=Hind:wght@400;600&display=swap" rel="stylesheet">
//         <style>
//         @import url('https://fonts.googleapis.com/css2?family=Hind:wght@400;600;700&family=Playfair+Display:wght@700;900&family=Roboto:wght@400;700&display=swap');
//             @page { size: A4; margin: 0; }
//             * { margin: 0; padding: 0; box-sizing: border-box; }
//             body {
//                 font-family: 'Roboto', sans-serif;
//                 background-color: #f0f0f0;
//                 display: flex;
//                 justify-content: center;
//                 -webkit-print-color-adjust: exact;
//                 print-color-adjust: exact;
//             }

//             .certificate-container {
//                 width: 210mm;
//                 height: 297mm;
//                 background: white;
//                 padding: ${containerPadding};
//                 position: relative;
//                 overflow: hidden;
//                 border: 12px solid transparent;
//                 border-image: url('https://img.icons8.com/color/48/star--v1.png') 30 round;
//                 outline: 6px solid #1a3a6c;
//                 outline-offset: -8px;
//                 transform-origin: top center;
//             }

//             .header-container { font-family: 'Roboto', sans-serif; color: #1a3a6c; padding: 10px; background-color: #fff; }

//             .brand-section {
//                 display: flex; justify-content: space-between; align-items: center;
//                 text-align: center; border-bottom: 2px solid #d4af37;
//                 padding-bottom: 10px; margin-bottom: 10px;
//             }

//             .college-info { flex: 1; padding: 0 10px; }
//             .college-info h1 {
//                 font-family: 'Playfair Display', serif;
//                 font-size: ${totalRows > 12 ? "16px" : "20px"};
//                 text-transform: uppercase; margin: 6px 0; letter-spacing: 0.5px; color: #202f34;
//             }
//             .accreditation { font-size: ${totalRows > 12 ? "10px" : "12px"}; color: #444; line-height: 1.3; font-weight: 500; }
//             .logo-img { width: ${headerLogoWidth}; height: auto; }

//             .statement-header {
//                 text-align: center; background-color: #f8f9fa; padding: ${totalRows > 12 ? "5px" : "8px"};
//                 border-radius: 4px; border-top: 2px solid #1a3a6c; border-bottom: 2px solid #1a3a6c;
//                 margin: 8px 0;
//             }
//             .statement-header h3 { font-size: ${statementFont}; letter-spacing: 1px; }
//             .hindi-title { font-family: 'Hind', sans-serif; font-size: calc(${statementFont} + 2px); margin-bottom: 2px !important; color: #c41e3a; }
//             .document-type { font-size: ${totalRows > 12 ? "11px" : "13px"}; font-weight: 700; margin-top: 4px; text-transform: uppercase; color: #555; border-top: 1px solid #ccc; display: inline-block; padding-top: 4px; }

//             .top-meta-table { width: 100%; border-collapse: collapse; margin-bottom: ${totalRows > 12 ? "8px" : "12px"}; font-size: ${totalRows > 12 ? "9px" : "11px"}; }
//             .top-meta-table td { border: 1px solid #ccc; padding: ${totalRows > 12 ? "4px" : "6px"}; text-align: center; background: #f9f9f9; }
//             .label-hindi { display: block; font-size: 8px; font-family: 'Hind', sans-serif; color: #444; }

//             .student-container { display: flex; justify-content: space-between; align-items: flex-start; margin: 2px 0; gap: 15px; padding: 0 10px; font-family: 'Roboto', sans-serif; }
//             .student-info-text { flex: 1; line-height: 1.15; color: #333; }
//             .student-info-text p { margin: 0; font-size: ${rowFont}; }
//             .detail-row { font-weight: 600; color: #1a3a6c; padding: 0 2px; display: inline-block; min-width: ${totalRows > 12 ? "110px" : detailMinWidth}; text-transform: uppercase; border-bottom: 1px dotted #666; }
//             .hindi-inline { font-family: 'Hind', sans-serif; font-weight: 600; font-size: ${totalRows > 12 ? "11px" : "14px"}; color: #444; }

//             .photo-container { width: ${totalRows > 12 ? "100px" : "130px"}; text-align: center; }
//             .photo-box { width: ${totalRows > 12 ? "92px" : "120px"}; height: ${totalRows > 12 ? "112px" : "145px"}; border: 2px solid #1a3a6c; background: #fdfdfd; padding: 3px; display: flex; align-items: center; justify-content: center; overflow: hidden; border-radius: 4px; box-shadow: 2px 2px 5px rgba(0,0,0,0.1); }
//             .student-photo { width: 100%; height: 100%; object-fit: cover; }
//             .no-photo-text { font-size: 9px; color: #999; text-transform: uppercase; font-weight: bold; }

//             .marks-table { width: 100%; border-collapse: collapse; margin-top: ${totalRows > 12 ? "8px" : "14px"}; text-align: center; font-size: ${tableFontSize}; }
//             .marks-table th, .marks-table td { border: 1px solid #000; padding: ${cellPadding}; }
//             .marks-table th { background-color: #f2f2f2; color: #1a3a6c; font-size: calc(${tableFontSize} - 1px); }
//             .total-row { background-color: #f2f2f2; font-weight: bold; }

//             .footer-container { margin-top: ${totalRows > 12 ? "10px" : "20px"}; display: flex; justify-content: space-between; align-items: flex-end; padding: 0 10px; font-family: 'Roboto', sans-serif; }
//             .footer-left { flex: 1; max-width: 30%; }
//             .result-legend { font-size: 8px; color: #444; line-height: 1.3; border: 1px solid #000; padding: 5px; background-color: #fcfcfc; border-radius: 4px; width: 180px; }
//             .footer-center { flex: 1; display: flex; justify-content: center; align-items: center; height: ${totalRows > 12 ? "70px" : "100px"}; }
//             .signature-img { max-width: ${totalRows > 12 ? "90px" : "120px"}; max-height: ${totalRows > 12 ? "60px" : "80px"}; object-fit: contain; }
//             .footer-right { flex: 1; max-width: 30%; text-align: center; }
//             .signature-line { border-top: 1.5px solid #1a3a6c; width: 100%; margin-bottom: 6px; }
//             .signature-title { font-size: 11px; font-weight: 700; text-transform: uppercase; color: #1a3a6c; line-height: 1.2; }
//             .issue-details { margin-top: 8px; font-size: 10px; font-weight: 600; color: #555; }

//             .watermark { position: absolute; top: 55%; left: 50%; transform: translate(-50%, -50%); opacity: 0.06; width: 400px; pointer-events: none; z-index: 0; }

//             @media print {
//                 body { background: none; padding: 0; }
//                 .certificate-container { margin: 0; border-width: 12px !important; }
//             }
//         </style>
//     </head>
//     <body>

//         <div class="certificate-container">
//             <img src="${logo}" class="watermark" alt="watermark">

//            <div class="header-container">
//            <div class="brand-section">
//            <img src="${logo}" class="logo-img" alt="College Logo" />
        
//             <div class="college-info">
//               <h1>Bharat Technical College of Fire Engineering & Safety Management</h1>
//                <p class="accreditation">
//                 An Autonomous Body, Under Govt. Act Established Under Act 1882<br>
//                 Registered Under Govt. of U.P. & Ministry of MSME, Govt. of India | Registration No. SON/01794/2025-2026<br>
//                 <strong>ISO 9001:2015 Certified Institution</strong>
//               </p>
//             </div>

//               <img src="${VRQR}" class="logo-img" style="width: 100px;" alt="QR Verification" />
//             </div>
 
//            <div class="statement-header">
//              <h3 class="hindi-title">सेंट्रल बोर्ड परीक्षा</h3>
//             <h3>CENTRAL BOARD OF EXAMINATION</h3>
//             <p class="document-type">STATEMENT OF MARKS / मार्क्स के वक्तव्य</p>
//             </div>
//           </div>

//             <table class="top-meta-table">
//                 <tr>
//                     <td><span class="label-hindi">नामांकन संख्या</span> Enrollment No</td>
//                     <td><span class="label-hindi">अनुक्रमांक</span> Roll No.</td>
//                     <td><span class="label-hindi">पंजीकरण संख्या </span> Registration No</td>
//                     <td><span class="label-hindi">प्रमाण-पत्र क्रमांक</span> Cert No.</td>
//                 </tr>
//                 <tr style="font-weight: bold; font-size: 13px;">
//                     <td>${result?.enrollmentNo || "BSTC100984168"}</td>                     
//                     <td>${result?.rollNo || "CHDS1000"}</td>
//                     <td>${result?.registrationNo || "JH/NCVTE/N1047669"}</td>
//                     <td>${result?.serialNo || "NSDVE12343"}</td>
//                 </tr>
//             </table>

//         <div class="student-container">
//          <div class="student-info-text">
//         <p>
//             <span class="hindi-inline">प्रमाणित किया जाता है कि</span> (This is to certify that) 
//             <span class="detail-row">${result?.studentName?.toUpperCase() || "N/A"}</span>
//         </p>
        
//         <p><span class="hindi-inline">परिषद् के अभिलेखानुसार</span> (According to the Board's Record)</p>
        
       
        
//         <p>
//             <span class="hindi-inline">एवं श्री</span> (and Mr.) 
//             <span class="detail-row">${result?.fatherName || "N/A"}</span>
//         </p>
        
//         <p>
//             <span class="hindi-inline">जिनकी जन्मतिथि</span> (Whose Date of Birth is) 
//             <span class="detail-row">${result?.dateOfBirth || "N/A"}</span>
//         </p>
        
//         <p>
//             <span class="hindi-inline">पाठ्यक्रम का नाम</span> (Course Name :) 
//             <span class="detail-row">${result?.courseName || "N/A"}</span>
//         </p> 

//         <p>
//             <span class="hindi-inline">की सेंट्रल बोर्ड परीक्षा</span> (Passed Central Board Exam held in) 
//             <span class="detail-row">${result?.session || "N/A"}</span>
//         </p>
        

//         <p>
//             <span class="hindi-inline">कोर्स और अवधि</span> (Course with Duration) 
//             <span class="detail-row">${result?.courseDuration || "N/A"}</span>
//         </p>

//         <p>
//             <span class="hindi-inline">परीक्षा केंद्र</span> (Center Name) 
//             <span class="detail-row" style="min-width: 250px;">${result?.examinationCenter?.toUpperCase() || "BHARAT TECHNICAL COLLEGE"}</span>
//         </p>

//         <p>
//             <span class="hindi-inline">श्रेणी</span> (Division) 
//             <span class="detail-row" style="min-width: 50px;">${result?.grade ?? "A"}</span>
//         </p>
//     </div>

//     <div class="photo-container">
//         <div class="photo-box">
//             ${
//               result?.photoUrl
//                 ? `<img class="student-photo" src="${result.photoUrl}" alt="Student" onerror="this.style.display='none'; this.nextElementSibling.style.display='flex';">
//                    <div class="no-photo-text" style="display:none;">PHOTO<br>REQUIRED</div>`
//                 : '<div class="no-photo-text">PASTE PHOTO<br>HERE</div>'
//             }
//         </div>
//     </div>
// </div>

//             <table class="marks-table">
//                 <thead>
//                     <tr>
//                         <th rowspan="2" style="width:35%">विषय<br>(SUBJECTS)</th>
//                         <th rowspan="2">विषय कोड<br>(CODE)</th>
//                         <th rowspan="2">अधिकतम अंक<br>(MAX)</th>
//                         <th colspan="2">प्राप्तांक (MARKS OBTAINED)</th>
//                         <th rowspan="2">योग<br>(TOTAL)</th>
//                         <th rowspan="2">योग शब्दों में<br>(TOTAL IN WORDS)</th>
//                     </tr>
//                     <tr>
//                         <th>लिखित</th>
//                         <th>प्रायो.</th>
//                     </tr>
//                 </thead>
//                 <tbody>
//               ${result?.subjects
//                 ?.map(
//                   (sub) => `
//                <tr>
//                 <td style="text-align: left; font-weight: bold; padding-left: 8px;">${sub.name}</td>
//                 <td>${sub.code || "FSS400"}</td>
//                 <td>${sub.maxMarks}</td>
//                 <td>${sub.type === "theory" ? sub.obtainedMarks : "-"}</td>
//                 <td>${sub.type === "practical" ? sub.obtainedMarks : "-"}</td>
//                 <td><strong>${sub.obtainedMarks}</strong></td>
//                 <td style="text-transform: uppercase; font-size: 9px;">${sub.inWords}</td>
//              </tr>
//            `,
//                 )
//                 .join("")}
  
//   <!-- Add practical subjects separately if they exist -->
//             ${result?.practicals
//               ?.map(
//                 (practical, index) => `
//               <tr>
//       <td style="text-align: left; font-weight: bold; padding-left: 8px;">${practical.name}</td>
//       <td>${practical.practicalCode || `PRAC${String(index + 1).padStart(3, "0")}`}</td>
//       <td>${practical.maxMarks}</td>
//       <td>-</td>
//       <td>${practical.obtainedMarks}</td>
//       <td><strong>${practical.obtainedMarks}</strong></td>
//       <td style="text-transform: uppercase; font-size: 9px;">${convertToWords(practical.obtainedMarks)}</td>
//     </tr>
//   `,
//               )
//               .join("")}

//   <tr class="total-row">
//     <td colspan="2" style="text-align: right; padding-right: 10px;">TOTAL / योग</td>
//     <td>${result?.totalMarks || 0}</td>
//     <td colspan="2"></td>
//     <td><strong>${result?.obtainedMarks || 0}</strong></td>
//     <td style="text-transform: uppercase; font-size: 9px;">${result?.totalInWords || ""}</td>
//   </tr>
// </tbody>
//             </table>

//              <!-- Grand Total    
//               <div style=" text-align: right; font-weight: semi-bold;">
//            कुल योग एवं परिणाम (GRAND TOTAL & RESULT): ${result?.totalMarks || 0} /${result?.obtainedMarks || 0} 
//         </div>  -->   

//     <div class="footer-container">
    
//     <div class="footer-left">
//         <div class="result-legend">
//             <strong style="display:block; border-bottom:1px solid #ddd; margin-bottom:4px; font-size:9px;">
//                 GRADING SCALE / ग्रेडिंग पैमाना
//             </strong>
//             AA - Absent | &lt; 39% - Fail<br>
//             40% to 59% - Second Class<br>
//             60% to 79% - First Class<br>
//             &gt;= 80% - Distinction
//         </div>
//         <div class="issue-details">
//             <div>Place: Sonbhadra, U.P.</div>
//             <!--<div>Date: ${result?.certificateDate || "15/06/2025"}</div>-->
             
//             <div> Date:     </div>
//         </div>
//     </div>

//     <div class="footer-center">
//         <img src="${Result}" alt="Official Stamp/Signature" class="signature-img" />
//     </div>

//     <div class="footer-right">
//         <div class="signature-line"></div>
//         <div class="signature-title">
//             Controller of Examination<br>
//             <span style="font-size: 9px; font-weight: 400;">CENTRAL BOARD OF EXAMINATION</span>
//         </div>
//     </div>

// </div>
//             </div>
//         </div>

//       <script>
//             window.onload = function() {
//                 const container = document.querySelector('.certificate-container');
//                 const pageHeightPx = 297 * 3.7795; // mm to px at 96dpi
                
//                 // Reset overflow temporarily to measure real content height
//                 container.style.overflow = 'visible';
//                 const contentHeight = container.scrollHeight;
//                 container.style.overflow = 'hidden';

//                 if (contentHeight > pageHeightPx) {
//                     const scale = pageHeightPx / contentHeight;
//                     container.style.transform = 'scale(' + scale + ')';
//                     container.style.transformOrigin = 'top center';
//                     // Compensate the white space scale leaves below
//                     document.body.style.height = pageHeightPx + 'px';
//                 }

//                 setTimeout(function() { 
//                     window.print(); 
//                 }, 1000);
//             };
//         </script>
//     </body>
//     </html>
// `;
//     const cleanContent = printContent.replace(/undefined/g, "");
//     printWindow.document.write(cleanContent);
//     // printWindow.document.write(printContent);
//     printWindow.document.close();
//     setTimeout(() => setIsPrinting(false), 3000);
//   };
// Replace your existing handlePrint with this one.
// Uses: logo, ISO, VRQR, Result (already imported in your file), result, setIsPrinting.

// const handlePrint = () => {
//   setIsPrinting(true);

//   const printWindow = window.open(
//     "",
//     "_blank",
//     "width=900,height=700,scrollbars=yes",
//   );
//   if (!printWindow) {
//     alert("Please allow popups to print the marksheet");
//     setIsPrinting(false);
//     return;
//   }

//   // ───────────────────────── LOGO SLOTS ─────────────────────────
//   // Import your images at the top of the file and put them here.
//   // Leave "" to keep an empty reserved space.
//   const LOGOS = {
//     emblem: logo,     // top-left round emblem
//     stamp: Result,    // round "EXAM BAR" stamp        
//     qr: VRQR,         // QR code (bottom-right)
//     msme: msme,         // bottom: MSME logo
//     iso: ISO,         // bottom: ISO badge
//   };
//   const SHOW_PLACEHOLDERS = true; // false = hide dashed boxes + labels

//   const slot = (key, label, w, h, round = false) =>
//     LOGOS[key]
//       ? `<img src="${LOGOS[key]}" style="width:${w}px;height:${h}px;object-fit:contain;" alt="${label}">`
//       : `<div class="slot ${SHOW_PLACEHOLDERS ? "" : "slot-hidden"}" style="width:${w}px;height:${h}px;${round ? "border-radius:50%;" : ""}">${SHOW_PLACEHOLDERS ? label : ""}</div>`;

//   // ───────────────────── Size tiers (fit on 1 page) ─────────────────────
//   const n = result?.subjects?.length || 0;
//   let rowPad = "6px 4px";
//   let tableFont = "13px";
//   let infoFont = "14px";
//   if (n > 10 && n <= 14) {
//     rowPad = "4px 4px";
//     tableFont = "12px";
//     infoFont = "13px";
//   } else if (n > 14 && n <= 18) {
//     rowPad = "2.5px 3px";
//     tableFont = "11px";
//     infoFont = "12px";
//   } else if (n > 18) {
//     rowPad = "1.5px 3px";
//     tableFont = "10px";
//     infoFont = "11px";
//   }

//   const rowsHtml = (result?.subjects || [])
//     .map(
//       (s) => `
//       <tr>
//         <td class="c">${s.code || ""}</td>
//         <td class="l">${s.name || ""}</td>
//         <td class="c">${s.maxMarks}</td>
//         <td class="c">${s.obtainedMarks}</td>
//       </tr>`,
//     )
//     .join("");

//   const html = `<!DOCTYPE html>
// <html>
// <head>
// <meta charset="UTF-8">
// <title>Marksheet - ${result?.studentName || "Student"}</title>
// <style>
//   @page { size: A4; margin: 0; }
//   * { margin:0; padding:0; box-sizing:border-box; }
//   body {
//     font-family: Arial, Helvetica, sans-serif;
//     background:#e5e5e5; color:#1a1a1a;
//     display:flex; justify-content:center;
//     -webkit-print-color-adjust:exact; print-color-adjust:exact;
//   }
//   .page {
//     width:210mm; height:297mm; background:#fff; padding:8mm;
//   }
//   .frame {
//     width:100%; height:100%;
//     border:7px solid #d8c9a3;
//     background:#fbf6e6;
//     padding:7mm 8mm;
//     position:relative; display:flex; flex-direction:column;
//   }
//   .frame::before {
//     content:""; position:absolute; inset:3px;
//     border:1px solid #c9b88c; pointer-events:none;
//   }

//   .slot {
//     border:1.5px dashed #888; color:#888; font-size:9px;
//     display:flex; align-items:center; justify-content:center;
//     text-align:center; line-height:1.2; padding:2px;
//   }
//   .slot-hidden { border-color:transparent; }

//   /* Header */
//   .header { display:flex; align-items:center; gap:12px; }
//   .header .title { flex:1; text-align:center; }
//   .title h1 { font-size:24px; font-weight:900; color:#2b1a14; line-height:1.15; letter-spacing:.3px; }
//   .title h2 { font-size:21px; font-weight:900; color:#2b1a14; line-height:1.2; }
//   .title p  { font-size:11px; font-weight:700; margin-top:5px; line-height:1.3; }

//   /* Statement + photo */
//   .stmt-row { display:flex; justify-content:space-between; align-items:flex-start; margin-top:10px; }
//   .stmt-left { flex:1; }
//   .stmt-title { font-size:20px; font-weight:800; text-decoration:underline; margin-left:16px; margin-bottom:4px; }
//   .info p { font-size:${infoFont}; line-height:1.55; }
//   .info b { font-weight:800; }
//   .info .two { display:flex; justify-content:space-between; padding-right:12px; }
//   .photo {
//     width:95px; height:100px; border:1.5px solid #000; background:#fff;
//     display:flex; align-items:center; justify-content:center;
//     text-align:center; font-size:12px; font-weight:800; overflow:hidden; flex-shrink:0;
//   }
//   .photo img { width:100%; height:100%; object-fit:cover; }

//   /* Table */
//   table.marks { width:100%; border-collapse:collapse; margin-top:10px; font-size:${tableFont}; border:1.5px solid #000; }
//   .marks th, .marks td { border:1px solid #000; padding:${rowPad}; }
//   .marks th { background:#e6d9b4; font-weight:800; text-align:center; }
//   .marks td.c { text-align:center; }
//   .marks td.l { text-align:left; padding-left:8px; }
//   .marks tr.total td { background:#e6d9b4; font-weight:800; }
//   .marks td.big { font-size:calc(${tableFont} + 1px); }

//   .result-row { display:flex; justify-content:space-between; font-weight:800; font-size:14px; margin-top:6px; padding:0 4px; }
//   .result-row .pct { display:flex; gap:40px; padding-right:4px; }

//   /* Footer */
//   .spacer { flex:1; }
//   .sign-row { display:flex; justify-content:space-between; align-items:flex-end; margin-top:10px; }
//   .sign-left { width:230px; position:relative; }
//   .sign-img-wrap { height:70px; display:flex; align-items:flex-end; gap:6px; }
//   .sign-left .line { border-top:1px solid #000; margin-top:2px; }
//   .sign-left .ctrl { font-size:13px; font-weight:600; margin-top:2px; }
//   .sign-left .date { font-size:12px; margin-left:46px; }
//   .seal-wrap { flex:1; display:flex; justify-content:center; }

//   .bottom-logos { display:flex; justify-content:center; align-items:center; gap:18px; margin-top:8px; }

//   @media print {
//     body { background:none; }
//     .page { margin:0; }
//   }
// </style>
// </head>
// <body>
// <div class="page">
//  <div class="frame">

//   <!-- HEADER -->
//   <div class="header">
//     ${slot("emblem", "EMBLEM", 80, 80, true)}
//     <div class="title">
//       <h1>BHARAT TECHNICAL COLLEGE OF</h1>
//       <h2>FIRE ENGG &amp; SAFETY MANAGEMENT</h2>
//       <p>AN AUTONOMOUS BODY UNDER GOV. ACT<br>ESTABLISHED UNDER ACT 21, 1980 UNDER GOVT UP</p>
//     </div>
//   </div>

//   <!-- STATEMENT + DETAILS + PHOTO -->
//   <div class="stmt-row">
//     <div class="stmt-left">
//       <div class="stmt-title">STATEMENT OF MARKS</div>
//       <div class="info">
//         <p>Name of the Candidate: <b>${result?.studentName || ""}</b></p>
//         <p>Father's Name: <b>${result?.fatherName || ""}</b></p>
//         <p>Date of Birth: <b>${result?.dateOfBirth || ""}</b></p>
//         <div class="two">
//           <p>Roll No: <b>${result?.rollNo || ""}</b></p>
//           <p>Enrollment No: <b>${result?.enrollmentNo || ""}</b></p>
//         </div>
//         <p>Course Name: <b>${(result?.courseName || "").toUpperCase()}</b></p>
//         <p>Passing Year: <b>${result?.session || ""}</b></p>
//         <p>Centre Name: <b>${(result?.examinationCenter || "").toUpperCase()}</b></p>
//       </div>
//     </div>
//     <div class="photo">
//       ${
//         result?.photoUrl
//           ? `<img src="${result.photoUrl}" alt="Candidate" onerror="this.outerHTML='CANDIDATE<br>PHOTO'">`
//           : "CANDIDATE<br>PHOTO"
//       }
//     </div>
//   </div>

//   <!-- MARKS TABLE -->
//   <table class="marks">
//     <thead>
//       <tr>
//         <th style="width:12%">Subject<br>Code</th>
//         <th>Subject Name</th>
//         <th style="width:11%">Max<br>Marks</th>
//         <th style="width:13%">Marks<br>Obtained</th>
//       </tr>
//     </thead>
//     <tbody>
//       ${rowsHtml}
//       <tr class="total">
//         <td colspan="2" style="text-align:right;padding-right:10px;">TOTAL MARKS (out of ${result?.totalMarks || 0})</td>
//         <td class="c big">${result?.totalMarks || 0}</td>
//         <td class="c big">${result?.obtainedMarks || 0}</td>
//       </tr>
//     </tbody>
//   </table>

//   <div class="result-row">
//     <span>DIVISION: ${(result?.grade || "").toUpperCase()}</span>
//     <span class="pct"><span>PERCENTAGE</span><span>${result?.percentage || ""}%</span></span>
//   </div>

//   <div class="spacer"></div>

//   <!-- SIGNATURE / STAMP / SEAL / QR -->
//   <div class="sign-row">
//     <div class="sign-left">
//       <div class="sign-img-wrap">
//          ${slot("stamp", "STAMP", 70, 70, true)}
//       </div>
//       <div class="line"></div>
//       <div class="ctrl">Controller of Examinations</div>
//       <div class="date">Date: ${result?.certificateDate || ""}</div>
//     </div>

//     <div class="seal-wrap">
      
//     </div>

//     <div>${slot("qr", "QR CODE", 85, 85)}</div>
//   </div>

//   <!-- BOTTOM LOGOS -->
//   <div class="bottom-logos">
//     ${slot("msme", "msme", 80, 80, true)}
//     ${slot("iso", "ISO", 75, 38)}
//   </div>

//  </div>
// </div>

// <script>
//   window.onload = function () {
//     setTimeout(function () { window.print(); }, 800);
//   };
// </script>
// </body>
// </html>`;

//   printWindow.document.write(html);
//   printWindow.document.close();
//   setTimeout(() => setIsPrinting(false), 3000);
// };
  // Replace your handlePrint with this one.
// Uses: logo, Result, VRQR, msme, ISO (your imports), result, setIsPrinting.

// const handlePrint = () => {
//   setIsPrinting(true);

//   const printWindow = window.open(
//     "",
//     "_blank",
//     "width=900,height=700,scrollbars=yes",
//   );
//   if (!printWindow) {
//     alert("Please allow popups to print the marksheet");
//     setIsPrinting(false);
//     return;
//   }

//   // ───────────────────────── LOGO SLOTS ─────────────────────────
//   const LOGOS = {
//     emblem: logo,      // top-left emblem
//     watermark: logo,   // faded background watermark (can be a different image)
//     signature: "",     // controller signature image (optional)
//     stamp: Result,     // round stamp
//     qr: VRQR,          // QR code
//     msme: msme,        // bottom: MSME
//     iso: ISO,          // bottom: ISO
//     govt: "",          // bottom: govt logo (optional, only if authorized)
//   };
//   const SHOW_PLACEHOLDERS = false; // true = show dashed boxes for empty slots

//   const slot = (key, label, w, h, round = false) =>
//     LOGOS[key]
//       ? `<img src="${LOGOS[key]}" style="width:${w}px;height:${h}px;object-fit:contain;" alt="${label}">`
//       : SHOW_PLACEHOLDERS
//         ? `<div class="slot" style="width:${w}px;height:${h}px;${round ? "border-radius:50%;" : ""}">${label}</div>`
//         : "";

//   // ───────────────────── Size tiers (fit on 1 page) ─────────────────────
//   const n = result?.subjects?.length || 0;
//   let rowPad = "6px 4px";
//   let tableFont = "13px";
//   let infoFont = "14px";
//   if (n > 10 && n <= 14) {
//     rowPad = "4px 4px";
//     tableFont = "12px";
//     infoFont = "13px";
//   } else if (n > 14 && n <= 18) {
//     rowPad = "2.5px 3px";
//     tableFont = "11px";
//     infoFont = "12px";
//   } else if (n > 18) {
//     rowPad = "1.5px 3px";
//     tableFont = "10px";
//     infoFont = "11px";
//   }

//   const rowsHtml = (result?.subjects || [])
//     .map(
//       (s) => `
//       <tr>
//         <td class="c">${s.code || ""}</td>
//         <td class="l">${s.name || ""}</td>
//         <td class="c">${s.maxMarks}</td>
//         <td class="c">${s.obtainedMarks}</td>
//       </tr>`,
//     )
//     .join("");

//   const html = `<!DOCTYPE html>
// <html>
// <head>
// <meta charset="UTF-8">
// <title>Marksheet - ${result?.studentName || "Student"}</title>
// <style>
//   :root {
//     --navy:#14305c;
//     --navy-soft:#e8edf6;
//     --gold:#b08d2f;
//     --gold-soft:#f3ead0;
//     --cream:#fdf9ee;
//     --ink:#1f2430;
//     --muted:#5b6475;
//   }
//   @page { size: A4; margin: 0; }
//   * { margin:0; padding:0; box-sizing:border-box; }
//   body {
//     font-family: Arial, Helvetica, sans-serif;
//     background:#e5e5e5; color:var(--ink);
//     display:flex; justify-content:center;
//     -webkit-print-color-adjust:exact; print-color-adjust:exact;
//   }
//   .page { width:210mm; height:297mm; background:#fff; padding:8mm; }
//   .frame {
//     width:100%; height:100%;
//     border:3px solid var(--navy);
//     outline:1px solid var(--gold); outline-offset:-8px;
//     background:var(--cream);
//     padding:9mm 9mm 7mm;
//     position:relative; display:flex; flex-direction:column;
//     overflow:hidden;
//   }
//   .frame > *:not(.watermark) { position:relative; z-index:1; }

//   /* Watermark */
//   .watermark {
//     position:absolute; top:52%; left:50%;
//     transform:translate(-50%,-50%);
//     width:380px; height:380px; object-fit:contain;
//     opacity:0.07; filter:grayscale(1);
//     pointer-events:none; z-index:0;
//   }

//   .slot {
//     border:1.5px dashed #888; color:#888; font-size:9px;
//     display:flex; align-items:center; justify-content:center;
//     text-align:center; line-height:1.2; padding:2px;
//   }

//   /* Header */
//   .header { display:flex; align-items:center; gap:12px; padding-bottom:8px; border-bottom:2px solid var(--gold); }
//   .header .title { flex:1; text-align:center; }
//   .title h1 { font-size:24px; font-weight:900; color:var(--navy); line-height:1.15; letter-spacing:.3px; }
//   .title h2 { font-size:20px; font-weight:900; color:var(--navy); line-height:1.2; }
//   .title p  { font-size:10.5px; font-weight:700; color:var(--muted); margin-top:5px; line-height:1.35; letter-spacing:.3px; }

//   /* Statement + photo */
//   .stmt-row { display:flex; justify-content:space-between; align-items:flex-start; margin-top:12px; gap:14px; }
//   .stmt-left { flex:1; }
//   .stmt-title {
//     display:inline-block; font-size:17px; font-weight:800; color:#fff;
//     background:var(--navy); padding:4px 16px; letter-spacing:1.5px; margin-bottom:6px;
//   }
//   .info p { font-size:${infoFont}; line-height:1.6; color:var(--muted); }
//   .info b { font-weight:800; color:var(--ink); }
//   .info .two { display:flex; justify-content:space-between; padding-right:12px; }
//   .photo {
//     width:96px; height:116px; border:2px solid var(--navy); background:#fff; padding:2px;
//     display:flex; align-items:center; justify-content:center;
//     text-align:center; font-size:11px; font-weight:800; color:var(--muted);
//     overflow:hidden; flex-shrink:0;
//   }
//   .photo img { width:100%; height:100%; object-fit:cover; }

//   /* Table */
//   table.marks { width:100%; border-collapse:collapse; margin-top:12px; font-size:${tableFont}; border:1.5px solid var(--navy); }
//   .marks th, .marks td { border:1px solid #9aa6bd; padding:${rowPad}; }
//   .marks th { background:var(--navy); color:#fff; font-weight:700; text-align:center; letter-spacing:.3px; }
//   .marks td.c { text-align:center; }
//   .marks td.l { text-align:left; padding-left:8px; }
//   .marks tbody tr:nth-child(even) td { background:rgba(232,237,246,.55); }
//   .marks tr.total td { background:var(--gold-soft) !important; font-weight:800; color:var(--navy); border-top:1.5px solid var(--navy); }
//   .marks td.big { font-size:calc(${tableFont} + 1px); }

//   .result-row {
//     display:flex; justify-content:space-between; align-items:center;
//     margin-top:8px; padding:6px 10px;
//     border:1px solid var(--gold); background:var(--gold-soft);
//     font-weight:800; font-size:14px; color:var(--navy);
//   }
//   .result-row .pct { display:flex; gap:24px; }

//   /* ───────────── FOOTER ───────────── */
//   .spacer { flex:1; min-height:10px; }
//   .footer { border-top:2px solid var(--navy); padding-top:10px; }
//   .footer::before { content:""; display:block; border-top:1px solid var(--gold); margin-top:-12px; margin-bottom:11px; }

//   .footer-grid { display:grid; grid-template-columns:1fr 1.2fr 1fr; align-items:end; gap:12px; }

//   /* left: issue details + stamp */
//   .f-left { display:flex; align-items:flex-end; gap:10px; }
//   .issue { font-size:11px; color:var(--muted); line-height:1.6; }
//   .issue b { color:var(--ink); }

//   /* center: signature */
//   .f-center { text-align:center; }
//   .sig-space { height:54px; display:flex; align-items:flex-end; justify-content:center; }
//   .sig-line { border-top:1.5px solid var(--navy); margin:2px 14px 0; }
//   .sig-title { font-size:12.5px; font-weight:800; color:var(--navy); margin-top:3px; }
//   .sig-sub { font-size:9.5px; color:var(--muted); letter-spacing:.4px; }

//   /* right: QR */
//   .f-right { display:flex; flex-direction:column; align-items:flex-end; }
//   .qr-box { border:1.5px solid var(--navy); padding:3px; background:#fff; line-height:0; }
//   .qr-cap { font-size:9px; font-weight:700; color:var(--navy); margin-top:3px; letter-spacing:.4px; text-transform:uppercase; }

//   /* bottom: recognition logos */
//   .recog { display:flex; justify-content:center; align-items:center; gap:22px; margin-top:12px; padding-top:8px; border-top:1px dashed #b9c1d1; }
//   .recog-item { display:flex; align-items:center; justify-content:center; }
//   .note { text-align:center; font-size:8.5px; color:var(--muted); margin-top:6px; letter-spacing:.3px; }

//   @media print {
//     body { background:none; }
//     .page { margin:0; }
//   }
// </style>
// </head>
// <body>
// <div class="page">
//  <div class="frame">

//   ${LOGOS.watermark ? `<img class="watermark" src="${LOGOS.watermark}" alt="">` : ""}

//   <!-- HEADER -->
//   <div class="header">
//     ${slot("emblem", "EMBLEM", 80, 80, true)}
//     <div class="title">
//       <h1>BHARAT TECHNICAL COLLEGE OF</h1>
//       <h2>FIRE ENGG &amp; SAFETY MANAGEMENT</h2>
//       <p>AN AUTONOMOUS BODY UNDER GOV. ACT<br>ESTABLISHED UNDER ACT 21, 1980 UNDER GOVT UP</p>
//     </div>
//   </div>

//   <!-- STATEMENT + DETAILS + PHOTO -->
//   <div class="stmt-row">
//     <div class="stmt-left">
//       <div class="stmt-title">STATEMENT OF MARKS</div>
//       <div class="info">
//         <p>Name of the Candidate: <b>${result?.studentName || ""}</b></p>
//         <p>Father's Name: <b>${result?.fatherName || ""}</b></p>
//         <p>Date of Birth: <b>${result?.dateOfBirth || ""}</b></p>
//         <div class="two">
//           <p>Roll No: <b>${result?.rollNo || ""}</b></p>
//           <p>Enrollment No: <b>${result?.enrollmentNo || ""}</b></p>
//         </div>
//         <p>Course Name: <b>${(result?.courseName || "").toUpperCase()}</b></p>
//         <p>Passing Year: <b>${result?.session || ""}</b></p>
//         <p>Centre Name: <b>${(result?.examinationCenter || "").toUpperCase()}</b></p>
//       </div>
//     </div>
//     <div class="photo">
//       ${
//         result?.photoUrl
//           ? `<img src="${result.photoUrl}" alt="Candidate" onerror="this.outerHTML='CANDIDATE<br>PHOTO'">`
//           : "CANDIDATE<br>PHOTO"
//       }
//     </div>
//   </div>

//   <!-- MARKS TABLE -->
//   <table class="marks">
//     <thead>
//       <tr>
//         <th style="width:12%">Subject<br>Code</th>
//         <th>Subject Name</th>
//         <th style="width:11%">Max<br>Marks</th>
//         <th style="width:13%">Marks<br>Obtained</th>
//       </tr>
//     </thead>
//     <tbody>
//       ${rowsHtml}
//       <tr class="total">
//         <td colspan="2" style="text-align:right;padding-right:10px;">TOTAL MARKS (out of ${result?.totalMarks || 0})</td>
//         <td class="c big">${result?.totalMarks || 0}</td>
//         <td class="c big">${result?.obtainedMarks || 0}</td>
//       </tr>
//     </tbody>
//   </table>

//   <div class="result-row">
//     <span>DIVISION: ${(result?.grade || "").toUpperCase()}</span>
//     <span class="pct"><span>PERCENTAGE</span><span>${result?.percentage || ""}%</span></span>
//   </div>

//   <div class="spacer"></div>

//   <!-- FOOTER -->
//   <div class="footer">
//     <div class="footer-grid">

//       <!-- Left: place/date + stamp -->
//       <div class="f-left">
//         ${slot("stamp", "STAMP", 78, 78, true)}
//         <div class="issue">
//           <div>Place: <b>Sonbhadra, U.P.</b></div>
//           <div>Date: <b>${result?.certificateDate || ""}</b></div>
//         </div>
//       </div>

//       <!-- Center: signature -->
//       <div class="f-center">
//         <div class="sig-space">${slot("signature", "SIGNATURE", 120, 50)}</div>
//         <div class="sig-line"></div>
//         <div class="sig-title">Controller of Examinations</div>
//         <div class="sig-sub">CENTRAL BOARD OF EXAMINATION</div>
//       </div>

//       <!-- Right: QR -->
//       <div class="f-right">
//         <div class="qr-box">${slot("qr", "QR CODE", 84, 84)}</div>
//         <div class="qr-cap">Scan to verify</div>
//       </div>
//     </div>

//     <!-- Recognition logos -->
//     <div class="recog">
//       <div class="recog-item">${slot("govt", "GOVT", 40, 40, true)}</div>
//       <div class="recog-item">${slot("msme", "MSME", 70, 40)}</div>
//       <div class="recog-item">${slot("iso", "ISO", 75, 40)}</div>
//     </div>
//     <div class="note">This statement of marks is valid only with the official stamp and signature. Verify authenticity by scanning the QR code.</div>
//   </div>

//  </div>
// </div>

// <script>
//   window.onload = function () {
//     setTimeout(function () { window.print(); }, 800);
//   };
// </script>
// </body>
// </html>`;

//   printWindow.document.write(html);
//   printWindow.document.close();
//   setTimeout(() => setIsPrinting(false), 3000);
// };

// const handlePrint = () => {
//   setIsPrinting(true);

//   const printWindow = window.open(
//     "",
//     "_blank",
//     "width=920,height=740,scrollbars=yes",
//   );
//   if (!printWindow) {
//     alert("Please allow popups to print the marksheet");
//     setIsPrinting(false);
//     return;
//   }

//   const escapeHtml = (val) =>
//     String(val ?? "")
//       .replace(/&/g, "&amp;")
//       .replace(/</g, "&lt;")
//       .replace(/>/g, "&gt;")
//       .replace(/"/g, "&quot;")
//       .replace(/'/g, "&#39;");

//   // ───────────────────────── LOGO SLOTS ─────────────────────────
//   const LOGOS = {
//     emblem: logo,      // top-left emblem
//     watermark: logo,   // faded background watermark
//     signature: "",     // controller signature image (optional)
//     stamp: Result,     // round stamp
//     qr: VRQR,          // QR code
//     msme: msme,        // bottom: MSME
//     iso: ISO,          // bottom: ISO
//     govt: "",          // bottom: govt logo (optional)
//   };
//   const SHOW_PLACEHOLDERS = false; // true = show dashed boxes for empty slots

//   const slot = (key, label, w, h, round = false) =>
//     LOGOS[key]
//       ? `<img src="${escapeHtml(LOGOS[key])}" style="width:${w}px;height:${h}px;object-fit:contain;" alt="${escapeHtml(label)}">`
//       : SHOW_PLACEHOLDERS
//         ? `<div class="slot" style="width:${w}px;height:${h}px;${round ? "border-radius:50%;" : ""}">${escapeHtml(label)}</div>`
//         : "";

//   // ───────────────────── Size tiers (fit on 1 page) ─────────────────────
//   const subjects = Array.isArray(result?.subjects) ? result.subjects : [];
//   const n = subjects.length;
//   let rowPad = "6px 6px";
//   let tableFont = "13px";
//   let infoFont = "13.5px";
//   let stmtGap = "12px";

//   if (n > 10 && n <= 14) {
//     rowPad = "4px 5px";
//     tableFont = "12px";
//     infoFont = "13px";
//     stmtGap = "10px";
//   } else if (n > 14 && n <= 18) {
//     rowPad = "2.5px 4px";
//     tableFont = "11px";
//     infoFont = "12px";
//     stmtGap = "8px";
//   } else if (n > 18) {
//     rowPad = "1.5px 4px";
//     tableFont = "10px";
//     infoFont = "11px";
//     stmtGap = "6px";
//   }

//   const rowsHtml = subjects
//     .map(
//       (s) => `
//       <tr>
//         <td class="c">${escapeHtml(s?.code || "-")}</td>
//         <td class="l">${escapeHtml(s?.name || "")}</td>
//         <td class="c">${escapeHtml(s?.maxMarks ?? 0)}</td>
//         <td class="c">${escapeHtml(s?.obtainedMarks ?? 0)}</td>
//       </tr>`,
//     )
//     .join("");

//   const studentName = escapeHtml(result?.studentName || "");
//   const fatherName = escapeHtml(result?.fatherName || "");
//   const dateOfBirth = escapeHtml(result?.dateOfBirth || "");
//   const rollNo = escapeHtml(result?.rollNo || "");
//   const enrollmentNo = escapeHtml(result?.enrollmentNo || "");
//   const courseName = escapeHtml((result?.courseName || "").toUpperCase());
//   const session = escapeHtml(result?.session || "");
//   const examinationCenter = escapeHtml(
//     (result?.examinationCenter || "").toUpperCase(),
//   );
//   const totalMarks = escapeHtml(result?.totalMarks ?? 0);
//   const obtainedMarks = escapeHtml(result?.obtainedMarks ?? 0);
//   const grade = escapeHtml((result?.grade || "PASS").toUpperCase());
//   const percentage = escapeHtml(result?.percentage ?? "");
//   const certificateDate = escapeHtml(result?.certificateDate || "");
//   const fulfillmentStatus = escapeHtml(
//     (result?.fulfillmentStatus || "FULFILLED").toUpperCase(),
//   );

//   const html = `<!DOCTYPE html>
// <html lang="en">
// <head>
// <meta charset="UTF-8">
// <title>Marksheet - ${studentName || "Student"}</title>
// <style>
//   :root {
//     --navy:#14305c;
//     --navy-soft:#e8edf6;
//     --gold:#b08d2f;
//     --gold-soft:#f3ead0;
//     --cream:#fdf9ee;
//     --ink:#1f2430;
//     --muted:#5b6475;
//     --success:#166534;
//     --success-bg:#dcfce7;
//   }
//   @page { size: A4; margin: 0; }
//   *, *::before, *::after { margin:0; padding:0; box-sizing:border-box; }
//   body {
//     font-family: Arial, Helvetica, sans-serif;
//     background:#e5e5e5; color:var(--ink);
//     display:flex; justify-content:center;
//     -webkit-print-color-adjust:exact; print-color-adjust:exact;
//   }
//   .page { width:210mm; min-height:297mm; height:297mm; background:#fff; padding:8mm; }
//   .frame {
//     width:100%; height:100%;
//     border:3px solid var(--navy);
//     outline:1px solid var(--gold); outline-offset:-8px;
//     background:var(--cream);
//     padding:8.5mm 9mm 7mm;
//     position:relative; display:flex; flex-direction:column;
//     overflow:hidden;
//   }
//   .frame > *:not(.watermark) { position:relative; z-index:1; }

//   /* Watermark */
//   .watermark {
//     position:absolute; top:52%; left:50%;
//     transform:translate(-50%,-50%);
//     width:380px; height:380px; object-fit:contain;
//     opacity:0.07; filter:grayscale(1);
//     pointer-events:none; z-index:0;
//   }

//   .slot {
//     border:1.5px dashed #888; color:#888; font-size:9px;
//     display:flex; align-items:center; justify-content:center;
//     text-align:center; line-height:1.2; padding:2px;
//   }

//   /* Header */
//   .header { display:flex; align-items:center; gap:12px; padding-bottom:8px; border-bottom:2px solid var(--gold); }
//   .header .title { flex:1; text-align:center; }
//   .title h1 { font-size:23px; font-weight:900; color:var(--navy); line-height:1.15; letter-spacing:.3px; }
//   .title h2 { font-size:19px; font-weight:900; color:var(--navy); line-height:1.2; }
//   .title p  { font-size:10.5px; font-weight:700; color:var(--muted); margin-top:4px; line-height:1.35; letter-spacing:.3px; }

//   /* Statement + photo */
//   .stmt-row { display:flex; justify-content:space-between; align-items:flex-start; margin-top:${stmtGap}; gap:14px; }
//   .stmt-left { flex:1; }
//   .stmt-banner { display:flex; align-items:center; justify-content:space-between; gap:10px; margin-bottom:6px; }
//   .stmt-title {
//     display:inline-block; font-size:16px; font-weight:800; color:#fff;
//     background:var(--navy); padding:4px 16px; letter-spacing:1.4px;
//   }
//   .status-pill {
//     display:inline-block; font-size:11px; font-weight:800;
//     color:var(--success); background:var(--success-bg);
//     border:1px solid var(--success); padding:3px 10px;
//     letter-spacing:0.8px; border-radius:2px;
//   }
//   .info p { font-size:${infoFont}; line-height:1.55; color:var(--muted); }
//   .info b { font-weight:800; color:var(--ink); }
//   .info .two { display:flex; justify-content:space-between; padding-right:12px; gap:16px; }
//   .photo {
//     width:96px; height:116px; border:2px solid var(--navy); background:#fff; padding:2px;
//     display:flex; align-items:center; justify-content:center;
//     text-align:center; font-size:11px; font-weight:800; color:var(--muted);
//     overflow:hidden; flex-shrink:0;
//   }
//   .photo img { width:100%; height:100%; object-fit:cover; }

//   /* Table */
//   table.marks { width:100%; border-collapse:collapse; margin-top:${stmtGap}; font-size:${tableFont}; border:1.5px solid var(--navy); }
//   .marks th, .marks td { border:1px solid #9aa6bd; padding:${rowPad}; }
//   .marks th { background:var(--navy); color:#fff; font-weight:700; text-align:center; letter-spacing:.3px; }
//   .marks td.c { text-align:center; }
//   .marks td.l { text-align:left; padding-left:8px; }
//   .marks tbody tr:nth-child(even) td { background:rgba(232,237,246,.55); }
//   .marks tr.total td { background:var(--gold-soft) !important; font-weight:800; color:var(--navy); border-top:1.5px solid var(--navy); }
//   .marks td.big { font-size:calc(${tableFont} + 1px); }

//   .result-row {
//     display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:10px;
//     margin-top:8px; padding:6px 10px;
//     border:1px solid var(--gold); background:var(--gold-soft);
//     font-weight:800; font-size:13.5px; color:var(--navy);
//   }
//   .result-row .meta-group { display:flex; align-items:center; gap:18px; }
//   .result-row .fulfilled-tag {
//     color:var(--success); background:var(--success-bg);
//     border:1px solid var(--success); padding:2px 8px; font-size:11.5px; letter-spacing:0.6px;
//   }

//   /* ───────────── FOOTER ───────────── */
//   .spacer { flex:1; min-height:8px; }
//   .footer { border-top:2px solid var(--navy); padding-top:10px; }
//   .footer::before { content:""; display:block; border-top:1px solid var(--gold); margin-top:-12px; margin-bottom:10px; }

//   .footer-grid { display:grid; grid-template-columns:1fr 1.2fr 1fr; align-items:end; gap:12px; }

//   /* left: issue details + stamp */
//   .f-left { display:flex; align-items:flex-end; gap:10px; }
//   .issue { font-size:11px; color:var(--muted); line-height:1.6; }
//   .issue b { color:var(--ink); }

//   /* center: signature */
//   .f-center { text-align:center; }
//   .sig-space { height:50px; display:flex; align-items:flex-end; justify-content:center; }
//   .sig-line { border-top:1.5px solid var(--navy); margin:2px 14px 0; }
//   .sig-title { font-size:12.5px; font-weight:800; color:var(--navy); margin-top:3px; }
//   .sig-sub { font-size:9.5px; color:var(--muted); letter-spacing:.4px; }

//   /* right: QR */
//   .f-right { display:flex; flex-direction:column; align-items:flex-end; }
//   .qr-box { border:1.5px solid var(--navy); padding:3px; background:#fff; line-height:0; }
//   .qr-cap { font-size:9px; font-weight:700; color:var(--navy); margin-top:3px; letter-spacing:.4px; text-transform:uppercase; }

//   /* bottom: recognition logos */
//   .recog { display:flex; justify-content:center; align-items:center; gap:22px; margin-top:10px; padding-top:8px; border-top:1px dashed #b9c1d1; }
//   .recog-item { display:flex; align-items:center; justify-content:center; }
//   .note { text-align:center; font-size:8.5px; color:var(--muted); margin-top:6px; letter-spacing:.3px; }

//   @media print {
//     body { background:none; }
//     .page { margin:0; }
//   }
// </style>
// </head>
// <body>
// <div class="page">
//  <div class="frame">

//   ${LOGOS.watermark ? `<img class="watermark" src="${escapeHtml(LOGOS.watermark)}" alt="">` : ""}

//   <!-- HEADER -->
//   <div class="header">
//     ${slot("emblem", "EMBLEM", 80, 80, true)}
//     <div class="title">
//       <h1>BHARAT TECHNICAL COLLEGE OF</h1>
//       <h2>FIRE ENGG &amp; SAFETY MANAGEMENT</h2>
//       <p>AN AUTONOMOUS BODY UNDER GOV. ACT<br>ESTABLISHED UNDER ACT 21, 1980 UNDER GOVT UP</p>
//     </div>
//   </div>

//   <!-- STATEMENT + DETAILS + PHOTO -->
//   <div class="stmt-row">
//     <div class="stmt-left">
//       <div class="stmt-banner">
//         <div class="stmt-title">STATEMENT OF MARKS</div>
       
//       </div>
//       <div class="info">
//         <p>Name of the Candidate: <b>${studentName}</b></p>
//         <p>Father's Name: <b>${fatherName}</b></p>
//         <p>Date of Birth: <b>${dateOfBirth}</b></p>
//         <div class="two">
//           <p>Roll No: <b>${rollNo}</b></p>
//           <p>Enrollment No: <b>${enrollmentNo}</b></p>
//         </div>
//         <p>Course Name: <b>${courseName}</b></p>
//         <p>Passing Year: <b>${session}</b></p>
//         <p>Centre Name: <b>${examinationCenter}</b></p>
//       </div>
//     </div>
//     <div class="photo">
//       ${
//         result?.photoUrl
//           ? `<img src="${escapeHtml(result.photoUrl)}" alt="Candidate" onerror="this.outerHTML='CANDIDATE<br>PHOTO'">`
//           : "CANDIDATE<br>PHOTO"
//       }
//     </div>
//   </div>

//   <!-- MARKS TABLE -->
//   <table class="marks">
//     <thead>
//       <tr>
//         <th style="width:12%">Subject<br>Code</th>
//         <th>Subject Name</th>
//         <th style="width:11%">Max<br>Marks</th>
//         <th style="width:13%">Marks<br>Obtained</th>
//       </tr>
//     </thead>
//     <tbody>
//       ${rowsHtml}
//       <tr class="total">
//         <td colspan="2" style="text-align:right;padding-right:10px;">TOTAL MARKS (out of ${totalMarks})</td>
//         <td class="c big">${totalMarks}</td>
//         <td class="c big">${obtainedMarks}</td>
//       </tr>
//     </tbody>
//   </table>

//   <div class="result-row">
//     <span>DIVISION: ${grade}</span>
   
//     <span class="meta-group"><span>PERCENTAGE</span><span>${percentage ? `${percentage}%` : ""}</span></span>
//   </div>

//   <div class="spacer"></div>

//   <!-- FOOTER -->
//   <div class="footer">
//     <div class="footer-grid">

//       <!-- Left: place/date + stamp -->
//       <div class="f-left">
//         ${slot("stamp", "STAMP", 78, 78, true)}
//         <div class="issue">
//           <div>Place: <b>Sonbhadra, U.P.</b></div>
//           <div>Date: <b>${certificateDate}</b></div>
//         </div>
//       </div>

//       <!-- Center: signature -->
//       <div class="f-center">
//         <div class="sig-space">${slot("signature", "SIGNATURE", 120, 50)}</div>
//         <div class="sig-line"></div>
//         <div class="sig-title">Controller of Examinations</div>
//         <div class="sig-sub">CENTRAL BOARD OF EXAMINATION</div>
//       </div>

//       <!-- Right: QR -->
//       <div class="f-right">
//         <div class="qr-box">${slot("qr", "QR CODE", 84, 84)}</div>
//         <div class="qr-cap">Scan to verify</div>
//       </div>
//     </div>

//     <!-- Recognition logos -->
//     <div class="recog">
//       <div class="recog-item">${slot("govt", "GOVT", 40, 40, true)}</div>
//       <div class="recog-item">${slot("msme", "MSME", 70, 40)}</div>
//       <div class="recog-item">${slot("iso", "ISO", 75, 40)}</div>
//     </div>
//     <div class="note">This statement of marks is valid only with the official stamp and signature. Verify authenticity by scanning the QR code.</div>
//   </div>

//  </div>
// </div>

// <script>
//   window.addEventListener("load", function () {
//     const imgs = Array.from(document.images || []);
//     Promise.all(
//       imgs.map((img) =>
//         img.complete
//           ? Promise.resolve()
//           : new Promise((res) => {
//               img.onload = res;
//               img.onerror = res;
//             }),
//       ),
//     ).then(function () {
//       setTimeout(function () { window.print(); }, 350);
//     });
//   });
// </script>
// </body>
// </html>`;

//   printWindow.document.open();
//   printWindow.document.write(html);
//   printWindow.document.close();
//   setTimeout(() => setIsPrinting(false), 3000);
// };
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
    emblem: logo,      // top-left college emblem
    watermark: logo,   // subtle background watermark
    signature: "",     // controller signature image (optional)
    stamp: Result,     // official round seal / stamp
    qr: VRQR,          // verification QR code
    msme: msme,        // bottom: MSME logo
    iso: ISO,          // bottom: ISO badge
    govt: "",          // bottom: govt logo (optional)
  };
  const SHOW_PLACEHOLDERS = false;

  const slot = (key, label, w, h, round = false, extraStyle = "") =>
    LOGOS[key]
      ? `<img src="${escapeHtml(LOGOS[key])}" style="width:${w}px;height:${h}px;object-fit:contain;${extraStyle}" alt="${escapeHtml(label)}">`
      : SHOW_PLACEHOLDERS
        ? `<div class="slot" style="width:${w}px;height:${h}px;${round ? "border-radius:50%;" : ""}${extraStyle}">${escapeHtml(label)}</div>`
        : "";

  // ───────────────────── Size tiers (fit cleanly on 1 A4 page) ─────────────────────
  const subjects = Array.isArray(result?.subjects) ? result.subjects : [];
  const n = subjects.length;
  let rowPad = "6px 8px";
  let tableFont = "12.5px";
  let infoFont = "12.5px";
  let infoGap = "4px";
  let sectionGap = "12px";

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
  } else if (n > 17) {
    rowPad = "2px 5px";
    tableFont = "9.5px";
    infoFont = "10.5px";
    infoGap = "2px";
    sectionGap = "5px";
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
  const rollNo = escapeHtml(result?.rollNo || "N/A");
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
  const certificateDate = escapeHtml(result?.certificateDate || "");

  // Subtle woven guilloché-style SVG border pattern matching classic academic certificates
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

  /* Ornamental outer mat inspired by reference frame */
  .outer-mat {
    width: 100%;
    height: 100%;
    padding: 4.5mm;
    background-image: url("data:image/svg+xml,${borderPatternSvg}");
    background-repeat: repeat;
    border: 2px solid var(--gold);
    box-shadow: inset 0 0 0 1px rgba(92, 22, 22, 0.25);
  }

  /* Inner certificate sheet */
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

  /* Delicate innermost hairline border */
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

  /* Subtle corner flourishes */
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

  /* Watermark */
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

  .slot {
    border: 1px dashed #8a7e63;
    color: #776c54;
    font-size: 9px;
    font-weight: 600;
    display: flex;
    align-items: center;
    justify-content: center;
    text-align: center;
    line-height: 1.2;
    padding: 2px;
    background: rgba(255, 255, 255, 0.55);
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
    font-size: 9.5px;
    font-weight: 700;
    color: var(--muted);
    margin-top: 4px;
    line-height: 1.35;
    letter-spacing: 0.55px;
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
  .marks td:first-child {
    border-left: none;
  }
  .marks th:last-child,
  .marks td:last-child {
    border-right: none;
  }

  .marks td.c {
    text-align: center;
  }
  .marks td.l {
    text-align: left;
    padding-left: 10px;
  }
  .marks td.code-cell {
    font-weight: 600;
    color: var(--muted);
    letter-spacing: 0.3px;
  }
  .marks td.name-cell {
    font-weight: 600;
    color: var(--ink);
  }
  .marks td.num-cell {
    font-weight: 600;
    color: var(--ink);
  }
  .marks td.score-cell {
    font-weight: 700;
    color: var(--navy);
  }
  .marks tbody tr:nth-child(even) td {
    background: var(--paper-tint);
  }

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

  /* ───── DIVISION & PERCENTAGE SUMMARY BAR ───── */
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
  .result-row .cell-div span {
    color: var(--navy);
  }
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
  .footer {
    padding-top: 4px;
  }
  .footer-grid {
    display: grid;
    grid-template-columns: 1.25fr 0.8fr 1fr;
    align-items: end;
    gap: 10px;
  }

  .f-left {
    text-align: left;
    padding-left: 4px;
  }
  .sig-space {
    height: 36px;
    display: flex;
    align-items: flex-end;
    justify-content: flex-start;
    padding-left: 8px;
  }
  .sig-line {
    width: 175px;
    border-top: 1.25px solid var(--navy);
    margin-bottom: 4px;
  }
  .sig-title {
    font-size: 11.5px;
    font-weight: 800;
    color: var(--navy);
    letter-spacing: 0.2px;
  }
  .issue-date {
    font-size: 10.5px;
    font-weight: 600;
    color: var(--muted);
    margin-top: 3px;
  }

  .f-center {
    display: flex;
    align-items: center;
    justify-content: center;
  }

  .f-right {
    display: flex;
    flex-direction: column;
    align-items: flex-end;
    padding-right: 4px;
  }
  .qr-frame {
    position: relative;
    padding: 6px;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    background: rgba(255, 255, 255, 0.72);
  }
  .qr-frame::before,
  .qr-frame::after {
    content: "";
    position: absolute;
    width: 13px;
    height: 13px;
    border-color: var(--navy);
    border-style: solid;
    pointer-events: none;
  }
  .qr-frame::before { top: 0; left: 0; border-width: 2px 0 0 2px; }
  .qr-frame::after { top: 0; right: 0; border-width: 2px 2px 0 0; }
  .qr-corners-bottom {
    position: absolute;
    inset: 0;
    pointer-events: none;
  }
  .qr-corners-bottom::before,
  .qr-corners-bottom::after {
    content: "";
    position: absolute;
    bottom: 0;
    width: 13px;
    height: 13px;
    border-color: var(--navy);
    border-style: solid;
  }
  .qr-corners-bottom::before { left: 0; border-width: 0 0 2px 2px; }
  .qr-corners-bottom::after { right: 0; border-width: 0 2px 2px 0; }
  .qr-cap {
    font-size: 8px;
    font-weight: 800;
    color: var(--navy);
    margin-top: 3px;
    letter-spacing: 0.7px;
    text-transform: uppercase;
    padding-right: 6px;
  }

  /* Bottom Recognition Badges */
  .recog {
    display: flex;
    justify-content: center;
    align-items: center;
    gap: 24px;
    margin-top: 8px;
    padding-top: 6px;
    border-top: 1px solid rgba(180, 134, 44, 0.4);
  }
  .recog-item {
    display: flex;
    align-items: center;
    justify-content: center;
  }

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
      <div class="emblem-wrap">${slot("emblem", "EMBLEM", 78, 78, true)}</div>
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
    <div class="footer">
      <div class="footer-grid">
        <div class="f-left">
          <div class="sig-space">${slot("signature", "SIGNATURE", 110, 32)}</div>
          <div class="sig-line"></div>
          <div class="sig-title">Controller of Examinations</div>
          <div class="issue-date">Date: ${certificateDate}</div>
        </div>

        <div class="f-center">
          ${slot("stamp", "SEAL", 78, 78, true)}
        </div>

        <div class="f-right">
          <div class="qr-frame">
            <div class="qr-corners-bottom"></div>
            ${slot("qr", "QR CODE", 72, 72)}
          </div>
          
        </div>
      </div>

      <div class="recog">
        ${LOGOS.govt ? `<div class="recog-item">${slot("govt", "GOVT", 36, 36, true)}</div>` : ""}
        <div class="recog-item">${slot("msme", "MSME", 68, 34)}</div>
        <div class="recog-item">${slot("iso", "ISO", 68, 34)}</div>
      </div>
    </div>

  </div>
 </div>
</div>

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


{/* <FollowUp label="Want the division text to append 'PASSED' automatically?" query="Append 'PASSED' to the division value when grade is provided, or keep it strictly from result.grade."/> */}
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
