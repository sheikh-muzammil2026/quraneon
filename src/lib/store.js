"use client";

import { siteConfig } from "@/config/siteConfig";

const DEMO_EMAIL_DOMAIN =
  siteConfig.demoAccounts?.emailDomain ||
  `${siteConfig.identity.name.shortEn.toLowerCase().replace(/[^a-z0-9]/g, "") || "quraneon"}.com`;

// Pre-seeded demo accounts (derived from siteConfig)
export const DEMO_TEACHER = {
  id: "teacher-1",
  name: "মাওলানা ক্বারী লোকমান আল মাহমুদ",
  email: `teacher@${DEMO_EMAIL_DOMAIN}`,
  role: "teacher",
  password: "password123",
  title: "প্রধান প্রশিক্ষক ও আন্তর্জাতিক ক্বারী",
  teacherId: "0202",
  phone: siteConfig.contact.phone,
};

export const DEMO_STUDENT = {
  id: "student-1",
  name: "মুহাম্মদ আব্দুল্লাহ",
  email: `student@${DEMO_EMAIL_DOMAIN}`,
  role: "student",
  password: "password123",
  studentId: "0401",
  phone: "01812345678",
};

export const DEMO_ADMIN = {
  id: "admin-1",
  name: "মুহাম্মদ সাইফুল ইসলাম",
  email: `admin@${DEMO_EMAIL_DOMAIN}`,
  role: "admin",
  password: "password123",
  title: "প্রধান সমন্বয়ক ও অ্যাডমিন",
  phone: siteConfig.contact.phone,
};

export const DEMO_SUPER_ADMIN = {
  id: "superadmin-1",
  name: "হাফেজ ক্বারী আব্দুল কাদের",
  email: `superadmin@${DEMO_EMAIL_DOMAIN}`,
  role: "super_admin",
  password: "password123",
  title: "মহাপরিচালক ও সুপার অ্যাডমিন",
  phone: siteConfig.contact.phone,
};

// Initial default courses strictly derived from siteConfig.courses
const INITIAL_COURSES = siteConfig.courses.map((c, idx) => ({
  _id: String(c._id || c.slug || c.id || `course-${idx + 1}`),
  id: c.slug || `course-${idx + 1}`,
  title: c.titleBn,
  teacherId: "teacher-1",
  teacherName: c.instructor,
  category: c.department,
  schedule: c.schedule,
  fee: c.fee,
  seats: 15,
  enrolledCount: 10,
  level: c.level,
  badge: c.badge || "অনলাইন লাইভ",
  description: c.shortDesc,
  createdAt: "2026-01-10",
}));

// Initial default assignments (empty, dynamic from teacher)
const INITIAL_ASSIGNMENTS = [];

// Initial student enrollments (empty, dynamic from approvals)
const INITIAL_ENROLLMENTS = [];

// Initial assignment submissions (empty, dynamic from students)
const INITIAL_SUBMISSIONS = [];

// Initial demo attendance records (empty, dynamic from teacher)
const INITIAL_ATTENDANCE = [];

// Safe LocalStorage Helpers
export function getStoredData(key, fallback) {
  if (typeof window === "undefined") return fallback;
  try {
    const item = localStorage.getItem(key);
    return item ? JSON.parse(item) : fallback;
  } catch {
    return fallback;
  }
}

export function setStoredData(key, value) {
  if (typeof window === "undefined") return;
  try {
    localStorage.setItem(key, JSON.stringify(value));
    window.dispatchEvent(new Event("storage"));
  } catch (e) {
    console.error("Error setting localStorage:", e);
  }
}

// Initialize default store if not present
export function initStore() {
  if (typeof window === "undefined") return;

  if (!localStorage.getItem("qk_users")) {
    setStoredData("qk_users", []);
  }
  if (!localStorage.getItem("qk_courses")) {
    setStoredData("qk_courses", INITIAL_COURSES);
  }
  if (!localStorage.getItem("qk_assignments")) {
    setStoredData("qk_assignments", []);
  }
  if (!localStorage.getItem("qk_enrollments")) {
    setStoredData("qk_enrollments", []);
  }
  if (!localStorage.getItem("qk_submissions")) {
    setStoredData("qk_submissions", []);
  }
  if (!localStorage.getItem("qk_attendance")) {
    setStoredData("qk_attendance", []);
  }
}

// Auth API
export function getCurrentUser() {
  return getStoredData("qk_current_user", null);
}

export function setCurrentUser(user) {
  setStoredData("qk_current_user", user);
  if (typeof document !== "undefined") {
    if (user) {
      const roleStr = encodeURIComponent(user.role || "student");
      const userPayload = encodeURIComponent(
        JSON.stringify({
          id: user.id || user._id,
          role: user.role || "student",
          email: user.email,
          name: user.name,
          image: user.image || null,
          country: user.country || "",
          countryCode: user.countryCode || "",
          emailVerified: Boolean(user.emailVerified),
        })
      );
      document.cookie = `qk_role=${roleStr}; path=/; max-age=604800; SameSite=Lax`;
      document.cookie = `qk_user=${userPayload}; path=/; max-age=604800; SameSite=Lax`;
    } else {
      document.cookie = "qk_role=; path=/; max-age=0; SameSite=Lax";
      document.cookie = "qk_user=; path=/; max-age=0; SameSite=Lax";
    }
  }
}

export async function registerUser({ name, email, password, role, image, otpCode }) {
  try {
    const baseUrl = (process.env.NEXT_PUBLIC_SERVER_API || "http://localhost:8000").replace(/\/+$/, "");
    const res = await fetch(`${baseUrl}/api/auth/register`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name, email, password, role, image, otpCode, otp: otpCode }),
    });

    const data = await res.json().catch(() => ({}));

    if (res.ok && data.success) {
      const users = getStoredData("qk_users", []);
      users.push({
        id: data.user?.id || `user-${Date.now()}`,
        name: name.trim(),
        email: email.toLowerCase().trim(),
        role: role || "student",
        image: data.user?.image || image || null,
      });
      setStoredData("qk_users", users);
      return { success: true, user: data.user, message: data.message };
    }

    return {
      success: false,
      reason: "register_failed",
      message: data.message || "Registration failed. Please try again.",
    };
  } catch (err) {
    console.error("registerUser API error:", err);
    return {
      success: false,
      reason: "network_error",
      message: "Unable to connect to the server. Please check your internet connection.",
    };
  }
}

export async function loginUser(email, password) {
  try {
    const baseUrl = (process.env.NEXT_PUBLIC_SERVER_API || "http://localhost:8000").replace(/\/+$/, "");
    const res = await fetch(`${baseUrl}/api/auth/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, password }),
    });

    const data = await res.json().catch(() => ({}));

    if (res.ok && data.success && data.user) {
      setCurrentUser(data.user);
      return { success: true, user: data.user, message: data.message };
    }

    return {
      success: false,
      reason: "invalid_credentials",
      code: data.code || null,
      message: data.message || "Invalid email or password. Please try again.",
    };
  } catch (err) {
    console.error("loginUser API error:", err);
    return {
      success: false,
      reason: "network_error",
      message: "Unable to connect to the server. Please check your internet connection.",
    };
  }
}

export function logoutUser() {
  if (typeof window !== "undefined") {
    localStorage.removeItem("qk_current_user");
    if (typeof document !== "undefined") {
      document.cookie = "qk_role=; path=/; max-age=0; SameSite=Lax";
      document.cookie = "qk_user=; path=/; max-age=0; SameSite=Lax";
    }
    // Also terminate Better Auth session cookie cleanly if active
    fetch("/api/auth/sign-out", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({}),
    }).catch(() => {});
    window.dispatchEvent(new Event("storage"));
  }
}

// Course API
export function getCourses() {
  return getStoredData("qk_courses", INITIAL_COURSES);
}

export function addCourse(course) {
  const courses = getCourses();
  const generatedId = `course-${Date.now()}`;
  const newCourse = {
    ...course,
    _id: String(course._id || generatedId),
    id: generatedId,
    enrolledCount: 0,
    createdAt: new Date().toISOString().split("T")[0],
  };
  courses.unshift(newCourse);
  setStoredData("qk_courses", courses);
  return newCourse;
}

export function deleteCourse(courseId) {
  const courses = getCourses().filter((c) => (c._id || c.id) !== courseId);
  setStoredData("qk_courses", courses);
}

// Assignment API
export function getAssignments() {
  return getStoredData("qk_assignments", INITIAL_ASSIGNMENTS);
}

export function addAssignment(assignment) {
  const assignments = getAssignments();
  const newAssign = {
    ...assignment,
    id: `assign-${Date.now()}`,
    createdAt: new Date().toISOString().split("T")[0],
  };
  assignments.unshift(newAssign);
  setStoredData("qk_assignments", assignments);
  return newAssign;
}

// Enrollment API
export function getEnrollments() {
  return getStoredData("qk_enrollments", INITIAL_ENROLLMENTS);
}

// Submissions API
export function getSubmissions() {
  return getStoredData("qk_submissions", INITIAL_SUBMISSIONS);
}

export function submitAssignment({ assignmentId, assignmentTitle, student, courseId, note }) {
  const subs = getSubmissions();
  const existing = subs.find(
    (s) => s.assignmentId === assignmentId && s.studentId === student.id
  );
  if (existing) {
    return {
      success: false,
      reason: "already_submitted",
      message: "You have already submitted this assignment.",
    };
  }

  const newSub = {
    id: `sub-${Date.now()}`,
    assignmentId,
    assignmentTitle,
    studentId: student.id,
    studentName: student.name,
    studentEmail: student.email,
    courseId,
    submittedAt: new Date().toISOString().split("T")[0],
    status: "submitted",
    grade: "মূল্যায়ন অপেক্ষমান",
    note: note || "অ্যাসাইনমেন্ট সম্পন্ন হয়েছে।",
  };

  subs.unshift(newSub);
  setStoredData("qk_submissions", subs);
  return { success: true, submission: newSub };
}

export function gradeSubmission(submissionId, grade, feedback) {
  const subs = getSubmissions();
  const updated = subs.map((s) => {
    if (s.id === submissionId) {
      return {
        ...s,
        status: "graded",
        grade,
        note: feedback || s.note,
      };
    }
    return s;
  });
  setStoredData("qk_submissions", updated);
}

// Attendance API (Local fallback)
export function getAttendanceRecords() {
  return getStoredData("qk_attendance", INITIAL_ATTENDANCE);
}

export function saveAttendanceRecord(record) {
  const list = getAttendanceRecords();
  const newRecord = {
    ...record,
    id: `att-${Date.now()}`,
    createdAt: new Date().toISOString(),
  };
  list.unshift(newRecord);
  setStoredData("qk_attendance", list);
  return newRecord;
}

// Monthly Verified Reports (Local fallback)
export function getMonthlyReports(studentEmail) {
  const list = getStoredData("qk_monthly_reports", []);
  if (!studentEmail) return list;
  return list.filter((r) => r.studentEmail?.toLowerCase() === studentEmail.toLowerCase());
}

export function saveMonthlyReport(report) {
  const list = getMonthlyReports();
  const newReport = {
    ...report,
    id: `report-${Date.now()}`,
    issuedAt: new Date().toISOString().split("T")[0],
    verificationSeal: true,
  };
  list.unshift(newReport);
  setStoredData("qk_monthly_reports", list);
  return newReport;
}
