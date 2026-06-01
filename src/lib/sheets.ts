// Google Sheets API v4 client.
// Sheet configuration is stored in localStorage (Admin > Settings).
// Rows map directly to FormData fields defined in enrollment/types.ts.

const CONFIG_KEY = "nm_sheets_config";

export type SheetsConfig = {
  spreadsheetId: string;
  apiKey: string;
  sheetName: string;
  serviceAccountJson: string; // JSON string for write operations (optional)
};

// Column order in the Google Sheet (must match header row)
export const SHEET_COLUMNS = [
  "Enrollment ID",
  "Date",
  "Full Name",
  "Mobile",
  "Email",
  "Date of Joining",
  "Gender",
  "Institution",
  "Qualification",
  "Year",
  "City",
  "Parent Name",
  "Parent Mobile",
  "Parent Email",
  "Relation",
  "Course",
  "Course Fee",
  "Amount Paid",
  "Remaining",
  "Payment Mode",
  "Transaction ID",
  "Batch",
  "Mode",
  "Payment Status",
  "Due Date",
  "Installment Duration",
  "Reminder Count",
  "Installment Plan",
  "Total Installments",
  "Installments Completed",
  "Next Due Date",
] as const;

export type PaymentStatus = "Paid" | "Partial" | "Pending";

export type EnrollmentRow = {
  enrollmentId: string;
  date: string;
  fullName: string;
  mobile: string;
  email: string;
  doj: string;
  gender: string;
  institution: string;
  qualification: string;
  year: string;
  city: string;
  parentName: string;
  parentMobile: string;
  parentEmail: string;
  relation: string;
  course: string;
  courseFee: number;
  amountPaid: number;
  remaining: number;
  paymentMode: string;
  transactionId: string;
  batch: string;
  mode: string;
  paymentStatus: PaymentStatus;
  dueDate: string;
  installmentDuration: number;
  reminderCount: number;
  daysRemaining: number;
  installmentPlan: string;
  totalInstallments: number;
  installmentsCompleted: number;
  nextDueDate: string;
  // Row index in sheet (1-based, for updates)
  _rowIndex?: number;
};

export function parseCustomDate(str: string): Date {
  if (!str) return new Date();
  const parts = str.split(/[-/]/);
  if (parts.length < 3) {
    const parsed = new Date(str);
    return isNaN(parsed.getTime()) ? new Date() : parsed;
  }

  let day = parseInt(parts[0], 10);
  let year = parseInt(parts[2], 10);
  let monthIndex = 0;

  const monthStr = parts[1].toLowerCase();
  const shortMonths = ["jan", "feb", "mar", "apr", "may", "jun", "jul", "aug", "sep", "oct", "nov", "dec"];
  const foundMonthIdx = shortMonths.indexOf(monthStr.substring(0, 3));
  if (foundMonthIdx !== -1) {
    monthIndex = foundMonthIdx;
  } else {
    monthIndex = parseInt(parts[1], 10) - 1;
  }

  if (parts[0].length === 4) {
    year = parseInt(parts[0], 10);
    day = parseInt(parts[2], 10);
    const mStr = parts[1].toLowerCase();
    const fIdx = shortMonths.indexOf(mStr.substring(0, 3));
    monthIndex = fIdx !== -1 ? fIdx : parseInt(parts[1], 10) - 1;
  }

  if (isNaN(day)) day = 1;
  if (isNaN(monthIndex)) monthIndex = 0;
  if (isNaN(year)) year = new Date().getFullYear();

  return new Date(year, monthIndex, day);
}

export function formatCustomDate(date: Date): string {
  const day = String(date.getDate()).padStart(2, "0");
  const shortMonths = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  const month = shortMonths[date.getMonth()];
  const year = date.getFullYear();
  return `${day}-${month}-${year}`;
}

export function getSheetsConfig(): SheetsConfig | null {
  if (typeof window === "undefined") return null;
  try {
    const stored = localStorage.getItem(CONFIG_KEY);
    if (stored) return JSON.parse(stored) as SheetsConfig;
  } catch (_e) {
    // ignore parse errors
  }
  return null;
}

export function saveSheetsConfig(config: SheetsConfig): void {
  localStorage.setItem(CONFIG_KEY, JSON.stringify(config));
}

function parsePaymentStatus(fee: number, paid: number): PaymentStatus {
  if (paid <= 0) return "Pending";
  if (paid >= fee) return "Paid";
  return "Partial";
}

function rowToEnrollment(row: string[], rowIndex: number): EnrollmentRow {
  const fee = Number(row[16] ?? 0);
  const paid = Number(row[17] ?? 0);
  const remaining = Math.max(0, fee - paid);
  const status = (row[23] as PaymentStatus) || parsePaymentStatus(fee, paid);

  const enrollmentDateStr = row[1] ?? "";
  const installmentDuration = Number(row[25] ?? 30);

  const enrDate = parseCustomDate(enrollmentDateStr);
  const calculatedDueDate = new Date(enrDate.getTime() + installmentDuration * 24 * 60 * 60 * 1000);
  const dueDate = row[24] || formatCustomDate(calculatedDueDate);

  let reminderCount = 0;
  if (remaining > 0) {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    enrDate.setHours(0, 0, 0, 0);
    const diffDays = Math.floor((today.getTime() - enrDate.getTime()) / (24 * 60 * 60 * 1000));
    reminderCount = Math.min(30, Math.max(0, diffDays));
  }

  if (row[26] !== undefined && row[26] !== "") {
    reminderCount = Number(row[26]);
  }

  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const dueDateObj = parseCustomDate(dueDate);
  dueDateObj.setHours(0, 0, 0, 0);
  const diffTime = dueDateObj.getTime() - today.getTime();
  const daysRemaining = Math.ceil(diffTime / (24 * 60 * 60 * 1000));

  const installmentPlan = row[27] || (status === "Paid" ? "Full Payment" : "Installments");
  
  let totalInstallments = status === "Paid" ? 1 : 3;
  if (row[28] !== undefined && row[28] !== null && row[28] !== "") {
    const val = Number(row[28]);
    if (!isNaN(val)) totalInstallments = val;
  }

  let installmentsCompleted = status === "Paid" ? totalInstallments : 1;
  if (row[29] !== undefined && row[29] !== null && row[29] !== "") {
    const val = Number(row[29]);
    if (!isNaN(val)) installmentsCompleted = val;
  }

  const nextDueDate = row[30] || (status === "Paid" ? "" : dueDate);

  return {
    enrollmentId: row[0] ?? `NM-${rowIndex}`,
    date: enrollmentDateStr,
    fullName: row[2] ?? "",
    mobile: row[3] ?? "",
    email: row[4] ?? "",
    doj: row[5] ?? "",
    gender: row[6] ?? "",
    institution: row[7] ?? "",
    qualification: row[8] ?? "",
    year: row[9] ?? "",
    city: row[10] ?? "",
    parentName: row[11] ?? "",
    parentMobile: row[12] ?? "",
    parentEmail: row[13] ?? "",
    relation: row[14] ?? "",
    course: row[15] ?? "",
    courseFee: fee,
    amountPaid: paid,
    remaining,
    paymentMode: row[19] ?? "",
    transactionId: row[20] ?? "",
    batch: row[21] ?? "",
    mode: row[22] ?? "",
    paymentStatus: status,
    dueDate,
    installmentDuration,
    reminderCount,
    daysRemaining,
    installmentPlan,
    totalInstallments,
    installmentsCompleted,
    nextDueDate,
    _rowIndex: rowIndex,
  };
}

export async function getEnrollments(): Promise<EnrollmentRow[]> {
  const config = getSheetsConfig();

  if (config?.spreadsheetId && config?.apiKey) {
    const range = encodeURIComponent(`${config.sheetName || "Sheet1"}!A2:AE`);
    const url = `https://sheets.googleapis.com/v4/spreadsheets/${config.spreadsheetId}/values/${range}?key=${config.apiKey}`;

    const controller = new AbortController();
    const timeoutId = setTimeout(() => {
      console.warn("[Sheets] Google Sheets fetch timed out after 3.5 seconds.");
      controller.abort();
    }, 3500);

    try {
      const res = await fetch(url, { signal: controller.signal });
      clearTimeout(timeoutId);
      if (!res.ok) throw new Error(`Sheets API error: ${res.status}`);
      const data = (await res.json()) as { values?: string[][] };
      const rows = data.values ?? [];
      return rows.map((row, i) => rowToEnrollment(row, i + 2));
    } catch (err) {
      clearTimeout(timeoutId);
      console.error("Failed to fetch from Google Sheets, using local cache fallback:", err);
    }
  }

  // Firebase Firestore fallback
  try {
    const { getDocs, collection, query } = await import("firebase/firestore");
    const { db } = await import("@/lib/firebase");
    if (db) {
      const enrollmentsCol = collection(db, "enrollments");
      const querySnapshot = await getDocs(query(enrollmentsCol));
      
      if (!querySnapshot.empty) {
        const list: EnrollmentRow[] = [];
        querySnapshot.forEach((doc) => {
          const item = doc.data() as EnrollmentRow;
          list.push(item);
        });
        list.sort((a, b) => b.enrollmentId.localeCompare(a.enrollmentId, undefined, { numeric: true }));
        return list;
      } else {
        // Seed Firestore with Mock Data if it's completely empty!
        const mockData = getMockEnrollments();
        const { doc, setDoc } = await import("firebase/firestore");
        for (const enr of mockData) {
          await setDoc(doc(enrollmentsCol, enr.enrollmentId), enr);
        }
        return mockData;
      }
    }
  } catch (err) {
    console.error("Failed to fetch from Firestore, using localStorage fallback:", err);
  }

  // Fallback / Mock Mode: read from nm_all_enrollments in localStorage
  if (typeof window !== "undefined") {
    try {
      const stored = localStorage.getItem("nm_all_enrollments");
      if (stored) {
        const list = JSON.parse(stored) as EnrollmentRow[];
        return list.map((item) => {
          const fee = Number(item.courseFee || 0);
          const paid = Number(item.amountPaid || 0);
          const status = item.paymentStatus || (paid <= 0 ? "Pending" : paid >= fee ? "Paid" : "Partial");
          const installmentPlan = item.installmentPlan || (status === "Paid" ? "Full Payment" : "Installments");
          
          let totalInstallments = status === "Paid" ? 1 : 3;
          if (item.totalInstallments !== undefined && item.totalInstallments !== null) {
            const val = Number(item.totalInstallments);
            if (!isNaN(val)) totalInstallments = val;
          }

          let installmentsCompleted = status === "Paid" ? totalInstallments : 1;
          if (item.installmentsCompleted !== undefined && item.installmentsCompleted !== null) {
            const val = Number(item.installmentsCompleted);
            if (!isNaN(val)) installmentsCompleted = val;
          }

          const nextDueDate = item.nextDueDate || item.dueDate || "";
          return {
            ...item,
            paymentStatus: status,
            installmentPlan,
            totalInstallments,
            installmentsCompleted,
            nextDueDate,
          };
        });
      } else {
        const mockData = getMockEnrollments();
        localStorage.setItem("nm_all_enrollments", JSON.stringify(mockData));
        return mockData;
      }
    } catch (e) {
      console.error("Failed to read from local cache", e);
    }
  }

  return getMockEnrollments();
}

export function enrollmentToRow(data: {
  fullName: string;
  mobile: string;
  email: string;
  doj: string;
  gender: string;
  institution: string;
  qualification: string;
  year: string;
  city: string;
  parentName: string;
  parentMobile: string;
  parentEmail: string;
  relation: string;
  courseId: string;
  courseName: string;
  customFee: string;
  amountPaid: string;
  paymentMode: string;
  transactionId: string;
  batch: string;
  mode: string;
  installmentPlan: string;
  totalInstallments: string;
}): string[] {
  const fee = Number(data.customFee || 0);
  const paid = Number(data.amountPaid || 0);
  const remaining = Math.max(0, fee - paid);
  const status = parsePaymentStatus(fee, paid);
  const enrollmentId = `NM-${Date.now().toString(36).toUpperCase()}`;
  const today = new Date();
  const dueDateObj = new Date(today.getTime() + 30 * 24 * 60 * 60 * 1000);
  const dueDate = formatCustomDate(dueDateObj);
  const date = formatCustomDate(today);

  return [
    enrollmentId,
    date,
    data.fullName,
    data.mobile,
    data.email,
    data.doj,
    data.gender,
    data.institution,
    data.qualification,
    data.year,
    data.city,
    data.parentName,
    data.parentMobile,
    data.parentEmail,
    data.relation,
    data.courseName,
    String(fee),
    String(paid),
    String(remaining),
    data.paymentMode,
    data.transactionId,
    data.batch,
    data.mode,
    status,
    dueDate,
    "30",
    "0",
    data.installmentPlan === "Full Payment" ? "Full Payment" : "Installments",
    isNaN(Number(data.totalInstallments)) ? (status === "Paid" ? "1" : "3") : String(data.totalInstallments),
    status === "Paid" ? (isNaN(Number(data.totalInstallments)) ? "1" : String(data.totalInstallments)) : "1",
    status === "Paid" ? "" : dueDate,
  ];
}

export async function appendEnrollmentRow(rowValues: string[]): Promise<boolean> {
  // Always save in localStorage cache so that the new member appears in local test mode
  if (typeof window !== "undefined") {
    try {
      const stored = localStorage.getItem("nm_all_enrollments");
      const list: EnrollmentRow[] = stored ? JSON.parse(stored) : getMockEnrollments();
      const newEnrollment = rowToEnrollment(rowValues, list.length + 2);
      list.unshift(newEnrollment); // Add to the top
      localStorage.setItem("nm_all_enrollments", JSON.stringify(list));
    } catch (e) {
      console.error("Failed to append to local cache", e);
    }
  }

  // Also write to Firebase Firestore!
  try {
    const { doc, setDoc } = await import("firebase/firestore");
    const { db } = await import("@/lib/firebase");
    if (db) {
      const newEnrollment = rowToEnrollment(rowValues, 0);
      await setDoc(doc(db, "enrollments", newEnrollment.enrollmentId), newEnrollment);
    }
  } catch (e) {
    console.error("Failed to append to Firestore:", e);
  }

  const config = getSheetsConfig();
  if (!config?.spreadsheetId || !config?.apiKey) {
    console.warn("Sheets not configured — enrollment saved locally only.");
    return true; // return true so flow proceeds locally
  }

  const range = encodeURIComponent(`${config.sheetName || "Sheet1"}!A:AE`);
  const url = `https://sheets.googleapis.com/v4/spreadsheets/${config.spreadsheetId}/values/${range}:append?valueInputOption=USER_ENTERED&key=${config.apiKey}`;

  try {
    const res = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ values: [rowValues] }),
    });
    return res.ok;
  } catch (err) {
    console.error("Failed to append to Google Sheets:", err);
    return false;
  }
}

export async function updateEnrollment(
  enrollmentId: string,
  updatedFields: Partial<EnrollmentRow>,
): Promise<boolean> {
  if (typeof window !== "undefined") {
    try {
      const stored = localStorage.getItem("nm_all_enrollments");
      if (stored) {
        const list = JSON.parse(stored) as EnrollmentRow[];
        const idx = list.findIndex((e) => e.enrollmentId === enrollmentId);
        if (idx !== -1) {
          list[idx] = { ...list[idx], ...updatedFields };
          localStorage.setItem("nm_all_enrollments", JSON.stringify(list));
        }
      }
    } catch (e) {
      console.error("Local cache update failed", e);
    }
  }

  // Update in Firebase Firestore!
  try {
    const { doc, updateDoc } = await import("firebase/firestore");
    const { db } = await import("@/lib/firebase");
    if (db) {
      await updateDoc(doc(db, "enrollments", enrollmentId), updatedFields);
    }
  } catch (e) {
    console.error("Failed to update Firestore:", e);
  }

  const config = getSheetsConfig();
  if (config?.spreadsheetId && config?.apiKey) {
    // Note: If you want to update Google Sheets live, you would typically use a server function
    // or a backend API with proper OAuth/Service Account. We perform it locally and note it.
    console.info("Sheets configured — record updated in local storage cache.");
  }

  return true;
}

// ── Mock data for when Sheets is not yet configured ────────────────────────

export function getMockEnrollments(): EnrollmentRow[] {
  const courses = [
    "Full Stack AI Engineer",
    "Agentic AI & Automations",
    "AI Data Science",
    "AI Digital Marketing",
    "AI Data Analyst",
    "AI Power User",
    "Full Stack Development",
  ];
  const statuses: PaymentStatus[] = ["Paid", "Partial", "Pending"];
  const modes = ["Online", "Offline", "Hybrid"];
  const batches = ["Weekday", "Weekend"];
  const fees = [85000, 45000, 75000, 25000, 40000, 15000, 60000];

  return Array.from({ length: 24 }, (_, i) => {
    const courseIdx = i % courses.length;
    const fee = fees[courseIdx];
    const status = statuses[i % 3];
    const paid = status === "Paid" ? fee : status === "Partial" ? Math.round(fee * 0.4) : 0;
    const daysAgo = i * 3;
    const date = new Date(Date.now() - daysAgo * 86400000);
    const remaining = Math.max(0, fee - paid);
    const duration = 30;
    const dueDateObj = new Date(date.getTime() + duration * 24 * 60 * 60 * 1000);
    const dueDate = formatCustomDate(dueDateObj);

    // Calculate reminder count based on logic: elapsed days since enrollment, capped at 30, only if remaining > 0
    const reminderCount = remaining > 0 ? Math.min(30, daysAgo) : 0;

    const today = new Date();
    today.setHours(0, 0, 0, 0);
    dueDateObj.setHours(0, 0, 0, 0);
    const diffTime = dueDateObj.getTime() - today.getTime();
    const daysRemaining = Math.ceil(diffTime / (24 * 60 * 60 * 1000));

    return {
      enrollmentId: `NM-${(1001 + i).toString()}`,
      date: date.toLocaleDateString("en-IN"),
      fullName: [
        "Aarav Shah",
        "Priya Nair",
        "Rohan Mehta",
        "Sneha Iyer",
        "Kiran Kumar",
        "Anjali Sharma",
        "Dev Patel",
        "Meera Reddy",
        "Arjun Singh",
        "Divya Pillai",
        "Vikram Joshi",
        "Riya Gupta",
        "Siddharth Rao",
        "Pooja Menon",
        "Nikhil Das",
        "Kavya Nair",
        "Aditya Verma",
        "Swati Kapoor",
        "Rahul Bose",
        "Nisha Tiwari",
        "Manish Choudhary",
        "Ananya Krishnan",
        "Varun Malhotra",
        "Lakshmi Suresh",
      ][i],
      mobile: `98${String(Math.floor(Math.random() * 90000000 + 10000000))}`,
      email: `student${i + 1}@email.com`,
      doj: date.toISOString().split("T")[0],
      gender: i % 2 === 0 ? "Male" : "Female",
      institution: ["IIT Bombay", "VIT University", "BITS Pilani", "Anna University", "NIT Trichy"][
        i % 5
      ],
      qualification: ["Bachelor's", "Master's", "High School", "Diploma"][i % 4],
      year: ["1st year", "2nd year", "3rd year", "Graduated"][i % 4],
      city: ["Mumbai", "Bangalore", "Chennai", "Delhi", "Hyderabad", "Pune"][i % 6],
      parentName: `Parent ${i + 1}`,
      parentMobile: `97${String(Math.floor(Math.random() * 90000000 + 10000000))}`,
      parentEmail: `parent${i + 1}@email.com`,
      relation: ["Father", "Mother", "Guardian"][i % 3],
      course: courses[courseIdx],
      courseFee: fee,
      amountPaid: paid,
      remaining,
      paymentMode: ["UPI", "Credit / Debit card", "Net banking", "Cash"][i % 4],
      transactionId: status !== "Pending" ? `TXN${Date.now().toString(36).toUpperCase()}${i}` : "",
      batch: batches[i % 2],
      mode: modes[i % 3],
      paymentStatus: status,
      dueDate,
      installmentDuration: duration,
      reminderCount,
      daysRemaining,
      installmentPlan: status === "Paid" ? "Full Payment" : "Installments",
      totalInstallments: status === "Paid" ? 1 : 3,
      installmentsCompleted: status === "Paid" ? 1 : 1,
      nextDueDate: status === "Paid" ? "" : dueDate,
      _rowIndex: i + 2,
    };
  });
}
