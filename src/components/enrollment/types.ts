export type FormData = {
  // Student
  fullName: string;
  mobile: string;
  email: string;
  doj: string;
  gender: string;
  institution: string;
  qualification: string;
  year: string;
  city: string;
  // Parent
  parentName: string;
  parentMobile: string;
  parentEmail: string;
  relation: string;
  // Course
  courseId: string;
  customFee: string;
  batch: "Weekday" | "Weekend" | "";
  mode: "Online" | "Offline" | "Hybrid" | "";
  // Payment
  amountPaid: string;
  paymentMode: string;
  transactionId: string;
  installmentPlan: string;
  totalInstallments: string;
};

export const initialForm: FormData = {
  fullName: "",
  mobile: "",
  email: "",
  doj: "",
  gender: "",
  institution: "",
  qualification: "",
  year: "",
  city: "",
  parentName: "",
  parentMobile: "",
  parentEmail: "",
  relation: "",
  courseId: "",
  customFee: "",
  batch: "",
  mode: "",
  amountPaid: "",
  paymentMode: "",
  transactionId: "",
  installmentPlan: "Full Payment",
  totalInstallments: "1",
};
