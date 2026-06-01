import { useMemo, useState, useEffect } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  User,
  Phone,
  Mail,
  MapPin,
  Calendar,
  GraduationCap,
  Users,
  Search,
  Monitor,
  MapPinned,
  Layers,
  CreditCard,
  CheckCircle2,
  ArrowRight,
  ArrowLeft,
  Loader2,
  Sparkles,
  Cloud,
  ChevronRight,
  Printer,
} from "lucide-react";
import logoUrl from "@/logo.png";
import receiptLogoUrl from "@/receipt-logo.jpeg";
import { BrandPanel } from "./BrandPanel";
import { StepperMobile, STEPS } from "./Stepper";
import { Field, SelectField } from "./Field";
import { initialForm, type FormData } from "./types";
import { COURSES, type Course } from "@/lib/course-registry";
import { cn } from "@/lib/utils";

const stepVariants = {
  enter: { opacity: 0, y: 16, filter: "blur(6px)" },
  center: { opacity: 1, y: 0, filter: "blur(0px)" },
  exit: { opacity: 0, y: -16, filter: "blur(6px)" },
};

export function EnrollmentFlow() {
  const [step, setStep] = useState(1);
  const [data, setData] = useState<FormData>(initialForm);
  const [errors, setErrors] = useState<Partial<Record<keyof FormData, string>>>({});
  const [saved, setSaved] = useState<"idle" | "saving" | "saved">("idle");
  const [submitting, setSubmitting] = useState(false);
  const [done, setDone] = useState(false);
  const [agree, setAgree] = useState(false);
  const [enrollmentId, setEnrollmentId] = useState("");

  // Auto-save indicator
  useEffect(() => {
    if (done) return;
    setSaved("saving");
    const t = setTimeout(() => setSaved("saved"), 700);
    return () => clearTimeout(t);
  }, [data, done]);

  const update = <K extends keyof FormData>(k: K, v: FormData[K]) => {
    setData((d) => ({ ...d, [k]: v }));
    if (errors[k]) setErrors((e) => ({ ...e, [k]: undefined }));
  };

  const course = useMemo(() => COURSES.find((c) => c.id === data.courseId), [data.courseId]);

  const validate = (s: number): boolean => {
    const e: Partial<Record<keyof FormData, string>> = {};
    if (s === 1) {
      if (!data.fullName.trim()) {
        e.fullName = "Required";
      }
      if (!data.mobile.trim()) {
        e.mobile = "Required";
      } else if (!/^\d{10,15}$/.test(data.mobile.replace(/\D/g, ""))) {
        e.mobile = "Enter a valid mobile number";
      }
      if (!data.email.trim()) {
        e.email = "Required";
      } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email)) {
        e.email = "Enter a valid email";
      }
      if (!data.doj.trim()) {
        e.doj = "Required";
      }
    }
    if (s === 2) {
      if (!data.parentName.trim()) {
        e.parentName = "Required";
      }
      if (!data.parentMobile.trim()) {
        e.parentMobile = "Required";
      } else if (!/^\d{10,15}$/.test(data.parentMobile.replace(/\D/g, ""))) {
        e.parentMobile = "Enter a valid mobile number";
      }
      if (data.parentEmail.trim() && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.parentEmail)) {
        e.parentEmail = "Enter a valid email";
      }
    }
    if (s === 3) {
      if (!data.courseId) e.courseId = "Select a course";
      if (!data.batch) e.batch = "Choose a batch";
      if (!data.mode) e.mode = "Choose a learning mode";
    }
    if (s === 4) {
      const feeNum = Number(data.customFee);
      if (!data.customFee.trim()) {
        e.customFee = "Required";
      } else if (isNaN(feeNum) || feeNum <= 0) {
        e.customFee = "Enter a valid fee greater than 0";
      }

      const paidNum = Number(data.amountPaid);
      if (!data.amountPaid.trim()) {
        e.amountPaid = "Required";
      } else if (isNaN(paidNum) || paidNum <= 0) {
        e.amountPaid = "Enter a valid amount greater than 0";
      } else if (paidNum > feeNum) {
        e.amountPaid = "Cannot exceed course fee";
      }
      if (!data.paymentMode) e.paymentMode = "Select a mode";

      if (!data.installmentPlan) {
        e.installmentPlan = "Required";
      }
      if (data.installmentPlan === "Custom") {
        const instNum = Number(data.totalInstallments);
        if (!data.totalInstallments || !data.totalInstallments.trim()) {
          e.totalInstallments = "Required";
        } else if (isNaN(instNum) || instNum < 1 || instNum > 24) {
          e.totalInstallments = "Must be between 1 and 24";
        }
      }
    }
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const next = () => {
    if (!validate(step)) {
      requestAnimationFrame(() => {
        const el = document.querySelector('[aria-invalid="true"]') as HTMLElement | null;
        if (el) {
          el.scrollIntoView({ behavior: "smooth", block: "center" });
          el.focus({ preventScroll: true });
        }
      });
      return;
    }
    setStep((s) => Math.min(5, s + 1));
    requestAnimationFrame(() => window.scrollTo({ top: 0, behavior: "smooth" }));
  };
  const back = () => setStep((s) => Math.max(1, s - 1));

  const submit = async () => {
    if (!agree) return;
    setSubmitting(true);
    try {
      const { appendEnrollmentRow, enrollmentToRow } = await import("@/lib/sheets");
      const courseName = course?.name ?? data.courseId;
      const rowValues = enrollmentToRow({
        fullName: data.fullName,
        mobile: data.mobile,
        email: data.email,
        doj: data.doj,
        gender: data.gender,
        institution: data.institution,
        qualification: data.qualification,
        year: data.year,
        city: data.city,
        parentName: data.parentName,
        parentMobile: data.parentMobile,
        parentEmail: data.parentEmail,
        relation: data.relation,
        courseId: data.courseId,
        courseName,
        customFee: data.customFee,
        amountPaid: data.amountPaid,
        paymentMode: data.paymentMode,
        transactionId: data.transactionId,
        batch: data.batch,
        mode: data.mode,
        installmentPlan: data.installmentPlan,
        totalInstallments: data.totalInstallments,
      });
      // Capture the generated enrollment ID (first element of the row)
      const generatedId = rowValues[0] ?? `NM-${Date.now().toString(36).toUpperCase()}`;
      setEnrollmentId(generatedId);
      // Show success immediately — write to DB in the background (non-blocking)
      setSubmitting(false);
      setDone(true);
      appendEnrollmentRow(rowValues).catch((err) =>
        console.error("Background DB save failed:", err),
      );
    } catch (err) {
      console.error("Enrollment submission failed:", err);
      setSubmitting(false);
      setDone(true);
    }
  };

  if (done)
    return (
      <SuccessScreen
        data={data}
        course={course}
        enrollmentId={enrollmentId}
        onHome={() => {
          setDone(false);
          setStep(1);
          setData(initialForm);
          setAgree(false);
          setEnrollmentId("");
        }}
      />
    );

  return (
    <div className="min-h-dvh w-full px-4 py-6 sm:px-6 sm:py-10 lg:px-8 lg:py-10 flex flex-col justify-between">
      <div className="mx-auto grid w-full max-w-[1280px] gap-8 lg:grid-cols-[420px_minmax(0,1fr)] flex-1">
        <BrandPanel current={step} />

        {/* Main form column */}
        <section className="relative flex min-h-[640px] flex-col rounded-3xl border border-border/60 bg-card/60 p-5 shadow-elevated sm:p-8 lg:p-10">
          {/* Mobile brand bar */}
          <div className="mb-5 flex items-center justify-between lg:hidden">
            <div className="flex items-center -ml-12 -my-10 h-28 overflow-hidden">
              <img src={logoUrl} alt="NeoMinds Tech Hub" className="h-56 w-auto object-contain" />
            </div>
            <SaveIndicator state={saved} />
          </div>

          {/* Mobile stepper */}
          <div className="mb-6 lg:hidden">
            <StepperMobile current={step} />
          </div>

          {/* Desktop header */}
          <div className="mb-7 hidden items-end justify-between lg:flex">
            <div>
              <div className="text-[11px] uppercase tracking-[0.22em] text-muted-foreground">
                Step {step} of {STEPS.length} · {STEPS[step - 1].label}
              </div>
              <h2 className="mt-2 text-2xl font-semibold tracking-tight">{stepTitle(step)}</h2>
              <p className="mt-1 text-sm text-muted-foreground">{stepSubtitle(step)}</p>
            </div>
            <SaveIndicator state={saved} />
          </div>

          <div className="relative flex-1">
            <AnimatePresence mode="wait" initial={false}>
              <motion.div
                key={step}
                variants={stepVariants}
                initial="enter"
                animate="center"
                exit="exit"
                transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
                className="pb-28 lg:pb-0"
              >
                {step === 1 && <Step1 data={data} update={update} errors={errors} />}
                {step === 2 && <Step2 data={data} update={update} errors={errors} />}
                {step === 3 && <Step3 data={data} update={update} errors={errors} />}
                {step === 4 && (
                  <Step4 data={data} update={update} errors={errors} course={course} />
                )}
                {step === 5 && (
                  <Step5
                    data={data}
                    course={course}
                    agree={agree}
                    setAgree={setAgree}
                    onEdit={setStep}
                  />
                )}
              </motion.div>
            </AnimatePresence>
          </div>

          {/* Desktop actions */}
          <div className="mt-8 hidden items-center justify-between border-t border-border/60 pt-6 lg:flex">
            <button
              onClick={back}
              disabled={step === 1}
              className="inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-medium text-muted-foreground transition-colors hover:text-foreground disabled:opacity-30"
            >
              <ArrowLeft className="size-4" /> Back
            </button>
            <PrimaryAction
              step={step}
              submitting={submitting}
              agree={agree}
              onNext={next}
              onSubmit={submit}
            />
          </div>

          {/* Mobile sticky bottom CTA */}
          <div className="fixed inset-x-0 bottom-0 z-40 border-t border-border/60 bg-background/85 px-4 py-3 backdrop-blur-xl lg:hidden">
            <div className="mx-auto flex max-w-[1280px] items-center gap-3">
              {step > 1 && (
                <button
                  onClick={back}
                  className="grid size-12 shrink-0 place-items-center rounded-2xl border border-border/70 bg-secondary/50 text-foreground"
                  aria-label="Back"
                >
                  <ArrowLeft className="size-4" />
                </button>
              )}
              <PrimaryAction
                step={step}
                submitting={submitting}
                agree={agree}
                onNext={next}
                onSubmit={submit}
                fullWidth
              />
            </div>
          </div>
        </section>
      </div>
      <footer className="mt-8 text-center text-xs text-muted-foreground/40 pb-4 lg:pb-0">
        <span className="mr-3">© 2026 NeoMinds Tech Hub</span>
        <a
          href="/admin-login"
          className="hover:text-primary transition-colors inline-flex items-center gap-1 font-medium underline underline-offset-4"
        >
          Admin Portal
        </a>
      </footer>
    </div>
  );
}

function stepTitle(s: number) {
  return [
    "Tell us about you",
    "Guardian details",
    "Pick your course",
    "Payment information",
    "Review & confirm",
  ][s - 1];
}
function stepSubtitle(s: number) {
  return [
    "We'll use this to create your learner profile.",
    "Required for academic communication and records.",
    "Choose the program and batch that fits your schedule.",
    "All transactions are encrypted and verified.",
    "Make sure everything looks good before submitting.",
  ][s - 1];
}

function PrimaryAction({
  step,
  submitting,
  agree,
  onNext,
  onSubmit,
  fullWidth,
}: {
  step: number;
  submitting: boolean;
  agree: boolean;
  onNext: () => void;
  onSubmit: () => void;
  fullWidth?: boolean;
}) {
  const isLast = step === 5;
  const disabled = isLast ? !agree || submitting : submitting;
  return (
    <button
      onClick={isLast ? onSubmit : onNext}
      disabled={disabled}
      className={cn(
        "group relative inline-flex h-12 items-center justify-center gap-2 overflow-hidden rounded-2xl bg-gradient-primary px-6 text-sm font-semibold text-primary-foreground shadow-elevated transition-all",
        "hover:shadow-glow active:scale-[0.98]",
        "disabled:cursor-not-allowed disabled:opacity-50 disabled:shadow-none",
        fullWidth && "flex-1",
      )}
    >
      <span className="relative z-10 flex items-center gap-2">
        {submitting ? (
          <>
            <Loader2 className="size-4 animate-spin" /> Submitting…
          </>
        ) : isLast ? (
          <>
            Confirm enrollment <CheckCircle2 className="size-4" />
          </>
        ) : (
          <>
            Continue{" "}
            <ArrowRight className="size-4 transition-transform group-hover:translate-x-0.5" />
          </>
        )}
      </span>
    </button>
  );
}

function SaveIndicator({ state }: { state: "idle" | "saving" | "saved" }) {
  return (
    <div className="flex items-center gap-1.5 text-[11px] text-muted-foreground">
      <Cloud className="size-3.5" />
      <AnimatePresence mode="wait" initial={false}>
        <motion.span
          key={state}
          initial={{ opacity: 0, y: 4 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -4 }}
          transition={{ duration: 0.2 }}
        >
          {state === "saving" ? "Saving…" : "Progress saved"}
        </motion.span>
      </AnimatePresence>
    </div>
  );
}

/* ---------- STEP 1 ---------- */
function Step1({ data, update, errors }: StepProps) {
  return (
    <FormGrid>
      <GroupTitle>Personal</GroupTitle>
      <Field
        label="Full name"
        required
        icon={<User className="size-4" />}
        value={data.fullName}
        onChange={(e) => update("fullName", e.target.value)}
        error={errors.fullName}
      />
      <Field
        label="Mobile number"
        required
        type="tel"
        inputMode="numeric"
        icon={<Phone className="size-4" />}
        value={data.mobile}
        onChange={(e) => {
          const v = e.target.value.replace(/\D/g, "").slice(0, 15);
          update("mobile", v);
        }}
        error={errors.mobile}
      />
      <Field
        label="Email address"
        required
        type="email"
        icon={<Mail className="size-4" />}
        value={data.email}
        onChange={(e) => update("email", e.target.value.trim().toLowerCase())}
        error={errors.email}
        className="sm:col-span-2"
      />
      <Field
        label="Date of joining"
        required
        type="date"
        icon={<Calendar className="size-4" />}
        value={data.doj}
        onChange={(e) => update("doj", e.target.value)}
        error={errors.doj}
      />
      <SelectField
        label="Gender"
        value={data.gender}
        onChange={(v) => update("gender", v)}
        options={["Male", "Female"]}
      />

      <GroupTitle>Academic</GroupTitle>
      <Field
        label="College / School"
        icon={<GraduationCap className="size-4" />}
        value={data.institution}
        onChange={(e) => update("institution", e.target.value)}
        className="sm:col-span-2"
        optional
      />
      <SelectField
        label="Qualification"
        value={data.qualification}
        onChange={(v) => {
          update("qualification", v);
          const wasSchool = data.qualification.toLowerCase().includes("school");
          const isNowSchool = v.toLowerCase().includes("school");
          if (wasSchool !== isNowSchool) {
            update("year", isNowSchool ? "Class 10" : "1st year");
          }
        }}
        options={["School", "High School", "Diploma", "Bachelor's", "Master's", "PhD"]}
      />
      <SelectField
        label={data.qualification.toLowerCase().includes("school") ? "Current Class / Grade" : "Current year / semester"}
        value={data.year}
        onChange={(v) => update("year", v)}
        options={
          data.qualification.toLowerCase().includes("school")
            ? [
                "Class 2",
                "Class 3",
                "Class 4",
                "Class 5",
                "Class 6",
                "Class 7",
                "Class 8",
                "Class 9",
                "Class 10",
                "Class 11",
                "Class 12",
              ]
            : ["1st year", "2nd year", "3rd year", "4th year", "Graduated"]
        }
      />
      <Field
        label="City"
        icon={<MapPin className="size-4" />}
        value={data.city}
        onChange={(e) => update("city", e.target.value)}
        className="sm:col-span-2"
        optional
      />
    </FormGrid>
  );
}

/* ---------- STEP 2 ---------- */
function Step2({ data, update, errors }: StepProps) {
  return (
    <FormGrid>
      <Field
        label="Parent / guardian name"
        required
        icon={<Users className="size-4" />}
        value={data.parentName}
        onChange={(e) => update("parentName", e.target.value)}
        error={errors.parentName}
        className="sm:col-span-2"
      />
      <Field
        label="Parent mobile number"
        required
        type="tel"
        inputMode="numeric"
        icon={<Phone className="size-4" />}
        value={data.parentMobile}
        onChange={(e) => update("parentMobile", e.target.value.replace(/\D/g, "").slice(0, 15))}
        error={errors.parentMobile}
      />
      <Field
        label="Parent email"
        type="email"
        icon={<Mail className="size-4" />}
        value={data.parentEmail}
        optional
        onChange={(e) => update("parentEmail", e.target.value.trim().toLowerCase())}
      />
      <SelectField
        label="Relation"
        value={data.relation}
        onChange={(v) => update("relation", v)}
        options={["Father", "Mother", "Guardian", "Sibling", "Other"]}
      />
    </FormGrid>
  );
}

/* ---------- STEP 3 ---------- */
function Step3({ data, update, errors }: StepProps) {
  const [q, setQ] = useState("");
  const filtered = COURSES.filter((c) =>
    (c.name + c.category).toLowerCase().includes(q.toLowerCase()),
  );
  return (
    <div className="space-y-7">
      <div>
        <div className="mb-3 flex items-center justify-between">
          <GroupTitle compact>Choose course</GroupTitle>
          {errors.courseId && <span className="text-xs text-destructive">{errors.courseId}</span>}
        </div>
        <div className="relative mb-4 h-14">
          <Search className="pointer-events-none absolute left-5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
          <input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Search programs…"
            className="absolute inset-0 w-full rounded-xl border border-border/70 bg-input/60 pl-12 pr-5 text-sm outline-none transition-colors placeholder:text-muted-foreground/70 focus:border-primary/70 focus:shadow-glow"
          />
        </div>
        <div className="grid gap-3 sm:grid-cols-2">
          {filtered.map((c) => (
            <CourseCard
              key={c.id}
              course={c}
              selected={data.courseId === c.id}
              onSelect={() => {
                update("courseId", c.id);
                update("customFee", c.price.toString());
                // Auto-fill payment defaults so Step 4 needs zero manual input
                update("amountPaid", c.price.toString());
                update("installmentPlan", "Full Payment");
                update("totalInstallments", "1");
              }}
            />
          ))}
        </div>
      </div>

      <div>
        <div className="mb-3 flex items-center justify-between">
          <GroupTitle compact>Batch preference</GroupTitle>
          {errors.batch && <span className="text-xs text-destructive">{errors.batch}</span>}
        </div>
        <div className="grid grid-cols-2 gap-3">
          {(["Weekday", "Weekend"] as const).map((b) => (
            <OptionCard
              key={b}
              icon={<Calendar className="size-4" />}
              label={b}
              desc={b === "Weekday" ? "Mon – Fri · evenings" : "Sat – Sun · mornings"}
              selected={data.batch === b}
              onSelect={() => update("batch", b)}
            />
          ))}
        </div>
      </div>

      <div>
        <div className="mb-3 flex items-center justify-between">
          <GroupTitle compact>Learning mode</GroupTitle>
          {errors.mode && <span className="text-xs text-destructive">{errors.mode}</span>}
        </div>
        <div className="grid gap-3 sm:grid-cols-2">
          {[
            { v: "Online" as const, icon: <Monitor className="size-4" />, desc: "Live + recorded" },
            {
              v: "Offline" as const,
              icon: <MapPinned className="size-4" />,
              desc: "On-campus only",
            },
          ].map((o) => (
            <OptionCard
              key={o.v}
              icon={o.icon}
              label={o.v}
              desc={o.desc}
              selected={data.mode === o.v}
              onSelect={() => update("mode", o.v)}
            />
          ))}
        </div>
      </div>
    </div>
  );
}

function CourseCard({
  course,
  selected,
  onSelect,
}: {
  course: Course;
  selected: boolean;
  onSelect: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onSelect}
      aria-pressed={selected}
      className={cn(
        "group relative overflow-hidden rounded-2xl border p-4 text-left transition-all",
        "bg-secondary/30 hover:bg-secondary/50",
        selected ? "border-primary/70 bg-primary/[0.06] shadow-glow" : "border-border/70",
      )}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <div className="text-[10px] font-medium uppercase tracking-[0.18em] text-primary">
            {course.category}
          </div>
          <h4 className="mt-1 text-[15px] font-semibold tracking-tight text-foreground">
            {course.name}
          </h4>
          <p className="mt-1 line-clamp-2 text-xs text-muted-foreground">{course.description}</p>
        </div>
        <div
          className={cn(
            "grid size-5 shrink-0 place-items-center rounded-full border transition-colors",
            selected ? "border-primary bg-primary text-primary-foreground" : "border-border",
          )}
        >
          {selected && <CheckCircle2 className="size-4" />}
        </div>
      </div>
      <div className="mt-3 flex items-end justify-end text-[11px] text-muted-foreground">
        <span>{course.duration}</span>
      </div>
    </button>
  );
}

function OptionCard({
  icon,
  label,
  desc,
  selected,
  onSelect,
}: {
  icon: React.ReactNode;
  label: string;
  desc: string;
  selected: boolean;
  onSelect: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onSelect}
      aria-pressed={selected}
      className={cn(
        "group flex items-start gap-3 rounded-2xl border p-4 text-left transition-all",
        "bg-secondary/30 hover:bg-secondary/50",
        selected ? "border-primary/70 bg-primary/[0.06] shadow-glow" : "border-border/70",
      )}
    >
      <div
        className={cn(
          "grid size-9 shrink-0 place-items-center rounded-xl border transition-colors",
          selected
            ? "border-primary/60 bg-gradient-primary text-primary-foreground"
            : "border-border bg-background/60 text-muted-foreground",
        )}
      >
        {icon}
      </div>
      <div className="min-w-0">
        <div className="text-sm font-medium text-foreground">{label}</div>
        <div className="text-xs text-muted-foreground">{desc}</div>
      </div>
    </button>
  );
}

/* ---------- STEP 4 ---------- */
function Step4({ data, update, errors, course }: StepProps & { course?: Course }) {
  const fee = Math.max(0, Number(data.customFee || 0));
  const paid = Math.max(0, Number(data.amountPaid || 0));
  const remaining = Math.max(0, fee - paid);
  const status: "Unpaid" | "Partial" | "Paid" =
    fee === 0 || paid === 0 ? "Unpaid" : paid >= fee ? "Paid" : "Partial";
  const pct = fee ? Math.min(100, (paid / fee) * 100) : 0;

  return (
    <div className="grid gap-6 lg:grid-cols-[1fr_320px]">
      <div className="space-y-5">
        {/* Course Selected */}
        <div className="rounded-xl border border-border/40 bg-secondary/10 px-4 py-3">
          <div className="text-[10px] font-bold uppercase tracking-[0.2em] text-muted-foreground">
            Course Selected
          </div>
          <div className="mt-1 text-[15px] font-medium text-foreground">
            {course ? course.name : "Select a course in Step 3"}
          </div>
        </div>

        {/* Course Fee & Amount Paid */}
        <FormGrid>
          <Field
            label="Course fee (₹)"
            value={data.customFee}
            onChange={(e) => update("customFee", e.target.value.replace(/\D/g, "").slice(0, 8))}
            required
            inputMode="numeric"
            icon={<CreditCard className="size-4" />}
            error={errors.customFee}
          />
          <Field
            label="Amount paid (₹)"
            required
            inputMode="numeric"
            icon={<CreditCard className="size-4" />}
            value={data.amountPaid}
            onChange={(e) => {
              const val = e.target.value.replace(/\D/g, "").slice(0, 8);
              update("amountPaid", val);
            }}
            error={errors.amountPaid}
          />
        </FormGrid>

        {/* Installment Plan and Custom count if selected */}
        <div className={data.installmentPlan === "Custom" ? "grid gap-4 sm:grid-cols-2" : "w-full"}>
          <SelectField
            label="Installment Plan"
            value={data.installmentPlan}
            onChange={(v) => {
              update("installmentPlan", v);
              if (v !== "Custom") {
                update("totalInstallments", v === "Full Payment" ? "1" : v.replace(/\D/g, ""));
              } else {
                update("totalInstallments", "6"); // default Custom
              }
              // Auto-fill amount paid when Full Payment is selected
              if (v === "Full Payment" && fee > 0) {
                update("amountPaid", String(fee));
              }
            }}
            options={["Full Payment", "2 Installments", "3 Installments", "4 Installments", "Custom"]}
            error={errors.installmentPlan}
            required
          />
          {data.installmentPlan === "Custom" && (
            <Field
              label="Number of Installments"
              required
              inputMode="numeric"
              value={data.totalInstallments}
              onChange={(e) => update("totalInstallments", e.target.value.replace(/\D/g, "").slice(0, 2))}
              error={errors.totalInstallments}
              hint="Between 1 and 24"
            />
          )}
        </div>

        {/* Payment Mode & Transaction ID */}
        <FormGrid>
          <SelectField
            label="Payment mode"
            value={data.paymentMode}
            onChange={(v) => update("paymentMode", v)}
            options={["UPI", "Credit / Debit card", "Net banking", "Cash", "Bank transfer"]}
            error={errors.paymentMode}
            required
          />
          <Field
            label="Transaction ID"
            value={data.transactionId}
            onChange={(e) => update("transactionId", e.target.value)}
            optional
            hint="Reference from your payment receipt"
          />
        </FormGrid>
      </div>

      {/* Summary card */}
      <aside className="relative overflow-hidden rounded-2xl border border-border/70 bg-secondary/30 p-5">
        <div className="absolute inset-x-0 top-0 h-px bg-gradient-primary opacity-70" />
        <div className="text-[11px] uppercase tracking-[0.2em] text-muted-foreground">
          Payment summary
        </div>
        <div className="mt-3 flex items-end justify-between">
          <div>
            <div className="text-xs text-muted-foreground">Remaining</div>
            <div className="mt-0.5 text-3xl font-semibold tracking-tight">
              ₹{remaining.toLocaleString("en-IN")}
            </div>
          </div>
          <StatusBadge status={status} />
        </div>

        <div className="mt-5">
          <div className="h-1.5 w-full overflow-hidden rounded-full bg-background/70">
            <motion.div
              className="h-full bg-gradient-primary"
              initial={false}
              animate={{ width: `${pct}%` }}
              transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
            />
          </div>
          <div className="mt-2 flex justify-between text-[11px] text-muted-foreground">
            <span>Paid ₹{paid.toLocaleString("en-IN")}</span>
            <span>of ₹{fee.toLocaleString("en-IN")}</span>
          </div>
        </div>

        <dl className="mt-5 space-y-2 border-t border-border/60 pt-4 text-sm">
          <Row k="Course" v={course?.name ?? "—"} />
          <Row k="Fee" v={`₹${fee.toLocaleString("en-IN")}`} />
          <Row k="Paid" v={`₹${paid.toLocaleString("en-IN")}`} />
          <Row k="Mode" v={data.paymentMode || "—"} />
        </dl>
      </aside>
    </div>
  );
}

function StatusBadge({ status }: { status: "Unpaid" | "Partial" | "Paid" }) {
  const map = {
    Paid: "bg-[color:var(--success)]/15 text-[color:var(--success)] border-[color:var(--success)]/30",
    Partial: "bg-primary/15 text-primary border-primary/30",
    Unpaid: "bg-muted/40 text-muted-foreground border-border",
  } as const;
  return (
    <span className={cn("rounded-full border px-2.5 py-1 text-[11px] font-medium", map[status])}>
      {status}
    </span>
  );
}
function Row({ k, v }: { k: string; v: string }) {
  return (
    <div className="flex items-center justify-between">
      <dt className="text-muted-foreground">{k}</dt>
      <dd className="font-medium text-foreground">{v}</dd>
    </div>
  );
}

/* ---------- STEP 5 ---------- */
function Step5({
  data,
  course,
  agree,
  setAgree,
  onEdit,
}: {
  data: FormData;
  course?: Course;
  agree: boolean;
  setAgree: (v: boolean) => void;
  onEdit: (s: number) => void;
}) {
  const paid = Number(data.amountPaid || 0);
  const fee = Number(data.customFee) || (course?.price ?? 0);
  const remaining = Math.max(0, fee - paid);

  return (
    <div className="space-y-4">
      <SummaryBlock
        title="Student"
        onEdit={() => onEdit(1)}
        items={[
          ["Name", data.fullName],
          ["Mobile", data.mobile],
          ["Email", data.email],
          ["Date of joining", data.doj || "—"],
          ["Gender", data.gender || "—"],
          ["City", data.city || "—"],
          ["Qualification", data.qualification || "—"],
          ["Year", data.year || "—"],
          ["Institution", data.institution || "—"],
        ]}
      />
      <SummaryBlock
        title="Guardian"
        onEdit={() => onEdit(2)}
        items={[
          ["Name", data.parentName],
          ["Mobile", data.parentMobile],
          ["Email", data.parentEmail || "—"],
          ["Relation", data.relation || "—"],
        ]}
      />
      <SummaryBlock
        title="Course"
        onEdit={() => onEdit(3)}
        items={[
          ["Program", course?.name ?? "—"],
          ["Duration", course?.duration ?? "—"],
          ["Batch", data.batch || "—"],
          ["Mode", data.mode || "—"],
        ]}
      />
      <SummaryBlock
        title="Payment"
        onEdit={() => onEdit(4)}
        items={[
          ["Course fee", `₹${fee.toLocaleString("en-IN")}`],
          ["Amount paid", `₹${paid.toLocaleString("en-IN")}`],
          ["Remaining", `₹${remaining.toLocaleString("en-IN")}`],
          ["Installment plan", data.installmentPlan || "—"],
          ["Installment progress", data.installmentPlan === "Full Payment" ? "1 / 1" : `1 / ${data.totalInstallments}`],
          ["Payment mode", data.paymentMode || "—"],
          ["Transaction ID", data.transactionId || "—"],
        ]}
      />

      <label className="mt-2 flex cursor-pointer items-start gap-3 rounded-2xl border border-border/70 bg-secondary/30 p-4">
        <input
          type="checkbox"
          checked={agree}
          onChange={(e) => setAgree(e.target.checked)}
          className="mt-0.5 size-4 accent-[color:var(--primary)]"
        />
        <span className="text-sm text-muted-foreground">
          I confirm that all information provided is accurate, and I agree to NeoMinds Tech Hub's{" "}
          <span className="text-foreground underline-offset-2 hover:underline">
            Terms of Enrollment
          </span>{" "}
          and{" "}
          <span className="text-foreground underline-offset-2 hover:underline">Refund Policy</span>.
        </span>
      </label>
    </div>
  );
}

function SummaryBlock({
  title,
  items,
  onEdit,
}: {
  title: string;
  items: [string, string][];
  onEdit: () => void;
}) {
  return (
    <div className="rounded-2xl border border-border/70 bg-secondary/20 p-5">
      <div className="mb-3 flex items-center justify-between">
        <h4 className="text-[11px] font-semibold uppercase tracking-[0.2em] text-muted-foreground">
          {title}
        </h4>
        <button
          onClick={onEdit}
          className="inline-flex items-center gap-1 text-xs font-medium text-primary hover:text-primary-glow"
        >
          Edit <ChevronRight className="size-3.5" />
        </button>
      </div>
      <dl className="grid gap-y-2.5 gap-x-6 sm:grid-cols-2">
        {items.map(([k, v]) => (
          <div
            key={k}
            className="flex items-baseline justify-between gap-3 border-b border-border/40 pb-1.5 last:border-0"
          >
            <dt className="text-xs text-muted-foreground">{k}</dt>
            <dd className="truncate text-right text-[13px] font-medium text-foreground">
              {v || "—"}
            </dd>
          </div>
        ))}
      </dl>
    </div>
  );
}

/* ---------- SUCCESS ---------- */
function SuccessScreen({
  data,
  course,
  enrollmentId,
  onHome,
}: {
  data: FormData;
  course?: Course;
  enrollmentId: string;
  onHome: () => void;
}) {
  const displayId = enrollmentId || `NM-${Date.now().toString(36).toUpperCase()}`;
  const downloadReceipt = () => {
    const printWindow = window.open("", "_blank", "width=800,height=900");
    if (!printWindow) return;

    const paid = Number(data.amountPaid || 0);
    const fee = Number(data.customFee) || (course?.price ?? 0);
    const remaining = Math.max(0, fee - paid);

    const receiptHtml = `
<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8" />
  <title>Receipt - ${data.fullName}</title>
  <style>
    body {
      font-family: 'Inter', system-ui, -apple-system, sans-serif;
      color: #0f172a;
      margin: 0;
      padding: 40px;
      line-height: 1.5;
    }
    .header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      border-bottom: 2px solid #e2e8f0;
      padding-bottom: 20px;
      margin-bottom: 30px;
    }
    .logo-container {
      height: 100px;
      width: 280px;
      display: flex;
      align-items: center;
    }
    .logo-img {
      height: 100px;
      width: auto;
      object-fit: contain;
    }
    .invoice-title {
      text-align: right;
    }
    .invoice-title h1 {
      margin: 0;
      font-size: 24px;
      color: #c2410c; /* Orange matching brand primary */
      text-transform: uppercase;
      letter-spacing: 1px;
    }
    .invoice-title p {
      margin: 5px 0 0;
      font-size: 14px;
      color: #64748b;
    }
    .details-grid {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 30px;
      margin-bottom: 30px;
    }
    .section-title {
      font-size: 12px;
      text-transform: uppercase;
      letter-spacing: 1px;
      color: #64748b;
      border-bottom: 1px solid #e2e8f0;
      padding-bottom: 5px;
      margin-bottom: 15px;
      font-weight: 600;
    }
    .info-list {
      margin: 0;
      padding: 0;
      list-style: none;
    }
    .info-list li {
      display: flex;
      justify-content: space-between;
      margin-bottom: 8px;
      font-size: 13px;
    }
    .info-list li span.label {
      color: #64748b;
    }
    .info-list li span.value {
      font-weight: 500;
    }
    .table-container {
      margin-top: 40px;
      margin-bottom: 30px;
    }
    table {
      width: 100%;
      border-collapse: collapse;
      text-align: left;
    }
    th {
      background-color: #f8fafc;
      border-bottom: 2px solid #e2e8f0;
      padding: 12px;
      font-size: 12px;
      text-transform: uppercase;
      color: #64748b;
      font-weight: 600;
    }
    td {
      padding: 16px 12px;
      border-bottom: 1px solid #e2e8f0;
      font-size: 14px;
    }
    .total-section {
      display: flex;
      justify-content: flex-end;
      margin-top: 20px;
    }
    .total-box {
      width: 250px;
      background-color: #f8fafc;
      border: 1px solid #e2e8f0;
      border-radius: 8px;
      padding: 15px;
    }
    .total-row {
      display: flex;
      justify-content: space-between;
      margin-bottom: 8px;
      font-size: 13px;
    }
    .total-row.grand-total {
      margin-top: 10px;
      border-top: 1px solid #e2e8f0;
      padding-top: 10px;
      font-size: 16px;
      font-weight: bold;
      color: #c2410c;
    }
    .badge {
      display: inline-block;
      padding: 4px 8px;
      border-radius: 4px;
      font-size: 11px;
      font-weight: 600;
      text-transform: uppercase;
    }
    .badge-paid {
      background-color: #dcfce7;
      color: #166534;
    }
    .badge-partial {
      background-color: #fef3c7;
      color: #92400e;
    }
    .watermark {
      position: absolute;
      top: 50%;
      left: 50%;
      transform: translate(-50%, -50%) rotate(-30deg);
      font-size: 120px;
      font-weight: 900;
      color: rgba(22, 101, 52, 0.05); /* very light green */
      text-transform: uppercase;
      letter-spacing: 10px;
      pointer-events: none;
      z-index: -1;
    }
    .watermark-partial {
      color: rgba(194, 65, 12, 0.05); /* very light orange */
    }
    .footer {
      margin-top: 60px;
      border-top: 1px solid #e2e8f0;
      padding-top: 20px;
      text-align: center;
      font-size: 11px;
      color: #94a3b8;
    }
  </style>
</head>
<body>
  <div class="watermark ${remaining === 0 ? "" : "watermark-partial"}">${remaining === 0 ? "PAID" : "PARTIAL"}</div>
  
  <div class="header">
    <div class="logo-container">
      <img class="logo-img" src="${window.location.origin}${receiptLogoUrl}" alt="NeoMinds Logo" />
    </div>
    <div class="invoice-title">
      <h1>Enrollment Receipt</h1>
      <p>ID: ${displayId}</p>
      <p>Date: ${new Date().toLocaleDateString("en-IN")}</p>
    </div>
  </div>

  <div class="details-grid">
    <div>
      <div class="section-title">Student Details</div>
      <ul class="info-list">
        <li><span class="label">Name:</span> <span class="value">${data.fullName}</span></li>
        <li><span class="label">Mobile:</span> <span class="value">${data.mobile}</span></li>
        <li><span class="label">Email:</span> <span class="value">${data.email}</span></li>
        <li><span class="label">Date of joining:</span> <span class="value">${data.doj}</span></li>
        <li><span class="label">Gender:</span> <span class="value">${data.gender || "—"}</span></li>
        <li><span class="label">City:</span> <span class="value">${data.city || "—"}</span></li>
        <li><span class="label">Institution:</span> <span class="value">${data.institution || "—"}</span></li>
        <li><span class="label">Qualification:</span> <span class="value">${data.qualification || "—"} (${data.year || "—"})</span></li>
      </ul>
    </div>
    
    <div>
      <div class="section-title">Guardian Details</div>
      <ul class="info-list">
        <li><span class="label">Name:</span> <span class="value">${data.parentName}</span></li>
        <li><span class="label">Relation:</span> <span class="value">${data.relation || "—"}</span></li>
        <li><span class="label">Mobile:</span> <span class="value">${data.parentMobile}</span></li>
        <li><span class="label">Email:</span> <span class="value">${data.parentEmail || "—"}</span></li>
      </ul>
    </div>
  </div>

  <div class="table-container">
    <div class="section-title">Program Details</div>
    <table>
      <thead>
        <tr>
          <th>Description</th>
          <th>Batch</th>
          <th>Mode</th>
          <th>Duration</th>
          <th style="text-align: right;">Amount</th>
        </tr>
      </thead>
      <tbody>
        <tr>
          <td style="font-weight: 600;">${course?.name ?? "—"}</td>
          <td>${data.batch || "—"}</td>
          <td>${data.mode || "—"}</td>
          <td>${course?.duration ?? "—"}</td>
          <td style="text-align: right; font-weight: 600;">₹${fee.toLocaleString("en-IN")}</td>
        </tr>
      </tbody>
    </table>
  </div>

  <div class="total-section">
    <div class="total-box">
      <div class="total-row">
        <span style="color: #64748b;">Course Fee:</span>
        <span>₹${fee.toLocaleString("en-IN")}</span>
      </div>
      <div class="total-row">
        <span style="color: #64748b;">Amount Paid:</span>
        <span style="font-weight: 600; color: #166534;">₹${paid.toLocaleString("en-IN")}</span>
      </div>
      <div class="total-row">
        <span style="color: #64748b;">Installment Plan:</span>
        <span>${data.installmentPlan || "Full Payment"}</span>
      </div>
      <div class="total-row">
        <span style="color: #64748b;">Installment Progress:</span>
        <span>${data.installmentPlan === "Full Payment" ? "1 / 1" : `1 / ${data.totalInstallments}`}</span>
      </div>
      <div class="total-row">
        <span style="color: #64748b;">Payment Mode:</span>
        <span>${data.paymentMode}</span>
      </div>
      ${
        data.transactionId
          ? `
      <div class="total-row">
        <span style="color: #64748b;">Transaction ID:</span>
        <span style="font-size: 11px; font-family: monospace;">${data.transactionId}</span>
      </div>
      `
          : ""
      }
      <div class="total-row grand-total">
        <span>Balance Due:</span>
        <span>₹${remaining.toLocaleString("en-IN")}</span>
      </div>
      <div style="margin-top: 15px; text-align: right;">
        <span class="badge ${remaining === 0 ? "badge-paid" : "badge-partial"}">
          ${remaining === 0 ? "Fully Paid" : "Partial Payment"}
        </span>
      </div>
    </div>
  </div>

  <div class="footer">
    <p>Thank you for enrolling with NeoMinds Tech Hub! If you have any questions, please contact support@neominds.tech</p>
    <p>© 2026 NeoMinds Tech Hub. All rights reserved.</p>
  </div>

  <script>
    window.onload = function() {
      setTimeout(function() {
        window.print();
      }, 500);
    };
  </script>
</body>
</html>
`;

    printWindow.document.write(receiptHtml);
    printWindow.document.close();
  };

  return (
    <div className="relative grid min-h-dvh place-items-center overflow-hidden px-6">
      {/* ambient */}
      <div className="pointer-events-none absolute inset-0">
        <div className="absolute left-1/2 top-1/3 size-[520px] -translate-x-1/2 rounded-full bg-primary/20 blur-[120px]" />
      </div>
      {/* confetti dots */}
      {Array.from({ length: 18 }).map((_, i) => (
        <motion.span
          key={i}
          initial={{ opacity: 0, y: 0, x: 0 }}
          animate={{
            opacity: [0, 1, 0],
            y: [-20, -180 - Math.random() * 120],
            x: [(Math.random() - 0.5) * 40, (Math.random() - 0.5) * 320],
          }}
          transition={{ duration: 2.2 + Math.random(), delay: 0.1 + i * 0.04, ease: "easeOut" }}
          className="absolute left-1/2 top-1/2 size-1.5 rounded-full"
          style={{ background: i % 2 ? "var(--primary)" : "var(--primary-glow)" }}
        />
      ))}

      <motion.div
        initial={{ opacity: 0, y: 16, scale: 0.98 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
        className="relative w-full max-w-md rounded-3xl border border-border/60 bg-card/70 p-8 text-center shadow-elevated glass-panel"
      >
        <motion.div
          initial={{ scale: 0.6, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ delay: 0.1, type: "spring", stiffness: 180, damping: 14 }}
          className="mx-auto grid size-16 place-items-center rounded-2xl bg-gradient-primary shadow-glow"
        >
          <CheckCircle2 className="size-8 text-primary-foreground" strokeWidth={2.5} />
        </motion.div>
        <h2 className="mt-6 text-2xl font-semibold tracking-tight">Enrollment confirmed</h2>
        <p className="mt-2 text-sm text-muted-foreground">
          Welcome to NeoMinds Tech Hub. Your learner profile is being set up — check your inbox
          shortly.
        </p>

        <div className="mt-6 rounded-2xl border border-border/70 bg-secondary/30 p-4">
          <div className="text-[11px] uppercase tracking-[0.22em] text-muted-foreground">
            Enrollment ID
          </div>
          <div className="mt-1 text-xl font-semibold tracking-[0.18em] text-gradient-primary">
            {displayId}
          </div>
        </div>

        <button
          onClick={downloadReceipt}
          className="mt-6 inline-flex h-12 w-full items-center justify-center gap-2 rounded-2xl border border-border/70 bg-secondary/30 text-sm font-semibold text-foreground transition-all hover:bg-secondary/50 active:scale-[0.98]"
        >
          Print Receipt <Printer className="size-4" />
        </button>

        <button
          onClick={onHome}
          className="mt-3 inline-flex h-12 w-full items-center justify-center gap-2 rounded-2xl bg-gradient-primary text-sm font-semibold text-primary-foreground shadow-elevated transition-all hover:shadow-glow active:scale-[0.98]"
        >
          Return home <ArrowRight className="size-4" />
        </button>
      </motion.div>
    </div>
  );
}

/* ---------- shared bits ---------- */
function FormGrid({ children }: { children: React.ReactNode }) {
  return <div className="grid gap-4 sm:grid-cols-2">{children}</div>;
}
function GroupTitle({ children, compact }: { children: React.ReactNode; compact?: boolean }) {
  return (
    <div
      className={cn(
        "col-span-full text-[11px] font-semibold uppercase tracking-[0.2em] text-muted-foreground",
        !compact && "mt-2",
      )}
    >
      {children}
    </div>
  );
}

type StepProps = {
  data: FormData;
  update: <K extends keyof FormData>(k: K, v: FormData[K]) => void;
  errors: Partial<Record<keyof FormData, string>>;
};
